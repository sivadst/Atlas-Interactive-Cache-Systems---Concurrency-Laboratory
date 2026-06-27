export class DoublyLinkedListNode<K, V> {
  public key: K;
  public value: V;
  public prev: DoublyLinkedListNode<K, V> | null = null;
  public next: DoublyLinkedListNode<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class DoublyLinkedList<K, V> {
  public head: DoublyLinkedListNode<K, V> | null = null;
  public tail: DoublyLinkedListNode<K, V> | null = null;
  public size: number = 0;

  public insertFront(node: DoublyLinkedListNode<K, V>): void {
    if (this.head === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.size++;
  }

  public insertBack(node: DoublyLinkedListNode<K, V>): void {
    if (this.tail === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
  }

  public remove(node: DoublyLinkedListNode<K, V>): void {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }

    node.prev = null;
    node.next = null;
    this.size--;
  }

  public removeBack(): DoublyLinkedListNode<K, V> | null {
    if (this.tail === null) return null;
    const node = this.tail;
    this.remove(node);
    return node;
  }

  public removeFront(): DoublyLinkedListNode<K, V> | null {
    if (this.head === null) return null;
    const node = this.head;
    this.remove(node);
    return node;
  }

  public clear(): void {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }
}
