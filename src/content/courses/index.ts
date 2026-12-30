import type { Course } from '@/types';
import { WEB_FULLSTACK_COURSE } from './webFullstack';
import { ENGLISH_CORE_COURSE } from './englishCore';

export {
  COURSE_MODES,
  CODE_LANGUAGES,
  TARGET_LANGUAGES,
  getCourseDomain,
  normalizeCourse,
  createBlankCourse,
  createBlankLesson,
  serializeCourseForExport,
  getCourseJsonTemplate,
} from '@/domain/courseNormalizer';

export const HTML_CSS_COURSE = WEB_FULLSTACK_COURSE as unknown as Course;

export const BUILT_IN_COURSES: Course[] = [
  WEB_FULLSTACK_COURSE as unknown as Course,
  ENGLISH_CORE_COURSE as unknown as Course,
];
