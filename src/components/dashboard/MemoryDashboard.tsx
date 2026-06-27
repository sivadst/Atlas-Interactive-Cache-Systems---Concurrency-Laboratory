'use client';

import { useCacheStore } from '@/store/cacheStore';
import { useSimulationSync } from '@/store/useSimulationSync';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useEffect, useState } from 'react';

export function MemoryDashboard() {
  useSimulationSync(2); // Sync slower for charts to avoid jitter
  const stats = useCacheStore((state) => state.stats);
  const isRunning = useCacheStore((state) => state.isRunning);
  
  const [history, setHistory] = useState<{time: string, hitRate: number, ops: number}[]>([]);

  useEffect(() => {
    if (!isRunning) return;
    
    const interval = setInterval(() => {
      setHistory(prev => {
        const total = stats.hits + stats.misses;
        const hitRate = total === 0 ? 0 : (stats.hits / total) * 100;
        
        const newEntry = {
          time: new Date().toLocaleTimeString([], { hour12: false }),
          hitRate: Number(hitRate.toFixed(2)),
          ops: stats.hits + stats.misses + stats.insertions + stats.evictions
        };
        
        const newHistory = [...prev, newEntry];
        if (newHistory.length > 20) newHistory.shift();
        return newHistory;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isRunning, stats]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <StatCard title="Hits" value={stats.hits} color="text-emerald-500" />
      <StatCard title="Misses" value={stats.misses} color="text-red-500" />
      <StatCard title="Evictions" value={stats.evictions} color="text-amber-500" />
      <StatCard title="Insertions" value={stats.insertions} color="text-blue-500" />
      
      <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-card p-4 rounded-xl border border-border mt-4">
        <h3 className="text-sm font-medium mb-4 text-muted-foreground">Hit Rate Over Time (%)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="time" stroke="#71717A" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#71717A" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }}
                itemStyle={{ color: '#E4E4E7' }}
              />
              <Line 
                type="monotone" 
                dataKey="hitRate" 
                stroke="#10B981" 
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string, value: number | string, color: string }) {
  return (
    <div className="bg-card p-4 rounded-xl border border-border flex flex-col justify-between">
      <span className="text-sm text-muted-foreground">{title}</span>
      <span className={`text-2xl font-bold mt-2 ${color}`}>{value}</span>
    </div>
  );
}
