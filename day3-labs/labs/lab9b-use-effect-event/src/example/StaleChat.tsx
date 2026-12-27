import { useEffect } from 'react';
import { createConnection } from './connection';
import type { OrderChatProps } from './types';

export function StaleChat({ orderId, theme, addConnection, showToast }: OrderChatProps) {
  useEffect(() => {
    const connection = createConnection(orderId);
    connection.onConnected(() => addConnection((n) => n + 1));
    connection.onMessage((text) => showToast({ text, theme })); // the theme from the first render, forever
    connection.connect();
    return () => connection.disconnect();
    // Silencing the linter keeps the connection, and hides a stale closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  return null;
}
