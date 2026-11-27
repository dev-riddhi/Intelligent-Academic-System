import { useState, useEffect } from 'react';
import { Users, Clock } from 'lucide-react';
import {
  PageHeader,
  Badge,
  TableEmptyState,
} from '@/components/common';
import { employeeApi, type TeacherSectionItem } from '../api';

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
    <div
      style={{
        width: '100%',
        maxWidth: '1600px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        title="Sections"
        badge={isLoading ? 'Loading...' : `${sections.length} Sections`}
        badgeVariant="scholar"
      />

      {isLoading ? (
        <div style={{ padding: '32px', textAlign: 'center' }}>
          <span className="text-xs text-zinc-500 font-mono">Loading teaching assignments...</span>
        </div>
      ) : sections.length === 0 ? (
        <div className="academic-surface rounded-lg p-8">
          <TableEmptyState title="No teaching sections" description="No sections currently assigned to your faculty profile." />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '16px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="academic-surface rounded-lg p-5 flex flex-col justify-between gap-4 border border-zinc-200 dark:border-white/10 hover:border-black dark:hover:border-white transition-colors"
              style={{ boxSizing: 'border-box', minWidth: 0 }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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

                <div className="rounded border border-zinc-200 dark:border-white/8 bg-zinc-50 dark:bg-white/5 p-3 flex flex-col gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                    <span className="truncate">{sec.class?.name || (sec.class?.section ? `Section ${sec.class.section}` : '—')}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                    <span>{sec.subject?.credits != null ? `${sec.subject.credits} Credit Units` : '—'}</span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--academic-border)',
                  boxSizing: 'border-box',
                }}
              >
                <span className="text-[11px] font-mono text-zinc-500">
                  {sec.isPrimary ? 'Primary Faculty' : 'Co-Instructor'}
                </span>
                <Badge variant={sec.isPrimary ? 'success' : 'neutral'} size="sm">
                  Active
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
