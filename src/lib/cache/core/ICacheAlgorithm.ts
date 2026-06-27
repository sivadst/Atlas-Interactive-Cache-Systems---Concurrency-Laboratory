export interface ICacheAlgorithm<K, V> {
  capacity: number;
  size: number;
  get(key: K): V | undefined;
  put(key: K, value: V): void;
  delete(key: K): void;
  clear(): void;
  entries(): [K, V][];
}
