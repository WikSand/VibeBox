import { platform } from '@/platform';
import { serializeCourseForExport } from '@/domain/courseNormalizer';
import type { Course } from '@/types';
import { buildExportHtml } from './previewBuilder';

export async function exportProjectHtml({
  html,
  css,
  js = '',
  filename = 'page.html',
}: {
  html: string;
  css?: string;
  js?: string;
  filename?: string;
}): Promise<string | null> {
  const title = filename.replace(/\.html$/i, '');
  const doc = buildExportHtml(title, html, css, js);

  if (platform.isElectron) {
    const res = await platform.exportProject({
      mode: 'file',
      filename: title,
      html: doc,
      css,
      js,
    });
    return res && !res.canceled ? `Файл сохранён: ${filename}` : null;
  }

  platform.downloadTextFile(doc, filename, 'text/html;charset=utf-8');
  return `Скачан файл ${filename}`;
}

export async function exportProjectFolder({
  html,
  css,
  js = '',
  name = 'project',
}: {
  html: string;
  css?: string;
  js?: string;
  name?: string;
}): Promise<string | null> {
  if (platform.isElectron) {
    const res = await platform.exportProject({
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

export function exportProgressBackup(progress: unknown): void {
  const date = new Date().toISOString().slice(0, 10);
  platform.downloadTextFile(
    JSON.stringify(progress, null, 2),
    `markuplab-backup-${date}.json`,
    'application/json'
  );
}

export function exportCustomCoursesBundle(customCourses: Course[] = []): void {
  const date = new Date().toISOString().slice(0, 10);
  const payload = {
    format: 'markuplab-courses-bundle-v1',
    courses: customCourses.map(serializeCourseForExport),
  };
  platform.downloadTextFile(
    JSON.stringify(payload, null, 2),
    `markuplab-courses-${date}.json`,
    'application/json'
  );
}

export function exportCourseJson(course: Course): void {
  const data = serializeCourseForExport(course);
  platform.downloadTextFile(
    JSON.stringify(data, null, 2),
    `${data.id}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportCodeFile({
  code = '',
  filename = 'code.txt',
}: {
  code?: string;
  filename?: string;
}): string {
  platform.downloadTextFile(String(code), filename, 'text/plain;charset=utf-8');
  return `Скачан файл ${filename}`;
}
