'use client'

import { useEffect, useRef, useState, createContext, useContext } from 'react';

type WebSocketContextType = {
  socket: WebSocket | null;
  sendMessage: (type: string, payload: any) => void;
  lastMessage: any;
};

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // In dev, Next.js hot reload might cause double connections, handle carefully
    const connect = () => {
        // Connect to separate WS port 3002
        const wsUrl = 'ws://localhost:3002'; 
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log('Connected to WebSocket');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                setLastMessage(data);
            } catch (e) {
                console.error('Failed to parse WS message', event.data);
            }
        };

        ws.onclose = () => {
            console.log('Disconnected from WebSocket');
            // Reconnect logic
            reconnectTimeout.current = setTimeout(connect, 3000);
        };
        
        ws.onerror = (err) => {
             console.error('WebSocket Error', err);
             ws.close();
        }

        setSocket(ws);

        return () => {
            ws.close();
            if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
        };
    };

    const cleanup = connect();
    return cleanup;
  }, []);

  const sendMessage = (type: string, payload: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, payload }));
    }
  };

  return (
    <WebSocketContext.Provider value={{ socket, sendMessage, lastMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export const useWebSocket = () => {
    const context = useContext(WebSocketContext);
    if (!context) throw new Error('useWebSocket must be used within WebSocketProvider');
    return context;
}
