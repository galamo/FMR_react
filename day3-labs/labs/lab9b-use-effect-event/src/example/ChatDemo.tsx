import { useState, type ComponentType } from 'react';
import { Card } from '@shared/ui/Card';
import type { OrderChatProps, ToastTheme } from './types';
import './chat.css';

interface Settings {
  orderId: string;
  theme: ToastTheme;
}

export function useChatSettings() {
  const [settings, setSettings] = useState<Settings>({ orderId: 'ORD-2041', theme: 'light' });

  const controls = (
    <Card title="Settings">
      <div className="row">
        <label className="row">
          Order
          <select value={settings.orderId} onChange={(event) => setSettings({ ...settings, orderId: event.target.value })}>
            <option>ORD-2041</option>
            <option>ORD-2042</option>
          </select>
        </label>
        <label className="row">
          <input
            type="checkbox"
            checked={settings.theme === 'dark'}
            onChange={(event) => setSettings({ ...settings, theme: event.target.checked ? 'dark' : 'light' })}
          />
          Dark messages
        </label>
      </div>
    </Card>
  );

  return { settings, controls };
}

export function ChatPanel({ title, Chat, settings }: { title: string; Chat: ComponentType<OrderChatProps>; settings: Settings }) {
  const [connections, setConnections] = useState(0);
  const [toast, setToast] = useState<{ text: string; theme: ToastTheme } | null>(null);

  return (
    <Card title={title}>
      <Chat {...settings} addConnection={setConnections} showToast={setToast} />
      <p>
        Times connected: <span className="big-number" data-testid="connections">{connections}</span>
      </p>
      <p className={`toast toast-${toast?.theme ?? 'empty'}`} data-testid="toast">
        {toast ? `${toast.text} (${toast.theme})` : 'Waiting for a message…'}
      </p>
    </Card>
  );
}
