import { create } from 'zustand';
import { ICacheAlgorithm } from '../lib/cache/core/ICacheAlgorithm';
import { LRUCache } from '../lib/cache/algorithms/LRU';
import { SimulationEngine } from '../lib/simulation/SimulationEngine';
import { WorkerManager } from '../lib/workers/WorkerManager';
import { CacheStats, StatisticsCollector } from '../lib/cache/core/StatisticsCollector';
import { TrafficProfiles, TrafficProfileConfig } from '../lib/simulation/types';
import { FIFOCache } from '../lib/cache/algorithms/FIFO';
import { LFUCache } from '../lib/cache/algorithms/LFU';
import { MRUCache } from '../lib/cache/algorithms/MRU';
import { RandomCache } from '../lib/cache/algorithms/Random';
import { ClockCache } from '../lib/cache/algorithms/Clock';

export type AlgorithmType = 'LRU' | 'FIFO' | 'LFU' | 'MRU' | 'Random' | 'Clock';

export interface CacheState {
  algorithm: AlgorithmType;
  capacity: number;
  entries: [string, string][];
  stats: CacheStats;
  
  workerCount: number;
  opsPerSecond: number;
  trafficProfile: TrafficProfileConfig;
  
  isRunning: boolean;
  
  // Actions
  setAlgorithm: (alg: AlgorithmType) => void;
  setCapacity: (cap: number) => void;
  setWorkerCount: (count: number) => void;
  setOpsPerSecond: (ops: number) => void;
  setTrafficProfile: (profile: TrafficProfileConfig) => void;
  startSimulation: () => void;
  stopSimulation: () => void;
  clearCache: () => void;
  
  // Internal sync
  syncState: () => void;
}

// Ensure the interface used here expects a stats object
interface ICacheWithStats extends ICacheAlgorithm<string, string> {
  stats: StatisticsCollector;
}

// Global instances for framework-independent logic
let currentCache: ICacheWithStats = new LRUCache<string, string>(10) as ICacheWithStats;
const simulationEngine = new SimulationEngine(currentCache);
export const workerManager = new WorkerManager();

export const useCacheStore = create<CacheState>((set, get) => {
  // Setup worker listener
  workerManager.setOperationCallback((op) => {
    simulationEngine.processOperation(op);
  });

  return {
    algorithm: 'LRU',
    capacity: 10,
    entries: [],
    stats: { hits: 0, misses: 0, evictions: 0, insertions: 0 },
    
    workerCount: 1,
    opsPerSecond: 10,
    trafficProfile: TrafficProfiles['Balanced'],
    
    isRunning: false,

    setAlgorithm: (alg: AlgorithmType) => {
      const cap = get().capacity;
      switch(alg) {
        case 'LRU': currentCache = new LRUCache(cap) as ICacheWithStats; break;
        case 'FIFO': currentCache = new FIFOCache(cap) as ICacheWithStats; break;
        case 'LFU': currentCache = new LFUCache(cap) as ICacheWithStats; break;
        case 'MRU': currentCache = new MRUCache(cap) as ICacheWithStats; break;
        case 'Random': currentCache = new RandomCache(cap) as ICacheWithStats; break;
        case 'Clock': currentCache = new ClockCache(cap) as ICacheWithStats; break;
      }
      simulationEngine.setCache(currentCache);
      set({ algorithm: alg });
      get().syncState();
    },

    setCapacity: (cap: number) => {
      const alg = get().algorithm;
      switch(alg) {
        case 'LRU': currentCache = new LRUCache(cap) as ICacheWithStats; break;
        case 'FIFO': currentCache = new FIFOCache(cap) as ICacheWithStats; break;
        case 'LFU': currentCache = new LFUCache(cap) as ICacheWithStats; break;
        case 'MRU': currentCache = new MRUCache(cap) as ICacheWithStats; break;
        case 'Random': currentCache = new RandomCache(cap) as ICacheWithStats; break;
        case 'Clock': currentCache = new ClockCache(cap) as ICacheWithStats; break;
      }
      simulationEngine.setCache(currentCache);
      set({ capacity: cap });
      get().syncState();
    },

    setWorkerCount: (count: number) => {
      workerManager.setWorkerCount(count);
      set({ workerCount: count });
    },

    setOpsPerSecond: (ops: number) => {
      workerManager.setOpsPerSecond(ops);
      set({ opsPerSecond: ops });
    },

    setTrafficProfile: (profile: TrafficProfileConfig) => {
      workerManager.setTrafficProfile(profile);
      set({ trafficProfile: profile });
    },

    startSimulation: () => {
      simulationEngine.start();
      workerManager.startAll();
      set({ isRunning: true });
    },

    stopSimulation: () => {
      simulationEngine.stop();
      workerManager.stopAll();
      set({ isRunning: false });
    },

    clearCache: () => {
      currentCache.clear();
      get().syncState();
    },

    syncState: () => {
      set({
        entries: currentCache.entries(),
        stats: { ...currentCache.stats.stats }
      });
    }
  };
});
