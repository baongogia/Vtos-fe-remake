import { useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import SocketClient from "../socket";

// Hook tùy chỉnh để sử dụng socket trong các component React
const useSocket = () => {
  // State để lưu trữ instance socket
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Lấy instance socket từ SocketClient
    const socketInstance = SocketClient.getInstance();
    // Lưu vào state
    setSocket(socketInstance);

    return () => {
      // Ngắt kết nối socket khi component unmount để tránh rò rỉ bộ nhớ
      socketInstance.disconnect();
    };
  }, []);

  // Trả về instance socket để sử dụng trong component
  return socket;
};

export default useSocket;
