import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CacheVisualizer } from '../cache/CacheVisualizer';
import { useCacheStore } from '../../store/cacheStore';

// Mock framer-motion to avoid complex animation rendering in JSDOM
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className }: { children: React.ReactNode, className?: string, [key: string]: unknown }) => <div className={className}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

describe('CacheVisualizer', () => {
  it('renders correctly with empty cache', () => {
    useCacheStore.setState({ entries: [], capacity: 3 });
    render(<CacheVisualizer />);
    
    // Should render 3 "Empty" slots
    expect(screen.getAllByText('Empty')).toHaveLength(3);
  });

  it('renders entries correctly', () => {
    useCacheStore.setState({ 
      entries: [['key1', 'val1'], ['key2', 'val2']], 
      capacity: 3 
    });
    
    render(<CacheVisualizer />);
    
    expect(screen.getByText('key1')).toBeInTheDocument();
    expect(screen.getByText('key2')).toBeInTheDocument();
    
    // One empty slot should remain
    expect(screen.getAllByText('Empty')).toHaveLength(1);
  });
});
