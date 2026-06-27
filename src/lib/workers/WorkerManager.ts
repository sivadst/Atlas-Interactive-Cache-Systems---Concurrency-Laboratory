import { CacheOperation, TrafficProfileConfig, TrafficProfiles } from '../simulation/types';

export class WorkerManager {
  private workers: Worker[] = [];
  private workerCount: number = 0;
  private onOperationCallback: ((op: CacheOperation) => void) | null = null;
  private currentProfile: TrafficProfileConfig = TrafficProfiles['Balanced'];
  private currentOpsPerSecond: number = 10;

  constructor() {}

  public setOperationCallback(cb: (op: CacheOperation) => void): void {
    this.onOperationCallback = cb;
  }

  public setWorkerCount(count: number): void {
    if (count < 0 || count > 50) return;

    if (count > this.workerCount) {
      // Add workers
      for (let i = this.workerCount; i < count; i++) {
        const worker = new Worker(new URL('./traffic.worker.ts', import.meta.url), {
          type: 'module',
        });
        
        worker.onmessage = (e) => {
          if (e.data.type === 'OPERATION' && this.onOperationCallback) {
            this.onOperationCallback(e.data.payload);
          }
        };

        worker.postMessage({
          type: 'INIT',
          payload: {
            workerId: i + 1,
            profile: this.currentProfile,
            opsPerSecond: this.currentOpsPerSecond
          }
        });

        this.workers.push(worker);
      }
    } else if (count < this.workerCount) {
      // Remove workers
      for (let i = this.workerCount - 1; i >= count; i--) {
        this.workers[i].postMessage({ type: 'STOP' });
        this.workers[i].terminate();
        this.workers.pop();
      }
    }

    this.workerCount = count;
  }

  public startAll(): void {
    this.workers.forEach(worker => worker.postMessage({ type: 'START' }));
  }

  public stopAll(): void {
    this.workers.forEach(worker => worker.postMessage({ type: 'STOP' }));
  }

  public setTrafficProfile(profile: TrafficProfileConfig): void {
    this.currentProfile = profile;
    this.workers.forEach(worker => worker.postMessage({ 
      type: 'SET_PROFILE', 
      payload: { profile } 
    }));
  }

  public setOpsPerSecond(ops: number): void {
    this.currentOpsPerSecond = ops;
    this.workers.forEach(worker => worker.postMessage({ 
      type: 'SET_RATE', 
      payload: { opsPerSecond: ops } 
    }));
  }

  public terminateAll(): void {
    this.workers.forEach(worker => worker.terminate());
    this.workers = [];
    this.workerCount = 0;
  }
}
