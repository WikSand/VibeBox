import { describe, it, expect } from 'vitest';
import {
  createBlankCourse,
  getCourseDomain,
  normalizeCourse,
  serializeCourseForExport,
} from '@/domain/courseNormalizer';

describe('domain/courseNormalizer', () => {
  it('normalizes raw imported course with default module and fallback lesson', () => {
    const course = normalizeCourse({
      id: 'My Test Course!',
      title: 'Python Basics',
      mode: 'code',
      codeLang: 'python',
      lessons: [],
    });

    expect(course.id).toBe('my-test-course');
    expect(course.builtIn).toBe(false);
    expect(getCourseDomain(course)).toBe('code');
    expect(course.modules.length).toBe(1);
    expect(course.lessons.length).toBe(1);
  });

  it('normalizes language course lemmas and exercises', () => {
    const langCourse = createBlankCourse('language');
    expect(getCourseDomain(langCourse)).toBe('language');
    expect(langCourse.lemmaGoal).toBe(42000);
    const exported = serializeCourseForExport(langCourse);
    expect(exported.format).toBe('vibebox-course-v2');
  });
});
