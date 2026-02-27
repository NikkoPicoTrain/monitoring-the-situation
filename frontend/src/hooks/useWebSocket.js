import { useEffect, useRef, useState, useCallback } from 'react';
import { API_BASE } from '../services/apiBase';

// In dev, connect through Vite proxy using current host.
// In production, derive WS URL from VITE_WS_URL or VITE_API_URL.
const WS_URL = import.meta.env.VITE_WS_URL
  || (API_BASE ? API_BASE.replace(/^http/, 'ws') + '/ws' : `ws://${window.location.host}/ws`);

export function useWebSocket(onMessage) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimeout = useRef(null);

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        console.log('[WS] Connected');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (onMessage) onMessage(data);
        } catch (err) {
          console.error('[WS] Parse error:', err);
        }
      };

      ws.onclose = () => {
        console.log('[WS] Disconnected');
        setIsConnected(false);
        reconnectTimeout.current = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => console.error('[WS] Error:', error);

      wsRef.current = ws;
    } catch (error) {
      console.error('[WS] Connection failed:', error);
    }
  }, [onMessage]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { isConnected };
}

export default useWebSocket;
