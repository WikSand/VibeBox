import { buildExportHtml } from './previewBuilder';
import { serializeCourseForExport } from '../data/courses';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportProjectHtml({ html, css, js = '', filename = 'page.html' }) {
  const title = filename.replace(/\.html$/i, '');
  const doc = buildExportHtml(title, html, css, js);

  if (window.desktopAPI?.exportProject) {
    const res = await window.desktopAPI.exportProject({
      mode: 'file',
      filename: title,
      html: doc,
      css,
      js,
    });
    return res && !res.canceled ? `Файл сохранён: ${filename}` : null;
  }

  triggerDownload(doc, filename, 'text/html;charset=utf-8');
  return `Скачан файл ${filename}`;
}

export async function exportProjectFolder({ html, css, js = '', name = 'project' }) {
  if (window.desktopAPI?.exportProject) {
    const res = await window.desktopAPI.exportProject({
      mode: 'folder',
      filename: name,
      html,
      css,
      js,
    });
    return res && !res.canceled ? `Проект сохранён в папку ${res.path}` : null;
  }
  return exportProjectHtml({ html, css, js, filename: `${name}.html` });
}

export function exportProgressBackup(progress) {
  const date = new Date().toISOString().slice(0, 10);
  triggerDownload(
    JSON.stringify(progress, null, 2),
    `markuplab-backup-${date}.json`,
    'application/json'
  );
}

export function exportCustomCoursesBundle(customCourses = []) {
  const date = new Date().toISOString().slice(0, 10);
  const payload = {
    format: 'markuplab-courses-bundle-v1',
    courses: customCourses.map(serializeCourseForExport),
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `markuplab-courses-${date}.json`,
    'application/json'
  );
}

export function exportCourseJson(course) {
  const data = serializeCourseForExport(course);
  triggerDownload(
    JSON.stringify(data, null, 2),
    `${data.id}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportCodeFile({ code = '', filename = 'code.txt' }) {
  triggerDownload(String(code), filename, 'text/plain;charset=utf-8');
  return `Скачан файл ${filename}`;
}
