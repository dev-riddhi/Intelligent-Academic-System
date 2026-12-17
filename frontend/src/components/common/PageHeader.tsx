import React from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeVariant?: 'scholar' | 'gold' | 'emerald' | 'slate' | 'ruby' | 'indigo' | 'cyan' | 'violet';
  institutionContext?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  badge,
  badgeVariant = 'scholar',
  institutionContext,
  actions,
  children
}: PageHeaderProps) {
  const badgeMap = {
    scholar: 'bg-zinc-100 text-black border-zinc-200 dark:bg-zinc-800/80 dark:text-white dark:border-zinc-700',
    indigo: 'bg-zinc-100 text-black border-zinc-200 dark:bg-zinc-800/80 dark:text-white dark:border-zinc-700',
    gold: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800/40',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40',
    cyan: 'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700',
    violet: 'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700',
    slate: 'bg-zinc-100 text-zinc-700 border-zinc-300 dark:bg-zinc-900/60 dark:text-zinc-300 dark:border-zinc-800',
    ruby: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/40',
  };

  const currentBadgeClass = badgeMap[badgeVariant as keyof typeof badgeMap] || badgeMap.scholar;

  return (
    <div
      className="border-b border-zinc-200 dark:border-zinc-800"
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        paddingBottom: '20px',
        boxSizing: 'border-box',
      }}
    >
      {/* Institutional Context Breadcrumb */}
      {institutionContext && (
        <div
          className="text-zinc-500 dark:text-zinc-400 font-medium"
          style={{
            fontSize: '11px',
            letterSpacing: '0.02em',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            lineHeight: 1,
          }}
        >
          <span className="text-black dark:text-white font-semibold">Academia IMS</span>
          <span className="text-zinc-400 dark:text-zinc-600">/</span>
          <span>{institutionContext}</span>
        </div>
      )}

      {/* Main Row: Title + Badge + Actions */}
      <div
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          flexWrap: 'wrap',
          boxSizing: 'border-box',
        }}
      >
        {/* Left Heading Group */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            minWidth: 0,
            flex: '1 1 240px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <h1
              className="text-slate-900 dark:text-white font-bold tracking-tight"
              style={{
                fontSize: '24px',
                lineHeight: 1.2,
                overflowWrap: 'anywhere',
                margin: 0,
              }}
            >
              {title}
            </h1>

            {badge && (
              <span
                className={`border font-medium rounded ${currentBadgeClass}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  height: '24px',
                  minHeight: '24px',
                  padding: '0 9px',
                  fontSize: '11px',
                  flexShrink: 0,
                  boxSizing: 'border-box',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '9999px',
                    backgroundColor: 'currentColor',
                    flexShrink: 0,
                  }}
                />
                <span>{badge}</span>
              </span>
            )}
          </div>

          {subtitle && (
            <p
              className="text-slate-600 dark:text-slate-400"
              style={{
                fontSize: '13px',
                lineHeight: 1.45,
                margin: 0,
                maxWidth: '850px',
                boxSizing: 'border-box',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Right Actions Group */}
        {actions && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              minWidth: 0,
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div
          style={{
            width: '100%',
            minWidth: 0,
            marginTop: '4px',
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
