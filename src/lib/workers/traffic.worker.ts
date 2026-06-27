import { TrafficGenerator } from '../simulation/TrafficGenerator';
import { TrafficProfileConfig, TrafficProfiles } from '../simulation/types';

let generator: TrafficGenerator | null = null;
let intervalId: NodeJS.Timeout | null = null;
let currentWorkerId: number = 0;
let opsPerSecond: number = 10;

self.onmessage = (e: MessageEvent) => {
  const { type, payload } = e.data;

  switch (type) {
    case 'INIT':
      currentWorkerId = payload.workerId;
      const config: TrafficProfileConfig = payload.profile || TrafficProfiles['Balanced'];
      generator = new TrafficGenerator(config);
      opsPerSecond = payload.opsPerSecond || 10;
      break;

    case 'START':
      if (intervalId) clearInterval(intervalId);
      const msPerOp = 1000 / opsPerSecond;
      intervalId = setInterval(() => {
        if (generator) {
          const op = generator.generateOperation(currentWorkerId);
          self.postMessage({ type: 'OPERATION', payload: op });
        }
      }, msPerOp);
      break;

    case 'STOP':
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      break;

    case 'SET_RATE':
      opsPerSecond = payload.opsPerSecond;
      if (intervalId) {
        clearInterval(intervalId);
        const msPerOp = 1000 / opsPerSecond;
        intervalId = setInterval(() => {
          if (generator) {
            const op = generator.generateOperation(currentWorkerId);
            self.postMessage({ type: 'OPERATION', payload: op });
          }
        }, msPerOp);
      }
      break;

    case 'SET_PROFILE':
      generator = new TrafficGenerator(payload.profile);
      break;
  }
};
