import { describe, it, expect } from 'vitest';
import { SimulationEngine } from '../SimulationEngine';
import { LRUCache } from '../../cache/algorithms/LRU';
import { TrafficGenerator } from '../TrafficGenerator';
import { TrafficProfiles } from '../types';

describe('SimulationEngine', () => {
  it('should process GET and PUT operations correctly', () => {
    const cache = new LRUCache<string, string>(2);
    const engine = new SimulationEngine(cache);
    
    engine.start();
    
    engine.processOperation({
      id: '1',
      type: 'PUT',
      key: 'a',
      value: 'val_a',
      timestamp: Date.now()
    });
    
    expect(cache.get('a')).toBe('val_a');
    
    // We already manually hit cache above, stats.hits is 1
    cache.stats.reset();
    
    engine.processOperation({
      id: '2',
      type: 'GET',
      key: 'a',
      timestamp: Date.now()
    });
    
    expect(cache.stats.stats.hits).toBe(1);
    
    cache.stats.reset();
    
    engine.processOperation({
      id: '3',
      type: 'GET',
      key: 'a',
      timestamp: Date.now()
    });
    expect(cache.stats.stats.hits).toBe(1);
    
    engine.processOperation({
      id: '4',
      type: 'DELETE',
      key: 'a',
      timestamp: Date.now()
    });
    
    expect(cache.get('a')).toBeUndefined();
  });

  it('should not process operations if stopped', () => {
    const cache = new LRUCache<string, string>(2);
    const engine = new SimulationEngine(cache);
    
    engine.processOperation({
      id: '1',
      type: 'PUT',
      key: 'a',
      value: 'val_a',
      timestamp: Date.now()
    });
    
    expect(cache.get('a')).toBeUndefined();
  });
});

describe('TrafficGenerator', () => {
  it('should generate read-heavy traffic', () => {
    const gen = new TrafficGenerator(TrafficProfiles['Read Heavy']); // 90% read
    let reads = 0;
    for(let i=0; i<100; i++) {
      const op = gen.generateOperation(1);
      if(op.type === 'GET') reads++;
    }
    expect(reads).toBeGreaterThan(50);
  });
});
