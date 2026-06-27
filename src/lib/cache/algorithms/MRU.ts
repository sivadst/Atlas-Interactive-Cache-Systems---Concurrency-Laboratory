import { DoublyLinkedList, DoublyLinkedListNode } from '../../ds/DoublyLinkedList';
import { ICacheAlgorithm } from '../core/ICacheAlgorithm';
import { StatisticsCollector } from '../core/StatisticsCollector';

export class MRUCache<K, V> implements ICacheAlgorithm<K, V> {
  public readonly capacity: number;
  private list: DoublyLinkedList<K, V>;
  private map: Map<K, DoublyLinkedListNode<K, V>>;
  public stats: StatisticsCollector;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.list = new DoublyLinkedList<K, V>();
    this.map = new Map<K, DoublyLinkedListNode<K, V>>();
    this.stats = new StatisticsCollector();
  }

  public get size(): number {
    return this.map.size;
  }

  public get(key: K): V | undefined {
    const node = this.map.get(key);
    if (node) {
      this.list.remove(node);
      this.list.insertFront(node);
      this.stats.recordHit();
      return node.value;
    }
    this.stats.recordMiss();
    return undefined;
  }

  public put(key: K, value: V): void {
    if (this.capacity <= 0) return;

    const existingNode = this.map.get(key);
    if (existingNode) {
      existingNode.value = value;
      this.list.remove(existingNode);
      this.list.insertFront(existingNode);
      return;
    }

    if (this.map.size >= this.capacity) {
      // MRU eviction: remove the most recently used (which is at the front)
      const removedNode = this.list.removeFront();
      if (removedNode) {
        this.map.delete(removedNode.key);
        this.stats.recordEviction();
      }
    }

    const newNode = new DoublyLinkedListNode(key, value);
    this.list.insertFront(newNode);
    this.map.set(key, newNode);
    this.stats.recordInsertion();
  }

  public delete(key: K): void {
    const node = this.map.get(key);
    if (node) {
      this.list.remove(node);
      this.map.delete(key);
    }
  }

  public clear(): void {
    this.list.clear();
    this.map.clear();
    this.stats.reset();
  }

  public entries(): [K, V][] {
    const result: [K, V][] = [];
    let current = this.list.head;
    while (current) {
      result.push([current.key, current.value]);
      current = current.next;
    }
    return result;
  }
}
