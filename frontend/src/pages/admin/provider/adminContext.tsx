import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { adminApi, type AdminStatsData, type AdminMetricsData } from '../api/adminApi';

export interface AdminContextType {
  stats: AdminStatsData | null;
  metrics: AdminMetricsData | null;
  isLoading: boolean;
  refreshStats: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [metrics, setMetrics] = useState<AdminMetricsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshStats = async () => {
    try {
      setIsLoading(true);
      const [statsRes, metricsRes] = await Promise.allSettled([
        adminApi.getStats(),
        adminApi.getMetrics(),
      ]);
      if (statsRes.status === 'fulfilled' && statsRes.value.data) {
        setStats(statsRes.value.data);
      }
      if (metricsRes.status === 'fulfilled' && metricsRes.value.data) {
        setMetrics(metricsRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load admin context stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshStats();
  }, []);

  return (
    <AdminContext.Provider
      value={{
        stats,
        metrics,
        isLoading,
        refreshStats,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
