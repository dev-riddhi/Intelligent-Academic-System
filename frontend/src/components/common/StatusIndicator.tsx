export interface StatusIndicatorProps {
  status:
    | 'active'
    | 'inactive'
    | 'good standing'
    | "dean's list"
    | 'probation'
    | 'graduating'
    | 'tenured'
    | 'chair'
    | 'sabbatical'
    | 'verified'
    | 'pending'
    | 'archived'
    | 'present'
    | 'late'
    | 'absent'
    | 'excused'
    | 'full'
    | 'completed'
    | string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function StatusIndicator({
  status,
  label,
  size = 'md',
  showLabel = true,
  className = ''
}: StatusIndicatorProps) {
  const norm = status.toLowerCase();

  const getConfig = () => {
    if (
      norm === 'active' ||
      norm === 'good standing' ||
      norm === 'verified' ||
      norm === 'present' ||
      norm === 'running' ||
      norm === 'success' ||
      norm === 'tenured' ||
      norm === 'completed'
    ) {
      return {
        dot: 'bg-emerald-600 dark:bg-emerald-500',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40',
        displayLabel: label || (norm === 'present' ? 'Present' : norm === 'good standing' ? 'Good Standing' : norm === 'verified' ? 'Verified' : norm === 'tenured' ? 'Tenured' : 'Active')
      };
    }
    if (norm === "dean's list" || norm === 'honors' || norm === 'department chair' || norm === 'chair') {
      return {
        dot: 'bg-black dark:bg-white',
        badge: 'bg-zinc-100 text-black border-zinc-300 dark:bg-zinc-800 dark:text-white dark:border-zinc-700',
        displayLabel: label || (norm.includes('chair') ? 'Dept Chair' : "Dean's List")
      };
    }
    if (norm === 'probation' || norm === 'failed' || norm === 'absent' || norm === 'at-risk' || norm === 'full' || norm === 'failure') {
      return {
        dot: 'bg-red-600 dark:bg-red-500',
        badge: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/40',
        displayLabel: label || (norm === 'full' ? 'Section Full' : norm === 'absent' ? 'Absent' : 'Probation')
      };
    }
    if (
      norm === 'late' ||
      norm === 'wrong' ||
      norm === 'sabbatical' ||
      norm === 'on sabbatical' ||
      norm === 'pending' ||
      norm === 'pending review' ||
      norm === 'graduating' ||
      norm === 'upcoming' ||
      norm === 'excused'
    ) {
      return {
        dot: 'bg-amber-500 dark:bg-yellow-400',
        badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800/40',
        displayLabel: label || (norm === 'graduating' ? 'Graduating' : norm.includes('sabbatical') ? 'Sabbatical' : norm === 'late' ? 'Late' : norm === 'excused' ? 'Excused' : 'Pending Review')
      };
    }
    // Default fallback
    return {
      dot: 'bg-zinc-400 dark:bg-zinc-600',
      badge: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-900/60 dark:text-zinc-300 dark:border-zinc-800',
      displayLabel: label || (norm === 'inactive' ? 'Inactive' : norm === 'archived' ? 'Archived' : status)
    };
  };

  const config = getConfig();

  const dotSizes = {
    sm: { width: '5px', height: '5px' },
    md: { width: '6px', height: '6px' },
    lg: { width: '8px', height: '8px' }
  };

  const currentDotSize = dotSizes[size];

  return (
    <span
      className={`shrink-0 rounded border font-medium transition-colors ${config.badge} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: showLabel ? (size === 'lg' ? '8px' : size === 'md' ? '6px' : '5px') : '0',
        height: size === 'lg' ? '26px' : size === 'md' ? '22px' : '19px',
        minHeight: size === 'lg' ? '26px' : size === 'md' ? '22px' : '19px',
        padding: showLabel ? (size === 'lg' ? '0 10px' : size === 'md' ? '0 8px' : '0 6px') : '0',
        width: showLabel ? 'auto' : size === 'lg' ? '26px' : size === 'md' ? '22px' : '19px',
        fontSize: size === 'lg' ? '12px' : size === 'md' ? '11px' : '10px',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
      }}
    >
      <span
        className={`rounded-full shrink-0 ${config.dot}`}
        style={{
          width: currentDotSize.width,
          height: currentDotSize.height,
        }}
      />
      {showLabel && <span>{config.displayLabel}</span>}
    </span>
  );
}

export default StatusIndicator;
