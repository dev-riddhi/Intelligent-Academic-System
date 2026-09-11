import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeVariant?: 'indigo' | 'cyan' | 'emerald' | 'violet';
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  badge,
  badgeVariant = 'indigo',
  actions,
  children
}: PageHeaderProps) {
  const badgeStyles = {
    indigo: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    violet: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  };

  const badgeDots = {
    indigo: 'bg-indigo-400',
    cyan: 'bg-cyan-400',
    emerald: 'bg-emerald-400',
    violet: 'bg-violet-400',
  };

  return (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        paddingBottom: '24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        boxSizing: 'border-box',
      }}
    >
      {/* Primary Header Row: Left Heading (Title + Badge + Subtitle) and Right Actions */}
      <div
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          flexWrap: 'wrap',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Heading Group (Title + Badge row, followed by Subtitle) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            minWidth: 0,
            flex: 1,
            boxSizing: 'border-box',
          }}
        >
          {/* Title + Badge Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              flexWrap: 'wrap',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <h1
              className="tracking-tight text-white"
              style={{
                fontSize: '28px',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
                margin: 0,
              }}
            >
              {title}
            </h1>

            {badge && (
              <span
                className={`border font-semibold ${badgeStyles[badgeVariant]}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  height: '28px',
                  minHeight: '28px',
                  maxHeight: '28px',
                  padding: '0 12px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  flexShrink: 0,
                  boxSizing: 'border-box',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '8px',
                    height: '8px',
                    flexShrink: 0,
                  }}
                >
                  <span
                    className={`animate-ping absolute inline-flex rounded-full opacity-75 ${badgeDots[badgeVariant]}`}
                    style={{ width: '100%', height: '100%' }}
                  />
                  <span
                    className={`relative inline-flex rounded-full ${badgeDots[badgeVariant]}`}
                    style={{ width: '8px', height: '8px' }}
                  />
                </span>
                <span>{badge}</span>
              </span>
            )}
          </div>

          {/* Subtitle directly beneath the title */}
          {subtitle && (
            <p
              className="text-slate-400"
              style={{
                fontSize: '14px',
                lineHeight: 1.5,
                margin: 0,
                maxWidth: '820px',
                boxSizing: 'border-box',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Right: Actions Group */}
        {actions && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            {actions}
          </div>
        )}
      </div>

      {/* Optional Children */}
      {children && (
        <div
          style={{
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
