import { ICacheAlgorithm } from '../core/ICacheAlgorithm';
import { StatisticsCollector } from '../core/StatisticsCollector';

export class RandomCache<K, V> implements ICacheAlgorithm<K, V> {
  public readonly capacity: number;
  private map: Map<K, V>;
  private keys: K[];
  public stats: StatisticsCollector;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.map = new Map<K, V>();
    this.keys = [];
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
      const randomIndex = Math.floor(Math.random() * this.keys.length);
      const evictedKey = this.keys[randomIndex];
      
      this.map.delete(evictedKey);
      
      // Swap with last element and pop for O(1) removal from array
      const lastKey = this.keys[this.keys.length - 1];
      this.keys[randomIndex] = lastKey;
      this.keys.pop();
      
      this.stats.recordEviction();
    }

    this.map.set(key, value);
    this.keys.push(key);
    this.stats.recordInsertion();
  }

  public delete(key: K): void {
    if (this.map.has(key)) {
      this.map.delete(key);
      const index = this.keys.indexOf(key);
      if (index !== -1) {
        const lastKey = this.keys[this.keys.length - 1];
        this.keys[index] = lastKey;
        this.keys.pop();
      }
    }
  }

  public clear(): void {
    this.map.clear();
    this.keys = [];
    this.stats.reset();
  }

  public entries(): [K, V][] {
    const result: [K, V][] = [];
    for (const key of this.keys) {
      result.push([key, this.map.get(key) as V]);
    }
    return result;
  }
}
