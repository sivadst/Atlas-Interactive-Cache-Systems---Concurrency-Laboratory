import Link from 'next/link';
import { Database, Activity, Gauge, Server, BarChart2, Settings, Info } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: Activity },
  { name: 'Visualization', path: '/cache', icon: Database },
  { name: 'Benchmarks', path: '/benchmark', icon: Gauge },
  { name: 'Simulation', path: '/simulation', icon: Activity },
  { name: 'Workers', path: '/workers', icon: Server },
  { name: 'Metrics', path: '/analytics', icon: BarChart2 },
  { name: 'Configuration', path: '/settings', icon: Settings },
  { name: 'Documentation', path: '/about', icon: Info },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col h-full flex-shrink-0">
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          <Database className="w-6 h-6" />
          Project Atlas
        </h1>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground text-sm font-medium transition-colors text-muted-foreground"
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
