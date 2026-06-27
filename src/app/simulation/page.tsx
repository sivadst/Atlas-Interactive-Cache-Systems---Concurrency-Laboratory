import { Sidebar } from "@/components/layout/Sidebar";
import { EducationalMode } from "@/components/simulation/EducationalMode";

export default function SimulationPage() {
  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 bg-card flex-shrink-0">
          <h2 className="text-lg font-semibold">Educational Simulation</h2>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">Step-by-step Execution</h1>
              <p className="text-muted-foreground">
                Manually perform operations on the cache to understand exactly how different algorithms manage state, eviction, and promotion.
              </p>
            </div>
            <EducationalMode />
          </div>
        </div>
      </main>
    </div>
  );
}
