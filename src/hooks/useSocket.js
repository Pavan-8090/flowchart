import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export function useSocket(flowchartId, onUpdate) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!flowchartId) return;

    socketRef.current = io(process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000');

    socketRef.current.emit('join-flowchart', flowchartId);

    socketRef.current.on('flowchart-updated', (data) => {
      if (onUpdate) {
        onUpdate(data);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-flowchart', flowchartId);
        socketRef.current.disconnect();
      }
    };
  }, [flowchartId, onUpdate]);

  const emitUpdate = (data) => {
    if (socketRef.current && flowchartId) {
      socketRef.current.emit('flowchart-update', {
        flowchartId,
        ...data,
      });
    }
  };

  return { emitUpdate };
}






