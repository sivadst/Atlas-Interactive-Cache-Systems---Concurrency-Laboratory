import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { WorkerManager } from '../WorkerManager';

// Mock Worker globally for Vitest
class MockWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  postMessage = vi.fn((msg) => {
    if (msg.type === 'START') {
      // Simulate sending a message back
      if (this.onmessage) {
        this.onmessage({
          data: {
            type: 'OPERATION',
            payload: { id: '1', type: 'GET', key: 'test', timestamp: Date.now() }
          }
        } as MessageEvent);
      }
    }
  });
  terminate = vi.fn();
}

describe('WorkerManager', () => {
  let OriginalWorker: typeof Worker;

  beforeEach(() => {
    OriginalWorker = global.Worker;
    global.Worker = MockWorker as unknown as typeof Worker;
  });

  afterEach(() => {
    global.Worker = OriginalWorker;
  });

  it('creates and manages workers', () => {
    const manager = new WorkerManager();
    manager.setWorkerCount(5);
    
    // Internal state check implicitly through next actions
    manager.startAll();
    manager.setWorkerCount(2); // Should terminate 3
    manager.terminateAll();
  });

  it('receives operations from workers', () => {
    const manager = new WorkerManager();
    const callback = vi.fn();
    manager.setOperationCallback(callback);
    
    manager.setWorkerCount(1);
    manager.startAll(); // Our mock immediately posts an OPERATION message back on START
    
    expect(callback).toHaveBeenCalledWith(expect.objectContaining({
      type: 'GET',
      key: 'test'
    }));
  });
});
