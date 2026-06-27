import { ICacheAlgorithm } from '../cache/core/ICacheAlgorithm';
import { CacheOperation } from './types';

export class SimulationEngine {
  private cache: ICacheAlgorithm<string, string>;
  public isRunning: boolean = false;
  
  constructor(cache: ICacheAlgorithm<string, string>) {
    this.cache = cache;
  }

  public setCache(cache: ICacheAlgorithm<string, string>): void {
    this.cache = cache;
  }

  public processOperation(op: CacheOperation): void {
    if (!this.isRunning) return;

    switch (op.type) {
      case 'GET':
        this.cache.get(op.key);
        break;
      case 'PUT':
      case 'UPDATE':
        if (op.value) {
          this.cache.put(op.key, op.value);
        }
        break;
      case 'DELETE':
        this.cache.delete(op.key);
        break;
    }
  }

  public start(): void {
    this.isRunning = true;
  }

  public stop(): void {
    this.isRunning = false;
  }
}
