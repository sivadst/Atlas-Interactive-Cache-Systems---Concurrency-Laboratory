'use client';

import { useState } from 'react';
import { ICacheAlgorithm } from '@/lib/cache/core/ICacheAlgorithm';
import { LRUCache } from '@/lib/cache/algorithms/LRU';
import { FIFOCache } from '@/lib/cache/algorithms/FIFO';
import { LFUCache } from '@/lib/cache/algorithms/LFU';
import { motion, AnimatePresence } from 'framer-motion';

export function EducationalMode() {
  const [cache, setCache] = useState<ICacheAlgorithm<string, string>>(new LRUCache(5));
  const [algorithm, setAlgorithm] = useState<string>('LRU');
  const [explanation, setExplanation] = useState<string>("Welcome to Educational Mode. Select an algorithm and perform operations to see how it behaves.");
  const [entries, setEntries] = useState<[string, string][]>([]);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  
  const [inputKey, setInputKey] = useState('');
  const [inputValue, setInputValue] = useState('');

  const sync = () => {
    setEntries(cache.entries());
  };

  const handleAlgorithmChange = (alg: string) => {
    let newCache;
    switch(alg) {
      case 'LRU': newCache = new LRUCache<string, string>(5); break;
      case 'FIFO': newCache = new FIFOCache<string, string>(5); break;
      case 'LFU': newCache = new LFUCache<string, string>(5); break;
      default: newCache = new LRUCache<string, string>(5);
    }
    setCache(newCache);
    setAlgorithm(alg);
    setExplanation(`Switched to ${alg}. Cache cleared.`);
    setEntries([]);
    setHighlightKey(null);
  };

  const handleGet = () => {
    if (!inputKey) return;
    const val = cache.get(inputKey);
    if (val !== undefined) {
      setExplanation(`GET '${inputKey}': HIT. Returned '${val}'. ${algorithm === 'LRU' ? 'Moved to front (most recently used).' : ''}`);
    } else {
      setExplanation(`GET '${inputKey}': MISS. Key not found in cache.`);
    }
    setHighlightKey(inputKey);
    sync();
  };

  const handlePut = () => {
    if (!inputKey || !inputValue) return;
    
    const sizeBefore = cache.size;
    const exists = cache.get(inputKey) !== undefined; // triggers a get
    
    // We recreate put logic explanation conceptually
    cache.put(inputKey, inputValue);
    const sizeAfter = cache.size;
    
    if (exists) {
      setExplanation(`PUT '${inputKey}': Updated existing key with '${inputValue}'.`);
    } else if (sizeBefore === cache.capacity && sizeAfter === cache.capacity) {
      setExplanation(`PUT '${inputKey}': Cache full. Evicted a node based on ${algorithm} policy, and inserted new key.`);
    } else {
      setExplanation(`PUT '${inputKey}': Inserted '${inputValue}'.`);
    }
    
    setHighlightKey(inputKey);
    sync();
  };

  return (
    <div className="space-y-6">
      <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
        <h3 className="text-lg font-medium mb-4">Educational Mode Controls</h3>
        
        <div className="flex flex-wrap gap-4 mb-6">
          <select 
            value={algorithm}
            onChange={(e) => handleAlgorithmChange(e.target.value)}
            className="bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="LRU">LRU</option>
            <option value="FIFO">FIFO</option>
            <option value="LFU">LFU</option>
          </select>
          
          <input 
            type="text" 
            placeholder="Key" 
            value={inputKey}
            onChange={e => setInputKey(e.target.value)}
            className="bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input 
            type="text" 
            placeholder="Value (for PUT)" 
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          
          <button onClick={handleGet} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md font-medium text-sm border border-border">GET</button>
          <button onClick={handlePut} className="px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium text-sm">PUT</button>
        </div>

        <div className="p-4 bg-muted/50 rounded-lg border border-border">
          <p className="text-sm font-medium">Explanation: <span className="font-normal text-muted-foreground">{explanation}</span></p>
        </div>
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
        <h3 className="text-lg font-medium mb-4">Cache State Visualization (Capacity: 5)</h3>
        <div className="flex flex-wrap gap-4">
          <AnimatePresence mode="popLayout">
            {entries.map(([key, value]) => (
              <motion.div
                key={key}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  borderColor: highlightKey === key ? '#10B981' : '#3B82F6',
                  backgroundColor: highlightKey === key ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)'
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="border p-4 rounded-lg w-32 flex flex-col items-center shadow-sm border-primary/30 bg-primary/10"
              >
                <span className="text-xs text-muted-foreground font-mono truncate w-full text-center">{key}</span>
                <span className="font-mono text-sm mt-1 font-semibold truncate w-full text-center">{value}</span>
              </motion.div>
            ))}
            {Array.from({ length: Math.max(0, cache.capacity - entries.length) }).map((_, i) => (
              <motion.div
                key={`empty-${i}`}
                layout
                className="bg-muted/30 border border-dashed border-border p-4 rounded-lg w-32 h-[74px] flex items-center justify-center opacity-50"
              >
                <span className="text-xs text-muted-foreground">Empty</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
