import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { getOverview, getTicketStats, getAgentStats, getSlaStats } from '../../api/analytics';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { Skeleton } from '../../components/ui/Skeleton';
import { Avatar } from '../../components/ui/Avatar';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const DATE_RANGES = [
  { label: 'All time', value: 'all' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
];

function rangeToParams(range) {
  if (range === 'all') return {};
  const days = parseInt(range);
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  return { from };
}

function Section({ title, loading, children }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-5">{title}</h3>
      {loading ? <Skeleton className="w-full h-[240px] rounded-xl" /> : children}
    </div>
  );
}

export default function AnalyticsPage() {
  const { org } = useAuth();
  const orgId = org?._id;
  const [range, setRange] = useState('all');
  const params = { organizationId: orgId, ...rangeToParams(range) };

  const { data: overview, isLoading: l1 } = useQuery({
    queryKey: ['analytics', 'overview', orgId, range],
    queryFn: () => getOverview(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: ticketStats, isLoading: l2 } = useQuery({
    queryKey: ['analytics', 'tickets', orgId, range],
    queryFn: () => getTicketStats(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: agentStats, isLoading: l3 } = useQuery({
    queryKey: ['analytics', 'agents', orgId, range],
    queryFn: () => getAgentStats(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: slaStats, isLoading: l4 } = useQuery({
    queryKey: ['analytics', 'sla', orgId, range],
    queryFn: () => getSlaStats(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const statusData = ticketStats?.byStatus
    ? Object.entries(ticketStats.byStatus).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }))
    : [];

  const priorityData = ticketStats?.byPriority
    ? Object.entries(ticketStats.byPriority).map(([name, value]) => ({ name, value }))
    : [];

  const slaByPriorityData = slaStats?.byPriority
    ? Object.entries(slaStats.byPriority).map(([name, v]) => ({
        name,
        'Within SLA': v.total - v.breached,
        'Breached': v.breached,
      }))
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Analytics" subtitle="Performance metrics and insights" />
      <div className="p-6 space-y-5">

        {/* Date range selector */}
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-slate-400" />
          <span className="text-sm text-slate-500 mr-1">Period:</span>
          {DATE_RANGES.map(r => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                range === r.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Total Tickets',          value: overview?.total,            loading: l1 },
            { label: 'Open',                   value: overview?.open,             loading: l1 },
            { label: 'Avg Resolution (hrs)',   value: ticketStats?.avgResolutionHours != null
                ? Number(ticketStats.avgResolutionHours).toFixed(1) : '—',         loading: l2 },
            { label: 'SLA Compliance',         value: slaStats?.compliancePercentage != null
                ? `${Math.round(slaStats.compliancePercentage)}%` : '—',           loading: l4 },
          ].map(({ label, value, loading }) => (
            <div key={label} className="card p-5">
              {loading
                ? <><Skeleton className="h-9 w-16 mb-1" /><Skeleton className="h-3 w-28" /></>
                : <><p className="text-3xl font-bold text-slate-900">{value}</p>
                   <p className="text-sm text-slate-500 mt-0.5">{label}</p></>
              }
            </div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Section title="Ticket Volume by Status" loading={l2}>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={statusData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-slate-400 py-10 text-center">No data yet</p>}
          </Section>

          <Section title="Ticket Volume by Priority" loading={l2}>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={priorityData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value">
                    {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={v => <span className="text-xs text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-slate-400 py-10 text-center">No data yet</p>}
          </Section>
        </div>

        {/* SLA by priority */}
        {(l4 || slaByPriorityData.length > 0) && (
          <Section title="SLA Compliance by Priority" loading={l4}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={slaByPriorityData} barSize={22}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend iconType="circle" iconSize={8}
                  formatter={v => <span className="text-xs text-slate-600">{v}</span>} />
                <Bar dataKey="Within SLA" stackId="a" fill="#10b981" radius={[0,0,0,0]} />
                <Bar dataKey="Breached" stackId="a" fill="#ef4444" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </Section>
        )}

        {/* Agent performance */}
        {(l3 || (agentStats?.length > 0)) && (
          <Section title="Agent Performance" loading={l3}>
            {agentStats?.length === 0
              ? <p className="text-sm text-slate-400 py-6 text-center">No agent data yet</p>
              : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100">
                        {['Agent', 'Assigned', 'Resolved', 'SLA Breached', 'Resolution Rate'].map(h => (
                          <th key={h} className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {agentStats?.map(a => {
                        const breached = a.slaBreached ?? a.slaBReached ?? 0;
                        const rate = a.assigned > 0 ? Math.round((a.resolved / a.assigned) * 100) : 0;
                        return (
                          <tr key={a.agentId} className="hover:bg-slate-50">
                            <td className="py-3">
                              <div className="flex items-center gap-2.5">
                                <Avatar name={a.name} size="sm" />
                                <div>
                                  <p className="font-medium text-slate-800">{a.name}</p>
                                  <p className="text-xs text-slate-400">{a.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 font-semibold text-slate-700">{a.assigned}</td>
                            <td className="py-3 font-semibold text-emerald-600">{a.resolved}</td>
                            <td className="py-3 font-semibold text-red-500">{breached}</td>
                            <td className="py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-slate-100 rounded-full h-1.5 max-w-[80px]">
                                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${rate}%` }} />
                                </div>
                                <span className="text-xs text-slate-600 font-medium w-8">{rate}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            }
          </Section>
        )}

      </div>
    </div>
  );
}
