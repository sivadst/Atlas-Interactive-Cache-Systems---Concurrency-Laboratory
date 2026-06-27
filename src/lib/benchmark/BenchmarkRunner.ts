import { ICacheAlgorithm } from '../cache/core/ICacheAlgorithm';
import { TrafficGenerator } from '../simulation/TrafficGenerator';
import { TrafficProfiles, TrafficProfileConfig } from '../simulation/types';
import { LRUCache } from '../cache/algorithms/LRU';
import { FIFOCache } from '../cache/algorithms/FIFO';
import { LFUCache } from '../cache/algorithms/LFU';
import { MRUCache } from '../cache/algorithms/MRU';
import { RandomCache } from '../cache/algorithms/Random';
import { ClockCache } from '../cache/algorithms/Clock';
import { StatisticsCollector } from '../cache/core/StatisticsCollector';

export interface BenchmarkResult {
  algorithm: string;
  opsPerSec: number;
  hitRate: number;
  memoryUsage: number; // simulated arbitrary unit or JS object count
  evictions: number;
  latencyMs: number;
}

interface ICacheWithStats extends ICacheAlgorithm<string, string> {
  stats: StatisticsCollector;
}

export class BenchmarkRunner {
  private config: TrafficProfileConfig;
  private capacity: number;
  private totalOps: number;

  constructor(profileName: keyof typeof TrafficProfiles = 'Balanced', capacity: number = 1000, totalOps: number = 100000) {
    this.config = TrafficProfiles[profileName];
    this.capacity = capacity;
    this.totalOps = totalOps;
  }

  public runBenchmark(): BenchmarkResult[] {
    const algorithms: { name: string, creator: () => ICacheWithStats }[] = [
      { name: 'LRU', creator: () => new LRUCache(this.capacity) as ICacheWithStats },
      { name: 'FIFO', creator: () => new FIFOCache(this.capacity) as ICacheWithStats },
      { name: 'LFU', creator: () => new LFUCache(this.capacity) as ICacheWithStats },
      { name: 'MRU', creator: () => new MRUCache(this.capacity) as ICacheWithStats },
      { name: 'Random', creator: () => new RandomCache(this.capacity) as ICacheWithStats },
      { name: 'Clock', creator: () => new ClockCache(this.capacity) as ICacheWithStats },
    ];

    const results: BenchmarkResult[] = [];

    // Pre-generate ops to make benchmark fair (remove generation overhead from measurement)
    const generator = new TrafficGenerator(this.config);
    const ops = [];
    for (let i = 0; i < this.totalOps; i++) {
      ops.push(generator.generateOperation(1));
    }

    for (const alg of algorithms) {
      const cache = alg.creator();
      
      const start = performance.now();
      
      for (const op of ops) {
        if (op.type === 'GET') {
          cache.get(op.key);
        } else {
          cache.put(op.key, op.value!);
        }
      }
      
      const end = performance.now();
      const elapsedMs = end - start;
      const opsPerSec = (this.totalOps / elapsedMs) * 1000;
      
      const totalRequests = cache.stats.stats.hits + cache.stats.stats.misses;
      const hitRate = totalRequests === 0 ? 0 : (cache.stats.stats.hits / totalRequests) * 100;

      results.push({
        algorithm: alg.name,
        opsPerSec: Number(opsPerSec.toFixed(0)),
        hitRate: Number(hitRate.toFixed(2)),
        evictions: cache.stats.stats.evictions,
        latencyMs: Number(elapsedMs.toFixed(2)),
        memoryUsage: cache.size // Simply items in cache
      });
    }

    return results;
  }
}
