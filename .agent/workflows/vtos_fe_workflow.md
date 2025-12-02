---
description: Quy trình phát triển Frontend toàn diện (Comprehensive FE Workflow) cho dự án VTOS, bao gồm UI, Logic, API và các bước triển khai tính năng.
---

# Quy trình Phát triển Frontend (VTOS Project) - Phiên bản Đầy đủ

Tài liệu này định nghĩa các quy chuẩn về UI, Styling, Kiến trúc Component, Quản lý State, Cấu trúc Dữ liệu và Quy trình triển khai tính năng mới cho dự án VTOS FE.

## 1. Định nghĩa UI (UI Definitions)
Dự án sử dụng **Ant Design (antd)** làm thư viện UI chính, kết hợp với tùy chỉnh qua `ConfigProvider` và CSS global.

### Typography & Fonts
- **Font Family Chính**: `"Roboto", sans-serif`
- **Font Family Phụ**: `"Be Vietnam Pro", sans-serif` (dùng cho các tiêu đề hoặc điểm nhấn nếu cần)
- **Font Size**:
  - **Mặc định**: `14px`
  - **Panel Title**: `18px` - `20px` (font-weight: 500/700)
  - **Subtitle / Section Header**: `16px` (font-weight: 500)
  - **Input Label**: `14px` (màu `--text-primary` hoặc `#e4e6eb` trong dark mode)
  - **Input Text / Placeholder**: `14px`

### Kích thước & Spacing (Metrics)
- **Border Radius**: `4px` (Áp dụng cho Button, Input, Select, Card, Modal)
- **Control Height** (Input, Button, Select): `36px` (Chuẩn hóa trong `AntdThemeProvider`)
- **Spacing**:
  - Padding tiêu chuẩn cho Card/Panel: `10px`
  - Gap giữa các input trong Form: `10px`
  - Margin bottom cho Title: `12px`

### Box Shadow & Effects
- **Card Shadow**: `0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)` (Antd Default)
- **Hover Effect**: Transition `all 0.3s` cho các tương tác.
- **Focus Ring**: Màu `#40a9ff` (hoặc biến thể của Primary Color) với `box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2)`.

## 2. Bảng màu (Color Palette)

Hệ thống màu hỗ trợ **Light Mode** và **Dark Mode** (thông qua class `.dark` trên thẻ `html`).

### Màu chủ đạo (Primary)
- **Primary Blue**: `#1890ff` (Dùng cho Button chính, Link, Active States, Border focus)
- **Primary Hover**: `#40a9ff`

### Dark Mode Palette (CSS Variables)
Được định nghĩa trong `src/app/globals.css`:
- `--bg-dark`: `#242526` (Nền chính của trang)
- `--bg-card`: `#18191a` (Nền của Card, Panel, Modal)
- `--bg-hover`: `#3a3b3c` (Nền khi hover hoặc item phụ)
- `--text-primary`: `#e4e6eb` (Màu chữ chính)
- `--text-secondary`: `#b0b3b8` (Màu chữ phụ, label, placeholder)

### Màu trạng thái (Status)
- **Success**: `#52c41a` (Thông báo thành công, Toast)
- **Warning**: `#faad14` (Cảnh báo)
- **Error**: `#ff4d4f` (Lỗi validate, Toast lỗi)
- **Query Button**: `#efb008` (Màu đặc biệt cho nút truy vấn/tìm kiếm)

## 3. Cấu trúc Style (Styling Structure)
### File Style
- **Global**: `src/app/globals.css` (Chứa reset, font, biến CSS global, scrollbar styling).
- **Component Style**: Sử dụng file `.scss` đặt cùng thư mục với component (ví dụ: `index.scss`).
  - **Quy tắc**: Import file scss vào file `.tsx` tương ứng (`import "./index.scss";`).
- **Không bao giờ sử dụng inline style** trong bất kỳ component nào.  
- **Tuyệt đối cấm `style={{ ... }}`** trừ các trường hợp cực kỳ đặc biệt liên quan đến tính toán runtime (drag-drop, resize, canvas), và chỉ được phép sau khi **tech lead phê duyệt**

### Class Naming
- Sử dụng **BEM** (Block Element Modifier) hoặc semantic naming đơn giản.
- Ví dụ: `.page-container`, `.category__name`, `.modern-login-card`.

## 4. Cấu trúc Component & Logic

### Nguyên tắc chung
- **Functional Components**: Sử dụng React Hooks.
- **TypeScript**: Bắt buộc định nghĩa Interface/Type cho Props và State.

### Quản lý State (Redux Toolkit)
- **Store**: Cấu hình tại `src/lib/store.ts`.
- **Slices**: Đặt tại `src/lib/store/slices/`. Mỗi feature lớn nên có slice riêng (ví dụ: `shipDataSlice`, `validationErrorsSlice`).
- **Persistence**: Sử dụng `redux-persist` để lưu state quan trọng (auth, settings) vào LocalStorage.

### Các Component Đặc thù (Custom Components)
- **Data Grid**: Sử dụng `AgGridComponent` (`src/components/basicUI/cTableAG`) cho tất cả các bảng dữ liệu.
  - Hỗ trợ: Pagination, Filter, Sort, Excel Export, Paste dữ liệu.
- **Select**: Sử dụng `CapiSelect` (`src/components/basicUI/CapiSelect`) cho các dropdown cần fetch dữ liệu từ API (ví dụ: `VesselSelect`, `PortDtlSelect`).
- **Notification**: Sử dụng `showSuccess`, `showError` từ `src/hooks/useNotification.ts`.

### Hooks Thường dùng
- `useTableData`: Quản lý logic cho bảng (loading, data fetching, pagination).
- `useSelectOptions`: Quản lý việc fetch options cho các dropdown trong form.
- `useSaveData`: Quản lý logic lưu dữ liệu (batch update/create).

## 5. Cấu trúc Dữ liệu & API (Data Structure)

### Giao tiếp API
- **Client**: Sử dụng `axios` instance từ `src/config/axios.ts` (tự động xử lý Token, Refresh Token, Tenant Header).
- **Services**: Định nghĩa hàm gọi API trong `src/services/` phân theo domain (ví dụ: `om`, `ship`, `billing`).

### Định dạng Submit Form (JSON Structure)
Khi submit form hoặc lưu dữ liệu lưới, dữ liệu thường tuân theo cấu trúc DTO (Data Transfer Object) định nghĩa trong `src/model`.

**Ví dụ Payload (Tạo/Cập nhật Manifest):**
```json
{
  "id": "uuid-string-hoac-empty-neu-moi",
  "shipKey": "key-cua-tau",
  "cntrNo": "ABCD1234567",
  "cntrSize": "20",
  "cntrType": "GP",
  "oprCD": "VNC",
  "cargoTypeCD": "GP",
  "isLocal": true,
  "blNo": "BILL123",
  "status": "F",
  "cmdWeight": 20000,
  "temperature": null,
  "class": null,
  "unno": null
}
```
**Nguyên tắc:**
1. **CamelCase**: Tên trường JSON luôn là camelCase.
2. **Null Handling**: Gửi `null` cho các trường không có giá trị (thay vì bỏ qua), tùy thuộc vào yêu cầu BE.
3. **Batch Update**: Thường gửi một mảng các object (`dtoMnfLd[]`) khi lưu nhiều dòng trên lưới.

### Query Parameters (GET)
Sử dụng `filterQueryString` utility để build query string từ mảng `SearchFilter`:
- Format: `?key=value&page=1&limit=50&sort=field:asc`

## 6. Cấu trúc Thư mục & Tổ chức Code (Directory Structure)
### 6.1. Cấu trúc Tổng quan (High-Level Overview)
Dự án tuân theo cấu trúc **Next.js App Router** tiêu chuẩn, được tổ chức xoay quanh các module nghiệp vụ.
```
vtos-fe/
├── src/
│   ├── app/                # Main Application Routes (Pages & Layouts)
│   ├── components/         # Reusable UI Components
│   ├── config/             # Configuration (Axios, Constants)
│   ├── hooks/              # Custom React Hooks
│   ├── i18n/               # Internationalization Config
│   ├── lib/                # Libraries & Store (Redux)
│   ├── model/              # TypeScript Interfaces/Types (DTOs)
│   ├── services/           # API Service Functions
│   ├── styles/             # Global Styles & SCSS Variables
│   └── utils/              # Helper Functions
├── messages/               # Translation JSON files (en.json, vi.json)
├── public/                 # Static Assets (Images, Fonts)
└── ...config files         # (next.config.mjs, tailwind.config.ts, etc.)
```
### 6.2. Cấu trúc Chi tiết (Detailed Structure)
#### `src/app/` (Routes)
Tổ chức theo phân hệ nghiệp vụ để dễ quản lý và scale.
- `layout.tsx`: Root layout (Providers: Redux, Antd, Intl).
- `middleware.ts`: Xử lý routing, check token, submodule context.
- `om/`: Operation Management (Quản lý khai thác).
  - `hang_nhap/`: Hàng nhập.
  - `hang_xuat/`: Hàng xuất.
  - `container/`: Quản lý container.
- `ship/`: Quản lý Tàu.
- `billing/`: Tính cước.
- `...`: Các phân hệ khác (yard, berth, etc.).

#### `src/components/` (UI Library)
- `basicUI/`: Các component cơ bản đã được wrap lại để thống nhất UI.
  - `cTableAG/`: Wrapper cho AG Grid (quan trọng).
  - `CapiSelect/`: Các Select dropdown có sẵn logic gọi API.
  - `Cinput`, `CdatePicker`, `Cmodal`: Wrapper cho Antd components.
- `layout/`: Header, Footer, Sidebar, Breadcrumb.
- `action-button/`: Nút thao tác trên bảng (Lưu, Xóa, Thêm dòng).

#### `src/services/` (API Layer)
Tương ứng với các module trong `src/app`.
- `om/api.ts`: API cho Operation Management.
- `ship/api.ts`: API cho Ship Management.
- `selectTableApi.ts`: API dùng chung cho tất cả các dropdown (Select).

#### `src/model/` (Data Models)
Định nghĩa DTO (Data Transfer Objects) để đảm bảo type safety.
- `om/`: Models cho OM (Manifest, Container, Block...).
- `search.ts`: Interface cho SearchFilter, OrderFilter.

#### `src/lib/` (State Management)
- `store.ts`: Redux Store configuration.
- `store/slices/`: Các Redux Slices (auth, shipData, validationErrors...).

## 7. Internationalization (Đa ngôn ngữ)
Dự án sử dụng **next-intl**.

- **File ngôn ngữ**: `messages/vi.json`, `messages/en.json`.
- **Cách dùng**:
  ```tsx
  import { useTranslations } from "next-intl";
  
  const Component = () => {
    const t = useTranslations("Namespace"); // Namespace tương ứng trong file json
    return <div>{t("key")}</div>;
  }
  ```
- **Quy tắc**: Mọi text hiển thị trên UI **phải** dùng i18n, không hardcode string.

## 8. Authentication & Routing
- **Token**: Lưu trong Cookie (`token`, `refreshToken`).
- **Axios Interceptor**: Tự động đính kèm `Authorization: Bearer <token>` và `X-Tenant-ID`.
- **Middleware**: Kiểm tra token hết hạn, tự động redirect về login (`/`).
- **Submodule**: Cookie `submodule` lưu trạng thái phân hệ hiện tại (ví dụ: `/om`).

## 9. Validation & Error Handling (Kiểm tra dữ liệu)
Dự án sử dụng cơ chế validation tập trung, đặc biệt cho các bảng dữ liệu (Grid).

- **Validation Logic**: Sử dụng `validateField` (`src/utils/client/validateTable/validateField.ts`) để kiểm tra từng trường.
- **Redux Integration**:
  - `validationErrorsSlice`: Lưu trữ lỗi của từng item (dòng).
  - `useHasItemFieldError`: Hook để kiểm tra xem một dòng có lỗi hay không.
- **Hiển thị trên Grid**:
  - Sử dụng `ErrorCellRenderer` để hiển thị icon lỗi hoặc tooltip.
  - `useItemErrorCellStyle`: Highlight ô bị lỗi (thường là viền đỏ).

## 10. Real-time Communication (Socket.IO)

Dự án hỗ trợ cập nhật thời gian thực qua WebSocket.
- **Hook**: `useSocket` (`src/hooks/useSocket.ts`).
- **Cấu hình**: Kết nối tới `NEXT_PUBLIC_SOCKET_URL` với namespace `/vtos`.
- **Authentication**: Gửi token qua `auth` payload khi kết nối.
- **Sử dụng**:
  ```tsx
  const socket = useSocket();
  useEffect(() => {
    socket.on("event_name", (data) => {
      // Handle update
    });
    return () => socket.off("event_name");
  }, [socket]);
  ```

## 11. Import/Export Excel

Sử dụng thư viện `exceljs` và `file-saver` thông qua wrapper `excelUtils` (`src/utils/client/importExport/excelUtils.ts`).

- **Export**:
  - `excelUtils.exportToExcelSimple`: Xuất dữ liệu bảng ra file .xlsx.
  - Hỗ trợ định dạng (decorated), auto-fit cột, và mapping value-label.
- **Import**:
  - `excelUtils.importToAdd` / `importToReplace`: Đọc file Excel, map column header sang field name, và trả về mảng dữ liệu JSON.
  - Tự động xử lý mapping ngược từ Label (Excel) -> Value (Code) cho các cột dropdown.

## 12. Quy trình Thêm tính năng mới (Step-by-Step Workflow)

Để thêm một trang quản lý mới (ví dụ: Quản lý Container):

1.  **Bước 1: Định nghĩa Model (DTO)**
    - Tạo file `src/model/om/container/containerDto.ts`.
    - Định nghĩa interface khớp với response BE.

2.  **Bước 2: Tạo API Service**
    - Thêm hàm `getContainers`, `createContainer`, `updateContainer` vào `src/services/om/api.ts`.
    - Sử dụng `filterQueryString` cho hàm GET.

3.  **Bước 3: Tạo Page Component**
    - Tạo thư mục `src/app/om/container/page.tsx`.
    - Sử dụng hook `useTableData` để khởi tạo state cho grid.

4.  **Bước 4: Cấu hình Cột (Columns)**
    - Tạo file `_components/Table/ContainerColumns.ts`.
    - Định nghĩa `columnDefs` cho AG Grid.
    - Sử dụng `cellRenderer` nếu cần hiển thị custom (nút xóa, edit).

5.  **Bước 5: Xây dựng UI & Tích hợp**
    - Thêm `AgGridComponent` vào page.
    - Thêm `Filter` component (nếu cần search nâng cao).
    - Tích hợp `useSelectOptions` nếu có dropdown (ví dụ: chọn Hãng tàu, Loại hàng).

6.  **Bước 6: Xử lý Logic Lưu/Xóa & Validate**
    - Sử dụng `useSaveData` để handle việc lưu batch.
    - Implement `validateRowData` sử dụng `validateField` để kiểm tra tính hợp lệ của dữ liệu trước khi lưu.

7.  **Bước 7: Test & Polish**
    - Kiểm tra hiển thị trên Dark Mode.
    - Kiểm tra đa ngôn ngữ (thêm key vào `vi.json`).
    - Verify luồng error handling (Notification hiển thị đúng lỗi).