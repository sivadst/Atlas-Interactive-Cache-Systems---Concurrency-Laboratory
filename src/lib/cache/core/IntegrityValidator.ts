import { DoublyLinkedListNode } from '../../ds/DoublyLinkedList';

export class IntegrityValidator {
  public static validateDoublyLinkedList<K, V>(
    head: DoublyLinkedListNode<K, V> | null,
    tail: DoublyLinkedListNode<K, V> | null,
    expectedSize: number
  ): boolean {
    if (expectedSize === 0) {
      return head === null && tail === null;
    }

    if (!head || !tail) return false;
    if (head.prev !== null) return false;
    if (tail.next !== null) return false;

    let count = 0;
    let current: DoublyLinkedListNode<K, V> | null = head;
    while (current !== null) {
      count++;
      if (current.next !== null && current.next.prev !== current) {
        return false;
      }
      current = current.next;
    }

    return count === expectedSize;
  }
}
