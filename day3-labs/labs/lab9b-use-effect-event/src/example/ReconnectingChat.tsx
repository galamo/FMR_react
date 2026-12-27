import { useEffect } from 'react';
import { createConnection } from './connection';
import type { OrderChatProps } from './types';

export function ReconnectingChat({ orderId, theme, addConnection, showToast }: OrderChatProps) {
  useEffect(() => {
    const connection = createConnection(orderId);
    connection.onConnected(() => addConnection((n) => n + 1));
    connection.onMessage((text) => showToast({ text, theme }));
    connection.connect();
    return () => connection.disconnect();
    // The Effect reads theme, so theme must be here. Every theme change drops the connection.
  }, [orderId, theme, addConnection, showToast]);

  return null;
}
