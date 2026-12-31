import { describe, it, expect } from 'vitest';
import {
  compileCheckRegex,
  escapeScriptClose,
  escapeStyleClose,
  isSafeRegexPattern,
  stripJsComments,
} from '@/domain/validatorRules';
import { buildExportHtml, buildPreviewDocument } from '@/services/previewBuilder';
import { computeProgressStats, getLevelInfo, computeStreakFromDates } from '@/domain/progressStats';
import { normalizeCourse } from '@/domain/courseNormalizer';
import { scheduleSrsReview } from '@/domain/srs';
import { runOfflineMentor } from '@/services/ai/offlineMentor';
import { parseLemmaFileText } from '@/services/lemmaDb';

describe('core & domain bug regressions', () => {
  it('previewBuilder & validatorRules resist $& / $` / $$ replace tokens and whitespace breakout tags', () => {
    const html = '<!DOCTYPE html><html><head><title>T</title></head><body><h1>Hi</h1></body></html>';
    const css = "body::after { content: '$$$&$`</style >'; }";
    const js = "const s = 'x'.replace(/x/, '$&'); /* </script > <!-- */";

    const preview = buildPreviewDocument(html, css, { js, captureConsole: true, runId: '7' });
    expect(preview).toContain('<\\/style');
    expect(preview).toContain('<\\/script');
    expect(preview.match(/<\/body>/gi)?.length).toBe(1);
    expect(preview.match(/<\/head>/gi)?.length).toBe(1);

    const exported = buildExportHtml('Demo', html, css, js);
    expect(exported).toContain('<\\/style');
    expect(exported).toContain('<\\/script');
    expect(exported.match(/<\/body>/gi)?.length).toBe(1);

    expect(escapeStyleClose('</style >')).toBe('<\\/style >');
    expect(escapeScriptClose('</script \n><!--')).toBe('<\\/script \n><\\!--');
  });

  it('isSafeRegexPattern permits valid sequential patterns and blocks nested ReDoS, while preserving flags', () => {
    expect(isSafeRegexPattern('(\\w+)\\s*=')).toBe(true);
    expect(isSafeRegexPattern('function\\s+(\\w+)\\s*\\(')).toBe(true);
    expect(isSafeRegexPattern('(a+)+')).toBe(false);
    expect(isSafeRegexPattern('(a+b)+')).toBe(false);
    expect(isSafeRegexPattern('((a+))+')).toBe(false);
    expect(isSafeRegexPattern('(a|aa)+')).toBe(false);

    const rx = compileCheckRegex({ pattern: 'MyClass', flags: '' });
    expect(rx?.flags).toBe('');
    expect(rx?.test('MyClass')).toBe(true);
    expect(rx?.test('myclass')).toBe(false);

    const cleaned = stripJsComments(`const u = "https://ex.com // keep /* keep */"; // drop`);
    expect(cleaned).toContain('"https://ex.com // keep /* keep */"');
    expect(cleaned).not.toContain('drop');
  });

  it('progressStats handles numeric & string selector IDs, respects now & future dates, and clamps negative XP', () => {
    const now = new Date('2026-05-10T12:00:00').getTime();
    const stats = computeProgressStats(
      {
        completedSelectors: ['1', 2 as unknown as string],
        activeDates: ['2026-05-09', '2026-05-10', '2099-01-01'],
      },
      [],
      null,
      {
        drills: [],
        selectors: [{ id: 1 }, { id: 2 }] as never[],
        flashcards: [],
      },
      now
    );

    expect(stats.selectorsDone).toBe(2);
    expect(stats.streakDays).toBe(2);
    expect(computeStreakFromDates(['2026-05-10', '2099-01-01'], '2026-05-10')).toBe(1);
    expect(getLevelInfo(-50).pct).toBe(0);
    expect(getLevelInfo(Number.NaN).level).toBe(1);
  });

  it('courseNormalizer generates distinct IDs in same ms, clamps quiz answer, and checks strict hex', () => {
    const a = normalizeCourse({ id: 'same', accent: '#abcde', lessons: [{ quiz: [{ options: ['A', 'B'], answer: 9 }] }] }, true);
    const b = normalizeCourse({ id: 'same', accent: '#123abc', lessons: [] }, true);
    expect(a.id).not.toBe(b.id);
    expect(a.accent).toBe('#5865f2');
    expect(b.accent).toBe('#123abc');
    expect(a.lessons[0].quiz?.[0].answer).toBe(1);
  });

  it('srs clamps invalid quality inputs and offlineMentor reaches comparison branches', () => {
    expect(scheduleSrsReview({ reps: 2, interval: 4, ease: 2.5 }, Number.NaN, 1000).reps).toBe(0);
    expect(scheduleSrsReview({ reps: 2, interval: 4, ease: 2.5 }, 99, 1000).ease).toBeLessThanOrEqual(3);

    expect(runOfflineMentor('Чем отличается padding от margin?', { mode: 'html-css', html: '', css: '' })).toContain(
      'padding` vs `margin`'
    );
    expect(runOfflineMentor('Чем отличается em от rem?', { mode: 'html-css', html: '', css: '' })).toContain(
      'em` vs `rem`'
    );
  });

  it('lemmaDb parses quoted CSV commas correctly', () => {
    const parsed = parseLemmaFileText(
      'rank,lemma,translation,ipa,pos,level\n1,"have","иметь, обладать",/hæv/,verb,A1',
      'words.csv'
    );
    expect(parsed.length).toBe(1);
    expect(parsed[0].lemma).toBe('have');
    expect(parsed[0].translation).toBe('иметь, обладать');
    expect(parsed[0].ipa).toBe('/hæv/');
  });
});
