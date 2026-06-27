import { describe, it, expect } from 'vitest';
import { LRUCache } from '../LRU';
import { FIFOCache } from '../FIFO';
import { LFUCache } from '../LFU';
import { MRUCache } from '../MRU';
import { RandomCache } from '../Random';
import { ClockCache } from '../Clock';

describe('Cache Algorithms', () => {
  describe('LRUCache', () => {
    it('evicts least recently used item', () => {
      const cache = new LRUCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      expect(cache.get('a')).toBe(1); // 'a' is now most recently used
      cache.put('c', 3); // should evict 'b'
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('c')).toBe(3);
      expect(cache.get('a')).toBe(1);
    });

    it('updates value and MRU status on put existing key', () => {
      const cache = new LRUCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('a', 10); // 'a' updated and becomes MRU
      cache.put('c', 3); // evicts 'b'
      expect(cache.get('a')).toBe(10);
      expect(cache.get('b')).toBeUndefined();
    });
  });

  describe('FIFOCache', () => {
    it('evicts first in item', () => {
      const cache = new FIFOCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.get('a'); // get should not change order
      cache.put('c', 3); // should evict 'a'
      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBe(2);
      expect(cache.get('c')).toBe(3);
    });
  });

  describe('LFUCache', () => {
    it('evicts least frequently used item', () => {
      const cache = new LFUCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.get('a'); // 'a' freq=2, 'b' freq=1
      cache.put('c', 3); // should evict 'b'
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('a')).toBe(1);
      expect(cache.get('c')).toBe(3);
    });
  });

  describe('MRUCache', () => {
    it('evicts most recently used item', () => {
      const cache = new MRUCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.get('a'); // 'a' is MRU
      cache.put('c', 3); // should evict 'a'
      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBe(2);
      expect(cache.get('c')).toBe(3);
    });
  });

  describe('RandomCache', () => {
    it('respects capacity limits', () => {
      const cache = new RandomCache<string, number>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3);
      expect(cache.size).toBe(2);
    });
  });

  describe('ClockCache', () => {
    it('evicts items according to clock algorithm', () => {
      const cache = new ClockCache<string, number>(2);
      cache.put('a', 1); // [a(1)]
      cache.put('b', 2); // [a(1), b(1)]
      cache.get('a'); // reference bit for a is 1
      cache.put('c', 3); // hand at 0 (a), sees a(1), changes to a(0), moves hand to 1 (b). Sees b(1), changes to b(0).
                         // Wait, when hand is 0, it sees a=1, changes a=0. hand=1, sees b=1, changes b=0.
                         // hand=0, sees a=0, replaces a with c. [c(1), b(0)]
      // Let's re-trace Clock:
      // put a: buffer=[a(1)], hand=0
      // put b: buffer=[a(1), b(1)], map=[a:0, b:1]
      // get a: a.ref=true
      // put c: hand=0. a.ref=true->false, hand=1. b.ref=true->false, hand=0. a.ref=false, replaces a with c.
      // So 'a' is evicted.
      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('c')).toBe(3);
      expect(cache.get('b')).toBe(2);
    });
  });

  describe('StatisticsCollector', () => {
    it('records hits and misses correctly', () => {
      const cache = new LRUCache<string, number>(2);
      cache.put('a', 1);
      cache.get('a'); // hit
      cache.get('b'); // miss
      expect(cache.stats.stats.hits).toBe(1);
      expect(cache.stats.stats.misses).toBe(1);
      expect(cache.stats.hitRate).toBe(0.5);
    });
  });
});
