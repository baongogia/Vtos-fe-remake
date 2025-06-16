import { Manager, Socket } from "socket.io-client";

// URL máy chủ socket, lấy từ biến môi trường hoặc mặc định là localhost:4001
const SOCKET_SERVER_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "ws://localhost:4001/";

class SocketClient {
  // Biến static để lưu trữ instance duy nhất của socket
  private static instance: Socket;

  // Constructor riêng tư để ngăn chặn việc khởi tạo từ bên ngoài
  private constructor() {}

  // Phương thức static để lấy instance của socket (Singleton pattern)
  public static getInstance(): Socket {
    // Nếu instance chưa được khởi tạo
    if (!SocketClient.instance) {
      // Tạo một manager mới để quản lý kết nối socket
      const manager = new Manager(SOCKET_SERVER_URL, {
        reconnection: true, // Cho phép kết nối lại
        reconnectionAttempts: 5, // Số lần thử kết nối lại tối đa
        reconnectionDelay: 3000, // Thời gian chờ giữa các lần kết nối lại (ms)
        query: { provider: "vtos" }, // Tham số truy vấn
      });

      // Khởi tạo socket với namespace mặc định
      SocketClient.instance = manager.socket("/", {
        // Phần xác thực có thể thêm vào sau
        // auth: {
        //   token: "token_xác_thực",
        // },
      });

      // Kết nối đến máy chủ socket
      SocketClient.instance.connect();
      console.log(`Socket connected to ${SOCKET_SERVER_URL}`);
    }
    // Trả về instance đã tạo
    return SocketClient.instance;
  }
}

export default SocketClient;
