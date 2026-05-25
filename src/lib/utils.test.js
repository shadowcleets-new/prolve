import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { timeAgo } from './utils';

describe('timeAgo', () => {
  beforeEach(() => {
    // Set a fixed system time for deterministic tests
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" for times less than a minute ago', () => {
    const date = new Date('2024-01-01T11:59:30Z'); // 30 seconds ago
    expect(timeAgo(date.toISOString())).toBe('just now');
  });

  it('returns "just now" for exactly now', () => {
    const date = new Date('2024-01-01T12:00:00Z'); // 0 seconds ago
    expect(timeAgo(date.toISOString())).toBe('just now');
  });

  it('returns minutes ago for times less than an hour ago', () => {
    const date = new Date('2024-01-01T11:55:00Z'); // 5 minutes ago
    expect(timeAgo(date.toISOString())).toBe('5m ago');
  });

  it('returns exactly 1m ago for 60 seconds ago', () => {
    const date = new Date('2024-01-01T11:59:00Z'); // 60 seconds ago
    expect(timeAgo(date.toISOString())).toBe('1m ago');
  });

  it('returns hours ago for times less than a day ago', () => {
    const date = new Date('2024-01-01T09:00:00Z'); // 3 hours ago
    expect(timeAgo(date.toISOString())).toBe('3h ago');
  });

  it('returns exactly 1h ago for 60 minutes ago', () => {
    const date = new Date('2024-01-01T11:00:00Z'); // 60 minutes ago
    expect(timeAgo(date.toISOString())).toBe('1h ago');
  });

  it('returns days ago for times less than 30 days ago', () => {
    const date = new Date('2023-12-20T12:00:00Z'); // 12 days ago
    expect(timeAgo(date.toISOString())).toBe('12d ago');
  });

  it('returns exactly 1d ago for 24 hours ago', () => {
    const date = new Date('2023-12-31T12:00:00Z'); // 24 hours ago
    expect(timeAgo(date.toISOString())).toBe('1d ago');
  });

  it('returns months ago for times 30 or more days ago', () => {
    const date = new Date('2023-10-15T12:00:00Z'); // ~77 days ago -> 2 months
    expect(timeAgo(date.toISOString())).toBe('2mo ago');
  });

  it('returns exactly 1mo ago for 30 days ago', () => {
    // 30 days before 2024-01-01 is 2023-12-02
    const date = new Date('2023-12-02T12:00:00Z');
    expect(timeAgo(date.toISOString())).toBe('1mo ago');
  });
});
