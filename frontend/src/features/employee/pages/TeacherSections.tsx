import { useState, useEffect } from 'react';
import { Users, Clock, Loader2 } from 'lucide-react';
import {
  PageHeader,
  Badge,
  Card,
  CardContent,
  CardFooter,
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
    <>
      <PageHeader
        title="Sections"
        badge={isLoading ? 'Loading...' : `${sections.length} Sections`}
        badgeVariant="scholar"
      />

      {isLoading ? (
        <Card>
          <CardContent>
            <div
              className="text-zinc-500 text-xs font-mono"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 0',
                gap: '8px',
                boxSizing: 'border-box',
              }}
            >
              <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
              <span>Loading teaching assignments...</span>
            </div>
          </CardContent>
        </Card>
      ) : sections.length === 0 ? (
        <Card>
          <CardContent noPadding>
            <table style={{ width: '100%', boxSizing: 'border-box' }}>
              <tbody>
                <TableEmptyState title="No teaching sections" description="No sections currently assigned to your faculty profile." colSpan={1} />
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
            gap: '16px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {sections.map((sec) => (
            <Card key={sec.id}>
              <CardContent style={{ justifyContent: 'space-between', flex: 1, gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
                    <Badge variant="neutral" size="md">
                      {sec.subject?.code || '—'}
                    </Badge>
                    <Badge variant="success" size="sm">
                      {sec.academicYear?.name || 'Active'}
                    </Badge>
                  </div>

                  <div style={{ minWidth: 0, overflow: 'hidden' }}>
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-white leading-snug truncate">
                      {sec.subject?.name || '—'}
                    </h3>
                  </div>

                  <div
                    className="rounded border border-zinc-200 dark:border-white/8 bg-zinc-50 dark:bg-white/5 text-xs text-zinc-700 dark:text-zinc-300"
                    style={{ width: '100%', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                      <Users style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                      <span className="truncate">{sec.class?.name || (sec.class?.section ? `Section ${sec.class.section}` : '—')}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                      <Clock style={{ width: '13px', height: '13px', flexShrink: 0 }} className="text-zinc-500" />
                      <span className="truncate">{sec.subject?.credits != null ? `${sec.subject.credits} Credit Units` : '—'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <span className="text-[11px] font-mono text-zinc-500 truncate" style={{ minWidth: 0 }}>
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
