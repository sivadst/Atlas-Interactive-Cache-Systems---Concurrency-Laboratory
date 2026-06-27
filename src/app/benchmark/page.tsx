import { Sidebar } from "@/components/layout/Sidebar";
import { BenchmarkControls } from "@/components/benchmark/BenchmarkControls";

export default function BenchmarkPage() {
  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 bg-card flex-shrink-0">
          <h2 className="text-lg font-semibold">Algorithm Benchmarks</h2>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">Performance Comparisons</h1>
              <p className="text-muted-foreground">
                Run headless simulations entirely in memory to compare the throughput, hit rates, and eviction counts of various cache algorithms.
              </p>
            </div>
            <BenchmarkControls />
          </div>
        </div>
      </main>
    </div>
  );
}
