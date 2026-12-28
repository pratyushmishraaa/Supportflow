import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useKeyboardShortcuts({ onNewTicket, onSearch } = {}) {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      // Skip if typing in an input/textarea
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.activeElement?.contentEditable === 'true') return;

      // Cmd/Ctrl + K → focus search / command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onSearch?.();
        return;
      }

      // G then D → go to dashboard
      if (e.key === 'g') {
        const handler2 = (e2) => {
          document.removeEventListener('keydown', handler2);
          if (e2.key === 'd') navigate('/dashboard');
          if (e2.key === 't') navigate('/tickets');
          if (e2.key === 'a') navigate('/analytics');
          if (e2.key === 'm') navigate('/members');
          if (e2.key === 's') navigate('/settings');
        };
        document.addEventListener('keydown', handler2);
        setTimeout(() => document.removeEventListener('keydown', handler2), 1500);
        return;
      }

      // C → create new ticket
      if (e.key === 'c') {
        onNewTicket?.();
        return;
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [navigate, onNewTicket, onSearch]);
}
