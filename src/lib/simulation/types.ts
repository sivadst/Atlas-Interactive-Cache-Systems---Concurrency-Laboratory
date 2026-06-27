export type OperationType = 'GET' | 'PUT' | 'UPDATE' | 'DELETE';

export interface CacheOperation {
  id: string;
  type: OperationType;
  key: string;
  value?: string;
  timestamp: number;
  workerId?: number;
}

export type TrafficProfileType = 'Balanced' | 'Read Heavy' | 'Write Heavy' | 'Burst' | 'Random' | 'Sequential' | 'Zipf' | 'Hot Keys';

export interface TrafficProfileConfig {
  profile: TrafficProfileType;
  readRatio: number; // 0.0 to 1.0
  keySpace: number;  // total number of possible keys
}

export const TrafficProfiles: Record<TrafficProfileType, TrafficProfileConfig> = {
  'Balanced': { profile: 'Balanced', readRatio: 0.5, keySpace: 1000 },
  'Read Heavy': { profile: 'Read Heavy', readRatio: 0.9, keySpace: 1000 },
  'Write Heavy': { profile: 'Write Heavy', readRatio: 0.1, keySpace: 1000 },
  'Burst': { profile: 'Burst', readRatio: 0.5, keySpace: 500 },
  'Random': { profile: 'Random', readRatio: 0.5, keySpace: 10000 },
  'Sequential': { profile: 'Sequential', readRatio: 0.5, keySpace: 1000 },
  'Zipf': { profile: 'Zipf', readRatio: 0.8, keySpace: 1000 },
  'Hot Keys': { profile: 'Hot Keys', readRatio: 0.8, keySpace: 1000 },
};
