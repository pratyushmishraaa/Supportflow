import { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Ticket, CheckSquare, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';
import { listTickets, createTicket, changeStatus } from '../../api/tickets';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Modal } from '../../components/ui/Modal';
import { TicketRowSkeleton } from '../../components/ui/Skeleton';
import { formatRelative } from '../../lib/utils';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

const STATUSES = ['open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];

function CreateTicketModal({ open, onClose, orgId }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ subject: '', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createTicket(orgId, form);
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket created successfully');
      onClose();
      setForm({ subject: '', description: '', priority: 'medium' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onClose} title="New Ticket" description="Submit a new support request">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Subject</label>
          <input className="input" required placeholder="Brief summary of the issue"
            value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-[100px] resize-none" placeholder="Describe the issue in detail…"
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
            {PRIORITIES.map(p => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading && <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
            Create Ticket
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function TicketsPage() {
  const { org } = useAuth();
  const navigate = useNavigate();
  const orgId = org?._id;
  const qc = useQueryClient();

  // URL-persisted filters
  const [searchParams, setSearchParams] = useSearchParams();
  const search   = searchParams.get('search') || '';
  const status   = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const page     = Number(searchParams.get('page') || 1);

  const setParam = (key, value) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    });
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = search || status || priority;

  // Bulk selection
  const [selected, setSelected] = useState(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  useKeyboardShortcuts({
    onNewTicket: () => setShowCreate(true),
    onSearch: () => document.getElementById('ticket-search')?.focus(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['tickets', orgId, { search, status, priority, page }],
    queryFn: () => listTickets(orgId, {
      search: search || undefined,
      status: status || undefined,
      priority: priority || undefined,
      page,
      limit: 20,
    }).then(r => r.data),
    enabled: !!orgId,
    placeholderData: prev => prev,
  });

  const tickets = data?.data ?? [];
  const pagination = data?.pagination;

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === tickets.length) setSelected(new Set());
    else setSelected(new Set(tickets.map(t => t._id)));
  };

  const handleBulkStatus = async (newStatus) => {
    if (selected.size === 0) return;
    setBulkLoading(true);
    const ids = [...selected];
    try {
      await Promise.all(ids.map(id => changeStatus(orgId, id, newStatus)));
      toast.success(`Updated ${ids.length} ticket${ids.length > 1 ? 's' : ''} to "${newStatus.replace(/_/g, ' ')}"`);
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: ['tickets'] });
    } catch {
      toast.error('Failed to update some tickets');
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar
        title="Tickets"
        subtitle="Manage and track support requests"
        onSearch={() => document.getElementById('ticket-search')?.focus()}
      />

      <div className="p-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="ticket-search"
              className="input pl-9"
              placeholder="Search subject or ticket # …"
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>

          <select className="input w-auto" value={status} onChange={e => setParam('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>

          <select className="input w-auto" value={priority} onChange={e => setParam('priority', e.target.value)}>
            <option value="">All priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
          </select>

          {hasFilters && (
            <button className="btn-ghost text-slate-500 shrink-0" onClick={clearFilters}>
              <X size={14} /> Clear
            </button>
          )}

          <button className="btn-primary shrink-0" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> New ticket
            <kbd className="ml-1 text-indigo-300 font-mono text-xs">C</kbd>
          </button>
        </div>

        {/* Bulk action bar */}
        {selected.size > 0 && (
          <div className="flex items-center gap-3 mb-4 px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-xl">
            <CheckSquare size={16} className="text-indigo-600" />
            <span className="text-sm text-indigo-700 font-medium">{selected.size} selected</span>
            <span className="text-indigo-300">|</span>
            <span className="text-xs text-indigo-600 mr-1">Set status:</span>
            {['open', 'in_progress', 'resolved', 'closed'].map(s => (
              <button key={s} disabled={bulkLoading}
                onClick={() => handleBulkStatus(s)}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50">
                {s.replace(/_/g, ' ')}
              </button>
            ))}
            <button onClick={() => setSelected(new Set())}
              className="ml-auto text-slate-400 hover:text-slate-600 p-1 rounded">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Table */}
        <div className="card overflow-hidden">
          {isLoading ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="w-10 px-5 py-3"></th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">#</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 8 }).map((_, i) => <TicketRowSkeleton key={i} />)}
              </tbody>
            </table>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center">
                <Ticket className="w-7 h-7 text-slate-400" />
              </div>
              <div className="text-center">
                <p className="text-slate-700 font-medium">
                  {hasFilters ? 'No tickets match your filters' : 'No tickets yet'}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  {hasFilters ? 'Try adjusting or clearing your filters' : 'Create your first support ticket to get started'}
                </p>
              </div>
              {hasFilters
                ? <button className="btn-secondary text-sm" onClick={clearFilters}><X size={14} /> Clear filters</button>
                : <button className="btn-primary text-sm" onClick={() => setShowCreate(true)}><Plus size={14} /> Create ticket</button>
              }
            </div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="w-10 px-4 py-3">
                      <input type="checkbox"
                        checked={selected.size === tickets.length && tickets.length > 0}
                        onChange={toggleAll}
                        className="w-3.5 h-3.5 rounded accent-indigo-600 cursor-pointer"
                      />
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">#</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map(t => (
                    <tr key={t._id}
                      className="hover:bg-indigo-50/40 transition-colors group cursor-pointer"
                      onClick={() => navigate(`/tickets/${t._id}`)}>
                      <td className="px-4 py-3.5" onClick={e => { e.stopPropagation(); toggleSelect(t._id); }}>
                        <input type="checkbox"
                          checked={selected.has(t._id)}
                          onChange={() => toggleSelect(t._id)}
                          className="w-3.5 h-3.5 rounded accent-indigo-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400">#{t.ticketNumber}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900 group-hover:text-indigo-700 transition-colors truncate max-w-xs">
                          {t.subject}
                        </p>
                        {t.tags?.length > 0 && (
                          <div className="flex gap-1 mt-1">
                            {t.tags.slice(0, 2).map(tag => (
                              <span key={tag} className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-xs">{tag}</span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={t.status} /></td>
                      <td className="px-5 py-3.5"><PriorityBadge priority={t.priority} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Avatar name={t.customerId?.name} size="xs" />
                          <span className="text-slate-600 text-xs truncate max-w-[100px]">{t.customerId?.name ?? '—'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {t.assignedAgentId ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={t.assignedAgentId?.name} size="xs" />
                            <span className="text-slate-600 text-xs truncate max-w-[100px]">{t.assignedAgentId?.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Unassigned</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                        {formatRelative(t.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/50">
                  <span className="text-xs text-slate-500">
                    {((page - 1) * 20) + 1}–{Math.min(page * 20, pagination.total)} of {pagination.total} tickets
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button className="btn-secondary text-xs px-3 py-1.5" disabled={page <= 1}
                      onClick={() => setParam('page', String(page - 1))}>← Prev</button>
                    <span className="px-3 py-1.5 text-xs font-medium text-slate-700">{page} / {pagination.totalPages}</span>
                    <button className="btn-secondary text-xs px-3 py-1.5" disabled={page >= pagination.totalPages}
                      onClick={() => setParam('page', String(page + 1))}>Next →</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Keyboard hint */}
        <p className="text-xs text-slate-400 mt-3 text-center">
          Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-xs">C</kbd> to create a ticket &nbsp;·&nbsp;
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-xs">G</kbd> then <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-xs">D/T/A/M/S</kbd> to navigate
        </p>
      </div>

      <CreateTicketModal open={showCreate} onClose={() => setShowCreate(false)} orgId={orgId} />
    </div>
  );
}
