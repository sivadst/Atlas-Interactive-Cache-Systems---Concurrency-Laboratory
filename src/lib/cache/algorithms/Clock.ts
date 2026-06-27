import { ICacheAlgorithm } from '../core/ICacheAlgorithm';
import { StatisticsCollector } from '../core/StatisticsCollector';

interface ClockNode<K, V> {
  key: K;
  value: V;
  referenceBit: boolean;
}

export class ClockCache<K, V> implements ICacheAlgorithm<K, V> {
  public readonly capacity: number;
  private map: Map<K, number>; // Maps key to index in circular buffer
  private buffer: ClockNode<K, V>[];
  private hand: number;
  public stats: StatisticsCollector;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.map = new Map<K, number>();
    this.buffer = [];
    this.hand = 0;
    this.stats = new StatisticsCollector();
  }

  public get size(): number {
    return this.map.size;
  }

  public get(key: K): V | undefined {
    const index = this.map.get(key);
    if (index !== undefined) {
      this.buffer[index].referenceBit = true;
      this.stats.recordHit();
      return this.buffer[index].value;
    }
    this.stats.recordMiss();
    return undefined;
  }

  public put(key: K, value: V): void {
    if (this.capacity <= 0) return;

    const index = this.map.get(key);
    if (index !== undefined) {
      this.buffer[index].value = value;
      this.buffer[index].referenceBit = true;
      return;
    }

    if (this.buffer.length < this.capacity) {
      // Just append
      this.buffer.push({ key, value, referenceBit: true });
      this.map.set(key, this.buffer.length - 1);
      this.stats.recordInsertion();
      return;
    }

    // Capacity reached, find a victim
    while (true) {
      if (this.buffer[this.hand].referenceBit) {
        // Clear reference bit and move hand
        this.buffer[this.hand].referenceBit = false;
        this.hand = (this.hand + 1) % this.capacity;
      } else {
        // Found a victim
        const victimKey = this.buffer[this.hand].key;
        this.map.delete(victimKey);
        this.stats.recordEviction();

        // Replace victim
        this.buffer[this.hand] = { key, value, referenceBit: true };
        this.map.set(key, this.hand);
        this.hand = (this.hand + 1) % this.capacity;
        this.stats.recordInsertion();
        break;
      }
    }
  }

  public delete(key: K): void {
    const index = this.map.get(key);
    if (index !== undefined) {
      this.map.delete(key);
      // We can't just remove from the array easily without messing up the circular buffer indices.
      // So we compact the array. This is O(N) but delete is rare in caches.
      this.buffer.splice(index, 1);
      
      // Rebuild map indices
      this.map.clear();
      for (let i = 0; i < this.buffer.length; i++) {
        this.map.set(this.buffer[i].key, i);
      }
      
      if (this.hand >= this.buffer.length) {
        this.hand = 0;
      }
    }
  }

  public clear(): void {
    this.map.clear();
    this.buffer = [];
    this.hand = 0;
    this.stats.reset();
  }

  public entries(): [K, V][] {
    return this.buffer.map(node => [node.key, node.value]);
  }
}
