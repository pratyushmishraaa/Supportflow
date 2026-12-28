import { useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../stores/authStore';
import { Avatar } from '../ui/Avatar';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { listNotifications } from '../../api/notifications';
import { cn } from '../../lib/utils';

export function Topbar({ title, subtitle, onSearch }) {
  const { user, org } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => listNotifications({ organizationId: org?._id }).then(r => r.data.data),
    enabled: !!org?._id,
    refetchInterval: 30000,
  });

  const unreadCount = notifications.filter(n => !n.readAt).length;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        {/* Search hint */}
        {onSearch && (
          <button
            onClick={onSearch}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs text-slate-400 transition-colors"
          >
            <Search size={13} />
            <span>Search</span>
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-xs text-slate-400 font-mono">⌘K</kbd>
          </button>
        )}

        {/* Notifications bell */}
        <button
          onClick={() => setNotifOpen(v => !v)}
          className={cn(
            'relative p-2 rounded-lg transition-colors',
            notifOpen ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
          )}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <Avatar name={user?.name} size="sm" />
      </div>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </header>
  );
}
