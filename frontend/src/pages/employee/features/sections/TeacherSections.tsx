import { useState, useEffect } from 'react';
import { Users, Clock } from 'lucide-react';
import { PageHeader, Badge, Card, CardContent, CardFooter, LoadingState, EmptyState } from '@/components/common';
import { employeeApi, type TeacherSectionItem } from './api';

export default function TeacherSections() {
  const [sections, setSections] = useState<TeacherSectionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    employeeApi
      .getTeacherSections()
      .then((res) => {
        if (res?.data) {
          setSections(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load teacher sections:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <>
      <PageHeader
        title="Sections"
        badge={isLoading ? 'Loading...' : `${sections.length} Sections`}
        badgeVariant="scholar"
      />

      {isLoading ? (
        <LoadingState message="Loading teaching assignments..." />
      ) : sections.length === 0 ? (
        <Card>
          <EmptyState title="No teaching sections" description="No sections currently assigned to your faculty profile." />
        </Card>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
            gap: '16px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {sections.map((sec) => (
            <Card key={sec.id} className="transition-colors" style={{ justifyContent: 'space-between' }}>
              <CardContent style={{ gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', minWidth: 0 }}>
                  <Badge variant="neutral" size="md">
                    {sec.subject?.code || '—'}
                  </Badge>
                  <Badge variant="success" size="sm">
                    {sec.academicYear?.name || 'Active'}
                  </Badge>
                </div>

                <h3 className="font-bold text-sm text-zinc-900 dark:text-white leading-snug truncate">
                  {sec.subject?.name || '—'}
                </h3>

                <div
                  className="rounded border border-zinc-200 dark:border-white/8 bg-zinc-50 dark:bg-white/5 text-xs text-zinc-700 dark:text-zinc-300"
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 14px', minWidth: 0, boxSizing: 'border-box' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                    <span className="truncate">{sec.batch?.name || '—'} · {sec.semester?.name || 'Semester'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                    <span>{sec.subject?.credits != null ? `${sec.subject.credits} Credit Units` : '—'}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <span className="text-[11px] font-mono text-zinc-500">
                  {sec.isPrimary ? 'Primary Faculty' : 'Co-Instructor'}
                </span>
                <Badge variant={sec.isPrimary ? 'success' : 'neutral'} size="sm">
                  Active
                </Badge>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
