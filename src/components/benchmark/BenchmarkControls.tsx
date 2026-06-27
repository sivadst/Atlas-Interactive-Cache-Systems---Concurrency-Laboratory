'use client';

import { useState } from 'react';
import { TrafficProfiles } from '@/lib/simulation/types';
import { BenchmarkRunner, BenchmarkResult } from '@/lib/benchmark/BenchmarkRunner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

export function BenchmarkControls() {
  const [profile, setProfile] = useState<keyof typeof TrafficProfiles>('Balanced');
  const [capacity, setCapacity] = useState<number>(1000);
  const [totalOps, setTotalOps] = useState<number>(50000);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<BenchmarkResult[] | null>(null);

  const runBenchmark = async () => {
    setIsRunning(true);
    setResults(null);
    
    // Slight timeout to let React render the loading state
    setTimeout(() => {
      const runner = new BenchmarkRunner(profile, capacity, totalOps);
      const res = runner.runBenchmark();
      setResults(res);
      setIsRunning(false);
    }, 100);
  };

  return (
    <div className="space-y-6">
      <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
        <h3 className="text-lg font-medium mb-4">Benchmark Settings</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Traffic Profile</label>
            <select 
              value={profile}
              onChange={(e) => setProfile(e.target.value as keyof typeof TrafficProfiles)}
              className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={isRunning}
            >
              {Object.keys(TrafficProfiles).map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Capacity ({capacity})</label>
            <input 
              type="range" min="100" max="10000" step="100"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full"
              disabled={isRunning}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Total Operations ({totalOps.toLocaleString()})</label>
            <input 
              type="range" min="10000" max="500000" step="10000"
              value={totalOps}
              onChange={(e) => setTotalOps(Number(e.target.value))}
              className="w-full"
              disabled={isRunning}
            />
          </div>
        </div>

        <button 
          onClick={runBenchmark}
          disabled={isRunning}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium text-sm hover:bg-primary/90 disabled:opacity-50"
        >
          {isRunning ? 'Running...' : 'Run Benchmark'}
        </button>
      </div>

      {results && (
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <h3 className="text-lg font-medium mb-6">Results</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-80">
              <h4 className="text-sm font-medium text-muted-foreground mb-4 text-center">Hit Rate (%)</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                  <XAxis dataKey="algorithm" stroke="#71717A" />
                  <YAxis domain={[0, 100]} stroke="#71717A" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }} />
                  <Bar dataKey="hitRate" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-80">
              <h4 className="text-sm font-medium text-muted-foreground mb-4 text-center">Throughput (Ops/sec)</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                  <XAxis dataKey="algorithm" stroke="#71717A" />
                  <YAxis stroke="#71717A" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }} />
                  <Bar dataKey="opsPerSec" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="h-80 col-span-1 lg:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground mb-4 text-center">Evictions</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                  <XAxis dataKey="algorithm" stroke="#71717A" />
                  <YAxis stroke="#71717A" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }} />
                  <Bar dataKey="evictions" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
