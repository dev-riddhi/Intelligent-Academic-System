import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { studentApi, type StudentPortalData } from '../api/studentApi';

export interface StudentContextType {
  portalData: StudentPortalData | null;
  isLoading: boolean;
  refreshPortal: () => Promise<void>;
}

const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: ReactNode }) {
  const [portalData, setPortalData] = useState<StudentPortalData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshPortal = async () => {
    try {
      setIsLoading(true);
      const res = await studentApi.getPortal();
      if (res && res.data) {
        setPortalData(res.data);
      }
    } catch (err) {
      console.error('Failed to load student portal data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshPortal();
  }, []);

  return (
    <StudentContext.Provider
      value={{
        portalData,
        isLoading,
        refreshPortal,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
}
