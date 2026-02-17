import { describe, it, expect, vi } from 'vitest';
import { formatDate, parseRelativeDate, defaultPresets } from '../index.js';

describe('formatDate', () => {
  it('formats date with default format', () => {
    const date = new Date(2023, 9, 15);
    expect(formatDate(date)).toBe('Oct 15, 2023');
  });

  it('formats date with short format', () => {
    const date = new Date(2023, 9, 15);
    expect(formatDate(date, 'short')).toBe('Oct 15, 2023');
  });

  it('formats date with unsupported format', () => {
    const date = new Date(2023, 9, 15);
    expect(formatDate(date, 'yyyy-MM-dd')).toBe('Oct 15, 2023');
  });
});

describe('parseRelativeDate', () => {
  it('returns today for "today"', () => {
    const today = new Date();
    expect(parseRelativeDate('today', today)).toEqual(today);
  });

  it('returns yesterday for "yesterday"', () => {
    const today = new Date(2023, 9, 15);
    const yesterday = new Date(2023, 9, 14);
    expect(parseRelativeDate('yesterday', today)).toEqual(yesterday);
  });

  it('adds 3 days for "3d"', () => {
    const baseDate = new Date(2023, 9, 15);
    const expected = new Date(2023, 9, 18);
    expect(parseRelativeDate('3d', baseDate)).toEqual(expected);
  });

  it('adds 2 weeks for "2w"', () => {
    const baseDate = new Date(2023, 9, 15);
    const expected = new Date(2023, 9, 29);
    expect(parseRelativeDate('2w', baseDate)).toEqual(expected);
  });

  it('adds 1 month for "1m"', () => {
    const baseDate = new Date(2023, 9, 15);
    const expected = new Date(2023, 10, 15);
    expect(parseRelativeDate('1m', baseDate)).toEqual(expected);
  });

  it('adds 1 year for "1y"', () => {
    const baseDate = new Date(2023, 9, 15);
    const expected = new Date(2024, 9, 15);
    expect(parseRelativeDate('1y', baseDate)).toEqual(expected);
  });

  it('returns base date for invalid input', () => {
    const baseDate = new Date(2023, 9, 15);
    expect(parseRelativeDate('invalid', baseDate)).toEqual(baseDate);
  });
});

describe('defaultPresets', () => {
  it('Today preset returns today', () => {
    const today = new Date();
    const range = defaultPresets[0].range(today);
    expect(range.startDate).toEqual(today);
    expect(range.endDate).toEqual(today);
  });

  it('Yesterday preset returns yesterday', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[1].range(today);
    const yesterday = new Date(2023, 9, 14);
    expect(range.startDate).toEqual(yesterday);
    expect(range.endDate).toEqual(yesterday);
  });

  it('Last 7 days preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[2].range(today);
    const start = new Date(2023, 9, 8);
    const end = new Date(2023, 9, 15);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('Last 30 days preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[3].range(today);
    const start = new Date(2023, 9, 1);
    const end = new Date(2023, 9, 15);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('This week preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[4].range(today);
    const start = new Date(2023, 9, 8);
    const end = new Date(2023, 9, 14);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('This month preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[5].range(today);
    const start = new Date(2023, 9, 1);
    const end = new Date(2023, 9, 31);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('This quarter preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[6].range(today);
    const start = new Date(2023, 9, 1);
    const end = new Date(2023, 11, 31);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('Last week preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[7].range(today);
    const start = new Date(2023, 9, 1);
    const end = new Date(2023, 9, 7);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('Last month preset returns correct range', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[8].range(today);
    const start = new Date(2023, 8, 1);
    const end = new Date(2023, 8, 30);
    expect(range.startDate).toEqual(start);
    expect(range.endDate).toEqual(end);
  });

  it('Custom range preset returns same date', () => {
    const today = new Date(2023, 9, 15);
    const range = defaultPresets[9].range(today);
    expect(range.startDate).toEqual(today);
    expect(range.endDate).toEqual(today);
  });
});