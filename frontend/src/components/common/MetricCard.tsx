import React from 'react';
import { Card } from './Card';

export function MetricGrid({ children }: { children: React.ReactNode }) {
  return (
    <section
      style={{
        width: '100%',
        minWidth: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
        gap: '16px',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </section>
  );
}

export interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }> | React.ReactNode;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  accentTheme?: 'scholar' | 'gold' | 'emerald' | 'slate' | 'ruby';
  iconTheme?: 'indigo' | 'violet' | 'cyan' | 'emerald' | 'rose' | 'amber' | string;
  benchmark?: string;
  subtext?: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendDirection = 'neutral',
  accentTheme,
  iconTheme,
  benchmark,
  subtext,
  className = ''
}: MetricCardProps) {
  // Map legacy iconTheme to accentTheme if accentTheme not explicitly provided
  const resolvedTheme: 'scholar' | 'gold' | 'emerald' | 'slate' | 'ruby' =
    accentTheme ||
    (iconTheme === 'emerald'
      ? 'emerald'
      : iconTheme === 'amber'
      ? 'gold'
      : iconTheme === 'rose'
      ? 'ruby'
      : iconTheme === 'slate'
      ? 'slate'
      : 'scholar');

  // Institutional accent tokens - adaptive to light & dark (zero neon, high contrast)
  const themeTokens = {
    scholar: {
      accentBorder: 'border-l-[3px] border-l-black dark:border-l-white',
      iconBg: 'bg-zinc-100 text-black dark:bg-zinc-800/80 dark:text-white border border-zinc-200 dark:border-zinc-700/60',
      badgeBg: 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700/60',
    },
    gold: {
      accentBorder: 'border-l-[3px] border-l-amber-600 dark:border-l-yellow-400',
      iconBg: 'bg-amber-50 text-amber-800 dark:bg-yellow-950/40 dark:text-yellow-400 border border-amber-200 dark:border-yellow-800/40',
      badgeBg: 'bg-amber-50 text-amber-800 dark:bg-yellow-950/40 dark:text-yellow-300 border border-amber-200 dark:border-yellow-800/40',
    },
    emerald: {
      accentBorder: 'border-l-[3px] border-l-emerald-600 dark:border-l-emerald-500',
      iconBg: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40',
      badgeBg: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40',
    },
    slate: {
      accentBorder: 'border-l-[3px] border-l-zinc-400 dark:border-l-zinc-500',
      iconBg: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/50',
      badgeBg: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/50',
    },
    ruby: {
      accentBorder: 'border-l-[3px] border-l-red-600 dark:border-l-red-500',
      iconBg: 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40',
      badgeBg: 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40',
    },
  };

  const currentTheme = themeTokens[resolvedTheme] || themeTokens.scholar;

  const trendIndicator =
    trendDirection === 'up' ? '↑' : trendDirection === 'down' ? '↓' : '';

  return (
    <Card
      className={`transition-all duration-200 hover:border-zinc-400 dark:hover:border-zinc-600 ${currentTheme.accentBorder} ${className}`}
      style={{
        width: '100%',
        minWidth: 0,
        height: '148px',
        minHeight: '148px',
        maxHeight: '148px',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      {/* Top Row: Metric Label & Icon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          width: '100%',
          minWidth: 0,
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
          <span
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.3,
            }}
          >
            {label}
          </span>
          <div
            style={{
              marginTop: '6px',
              width: '100%',
              minWidth: 0,
            }}
          >
            <span
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums"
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

        {/* Dignified Icon Seal */}
        <div
          className={`rounded-md ${currentTheme.iconBg}`}
          style={{
            width: '40px',
            height: '40px',
            minWidth: '40px',
            minHeight: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          {(() => {
            if (!Icon) return null;
            if (React.isValidElement(Icon)) {
              return Icon;
            }
            const IconComponent = Icon as React.ComponentType<{
              className?: string;
              style?: React.CSSProperties;
              size?: number | string;
            }>;
            return (
              <IconComponent
                size={20}
                style={{
                  width: '20px',
                  height: '20px',
                  minWidth: '20px',
                  minHeight: '20px',
                  flexShrink: 0,
                }}
                className="w-5 h-5 shrink-0"
              />
            );
          })()}
        </div>
      </div>

      {/* Bottom Row: Contextual Academic Benchmarks & Trend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          paddingTop: '10px',
          borderTop: '1px solid var(--academic-border-subtle)',
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {/* Trend Indicator Badge */}
        {trend && (
          <div
            className={`rounded px-1.5 py-0.5 text-[11px] font-semibold flex items-center gap-1 ${currentTheme.badgeBg}`}
            style={{
              height: '20px',
              minHeight: '20px',
              lineHeight: 1,
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            {trendIndicator && <span className="text-[10px]">{trendIndicator}</span>}
            <span className="tabular-nums">{trend}</span>
          </div>
        )}

        {/* Academic Benchmark or Subtext */}
        {(benchmark || subtext) && (
          <span
            className="text-[11px] text-slate-500 dark:text-slate-400 font-mono"
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textAlign: 'right',
              flex: 1,
              minWidth: 0,
              lineHeight: 1.2,
            }}
            title={benchmark || subtext}
          >
            {benchmark || subtext}
          </span>
        )}
      </div>
    </Card>
  );
}

export default MetricCard;
