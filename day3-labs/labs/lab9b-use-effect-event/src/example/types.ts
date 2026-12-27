export type ToastTheme = 'light' | 'dark';

export interface OrderChatProps {
  orderId: string;
  theme: ToastTheme;
  /** Called each time a connection is made. A state setter, so its identity never changes. */
  addConnection: (update: (count: number) => number) => void;
  showToast: (toast: { text: string; theme: ToastTheme }) => void;
}
