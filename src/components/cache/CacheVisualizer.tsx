'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCacheStore } from '@/store/cacheStore';
import { useSimulationSync } from '@/store/useSimulationSync';

export function CacheVisualizer() {
  useSimulationSync(60);
  const entries = useCacheStore((state) => state.entries);
  const capacity = useCacheStore((state) => state.capacity);

  return (
    <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
      <h3 className="text-lg font-medium mb-4">Cache State Visualization</h3>
      
      <div className="flex flex-wrap gap-4">
        <AnimatePresence mode="popLayout">
          {entries.map(([key, value]) => (
            <motion.div
              key={key}
              layout
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-primary/10 border border-primary/30 p-4 rounded-lg w-32 flex flex-col items-center shadow-sm"
            >
              <span className="text-xs text-muted-foreground font-mono truncate w-full text-center" title={key}>
                {key}
              </span>
              <span className="font-mono text-sm mt-1 font-semibold truncate w-full text-center" title={value}>
                {value.substring(0, 8)}...
              </span>
            </motion.div>
          ))}
          {Array.from({ length: Math.max(0, capacity - entries.length) }).map((_, i) => (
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
  );
}
