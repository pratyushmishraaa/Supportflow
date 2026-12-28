import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, BarChart3,
  Settings, LogOut, Shield, Users, Keyboard,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useAuth } from '../../stores/authStore';
import { logout as apiLogout } from '../../api/auth';
import { Avatar } from '../ui/Avatar';
import { disconnectSocket } from '../../hooks/useSocket';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard',  shortcut: 'G then D' },
  { to: '/tickets',   icon: Ticket,          label: 'Tickets',    shortcut: 'G then T' },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics',  shortcut: 'G then A' },
  { to: '/members',   icon: Users,           label: 'Members',    shortcut: 'G then M' },
  { to: '/settings',  icon: Settings,        label: 'Settings',   shortcut: 'G then S' },
];

function NavItem({ to, icon: Icon, label, shortcut }) {
  return (
    <NavLink
      to={to}
      title={shortcut}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
          isActive
            ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        )
      }
    >
      <Icon size={18} className="shrink-0" />
      <span className="flex-1">{label}</span>
    </NavLink>
  );
}

function ShortcutsHint() {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setShow(v => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
      >
        <Keyboard size={13} />
        Keyboard shortcuts
      </button>
      {show && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-slate-900 text-white rounded-xl p-3 shadow-xl text-xs space-y-1.5 z-50">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-2">Navigation</p>
          {[
            ['G → D', 'Dashboard'],
            ['G → T', 'Tickets'],
            ['G → A', 'Analytics'],
            ['G → M', 'Members'],
            ['G → S', 'Settings'],
            ['C', 'New ticket'],
            ['⌘K', 'Focus search'],
          ].map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="text-slate-400">{label}</span>
              <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-200 font-mono">{key}</kbd>
            </div>
          ))}
          <button onClick={() => setShow(false)} className="mt-2 w-full text-center text-slate-500 hover:text-slate-300 text-[10px]">close</button>
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { user, org, signOut } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiLogout(localStorage.getItem('refreshToken'));
    } catch { /* ignore */ }
    disconnectSocket();
    signOut();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <aside className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm shadow-indigo-200">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-slate-900 tracking-tight">SupportFlow</span>
        </div>
        {org && (
          <div className="mt-3 px-2.5 py-2 bg-slate-50 rounded-lg border border-slate-100">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Workspace</p>
            <p className="text-sm font-semibold text-slate-800 truncate mt-0.5">{org.name}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-3 border-t border-slate-100 space-y-1">
        <ShortcutsHint />

        <div className="flex items-center gap-3 px-2 py-2.5 rounded-lg">
          <Avatar name={user?.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={15} />
          {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
  );
}
