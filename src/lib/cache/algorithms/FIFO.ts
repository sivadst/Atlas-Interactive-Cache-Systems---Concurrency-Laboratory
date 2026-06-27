import { ICacheAlgorithm } from '../core/ICacheAlgorithm';
import { StatisticsCollector } from '../core/StatisticsCollector';

export class FIFOCache<K, V> implements ICacheAlgorithm<K, V> {
  public readonly capacity: number;
  private map: Map<K, V>;
  private queue: K[];
  public stats: StatisticsCollector;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.map = new Map<K, V>();
    this.queue = [];
    this.stats = new StatisticsCollector();
  }

  public get size(): number {
    return this.map.size;
  }

  public get(key: K): V | undefined {
    const value = this.map.get(key);
    if (value !== undefined) {
      this.stats.recordHit();
      return value;
    }
    this.stats.recordMiss();
    return undefined;
  }

  public put(key: K, value: V): void {
    if (this.capacity <= 0) return;

    if (this.map.has(key)) {
      this.map.set(key, value);
      return;
    }

    if (this.map.size >= this.capacity) {
      const removedKey = this.queue.shift();
      if (removedKey !== undefined) {
        this.map.delete(removedKey);
        this.stats.recordEviction();
      }
    }

    this.map.set(key, value);
    this.queue.push(key);
    this.stats.recordInsertion();
  }

  public delete(key: K): void {
    if (this.map.has(key)) {
      this.map.delete(key);
      this.queue = this.queue.filter((k) => k !== key);
    }
  }

  public clear(): void {
    this.map.clear();
    this.queue = [];
    this.stats.reset();
  }

  public entries(): [K, V][] {
    const result: [K, V][] = [];
    for (const key of this.queue) {
      result.push([key, this.map.get(key) as V]);
    }
    return result;
  }
}
