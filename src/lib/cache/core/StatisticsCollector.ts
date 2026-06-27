export interface CacheStats {
  hits: number;
  misses: number;
  evictions: number;
  insertions: number;
}

export class StatisticsCollector {
  public stats: CacheStats = {
    hits: 0,
    misses: 0,
    evictions: 0,
    insertions: 0,
  };

  public recordHit(): void {
    this.stats.hits++;
  }

  public recordMiss(): void {
    this.stats.misses++;
  }

  public recordEviction(): void {
    this.stats.evictions++;
  }

  public recordInsertion(): void {
    this.stats.insertions++;
  }

  public get hitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total === 0 ? 0 : this.stats.hits / total;
  }

  public reset(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      insertions: 0,
    };
  }
}
