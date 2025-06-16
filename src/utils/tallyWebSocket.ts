/* eslint-disable @typescript-eslint/no-explicit-any */
import { WebSocketConnection } from "./websocket";

// Singleton instance for tally WebSocket
let tallySocketInstance: WebSocketConnection | null = null;

// Available event types for tally operations
export enum TallySocketEvent {
  // Sự kiện tại khu vực sân bãi
  APRON = "APRON",
  // Sự kiện bắt đầu công việc
  JOB_START = "BEGIN_QUAYJOB",
  // Sự kiện hoàn thành công việc
  JOB_COMPLETE = "JOB_COMPLETE",
}

/**
 * Lấy hoặc tạo mới instance WebSocket đơn lẻ cho hoạt động tally
 * @returns Instance WebSocketConnection
 */
export function getTallySocket(): WebSocketConnection {
  if (!tallySocketInstance) {
    // Khởi tạo với URL máy chủ WebSocket phù hợp
    // Thay thế bằng endpoint WebSocket thực tế trong môi trường production
    tallySocketInstance = new WebSocketConnection("ws://127.0.0.1:51309");
    // Kết nối tới máy chủ WebSocket
    tallySocketInstance.connect();

    // Thêm ghi log trạng thái kết nối
    tallySocketInstance.onStatusChange((status) => {
      console.log(`Tình trạng WebSocket Tally: ${status}`);
    });
  }

  // Trả về instance đã được tạo
  return tallySocketInstance;
}

/**
 * Phát ra sự kiện tally qua WebSocket
 * @param eventType Loại sự kiện (từ enum TallySocketEvent)
 * @param payload Dữ liệu gửi đi kèm với sự kiện
 * @returns boolean chỉ ra việc gửi có thành công hay không
 */
export function emitTallyEvent(
  eventType: TallySocketEvent,
  payload: any
): boolean {
  // Lấy kết nối socket
  const socket = getTallySocket();

  if (socket.isConnected()) {
    const eventData = {
      type: eventType,
      data: payload,
      timestamp: new Date().toISOString(),
    };

    socket.send(JSON.stringify(eventData));
    console.log(`Emitted ${eventType} event via WebSocket`);
    return true;
  } else {
    console.warn(`Failed to emit ${eventType}: WebSocket not connected`);
    return false;
  }
}
