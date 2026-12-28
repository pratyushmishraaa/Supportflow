import { cn } from '../../lib/utils';

export function Badge({ children, className, variant = 'default' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700',
    primary: 'bg-indigo-100 text-indigo-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-amber-100 text-amber-700',
    danger:  'bg-red-100 text-red-700',
    info:    'bg-blue-100 text-blue-700',
  };
  return (
    <span className={cn('badge', variants[variant], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    open:                 { label: 'Open',     cls: 'bg-blue-100 text-blue-700' },
    in_progress:          { label: 'In Progress', cls: 'bg-amber-100 text-amber-700' },
    waiting_for_customer: { label: 'Waiting',  cls: 'bg-purple-100 text-purple-700' },
    resolved:             { label: 'Resolved', cls: 'bg-emerald-100 text-emerald-700' },
    closed:               { label: 'Closed',   cls: 'bg-slate-100 text-slate-500' },
  };
  const cfg = map[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={cn('badge', cfg.cls)}>{cfg.label}</span>;
}

export function PriorityBadge({ priority }) {
  const map = {
    low:      { label: 'Low',      cls: 'bg-slate-100 text-slate-500',    dot: 'bg-slate-400' },
    medium:   { label: 'Medium',   cls: 'bg-blue-100 text-blue-700',      dot: 'bg-blue-500' },
    high:     { label: 'High',     cls: 'bg-orange-100 text-orange-700',  dot: 'bg-orange-500' },
    critical: { label: 'Critical', cls: 'bg-red-100 text-red-700',        dot: 'bg-red-600' },
  };
  const cfg = map[priority] ?? { label: priority, cls: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };
  return (
    <span className={cn('badge gap-1.5', cfg.cls)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
      {cfg.label}
    </span>
  );
}
