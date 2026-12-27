import { useEffect, useEffectEvent } from 'react';
import { createConnection } from './connection';
import type { OrderChatProps } from './types';

export function EffectEventChat({ orderId, theme, addConnection, showToast }: OrderChatProps) {
  // Not reactive: reads the latest theme when a message arrives.
  const onMessage = useEffectEvent((text: string) => showToast({ text, theme }));

  // Reactive: only a new order needs a new connection.
  useEffect(() => {
    const connection = createConnection(orderId);
    connection.onConnected(() => addConnection((n) => n + 1));
    connection.onMessage((text) => onMessage(text));
    connection.connect();
    return () => connection.disconnect();
  }, [orderId, addConnection]);

  return null;
}
