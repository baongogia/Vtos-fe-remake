# TÀI LIỆU ĐẶC TẢ KỸ THUẬT FRONTEND (FRONTEND SPECIFICATION)

## 1. Hệ thống Design Tokens & UI (UI Definitions)

Quy định các hằng số giao diện để đảm bảo tính nhất quán trên toàn hệ thống.

### Spacing System (Hệ thống khoảng cách)

- **Base unit (đơn vị cơ sở)**: 4px.
- **Padding Container (Panel/Card)**:
  - Desktop: `12px`
  - Mobile: `16px`
- **Gap (Khoảng cách giữa các phần tử)**:
  - Form inputs (vertical): `12px`
  - Button groups (horizontal): `12px`

### Typography (Kiểu chữ & Kích thước)

- **Panel Title (Tiêu đề khung)**: Font-size `18px` hoặc `20px`, Weight `600` (Semi-bold), Line-height `1.4`.
- **Subtitle (Mô tả phụ)**: Font-size `14px`, Color `Text-Secondary`, Weight `400`.
- **Input Label (Nhãn trường nhập)**: Font-size `14px`, Weight `500`, Margin-bottom `6px`.
- **Input Text/Placeholder**: Font-size `14px`, Color `Text-Primary` (input) / `Text-Placeholder` (placeholder).
- **Table Header**: Font-size `13px`, Uppercase, Weight `700`.

### Shape & Effects (Hình khối & Hiệu ứng)

- **Border Radius**:
  - Button/Input: `6px` hoặc `8px` (Modern standard).
  - Card/Panel/Modal: `12px`.
- **Box Shadow**:
  - Level 1 (Card/Input): `0 1px 2px rgba(0,0,0,0.05)`.
  - Level 2 (Dropdown/Hover): `0 4px 6px -1px rgba(0,0,0,0.1)`.
  - Level 3 (Modal/Floating): `0 10px 15px -3px rgba(0,0,0,0.1)`.

---

## 2. Chiến lược màu sắc (Color Palette Strategy)

Định nghĩa màu theo vai trò (Semantic Naming) thay vì gọi tên màu trực tiếp.

### Brand Colors (Màu thương hiệu)

- **Primary-Main**: Dùng cho nút chính (Primary Button), Active states, Links, Border highlight.
- **Primary-Surface**: (Màu nhạt 10-20%) Dùng cho background hover, background của trạng thái selected.

### Neutral Colors (Màu trung tính)

- **Surface-100** (`#FFFFFF`): Nền Card, Modal.
- **Surface-200** (`#F8F9FA`): Nền tổng thể trang (Page Background).
- **Border-Color**: Dùng cho kẻ bảng, viền input.

### Text Colors (Màu chữ)

- **Text-Title**: Màu đậm nhất (gần đen) cho tiêu đề.
- **Text-Body**: Màu chính cho nội dung.
- **Text-Disabled**: Màu xám nhạt cho nút/input bị khóa.

### Functional Colors (Màu chức năng)

- **Success**: Thông báo thành công, trạng thái "Completed".
- **Warning**: Cảnh báo, trạng thái "Pending".
- **Error**: Báo lỗi validate form, trạng thái "Failed".

---

## 3. Cấu trúc Style & CSS Architecture

Quy định về cách tổ chức file style và quy tắc đặt tên.

### Công nghệ sử dụng

- **SCSS**: Sử dụng cho các component và page-level styling.
- **CSS (globals.css)**: Dùng cho global styles và CSS reset.
- **CSS Modules** (Optional): Có thể sử dụng cho component-specific styles (Ví dụ: `utilities.module.scss`).

### File Generation

- **Global Styles**: File `src/app/globals.css` chứa toàn bộ styles global (CSS reset, AG Grid imports, Dark mode variables).
- **Feature Styles**: File `src/app/index.scss` chứa styles cho các page-level features (Login page, containers, etc.).
- **Component Styles**: Mỗi Component có thể có 1 file `.scss` riêng nằm cùng thư mục hoặc trong `src/styles/` (Ví dụ: `useNotification.ts` có `notification.scss`).
- **Utility Styles**: File `src/styles/utilities.module.scss` cho các utility classes tái sử dụng.

### Quy tắc đặt tên Class (Naming Convention)

- **BEM (Block Element Modifier)**: Khuyến khích sử dụng để tránh xung đột style global.
  - Ví dụ: `.card__header--active`, `.form-input__label`.
- **Utility Classes**: Nếu dùng Tailwind hoặc utility classes tự định nghĩa.
  - Ví dụ: `px-4 py-2 rounded-lg`.

---

## 4. Kiến trúc Component & State Management

Quy định về code logic và thư viện.

### Cấu trúc thư mục (Folder Structure)

```plaintext
src/
├── app/                    # Next.js App Router (Pages & Layouts)
│   ├── (error)/            # Error handling pages
│   ├── om/                 # Feature: Operation Management (hang_nhap, hang_xuat, etc.)
│   ├── berth/              # Feature: Berth planning
│   ├── ship/               # Feature: Ship management
│   ├── yard/               # Feature: Yard operations
│   ├── billing/            # Feature: Billing
│   ├── globals.css         # Global CSS styles
│   ├── index.scss          # Feature-level SCSS
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Root page
│   ├── AntdThemeProvider.tsx
│   └── StoreProvider.tsx   # Redux Provider wrapper
├── components/             # Reusable UI components
│   ├── common/             # Generic components (Buttons, Inputs)
│   ├── siderComponents/    # Sidebar specific components
│   ├── ui/                 # Atomic UI elements
│   ├── DataGrid/           # AG Grid wrapper components
│   ├── layout/             # Layout components (Header, Footer)
│   └── [feature-components]/  # Feature-specific UI components
├── config/                 # Configuration files
│   └── axios.ts            # Axios instance & interceptors
├── hooks/                  # Custom React Hooks
│   ├── useSocket.ts        # Socket connection logic
│   ├── useNotification.ts  # Notification wrappers
│   ├── useLockView.ts      # Lock view logic
│   └── [custom-hooks]      # Feature-specific hooks
├── lib/                    # Core libraries and utilities
│   ├── store.ts            # Redux store configuration (configureStore, persistor)
│   ├── RootReducer.ts      # Combine all reducers
│   ├── hooks.ts            # Typed Redux hooks (useAppDispatch, useAppSelector)
│   └── store/
│       └── slices/         # Redux slices (loginSlice, shipDataSlice, etc.)
├── messages/               # i18n translation files
│   ├── en.json
│   └── vi.json
├── model/                  # TypeScript Interfaces and Types
│   ├── dtoUpdate.ts        # Data Transfer Objects
│   ├── enums.ts            # Global Enums
│   ├── select.ts           # Select/Dropdown types
│   └── [feature-models]/   # Feature-specific models (berth/, ship/, etc.)
├── services/               # API Service layers
│   └── [feature-services]/ # API calls organized by feature
├── socket/                 # Socket.IO logic
├── styles/                 # Shared SCSS/CSS utilities
│   ├── utilities.module.scss
│   └── slideAnimations.scss
├── utils/                  # Helper functions
│   ├── client/             # Client-side utilities (getCookie, etc.)
│   └── [utility-functions]
├── i18n/                   # i18n configuration
│   └── request.ts
└── middleware.ts           # Next.js middleware
```

### Nguyên tắc đặt tên biến (Naming)

- **Component**: `PascalCase` (Ví dụ: `UserProfile`, `SubmitButton`).
- **Hàm/Biến**: `camelCase` (Ví dụ: `handleLogin`, `isLoading`).
- **Hằng số**: `UPPER_SNAKE_CASE` (Ví dụ: `API_TIMEOUT`, `MAX_RETRY`).

### Quản lý State (Redux Toolkit)

- **Store Location**: `src/lib/store.ts`.
- **Redux Persist**: Sử dụng `redux-persist` với `localStorage` để lưu trữ state giữa các sessions.
- **Root Reducer**: `src/lib/RootReducer.ts` - Combine tất cả slices.
- **Slices**: Located in `src/lib/store/slices/`, chia nhỏ state theo tính năng:
  - `loginSlice.ts` (authSlice): Quản lý authentication state.
  - `shipDataSlice.ts`: Quản lý ship/vessel data.
  - `cntrDetailsSlice.ts`: Container details.
  - `permissions.ts`: User permissions.
  - `breadcrumb.ts`: Sidebar/Breadcrumb state.
  - `messagesSlice.ts`: Notification messages.
  - `lockedDeviceSlice.ts`: Device lock state.
  - `validationErrorsSlice.ts`: Form validation errors.
  - `bayDataGCSlice.ts`: Bay planning data.
- **Typed Hooks**: `src/lib/hooks.ts` - Provide `useAppDispatch` và `useAppSelector` với TypeScript types.
- **Selector**: Đặt tên bắt đầu bằng `select...` (Ví dụ: `selectCurrentUser`).

### Packages bắt buộc

- **Framework**: `next` (14.2.12) - Next.js App Router.
- **Language**: `typescript` (^5).
- **UI Library**: `antd` (^5.24.0) - Ant Design.
- **Data Grid**: `@ag-grid-community/react` & `@ag-grid-enterprise/menu` (^32.3.0) - AG Grid Enterprise.
- **State Management**: `@reduxjs/toolkit` (^2.3.0), `react-redux` (^9.1.2), `redux-persist` (^6.0.0).
- **HTTP Client**: `axios` (^1.7.7) - Đã cấu hình interceptor tại `src/config/axios.ts`.
- **Real-time**: `socket.io-client` (^4.8.1) - WebSocket communication.
- **i18n**: `next-intl` (^3.21.1) - Internationalization.
- **Date**: `dayjs` (^1.11.13) - Date manipulation.
- **Styling**: `sass` (^1.79.4) - SCSS preprocessor.
- **Icons**: `react-icons` (^5.3.0).
- **Excel**: `exceljs` (^4.4.0), `file-saver` (^2.0.5) - Export to Excel.
- **Charts**: `recharts` (^2.13.3) - Data visualization.
- **Drag & Drop**: `react-draggable` (^4.4.6).
- **Responsive**: `react-responsive` (^10.0.0).
- **Print**: `react-to-print` (^3.0.5).

---

## 5. Cấu trúc Dữ liệu giao tiếp (Data Interface / API Contract)

Quy định định dạng JSON khi gửi dữ liệu lên Server (BE).

### Nguyên tắc chung

Dữ liệu luôn được đóng gói trong một object tiêu chuẩn.

### Mẫu Submit Form (Request Payload)

Khi người dùng bấm Submit, FE sẽ gom dữ liệu và gửi theo format:

```json
{
  "action": "CREATE_USER", // (Tuỳ chọn) Định danh hành động
  "timestamp": "2024-10-24T10:00:00Z",
  "payload": {
    "username": "nguyenvana",
    "email": "a@example.com",
    "role_id": 1,
    "settings": {
      // Nested object nếu cần
      "theme": "dark",
      "notifications": true
    }
  },
  "meta": {
    "device": "desktop",
    "version": "1.0.2"
  }
}
```

### Xử lý phản hồi (Response Handling)

- FE phải hứng `errorCode` và `message` từ BE.
- Hiển thị Toast/Notification đúng màu sắc (Success/Error) đã định nghĩa ở mục 2.
- Sử dụng `useNotification` hook để hiển thị thông báo chuẩn.
