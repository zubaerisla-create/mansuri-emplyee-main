import Constants from 'expo-constants';
import { setNotification } from '../store/slices/notificationSlice';
import { store } from '../store/store';

const DEFAULT_WS_URL = 'wss://api.pepeep.com';
const WS_URL = (process.env.EXPO_PUBLIC_WS_URL || Constants.expoConfig?.extra?.WS_URL) ?? DEFAULT_WS_URL;

function normalizeWebSocketUrl(url: string) {
  if (url.startsWith('ws://') || url.startsWith('wss://')) return url;
  if (url.startsWith('https://')) return url.replace(/^https:\/\//, 'wss://');
  if (url.startsWith('http://')) return url.replace(/^http:\/\//, 'ws://');
  return `ws://${url}`;
}

class SocketService {
  private socket: WebSocket | null = null;
  private baseUrl: string = normalizeWebSocketUrl(WS_URL);

  connect(branchId: string, token: string) {
    if (this.socket) {
      this.socket.close();
    }

    const url = `${this.baseUrl}/ws/orders/branch/${branchId}/?token=${token}`;
    console.log('Connecting to WebSocket:', url);

    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      console.log('WebSocket Connected ✅');
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WebSocket Message Received 📩:', data);
        
        if (data.type === 'user_arrived') {
          store.dispatch(setNotification(data));
        } else if (data.message || data.notification) {
          // Handle other global alerts if needed
          // store.dispatch(setNotification({ ...data, type: 'general' }));
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket Error ❌:', error);
    };

    this.socket.onclose = (event) => {
      console.log('WebSocket Closed 🔴:', event.reason);
      // Optional: implement reconnect logic
    };
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export default new SocketService();
