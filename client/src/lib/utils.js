import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatRelative(date) {
  if (!date) return '—';
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

export const STATUS_CONFIG = {
  open:                   { label: 'Open',              color: 'bg-blue-100 text-blue-700' },
  in_progress:            { label: 'In Progress',       color: 'bg-amber-100 text-amber-700' },
  waiting_for_customer:   { label: 'Waiting',           color: 'bg-purple-100 text-purple-700' },
  resolved:               { label: 'Resolved',          color: 'bg-green-100 text-green-700' },
  closed:                 { label: 'Closed',            color: 'bg-slate-100 text-slate-600' },
};

export const PRIORITY_CONFIG = {
  low:      { label: 'Low',      color: 'bg-slate-100 text-slate-600',  dot: 'bg-slate-400' },
  medium:   { label: 'Medium',   color: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500' },
  high:     { label: 'High',     color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  critical: { label: 'Critical', color: 'bg-red-100 text-red-700',      dot: 'bg-red-500' },
};
