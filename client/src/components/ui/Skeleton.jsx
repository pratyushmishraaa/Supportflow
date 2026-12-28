import { cn } from '../../lib/utils';

export function Skeleton({ className, style }) {
  return (
    <div className={cn('animate-pulse rounded-md bg-slate-200', className)} style={style} />
  );
}

export function SkeletonText({ lines = 1, className }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-4', i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full')} />
      ))}
    </div>
  );
}

export function TicketRowSkeleton() {
  return (
    <tr className="border-b border-slate-100">
      <td className="px-5 py-3.5"><Skeleton className="h-3 w-8" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-4 w-48" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-5 w-20 rounded-full" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-5 w-16 rounded-full" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-4 w-24" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-4 w-20" /></td>
      <td className="px-5 py-3.5"><Skeleton className="h-3 w-14" /></td>
    </tr>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card p-5">
      <Skeleton className="h-10 w-10 rounded-lg mb-4" />
      <Skeleton className="h-8 w-16 mb-1" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
}

export function MemberRowSkeleton() {
  return (
    <tr className="border-b border-slate-100">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-9 h-9 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      </td>
      <td className="px-5 py-4"><Skeleton className="h-5 w-16 rounded-full" /></td>
      <td className="px-5 py-4"><Skeleton className="h-4 w-20" /></td>
      <td className="px-5 py-4 text-right"><Skeleton className="h-6 w-6 ml-auto rounded" /></td>
    </tr>
  );
}
