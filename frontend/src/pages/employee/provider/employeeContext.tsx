import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { employeeApi, type EmployeeOverviewData } from '../api/employeeApi';

export interface EmployeeContextType {
  dashboard: EmployeeOverviewData | null;
  isLoading: boolean;
  refreshDashboard: () => Promise<void>;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [dashboard, setDashboard] = useState<EmployeeOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshDashboard = async () => {
    try {
      setIsLoading(true);
      const res = await employeeApi.getDashboard();
      if (res.data) {
        setDashboard(res.data);
      }
    } catch (err) {
      console.error('Failed to load employee dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  return (
    <EmployeeContext.Provider
      value={{
        dashboard,
        isLoading,
        refreshDashboard,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployee() {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployee must be used within an EmployeeProvider');
  }
  return context;
}
