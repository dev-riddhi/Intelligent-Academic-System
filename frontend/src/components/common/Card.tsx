import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'main' | 'section';
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function Card({ as: Container = 'div', children, className = '', style, ...props }: CardProps) {
  return (
    <Container
      style={{
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        ...style,
      }}
      className={`academic-surface rounded-lg ${className}`.trim()}
      {...props}
    >
      {children}
    </Container>
  );
}

export interface CardHeaderProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function CardHeader({
  title,
  description,
  actions,
  badge,
  children,
  className = '',
  style,
}: CardHeaderProps) {
  if (children) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--academic-border)',
          boxSizing: 'border-box',
          gap: '12px',
          minWidth: 0,
          ...style,
        }}
        className={className}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid var(--academic-border)',
        boxSizing: 'border-box',
        gap: '12px',
        flexWrap: 'wrap',
        ...style,
      }}
      className={className}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {typeof title === 'string' ? (
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">{title}</h3>
          ) : (
            title
          )}
          {badge}
        </div>
        {description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">{description}</p>
        )}
      </div>

      {actions && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 0,
            flexWrap: 'wrap',
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  noPadding?: boolean;
}

export function CardContent({
  children,
  noPadding = false,
  className = '',
  style,
  ...props
}: CardContentProps) {
  return (
    <div
      style={{
        padding: noPadding ? '0' : '20px',
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardFooter({ children, className = '', style, ...props }: CardFooterProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 20px',
        borderTop: '1px solid var(--academic-border)',
        boxSizing: 'border-box',
        gap: '12px',
        ...style,
      }}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
