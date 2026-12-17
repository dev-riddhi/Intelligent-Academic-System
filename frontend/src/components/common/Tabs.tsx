import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number | string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'underline';
  className?: string;
  style?: React.CSSProperties;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'pill',
  className = '',
  style,
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          borderBottom: '1px solid var(--academic-border)',
          boxSizing: 'border-box',
          width: '100%',
          overflowX: 'auto',
          ...style,
        }}
        className={className}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              aria-pressed={isActive}
              type="button"
              onClick={() => onChange(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 4px',
                position: 'relative',
                boxSizing: 'border-box',
                cursor: 'pointer',
                userSelect: 'none',
                background: 'transparent',
                border: 'none',
              }}
              className={`
                text-xs font-semibold transition-colors
                ${
                  isActive
                    ? 'text-zinc-950 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }
              `}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  style={{
                    padding: '1px 6px',
                    borderRadius: '999px',
                    fontSize: '10px',
                  }}
                  className={`font-mono ${
                    isActive
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    left: 0,
                    right: 0,
                    height: '2px',
                  }}
                  className="bg-zinc-950 dark:bg-white"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Pill variant
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '3px',
        boxSizing: 'border-box',
        overflowX: 'auto',
        maxWidth: '100%',
        ...style,
      }}
      className={`rounded-lg border border-zinc-200 bg-zinc-100/70 p-1 dark:border-white/10 dark:bg-white/5 ${className}`.trim()}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            aria-pressed={isActive}
            type="button"
            onClick={() => onChange(tab.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              height: '28px',
              flexShrink: 0,
              padding: '0 12px',
              borderRadius: '6px',
              boxSizing: 'border-box',
              cursor: 'pointer',
              userSelect: 'none',
              border: 'none',
            }}
            className={`
              text-xs font-medium transition-all
              ${
                isActive
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-white/15 dark:text-white font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }
            `}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                style={{
                  padding: '1px 5px',
                  borderRadius: '999px',
                  fontSize: '10px',
                }}
                className={`font-mono ${
                  isActive
                    ? 'bg-zinc-100 text-zinc-900 dark:bg-white/20 dark:text-white'
                    : 'bg-zinc-200/60 text-zinc-600 dark:bg-white/10 dark:text-zinc-400'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
