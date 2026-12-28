import { useQuery } from '@tanstack/react-query';
import {
  Ticket, CheckCircle2, AlertTriangle, Activity, ArrowUpRight, TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getOverview, getTicketStats, getSlaStats } from '../../api/analytics';
import { listTickets } from '../../api/tickets';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge';
import { StatCardSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { formatRelative } from '../../lib/utils';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

function StatCard({ icon: Icon, label, value, colorClass, loading }) {
  if (loading) return <StatCardSkeleton />;
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value ?? '—'}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}

function ChartCard({ title, loading, children, minH = 220 }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>
      {loading
        ? <Skeleton className={`w-full rounded-xl`} style={{ height: minH }} />
        : children
      }
    </div>
  );
}

export default function DashboardPage() {
  const { org, user } = useAuth();
  const navigate = useNavigate();
  const orgId = org?._id;

  const { data: overview, isLoading: l1 } = useQuery({
    queryKey: ['analytics', 'overview', orgId],
    queryFn: () => getOverview(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: ticketStats, isLoading: l2 } = useQuery({
    queryKey: ['analytics', 'tickets', orgId],
    queryFn: () => getTicketStats(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: slaStats, isLoading: l3 } = useQuery({
    queryKey: ['analytics', 'sla', orgId],
    queryFn: () => getSlaStats(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: recentTickets, isLoading: l4 } = useQuery({
    queryKey: ['tickets', 'recent', orgId],
    queryFn: () => listTickets(orgId, { limit: 6 }).then(r => r.data.data),
    enabled: !!orgId,
  });

  if (!orgId) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-12">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center">
          <Ticket className="w-8 h-8 text-indigo-600" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">No workspace selected</h2>
          <p className="text-slate-500 mt-1 text-sm">Create or join an organization to continue.</p>
        </div>
        <button onClick={() => navigate('/setup')} className="btn-primary">Create workspace</button>
      </div>
    );
  }

  const statusData = ticketStats?.byStatus
    ? Object.entries(ticketStats.byStatus).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }))
    : [];

  const priorityData = ticketStats?.byPriority
    ? Object.entries(ticketStats.byPriority).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar
        title={`Welcome back, ${user?.name?.split(' ')[0]} 👋`}
        subtitle={`Here's what's happening at ${org?.name}`}
        onSearch={() => navigate('/tickets')}
      />

      <div className="p-6 space-y-6">

        {/* KPI strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard loading={l1} icon={Ticket}        label="Total tickets"   value={overview?.total}    colorClass="bg-indigo-500" />
          <StatCard loading={l1} icon={Activity}      label="Open"            value={overview?.open}     colorClass="bg-blue-500" />
          <StatCard loading={l1} icon={CheckCircle2}  label="Resolved"        value={overview?.resolved} colorClass="bg-emerald-500" />
          <StatCard loading={l3} icon={AlertTriangle} label="SLA breached"    value={slaStats?.breached} colorClass="bg-red-500" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <ChartCard title="Tickets by Status" loading={l2} minH={220}>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Legend iconType="circle" iconSize={8} formatter={v => <span className="text-xs text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center">
                <p className="text-slate-400 text-sm">No ticket data yet</p>
              </div>
            )}
          </ChartCard>

          <ChartCard title="Tickets by Priority" loading={l2} minH={220}>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={priorityData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center">
                <p className="text-slate-400 text-sm">No ticket data yet</p>
              </div>
            )}
          </ChartCard>
        </div>

        {/* SLA + Recent tickets */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* SLA compliance */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">SLA Compliance</h3>
            {l3 ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-24 mx-auto rounded-xl" />
                <Skeleton className="h-3 w-32 mx-auto" />
              </div>
            ) : (
              <>
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-slate-900">
                    {slaStats?.compliancePercentage != null
                      ? `${Math.round(slaStats.compliancePercentage)}%`
                      : '—'}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">overall compliance</p>
                </div>
                {/* Mini progress */}
                {slaStats?.compliancePercentage != null && (
                  <div className="mt-3">
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-indigo-500 h-2 rounded-full transition-all"
                        style={{ width: `${Math.round(slaStats.compliancePercentage)}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1.5 text-xs text-slate-400">
                      <span>{slaStats?.breached ?? 0} breached</span>
                      <span>{slaStats?.total ?? 0} total</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Recent tickets */}
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between p-5 pb-3">
              <h3 className="text-sm font-semibold text-slate-700">Recent Tickets</h3>
              <button
                onClick={() => navigate('/tickets')}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
              >
                View all <ArrowUpRight size={12} />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {l4 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-48" />
                      <div className="flex gap-2">
                        <Skeleton className="h-4 w-16 rounded-full" />
                        <Skeleton className="h-4 w-14 rounded-full" />
                      </div>
                    </div>
                    <Skeleton className="h-3 w-10" />
                  </div>
                ))
              ) : recentTickets?.length === 0 ? (
                <div className="p-10 text-center">
                  <Ticket className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No tickets yet</p>
                </div>
              ) : (
                recentTickets?.map(t => (
                  <div
                    key={t._id}
                    onClick={() => navigate(`/tickets/${t._id}`)}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-slate-400 font-mono shrink-0">#{t.ticketNumber}</span>
                        <span className="text-sm font-medium text-slate-900 truncate">{t.subject}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={t.status} />
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">{formatRelative(t.createdAt)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
