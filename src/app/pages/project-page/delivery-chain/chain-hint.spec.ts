import { vi } from 'vitest';
import { ChainHint } from './chain-hint';

describe('ChainHint', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('[D5] shows 2.5 s after the chain comes into view', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2499);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(hint.shown()).toBe(true);
    hint.destroy();
  });

  it('[D5] hides after 6 s', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2500 + 5999);
    expect(hint.shown()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(hint.shown()).toBe(false);
    hint.destroy();
  });

  it('[D5] shows again 10 s after the first showing hid, once', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(8500);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(9999);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(hint.shown()).toBe(true);
    vi.advanceTimersByTime(6000);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(60000);
    expect(hint.shown()).toBe(false);
    hint.destroy();
  });

  it('[D5] postpones the second showing by activity while hidden', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(15000);
    hint.activity();
    vi.advanceTimersByTime(9999);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(hint.shown()).toBe(true);
    hint.destroy();
  });

  it('[D5] keeps showing on activity while shown', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2500);
    hint.activity();
    expect(hint.shown()).toBe(true);
    vi.advanceTimersByTime(5999);
    expect(hint.shown()).toBe(true);
    hint.destroy();
  });

  it('[D5] arms no timer on activity after destroy', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(8500);
    hint.destroy();
    hint.activity();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('[D5] never shows again after the first choice', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2500);
    hint.chosen();
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(60000);
    expect(hint.shown()).toBe(false);
    hint.destroy();
  });

  it('[D5] hides and cancels timers when the chain leaves the view', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2500);
    hint.inView(false);
    expect(hint.shown()).toBe(false);
    vi.advanceTimersByTime(60000);
    expect(hint.shown()).toBe(false);
    hint.destroy();
  });

  it('[D5] keeps the 6 s hide when the chain is reported in view again while shown', () => {
    const hint = new ChainHint();
    hint.inView(true);
    vi.advanceTimersByTime(2500);
    expect(hint.shown()).toBe(true);
    hint.inView(true);
    vi.advanceTimersByTime(6000);
    expect(hint.shown()).toBe(false);
    hint.destroy();
  });
});
