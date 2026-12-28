import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Mail, Shield, User, Trash2, Crown, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { listMembers, inviteMember, removeMember } from '../../api/organizations';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { Avatar } from '../../components/ui/Avatar';
import { Modal } from '../../components/ui/Modal';
import { MemberRowSkeleton } from '../../components/ui/Skeleton';
import { formatDate, formatRelative } from '../../lib/utils';

const ROLE_CONFIG = {
  org_admin: { label: 'Admin',    color: 'bg-indigo-100 text-indigo-700', icon: Crown },
  agent:     { label: 'Agent',    color: 'bg-blue-100 text-blue-700',    icon: Shield },
  customer:  { label: 'Customer', color: 'bg-slate-100 text-slate-600',  icon: User },
};

function InviteModal({ open, onClose, orgId }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ email: '', role: 'agent' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await inviteMember(orgId, form);
      toast.success(`Invitation sent to ${form.email}`);
      qc.invalidateQueries({ queryKey: ['members', orgId] });
      onClose();
      setForm({ email: '', role: 'agent' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onClose} title="Invite Team Member"
      description="Send an invitation link to their email address">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <input type="email" className="input" required placeholder="colleague@company.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="agent">Agent — can manage tickets</option>
            <option value="org_admin">Admin — full access</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading && <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
            <Mail size={14} /> Send invite
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function MembersPage() {
  const { org, user } = useAuth();
  const orgId = org?._id;
  const qc = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [resending, setResending] = useState(null);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['members', orgId],
    queryFn: () => listMembers(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const handleRemove = async (userId, name) => {
    if (!confirm(`Remove ${name} from the organization?`)) return;
    setRemoving(userId);
    try {
      await removeMember(orgId, userId);
      toast.success(`${name} removed from the organization`);
      qc.invalidateQueries({ queryKey: ['members', orgId] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    } finally {
      setRemoving(null);
    }
  };

  const handleResend = async (email) => {
    setResending(email);
    try {
      // Re-invite by calling inviteMember — backend deduplicates by checking pending invites
      // If already pending, it'll error, so we show a helpful message either way
      await inviteMember(orgId, { email, role: 'agent' });
      toast.success(`Invitation resent to ${email}`);
      qc.invalidateQueries({ queryKey: ['members', orgId] });
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.includes('already pending')) {
        toast.info(`An invitation is already pending for ${email}`);
      } else {
        toast.error(msg || 'Failed to resend invitation');
      }
    } finally {
      setResending(null);
    }
  };

  const activeMembers  = members.filter(m => m.status === 'active');
  const pendingMembers = members.filter(m => m.status === 'invited');

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Team Members" subtitle={`${activeMembers.length} active member${activeMembers.length !== 1 ? 's' : ''}`} />
      <div className="p-6 space-y-5">

        <div className="flex justify-end">
          <button className="btn-primary" onClick={() => setShowInvite(true)}>
            <UserPlus size={16} /> Invite member
          </button>
        </div>

        {/* Active Members */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">Active Members</h3>
            <span className="text-xs text-slate-400">{activeMembers.length} member{activeMembers.length !== 1 ? 's' : ''}</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                <th className="px-5 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => <MemberRowSkeleton key={i} />)
                : activeMembers.length === 0
                  ? (
                    <tr><td colSpan={4} className="px-5 py-10 text-center text-slate-400 text-sm">
                      No active members yet.
                    </td></tr>
                  )
                  : activeMembers.map(m => {
                    const roleCfg = ROLE_CONFIG[m.role] ?? ROLE_CONFIG.customer;
                    const RoleIcon = roleCfg.icon;
                    const memberId = m.userId?._id ?? m.userId;
                    const isMe = memberId === user?._id;
                    const name = m.userId?.name ?? '—';
                    return (
                      <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={name} size="md" />
                            <div>
                              <p className="font-medium text-slate-900">
                                {name}
                                {isMe && <span className="ml-2 text-xs text-indigo-500 font-normal">(you)</span>}
                              </p>
                              <p className="text-xs text-slate-400">{m.userId?.email ?? ''}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`badge gap-1.5 ${roleCfg.color}`}>
                            <RoleIcon size={11} />
                            {roleCfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-500">{formatDate(m.joinedAt)}</td>
                        <td className="px-5 py-4 text-right">
                          {!isMe && (
                            <button
                              onClick={() => handleRemove(memberId, name)}
                              disabled={removing === memberId}
                              className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                              {removing === memberId
                                ? <div className="w-3.5 h-3.5 border-2 border-slate-300 border-t-red-400 rounded-full animate-spin" />
                                : <Trash2 size={15} />}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>

        {/* Pending invitations */}
        {(isLoading || pendingMembers.length > 0) && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Pending Invitations</h3>
              <span className="text-xs text-slate-400">{pendingMembers.length} pending</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sent</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Expires</th>
                  <th className="px-5 py-3 w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingMembers.map(m => {
                  const email = m.email ?? m.userId?.email ?? '—';
                  const roleCfg = ROLE_CONFIG[m.role] ?? ROLE_CONFIG.agent;
                  const isExpired = m.expiresAt && new Date() > new Date(m.expiresAt);
                  return (
                    <tr key={m._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 text-slate-700">{email}</td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${roleCfg.color}`}>{roleCfg.label}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{formatRelative(m.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs ${isExpired ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                          {isExpired ? 'Expired' : formatDate(m.expiresAt)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleResend(email)}
                          disabled={resending === email}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors font-medium">
                          {resending === email
                            ? <div className="w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                            : <RefreshCw size={11} />}
                          Resend
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} orgId={orgId} />
    </div>
  );
}
