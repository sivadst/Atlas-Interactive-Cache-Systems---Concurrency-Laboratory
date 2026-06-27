import { Sidebar } from "@/components/layout/Sidebar";
import { MemoryDashboard } from "@/components/dashboard/MemoryDashboard";
import { SimulationControls } from "@/components/dashboard/SimulationControls";
import { CacheVisualizer } from "@/components/cache/CacheVisualizer";

export default function Home() {
  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 bg-card flex-shrink-0">
          <h2 className="text-lg font-semibold">Dashboard</h2>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <SimulationControls />
            <MemoryDashboard />
            <CacheVisualizer />
          </div>
        </div>
      </main>
    </div>
  );
}
