import { describe, expect, it } from 'vitest';
import { filmStudies, studyCoverage } from './filmStudies';

describe('guided video analytics', () => {
  it('keeps chapters and their inspection frames within the bundled media', () => {
    expect(filmStudies).toHaveLength(2);
    for (const study of filmStudies) {
      expect(new Set(study.chapters.map(chapter => chapter.start)).size).toBe(study.chapters.length);
      for (const chapter of study.chapters) {
        expect(chapter.start).toBeGreaterThanOrEqual(0);
        expect(chapter.end).toBeGreaterThan(chapter.start);
        expect(chapter.end).toBeLessThanOrEqual(study.duration);
        expect(chapter.frame).toBeGreaterThanOrEqual(chapter.start);
        expect(chapter.frame).toBeLessThan(chapter.end);
      }
    }
  });

  it('counts tagged seconds once, even when ranges overlap', () => {
    const chapter = filmStudies[0].chapters[0];
    const overlapping = [{ ...chapter, start: 5, end: 12 }, { ...chapter, start: 3, end: 8 }];
    expect(studyCoverage(overlapping, 10)).toBe(7);
    expect(filmStudies.map(study => studyCoverage(study.chapters, study.duration))).toEqual([102, 35.5]);
  });
});
