import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send, Lock, Globe, Paperclip, ChevronRight, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { toast } from 'sonner';
import { getTicket, changeStatus, changePriority, assignTicket } from '../../api/tickets';
import { getMessages, sendMessage } from '../../api/messages';
import { listMembers } from '../../api/organizations';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { PageLoader } from '../../components/ui/Spinner';
import { formatDateTime, formatRelative } from '../../lib/utils';
import { useSocket } from '../../hooks/useSocket';

const STATUSES = ['open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];

function MessageBubble({ msg, currentUserId }) {
  const isOwn = (msg.senderId?._id ?? msg.senderId) === currentUserId;
  const isInternal = msg.messageType === 'internal';

  return (
    <div className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
      <Avatar name={msg.senderId?.name ?? 'User'} size="sm" className="shrink-0 mt-0.5" />
      <div className={`max-w-[75%] flex flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2">
          {!isOwn && <span className="text-xs font-medium text-slate-600">{msg.senderId?.name ?? 'Unknown'}</span>}
          {isInternal && (
            <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
              <Lock size={9} /> Internal
            </span>
          )}
          <span className="text-xs text-slate-400">{formatRelative(msg.createdAt)}</span>
        </div>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
          isInternal
            ? 'bg-amber-50 border border-amber-200 text-amber-900'
            : isOwn
              ? 'bg-indigo-600 text-white rounded-tr-sm'
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
        }`}>
          {msg.content}
        </div>
      </div>
    </div>
  );
}

function SidebarSection({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</p>
      {children}
    </div>
  );
}

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { org, user } = useAuth();
  const qc = useQueryClient();
  const orgId = org?._id;
  const socket = useSocket();
  const messagesEndRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [messageContent, setMessageContent] = useState('');
  const [messageType, setMessageType] = useState('public');
  const [sendingMsg, setSendingMsg] = useState(false);

  const { data: ticket, isLoading } = useQuery({
    queryKey: ['ticket', orgId, ticketId],
    queryFn: () => getTicket(orgId, ticketId).then(r => r.data.data),
    enabled: !!orgId && !!ticketId,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', orgId, ticketId],
    queryFn: () => getMessages(orgId, ticketId).then(r => r.data.data),
    enabled: !!orgId && !!ticketId,
    // No polling — we use socket instead
  });

  const { data: members = [] } = useQuery({
    queryKey: ['members', orgId],
    queryFn: () => listMembers(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const agents = members.filter(m => ['agent', 'org_admin'].includes(m.role) && m.status === 'active');

  // Socket.IO — join ticket room and listen for new messages
  useEffect(() => {
    if (!socket || !ticketId) return;
    socket.emit('ticket:join', { ticketId, organizationId: orgId });

    const handleNewMessage = () => {
      qc.invalidateQueries({ queryKey: ['messages', orgId, ticketId] });
    };
    socket.on('message:new', handleNewMessage);

    return () => {
      socket.emit('ticket:leave', { ticketId });
      socket.off('message:new', handleNewMessage);
    };
  }, [socket, ticketId, orgId, qc]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageContent.trim()) return;
    setSendingMsg(true);
    try {
      await sendMessage(orgId, ticketId, { content: messageContent, messageType });
      setMessageContent('');
      qc.invalidateQueries({ queryKey: ['messages', orgId, ticketId] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleStatusChange = async (s) => {
    try {
      await changeStatus(orgId, ticketId, s);
      qc.invalidateQueries({ queryKey: ['ticket', orgId, ticketId] });
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast.success(`Status set to "${s.replace(/_/g, ' ')}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handlePriorityChange = async (p) => {
    try {
      await changePriority(orgId, ticketId, p);
      qc.invalidateQueries({ queryKey: ['ticket', orgId, ticketId] });
      toast.success(`Priority set to "${p}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update priority');
    }
  };

  const handleAssign = async (agentId) => {
    try {
      await assignTicket(orgId, ticketId, agentId);
      qc.invalidateQueries({ queryKey: ['ticket', orgId, ticketId] });
      toast.success(agentId ? 'Ticket assigned' : 'Ticket unassigned');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign ticket');
    }
  };

  if (isLoading) return <PageLoader />;
  if (!ticket) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <p className="text-slate-500">Ticket not found.</p>
      <button className="btn-secondary" onClick={() => navigate('/tickets')}>Back to tickets</button>
    </div>
  );

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
      {/* Topbar with back button */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 sticky top-0 z-20 shrink-0">
        <button onClick={() => navigate('/tickets')}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-slate-400">#{ticket.ticketNumber}</span>
            <h1 className="text-sm font-semibold text-slate-900 truncate">{ticket.subject}</h1>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <button onClick={() => setSidebarOpen(v => !v)}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors hidden lg:block"
          title={sidebarOpen ? 'Hide details' : 'Show details'}>
          {sidebarOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Messages panel */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Original description */}
            {ticket.description && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 border-l-4 border-l-indigo-500">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Original Request</p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
              </div>
            )}

            {/* Messages */}
            {messages.map(msg => (
              <MessageBubble key={msg._id} msg={msg} currentUserId={user?._id} />
            ))}

            {messages.length === 0 && (
              <div className="text-center py-16">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Send size={18} className="text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm">No replies yet — start the conversation below</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Compose area */}
          <div className="border-t border-slate-200 bg-white px-4 py-3 shrink-0">
            <div className="flex gap-2 mb-2.5">
              {[
                { type: 'public',   label: 'Public reply',  icon: Globe,  active: 'bg-indigo-100 text-indigo-700' },
                { type: 'internal', label: 'Internal note', icon: Lock,   active: 'bg-amber-100 text-amber-700' },
              ].map(({ type, label, icon: Icon, active }) => (
                <button key={type} onClick={() => setMessageType(type)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    messageType === type ? active : 'text-slate-500 hover:bg-slate-100'
                  }`}>
                  <Icon size={12} /> {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 items-end">
              <div className="flex-1 relative">
                <textarea
                  className={`input resize-none min-h-[72px] text-sm w-full pr-10 ${
                    messageType === 'internal' ? 'bg-amber-50/50 border-amber-200 focus:ring-amber-400' : ''
                  }`}
                  placeholder={messageType === 'internal'
                    ? 'Internal note — only visible to agents…'
                    : 'Write a reply… (Enter to send, Shift+Enter for new line)'}
                  value={messageContent}
                  onChange={e => setMessageContent(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
                />
              </div>
              <button type="submit" disabled={sendingMsg || !messageContent.trim()} className="btn-primary h-10 shrink-0">
                {sendingMsg
                  ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  : <Send size={15} />}
                {messageType === 'internal' ? 'Note' : 'Send'}
              </button>
            </form>
          </div>
        </div>

        {/* Details Sidebar */}
        {sidebarOpen && (
          <div className="w-72 border-l border-slate-200 bg-white overflow-y-auto shrink-0 hidden lg:block">
            <div className="p-5 space-y-5">
              <SidebarSection label="Status">
                <select className="input text-sm" value={ticket.status} onChange={e => handleStatusChange(e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </SidebarSection>

              <SidebarSection label="Priority">
                <select className="input text-sm" value={ticket.priority} onChange={e => handlePriorityChange(e.target.value)}>
                  {PRIORITIES.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                </select>
              </SidebarSection>

              <SidebarSection label="Assigned to">
                <select className="input text-sm"
                  value={ticket.assignedAgentId?._id ?? ticket.assignedAgentId ?? ''}
                  onChange={e => handleAssign(e.target.value)}>
                  <option value="">Unassigned</option>
                  {agents.map(a => {
                    const id = a.userId?._id ?? a._id;
                    return <option key={id} value={id}>{a.userId?.name ?? a.name}</option>;
                  })}
                </select>
              </SidebarSection>

              <div className="border-t border-slate-100 pt-4 space-y-3.5">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Customer</p>
                  <div className="flex items-center gap-2">
                    <Avatar name={ticket.customerId?.name} size="xs" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{ticket.customerId?.name ?? '—'}</p>
                      <p className="text-xs text-slate-400 truncate">{ticket.customerId?.email ?? ''}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Created</p>
                  <p className="text-sm text-slate-700">{formatDateTime(ticket.createdAt)}</p>
                </div>

                {ticket.sla?.responseDeadline && (
                  <div>
                    <p className="text-xs text-slate-400 mb-0.5">Response deadline</p>
                    <p className={`text-sm font-medium ${new Date() > new Date(ticket.sla.responseDeadline) ? 'text-red-600' : 'text-slate-700'}`}>
                      {formatDateTime(ticket.sla.responseDeadline)}
                      {new Date() > new Date(ticket.sla.responseDeadline) && <span className="ml-1 text-xs font-normal">(breached)</span>}
                    </p>
                  </div>
                )}

                {ticket.sla?.resolutionDeadline && (
                  <div>
                    <p className="text-xs text-slate-400 mb-0.5">Resolution deadline</p>
                    <p className={`text-sm font-medium ${new Date() > new Date(ticket.sla.resolutionDeadline) ? 'text-red-600' : 'text-slate-700'}`}>
                      {formatDateTime(ticket.sla.resolutionDeadline)}
                    </p>
                  </div>
                )}

                {ticket.tags?.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 mb-1.5">Tags</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ticket.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {ticket.history?.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Activity</p>
                  <div className="space-y-3">
                    {ticket.history.slice(-6).reverse().map((h, i) => (
                      <div key={i} className="flex gap-2 text-xs">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0" />
                        <p className="text-slate-500 leading-relaxed">
                          <span className="font-medium text-slate-700 capitalize">{h.field.replace(/([A-Z])/g, ' $1')}</span>{' '}
                          changed from <span className="text-slate-600">"{String(h.oldValue ?? 'none').replace(/_/g, ' ')}"</span> to{' '}
                          <span className="font-medium text-slate-800">"{String(h.newValue).replace(/_/g, ' ')}"</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
