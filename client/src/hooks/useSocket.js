import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../stores/authStore';

let _socket = null;

export function useSocket() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (!_socket || _socket.disconnected) {
      // Connect directly to the backend (not through the Vite proxy)
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      _socket = io(backendUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 2000,
        reconnectionAttempts: 5,
      });

      _socket.on('connect', () => {
        console.info('[socket] connected:', _socket.id);
      });
      _socket.on('connect_error', (err) => {
        console.warn('[socket] connection error:', err.message);
      });
    }

    return () => {
      // Keep alive across route changes — disconnect only on logout via disconnectSocket()
    };
  }, [user]);

  return _socket;
}

export function getSocket() {
  return _socket;
}

export function disconnectSocket() {
  if (_socket) {
    _socket.disconnect();
    _socket = null;
  }
}
