import { useEffect, useState } from "react";
import { WebSocketConnection } from "@/utils/websocket";

export function WebSocketExample() {
  const [status, setStatus] = useState<string>("disconnected");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const ws = new WebSocketConnection("ws://127.0.0.1:51309");

    // Subscribe to status changes
    const unsubscribe = ws.onStatusChange((newStatus) => {
      setStatus(newStatus);
      if (newStatus === "failed") {
        setError(
          "WebSocket connection failed. Please check if the server is running."
        );
      }
    });

    ws.connect();

    ws.onMessage((event) => {
      console.log("Received message:", event.data);
    });

    return () => {
      unsubscribe(); // Remove status listener
      ws.close(); // Clean up on unmount
    };
  }, []);

  return (
    <div>
      <h2>WebSocket Status: {status}</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p>Attempting to connect to: ws://127.0.0.1:51309</p>
    </div>
  );
}
