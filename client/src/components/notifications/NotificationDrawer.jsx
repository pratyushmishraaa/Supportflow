import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, X, Check, CheckCheck, Ticket, MessageSquare, AlertTriangle } from 'lucide-react';
import { listNotifications, markRead, markAllRead } from '../../api/notifications';
import { useAuth } from '../../stores/authStore';
import { formatRelative } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';

const TYPE_CONFIG = {
  ticket_created:  { icon: Ticket,        color: 'bg-blue-100 text-blue-600' },
  ticket_assigned: { icon: Ticket,        color: 'bg-indigo-100 text-indigo-600' },
  ticket_updated:  { icon: Ticket,        color: 'bg-slate-100 text-slate-600' },
  message_new:     { icon: MessageSquare, color: 'bg-green-100 text-green-600' },
  sla_warning:     { icon: AlertTriangle, color: 'bg-amber-100 text-amber-600' },
  sla_breached:    { icon: AlertTriangle, color: 'bg-red-100 text-red-600' },
};

export function NotificationDrawer({ open, onClose }) {
  const { org } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const drawerRef = useRef(null);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => listNotifications({ organizationId: org?._id }).then(r => r.data.data),
    enabled: !!org?._id && open,
    refetchInterval: open ? 15000 : false,
  });

  const unread = notifications.filter(n => !n.readAt);

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) onClose();
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    await markRead(id);
    qc.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleMarkAll = async () => {
    await markAllRead();
    qc.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleClick = async (n) => {
    if (!n.readAt) {
      await markRead(n._id);
      qc.invalidateQueries({ queryKey: ['notifications'] });
    }
    if (n.resourceType === 'ticket' && n.resourceId) {
      navigate(`/tickets/${n.resourceId}`);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="fixed top-16 right-4 z-50 w-96 max-h-[calc(100vh-5rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
            {unread.length > 0 && (
              <span className="px-1.5 py-0.5 bg-indigo-600 text-white rounded-full text-xs font-bold">
                {unread.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unread.length > 0 && (
              <button onClick={handleMarkAll}
                className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                <Bell size={20} className="text-slate-400" />
              </div>
              <p className="text-sm text-slate-400">No notifications yet</p>
            </div>
          ) : (
            notifications.map(n => {
              const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.ticket_updated;
              const Icon = cfg.icon;
              return (
                <div
                  key={n._id}
                  onClick={() => handleClick(n)}
                  className={cn(
                    'flex gap-3 px-5 py-4 cursor-pointer transition-colors border-b border-slate-50 last:border-0',
                    n.readAt ? 'hover:bg-slate-50' : 'bg-indigo-50/40 hover:bg-indigo-50'
                  )}
                >
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', cfg.color)}>
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm leading-snug', n.readAt ? 'text-slate-600' : 'text-slate-900 font-medium')}>
                      {n.title}
                    </p>
                    {n.body && <p className="text-xs text-slate-400 mt-0.5 truncate">{n.body}</p>}
                    <p className="text-xs text-slate-400 mt-1">{formatRelative(n.createdAt)}</p>
                  </div>
                  {!n.readAt && (
                    <button
                      onClick={(e) => handleMarkRead(n._id, e)}
                      className="p-1 text-slate-300 hover:text-indigo-500 transition-colors shrink-0"
                      title="Mark as read"
                    >
                      <Check size={13} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
