/** A stand-in for a chat server. It takes half a second to connect, then sends a message every 2 seconds. */
export interface Connection {
  onConnected: (listener: () => void) => void;
  onMessage: (listener: (text: string) => void) => void;
  connect: () => void;
  disconnect: () => void;
}

const REPLIES = ['Where is my parcel?', 'Can I change the address?', 'Thank you!', 'Is the invoice ready?'];

export function createConnection(orderId: string): Connection {
  let connected = () => {};
  let message: (text: string) => void = () => {};
  let connectTimer: ReturnType<typeof setTimeout>;
  let messageTimer: ReturnType<typeof setInterval>;
  let count = 0;

  return {
    onConnected: (listener) => (connected = listener),
    onMessage: (listener) => (message = listener),
    connect() {
      connectTimer = setTimeout(() => {
        connected();
        messageTimer = setInterval(() => message(`${orderId}: ${REPLIES[count++ % REPLIES.length]}`), 2000);
      }, 500);
    },
    disconnect() {
      clearTimeout(connectTimer);
      clearInterval(messageTimer);
    },
  };
}
