import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }> | React.ReactNode;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  accentColor?: string;
  iconTheme?: 'indigo' | 'violet' | 'cyan' | 'emerald' | 'rose' | 'amber';
  subtext?: string;
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendDirection = 'up',
  accentColor = 'from-indigo-500/20 to-violet-500/20',
  iconTheme = 'indigo',
  subtext
}: MetricCardProps) {
  const trendColors = {
    up: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    down: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
    neutral: 'text-slate-400 bg-slate-500/10 border-slate-500/25'
  };

  const iconThemeStyles = {
    indigo: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    violet: 'text-violet-400 bg-violet-500/15 border-violet-500/30',
    cyan: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
    emerald: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    rose: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
    amber: 'text-amber-400 bg-amber-500/15 border-amber-500/30'
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10 group"
      style={{
        width: '100%',
        minWidth: 0,
        height: '156px',
        minHeight: '156px',
        maxHeight: '156px',
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      {/* Subtle ambient gradient blob behind card */}
      <div
        className={`rounded-full bg-gradient-to-br ${accentColor} blur-2xl opacity-40 transition-opacity duration-300 group-hover:opacity-80 pointer-events-none`}
        style={{
          position: 'absolute',
          right: '-24px',
          top: '-24px',
          width: '112px',
          height: '112px',
          borderRadius: '9999px',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '14px',
          width: '100%',
          minWidth: 0,
          position: 'relative',
          zIndex: 10,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            minWidth: 0,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-wider text-slate-400"
            style={{
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </p>
          <div
            style={{
              marginTop: '8px',
              width: '100%',
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
            <span
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              style={{
                display: 'block',
                lineHeight: 1.1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {value}
            </span>
          </div>
        </div>

        <div
          className={`rounded-xl border shadow-inner group-hover:scale-105 transition-all duration-300 ${iconThemeStyles[iconTheme] || iconThemeStyles.indigo}`}
          style={{
            width: '46px',
            height: '46px',
            minWidth: '46px',
            minHeight: '46px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          {React.isValidElement(Icon) ? (
            Icon
          ) : Icon ? (
            React.createElement(Icon as React.ComponentType<{ className?: string }>, { className: 'h-5 w-5' })
          ) : null}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          width: '100%',
          minWidth: 0,
          height: '28px',
          paddingTop: '14px',
          borderTop: '1px solid rgba(255, 255, 255, 0.07)',
          position: 'relative',
          zIndex: 10,
          boxSizing: 'border-box',
        }}
      >
        {trend && (
          <span
            className={`border font-semibold ${trendColors[trendDirection]}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              height: '22px',
              padding: '0 8px',
              borderRadius: '9999px',
              fontSize: '11px',
              flexShrink: 0,
              boxSizing: 'border-box',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            {trend}
          </span>
        )}
        {subtext && (
          <span
            className="text-slate-400"
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: '11px',
              textAlign: 'right',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
