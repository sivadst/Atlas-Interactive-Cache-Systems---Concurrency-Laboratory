'use client';

import { useCacheStore, AlgorithmType } from '@/store/cacheStore';
import { TrafficProfiles } from '@/lib/simulation/types';

export function SimulationControls() {
  const { 
    algorithm, setAlgorithm, 
    capacity, setCapacity, 
    workerCount, setWorkerCount,
    opsPerSecond, setOpsPerSecond,
    trafficProfile, setTrafficProfile,
    isRunning, startSimulation, stopSimulation, clearCache 
  } = useCacheStore();

  return (
    <div className="bg-card p-6 rounded-xl border border-border shadow-sm mb-8 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Control Panel</h3>
        <div className="flex gap-2">
          {isRunning ? (
            <button 
              onClick={stopSimulation}
              className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md font-medium text-sm hover:bg-destructive/90"
            >
              Stop Simulation
            </button>
          ) : (
            <button 
              onClick={startSimulation}
              className="px-4 py-2 bg-emerald-600 text-white rounded-md font-medium text-sm hover:bg-emerald-700"
            >
              Start Simulation
            </button>
          )}
          <button 
            onClick={clearCache}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md font-medium text-sm hover:bg-secondary/80 border border-border"
          >
            Clear Cache
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Algorithm</label>
          <select 
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
            className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={isRunning}
          >
            <option value="LRU">Least Recently Used (LRU)</option>
            <option value="LFU">Least Frequently Used (LFU)</option>
            <option value="FIFO">First In First Out (FIFO)</option>
            <option value="MRU">Most Recently Used (MRU)</option>
            <option value="Random">Random Replacement</option>
            <option value="Clock">Clock Algorithm</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Capacity ({capacity})</label>
          <input 
            type="range" 
            min="5" max="50" step="5"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="w-full"
            disabled={isRunning}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Traffic Profile</label>
          <select 
            value={trafficProfile.profile}
            onChange={(e) => setTrafficProfile(TrafficProfiles[e.target.value as keyof typeof TrafficProfiles])}
            className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {Object.keys(TrafficProfiles).map(profile => (
              <option key={profile} value={profile}>{profile}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Workers ({workerCount})</label>
          <input 
            type="range" 
            min="1" max="50" step="1"
            value={workerCount}
            onChange={(e) => setWorkerCount(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Ops / Second ({opsPerSecond})</label>
          <input 
            type="range" 
            min="1" max="100" step="1"
            value={opsPerSecond}
            onChange={(e) => setOpsPerSecond(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
