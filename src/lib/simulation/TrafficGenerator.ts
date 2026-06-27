import { CacheOperation, TrafficProfileConfig } from './types';

export class TrafficGenerator {
  private config: TrafficProfileConfig;
  private seqIndex: number = 0;
  
  constructor(config: TrafficProfileConfig) {
    this.config = config;
  }

  public generateOperation(workerId: number): CacheOperation {
    const isRead = Math.random() < this.config.readRatio;
    const type = isRead ? 'GET' : 'PUT';
    
    let key = '';
    
    switch (this.config.profile) {
      case 'Sequential':
        key = `key_${this.seqIndex % this.config.keySpace}`;
        this.seqIndex++;
        break;
      case 'Hot Keys':
        // 80% of traffic goes to 20% of keys
        if (Math.random() < 0.8) {
          const hotKeySpace = Math.max(1, Math.floor(this.config.keySpace * 0.2));
          key = `key_${Math.floor(Math.random() * hotKeySpace)}`;
        } else {
          key = `key_${Math.floor(Math.random() * this.config.keySpace)}`;
        }
        break;
      case 'Zipf':
        // A simple approximation for Zipf distribution
        const rank = Math.floor(Math.pow(Math.random(), -1) % this.config.keySpace);
        key = `key_${rank}`;
        break;
      default:
        key = `key_${Math.floor(Math.random() * this.config.keySpace)}`;
    }

    return {
      id: crypto.randomUUID(),
      type,
      key,
      value: isRead ? undefined : `val_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      timestamp: Date.now(),
      workerId
    };
  }
}
