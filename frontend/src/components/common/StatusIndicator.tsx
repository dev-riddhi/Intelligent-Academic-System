interface StatusIndicatorProps {
  status:
    | 'running'
    | 'idle'
    | 'completed'
    | 'scheduled'
    | 'failed'
    | 'paused'
    | 'active'
    | 'pending'
    | 'success'
    | string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export default function StatusIndicator({
  status,
  label,
  size = 'md',
  showLabel = true,
  className = ''
}: StatusIndicatorProps) {
  const normStatus = status.toLowerCase();

  const getStatusConfig = () => {
    switch (normStatus) {
      case 'running':
      case 'active':
        return {
          dot: 'bg-emerald-400',
          pulse: 'bg-emerald-400',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
          displayLabel: label || (normStatus === 'running' ? 'Running' : 'Active')
        };
      case 'completed':
      case 'success':
      case 'synchronized':
        return {
          dot: 'bg-indigo-400',
          pulse: null,
          badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
          displayLabel: label || 'Completed'
        };
      case 'scheduled':
      case 'pending':
        return {
          dot: 'bg-amber-400',
          pulse: null,
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
          displayLabel: label || 'Scheduled'
        };
      case 'failed':
      case 'error':
        return {
          dot: 'bg-rose-400',
          pulse: null,
          badge: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
          displayLabel: label || 'Failed'
        };
      case 'paused':
      case 'idle':
      default:
        return {
          dot: 'bg-slate-400',
          pulse: null,
          badge: 'bg-slate-500/10 text-slate-300 border-slate-500/25',
          displayLabel: label || (normStatus === 'idle' ? 'Idle' : normStatus === 'paused' ? 'Paused' : status)
        };
    }
  };

  const config = getStatusConfig();

  const dotSizes = {
    sm: { width: '6px', height: '6px' },
    md: { width: '8px', height: '8px' },
    lg: { width: '10px', height: '10px' }
  };

  const currentDotSize = dotSizes[size];

  return (
    <span
      className={`shrink-0 rounded-full border font-medium transition-colors ${config.badge} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: showLabel ? (size === 'lg' ? '10px' : size === 'md' ? '8px' : '6px') : '0',
        height: size === 'lg' ? '30px' : size === 'md' ? '26px' : '22px',
        minHeight: size === 'lg' ? '30px' : size === 'md' ? '26px' : '22px',
        maxHeight: size === 'lg' ? '30px' : size === 'md' ? '26px' : '22px',
        padding: showLabel
          ? (size === 'lg' ? '0 14px' : size === 'md' ? '0 10px' : '0 8px')
          : (size === 'lg' ? '0 8px' : size === 'md' ? '0 6px' : '0 5px'),
        boxSizing: 'border-box',
        fontSize: size === 'lg' ? '13px' : size === 'md' ? '12px' : '11px',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
      title={config.displayLabel}
    >
      <span
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: currentDotSize.width,
          height: currentDotSize.height,
          flexShrink: 0,
        }}
      >
        {config.pulse && (
          <span
            className={`absolute inline-flex animate-ping rounded-full opacity-75 ${config.pulse}`}
            style={{
              width: '100%',
              height: '100%',
            }}
          />
        )}
        <span
          className={`relative inline-flex rounded-full ${config.dot}`}
          style={{
            width: currentDotSize.width,
            height: currentDotSize.height,
          }}
        />
      </span>
      {showLabel && (
        <span style={{ lineHeight: 1, whiteSpace: 'nowrap' }}>
          {config.displayLabel}
        </span>
      )}
    </span>
  );
}
