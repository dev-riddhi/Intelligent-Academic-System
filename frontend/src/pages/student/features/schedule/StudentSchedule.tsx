import { useState, useEffect } from 'react';
import { ScheduleCard } from '../../components/ScheduleCard';
import { Download } from 'lucide-react';
import { PageHeader, Button } from '@/components/common';
import { studentApi, type StudentScheduleData } from './api';

export default function StudentSchedule() {
  const [loading, setLoading] = useState(true);
  const [scheduleData, setScheduleData] = useState<StudentScheduleData | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getSchedule();
        if (isMounted && res.data) {
          setScheduleData(res.data);
        }
      } catch (err) {
        console.error('Failed to load student schedule:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSchedule();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Schedule"
        badge={scheduleData?.term || 'Academic Term'}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download style={{ width: '13px', height: '13px' }} />}
            onClick={() => window.print()}
          >
            Export PDF
          </Button>
        }
      />

      <ScheduleCard schedule={scheduleData} loading={loading} />
    </>
  );
}
