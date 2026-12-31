const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Standard IEEE 802.3 CRC32 lookup table
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function sanitizeZipPath(rawName) {
  const normalized = String(rawName || '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  if (!normalized || normalized.includes('\0')) return null;
  if (/^[a-zA-Z]:/.test(normalized)) return null;
  const parts = normalized.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.some((seg) => seg === '..' || seg === '.')) return null;
  return parts.join('/');
}

/**
 * Safely parses a ZIP buffer (Store=0 and Deflate=8) with Zip-Slip & zip-bomb guards.
 * Returns array of { name, data: Buffer }.
 */
function readZipEntries(zipBuffer, options = {}) {
  const {
    maxEntries = 1500,
    maxFileSize = 25 * 1024 * 1024,
    maxTotalSize = 80 * 1024 * 1024,
  } = options;

  if (!Buffer.isBuffer(zipBuffer) || zipBuffer.length < 22) {
    throw new Error('Файл не является корректным ZIP-архивом.');
  }

  // Locate End of Central Directory (EOCD)
  const minEocd = Math.max(0, zipBuffer.length - 65557);
  let eocdOffset = -1;
  for (let i = zipBuffer.length - 22; i >= minEocd; i--) {
    if (zipBuffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Повреждённый ZIP-архив (не найден заголовок EOCD).');
  }

  const entryCount = zipBuffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);

  if (entryCount > maxEntries) {
    throw new Error(`Слишком много файлов в архиве (${entryCount} > ${maxEntries}).`);
  }

  const entries = [];
  let offset = cdOffset;
  let actualTotalBytes = 0;

  for (let idx = 0; idx < entryCount; idx++) {
    if (offset + 46 > zipBuffer.length || zipBuffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error('Повреждённая таблица файлов ZIP.');
    }

    const method = zipBuffer.readUInt16LE(offset + 10);
    const expectedCrc = zipBuffer.readUInt32LE(offset + 16);
    const compSize = zipBuffer.readUInt32LE(offset + 20);
    const uncompSize = zipBuffer.readUInt32LE(offset + 24);
    const nameLen = zipBuffer.readUInt16LE(offset + 28);
    const extraLen = zipBuffer.readUInt16LE(offset + 30);
    const commentLen = zipBuffer.readUInt16LE(offset + 32);
    const extAttr = zipBuffer.readUInt32LE(offset + 38);
    const localHeaderOffset = zipBuffer.readUInt32LE(offset + 42);

    const rawName = zipBuffer.subarray(offset + 46, offset + 46 + nameLen).toString('utf8');
    offset += 46 + nameLen + extraLen + commentLen;

    // Skip directories
    if (rawName.endsWith('/') || rawName.endsWith('\\')) continue;

    // Reject symlinks (Unix S_IFLNK = 0o120000)
    const unixMode = (extAttr >>> 16) & 0o170000;
    if (unixMode === 0o120000) continue;

    const safeName = sanitizeZipPath(rawName);
    if (!safeName) {
      throw new Error(`Небезопасный путь внутри архива: ${rawName}`);
    }

    if (uncompSize > maxFileSize) {
      throw new Error(`Файл слишком большой в архиве: ${safeName}`);
    }

    if (
      localHeaderOffset + 30 > zipBuffer.length ||
      zipBuffer.readUInt32LE(localHeaderOffset) !== 0x04034b50
    ) {
      throw new Error(`Повреждённый локальный заголовок ZIP для ${safeName}`);
    }

    const lNameLen = zipBuffer.readUInt16LE(localHeaderOffset + 26);
    const lExtraLen = zipBuffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    if (dataStart + compSize > zipBuffer.length) {
      throw new Error(`Неполные данные файла в архиве: ${safeName}`);
    }

    const compBuf = zipBuffer.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) {
      if (compBuf.length > maxFileSize) {
        throw new Error(`Файл слишком большой в архиве: ${safeName}`);
      }
      data = Buffer.from(compBuf);
    } else if (method === 8) {
      data = zlib.inflateRawSync(compBuf, { maxOutputLength: maxFileSize });
    } else {
      throw new Error(`Неподдерживаемый метод сжатия ZIP (${method}) для ${safeName}`);
    }

    if (data.length > maxFileSize) {
      throw new Error(`Файл слишком большой в архиве: ${safeName}`);
    }
    actualTotalBytes += data.length;
    if (actualTotalBytes > maxTotalSize) {
      throw new Error('Превышен максимальный общий размер распаковки архива.');
    }

    if (crc32(data) !== expectedCrc) {
      throw new Error(`Ошибка контрольной суммы CRC32 для ${safeName}`);
    }

    entries.push({ name: safeName, data });
  }

  return entries;
}

/**
 * Builds a valid ZIP buffer from an array of { name: string, data: Buffer }.
 */
function createZipBuffer(files) {
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;
  let writtenCount = 0;

  for (const file of files) {
    const safeName = sanitizeZipPath(file.name);
    if (!safeName) continue;
    writtenCount += 1;
    const nameBuf = Buffer.from(safeName, 'utf8');
    const raw = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data);
    const checksum = crc32(raw);
    const compressed = zlib.deflateRawSync(raw, { level: 6 });
    const useDeflate = compressed.length < raw.length;
    const method = useDeflate ? 8 : 0;
    const body = useDeflate ? compressed : raw;

    // Local file header (30 bytes + name)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4); // version needed
    lh.writeUInt16LE(0x0800, 6); // UTF-8 flag
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(0, 10); // time
    lh.writeUInt16LE(0, 12); // date
    lh.writeUInt32LE(checksum, 14);
    lh.writeUInt32LE(body.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localParts.push(lh, nameBuf, body);

    // Central directory header (46 bytes + name)
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4); // version made by
    ch.writeUInt16LE(20, 6); // version needed
    ch.writeUInt16LE(0x0800, 8); // UTF-8 flag
    ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0, 14);
    ch.writeUInt32LE(checksum, 16);
    ch.writeUInt32LE(body.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(localOffset, 42);

    centralParts.push(ch, nameBuf);
    localOffset += lh.length + nameBuf.length + body.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(writtenCount, 8);
  eocd.writeUInt16LE(writtenCount, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(localOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

function writeEntriesToDir(entries, destDir, allowedExts = null) {
  const resolvedDest = path.resolve(destDir);
  fs.mkdirSync(resolvedDest, { recursive: true });

  for (const entry of entries) {
    const ext = path.extname(entry.name).toLowerCase();
    if (allowedExts && !allowedExts.has(ext)) continue;

    const full = path.resolve(resolvedDest, entry.name);
    if (!full.startsWith(resolvedDest + path.sep) && full !== resolvedDest) {
      throw new Error(`Попытка выхода за пределы целевой папки: ${entry.name}`);
    }
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, entry.data);
  }
}

module.exports = {
  crc32,
  sanitizeZipPath,
  readZipEntries,
  createZipBuffer,
  writeEntriesToDir,
};
