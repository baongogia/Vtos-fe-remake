export class WebSocketConnection {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;
  private connectionStatus:
    | "connecting"
    | "connected"
    | "disconnected"
    | "failed" = "disconnected";
  private statusListeners: ((status: string) => void)[] = [];

  constructor(url: string) {
    this.url = url;
  }

  connect() {
    try {
      this.setStatus("connecting");
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log("WebSocket Connected");
        this.reconnectAttempts = 0;
        this.setStatus("connected");
      };

      this.ws.onclose = () => {
        console.log("WebSocket Disconnected");
        this.setStatus("disconnected");
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error("WebSocket Error:", error);
        this.setStatus("failed");
      };
    } catch (error) {
      console.error("WebSocket Connection Error:", error);
      this.setStatus("failed");
      this.attemptReconnect();
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`
      );

      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  private setStatus(
    status: "connecting" | "connected" | "disconnected" | "failed"
  ) {
    this.connectionStatus = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  onStatusChange(callback: (status: string) => void) {
    this.statusListeners.push(callback);
    return () => {
      this.statusListeners = this.statusListeners.filter(
        (cb) => cb !== callback
      );
    };
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else {
      console.error("WebSocket is not connected");
    }
  }

  onMessage(callback: (event: MessageEvent) => void) {
    if (this.ws) {
      this.ws.onmessage = callback;
    }
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  getStatus(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Usage example:
/*
const ws = new WebSocketConnection('ws://your-server-url');
ws.connect();

ws.onMessage((event) => {
  console.log('Received:', event.data);
});

ws.send('Hello Server!');

// When done:
ws.close();
*/
