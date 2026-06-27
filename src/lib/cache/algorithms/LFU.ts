import { DoublyLinkedList, DoublyLinkedListNode } from '../../ds/DoublyLinkedList';
import { ICacheAlgorithm } from '../core/ICacheAlgorithm';
import { StatisticsCollector } from '../core/StatisticsCollector';

export class LFUNode<K, V> extends DoublyLinkedListNode<K, V> {
  public frequency: number = 1;
}

export class LFUCache<K, V> implements ICacheAlgorithm<K, V> {
  public readonly capacity: number;
  private map: Map<K, LFUNode<K, V>>;
  private frequencyMap: Map<number, DoublyLinkedList<K, V>>;
  private minFrequency: number = 0;
  public stats: StatisticsCollector;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.map = new Map<K, LFUNode<K, V>>();
    this.frequencyMap = new Map<number, DoublyLinkedList<K, V>>();
    this.stats = new StatisticsCollector();
  }

  public get size(): number {
    return this.map.size;
  }

  public get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) {
      this.stats.recordMiss();
      return undefined;
    }
    
    this.updateNodeFrequency(node);
    this.stats.recordHit();
    return node.value;
  }

  public put(key: K, value: V): void {
    if (this.capacity <= 0) return;

    const existingNode = this.map.get(key);
    if (existingNode) {
      existingNode.value = value;
      this.updateNodeFrequency(existingNode);
      return;
    }

    if (this.map.size >= this.capacity) {
      const minFreqList = this.frequencyMap.get(this.minFrequency);
      if (minFreqList) {
        const evictedNode = minFreqList.removeBack();
        if (evictedNode) {
          this.map.delete(evictedNode.key);
          this.stats.recordEviction();
        }
      }
    }

    const newNode = new LFUNode(key, value);
    this.map.set(key, newNode);
    this.minFrequency = 1;
    
    let list = this.frequencyMap.get(1);
    if (!list) {
      list = new DoublyLinkedList<K, V>();
      this.frequencyMap.set(1, list);
    }
    list.insertFront(newNode);
    this.stats.recordInsertion();
  }

  private updateNodeFrequency(node: LFUNode<K, V>): void {
    const freq = node.frequency;
    const list = this.frequencyMap.get(freq);
    if (list) {
      list.remove(node);
      if (list.size === 0 && this.minFrequency === freq) {
        this.minFrequency++;
      }
    }

    node.frequency++;
    let newList = this.frequencyMap.get(node.frequency);
    if (!newList) {
      newList = new DoublyLinkedList<K, V>();
      this.frequencyMap.set(node.frequency, newList);
    }
    newList.insertFront(node);
  }

  public delete(key: K): void {
    const node = this.map.get(key);
    if (node) {
      const list = this.frequencyMap.get(node.frequency);
      if (list) {
        list.remove(node);
      }
      this.map.delete(key);
    }
  }

  public clear(): void {
    this.map.clear();
    this.frequencyMap.clear();
    this.minFrequency = 0;
    this.stats.reset();
  }

  public entries(): [K, V][] {
    const result: [K, V][] = [];
    const sortedFrequencies = Array.from(this.frequencyMap.keys()).sort((a, b) => b - a);
    
    for (const freq of sortedFrequencies) {
      const list = this.frequencyMap.get(freq);
      if (list) {
        let current = list.head;
        while (current) {
          result.push([current.key, current.value]);
          current = current.next;
        }
      }
    }
    
    return result;
  }
}
