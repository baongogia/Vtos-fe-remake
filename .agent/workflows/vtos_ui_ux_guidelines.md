---
description: Quy định chi tiết về UI/UX (Design System) cho dự án VTOS
---

# Quy định UI/UX & Design System (VTOS Project)

Tài liệu này quy định chi tiết về hệ thống thiết kế (Design System), bao gồm màu sắc, typography, spacing, và các nguyên tắc styling cho dự án VTOS. Mục tiêu là đảm bảo tính nhất quán (consistency) trên toàn bộ ứng dụng.

## 1. Typography (Kiểu chữ)

Dự án sử dụng 2 font chữ chính.

### Font Family
- **Primary Font**: `"Roboto", sans-serif`
  - Dùng cho toàn bộ nội dung chính: body text, input, button, table data.
- **Secondary Font**: `"Be Vietnam Pro", sans-serif`
  - Dùng cho các tiêu đề lớn (Headings), điểm nhấn thương hiệu hoặc các thành phần dashboard cần sự hiện đại.

### Font Size & Weight Scale
| Thành phần (Component) | Kích thước (Size) | Độ đậm (Weight) | Line Height | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **H1 / Page Title** | `24px` | 700 (Bold) | 1.3 | Tiêu đề trang chính |
| **H2 / Panel Title** | `18px` - `20px` | 500 (Medium) / 700 | 1.4 | Tiêu đề của các Card/Panel |
| **H3 / Section Title** | `16px` | 500 (Medium) | 1.4 | Tiêu đề mục con |
| **Body Text** | `14px` | 400 (Regular) | 1.5 | Nội dung chuẩn |
| **Input Label** | `14px` | 400 / 500 | 1.5 | Nhãn của ô nhập liệu |
| **Small Text** | `12px` | 400 | 1.4 | Chú thích, tooltip |

## 2. Color System (Hệ thống màu)

Hệ thống màu được thiết kế để hỗ trợ cả **Light Mode** và **Dark Mode**.

### Brand Colors (Màu thương hiệu)
- **Primary Blue**: `#1890ff`
  - Dùng cho: Button chính (`type="primary"`), Links, Active States, Border khi Focus.
- **Primary Hover**: `#40a9ff`
  - Dùng cho: Trạng thái Hover của các thành phần Primary.

### Semantic Colors (Màu ngữ nghĩa)
Dùng để thông báo trạng thái hệ thống.
- **Success (Thành công)**: `#52c41a`
  - Dùng cho: Toast success, Badge trạng thái "Hoàn thành", "Active".
- **Warning (Cảnh báo)**: `#faad14`
  - Dùng cho: Toast warning, Badge trạng thái "Chờ", "Lưu ý".
- **Error (Lỗi)**: `#ff4d4f`
  - Dùng cho: Toast error, Viền Input khi validate lỗi, Text báo lỗi.
- **Info (Thông tin)**: `#1890ff` (dùng chung Primary) hoặc `#909399`.
- **Special Action**: `#efb008`
  - Dùng riêng cho nút **Query/Tìm kiếm** (`.btn-query`) để tạo điểm nhấn hành động chính.

### Neutral Colors (Màu trung tính) & Dark Mode Mapping

| Token | Light Mode Value | Dark Mode Value (Var) | Sử dụng |
| :--- | :--- | :--- | :--- |
| **Background** | `#ffffff` / `#f0f2f5` | `var(--bg-dark)` (`#242526`) | Nền trang web |
| **Surface / Card** | `#ffffff` | `var(--bg-card)` (`#18191a`) | Nền của Card, Modal, Dropdown |
| **Hover Item** | `#f5f5f5` | `var(--bg-hover)` (`#3a3b3c`) | Nền khi hover vào row bảng, menu item |
| **Text Primary** | `#000000` (85%) | `var(--text-primary)` (`#e4e6eb`) | Chữ chính, Tiêu đề |
| **Text Secondary** | `#000000` (45%) | `var(--text-secondary)` (`#b0b3b8`) | Chữ phụ, Label, Placeholder |
| **Border** | `#d9d9d9` | `#434343` (ước lượng) | Viền input, divider |

## 3. Metrics & Spacing (Kích thước & Khoảng cách)

### Border Radius
- **Chuẩn**: `4px`
- Áp dụng cho:
  - Buttons
  - Inputs / Selects / DatePickers
  - Cards / Panels
  - Modals

### Control Dimensions (Kích thước điều khiển)
Được chuẩn hóa trong `AntdThemeProvider` để đảm bảo đồng bộ.
- **Height**: `36px` (Standard)
  - Áp dụng cho tất cả Input, Select, Button mặc định.
- **Small Height**: `24px` hoặc `32px` (Dùng trong các bảng dữ liệu mật độ cao).

### Spacing System
Sử dụng hệ số 4px (4, 8, 12, 16, 24, 32...).
- **Padding Container/Card**: `10px`.
- **Gap Form Items**: `10px` (Khoảng cách giữa các ô input).
- **Gap Buttons**: `8px` (Khoảng cách giữa các nút liền kề).
- **Margin Bottom Title**: `12px`.

## 4. Component Styling Guidelines

### Buttons
- **Primary Button**: Nền `#1890ff`, Chữ trắng. Hover sáng hơn.
- **Default Button**: Nền trắng, Viền `#d9d9d9`, Chữ đen.
- **Query Button**: Class `.btn-query`. Nền `#efb008`, Chữ trắng (hoặc vàng trên nền trắng tùy mode). Font-weight: `bold`.

### Inputs & Forms
- **Label**:
  - Font-size: `14px`.
  - Màu: Text Secondary (để không tranh chấp với nội dung nhập).
  - Margin-bottom: `4px` - `8px`.
- **Placeholder**: Màu nhạt hơn Text Secondary.
- **Focus State**:
  - Border color: Primary Blue (`#1890ff`).
  - Box-shadow: `0 0 0 2px rgba(24, 144, 255, 0.2)`.

### Data Grid (AG Grid)
- **Header**:
  - Font-weight: `600` (Bold).
  - Background: Màu xám nhạt (`#fafafa`) hoặc xanh nhạt (`#e6f7ff`) nếu decorated.
  - Text-align: Center.
- **Cell**:
  - Padding: `8px` (đủ thoáng nhưng vẫn hiển thị nhiều dữ liệu).
  - Border: Thin line.
- **Row Hover**: Highlight màu nền nhẹ (`#f5f5f5` hoặc `--bg-hover`).

## 5. Effects (Hiệu ứng)

### Shadows (Đổ bóng)
- **Card Shadow**: `0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)`
  - Tạo cảm giác nổi nhẹ, sạch sẽ.
- **Dropdown/Modal Shadow**: Đậm hơn để tách biệt lớp (Layer).

### Transitions (Chuyển động)
- **Duration**: `0.3s` (300ms).
- **Timing Function**: `ease-in-out` hoặc `cubic-bezier(0.645, 0.045, 0.355, 1)`.
- **Áp dụng cho**: Hover color, Focus border, Modal fade-in/out.

## 6. Iconography (Biểu tượng)

- **Thư viện**: `react-icons` (bao gồm Ant Design Icons, FontAwesome, Material Design Icons).
- **Kích thước chuẩn**:
  - Trong Button/Input: `14px` - `16px`.
  - Action Icon độc lập: `18px` - `20px`.
- **Màu sắc**: Theo màu text hoặc màu ngữ nghĩa (ví dụ: Icon xóa màu đỏ, Icon edit màu xanh).

## 7. Quy tắc CSS/SCSS
### Quy tắc Tuyệt đối về Styling
- **Không bao giờ sử dụng inline style** trong bất kỳ component nào.  
- **Tuyệt đối cấm `style={{ ... }}`** trừ các trường hợp cực kỳ đặc biệt liên quan đến tính toán runtime (drag-drop, resize, canvas), và chỉ được phép sau khi **tech lead phê duyệt rõ ràng**.  
- Mọi styling phải được định nghĩa trong **SCSS**, **global styles**, hoặc **theme tokens**.

- **CSS Modules / SCSS**:
  - Đặt file style ngay cạnh component: `Component/index.scss`.
  - Class naming: BEM (`.block__element--modifier`) hoặc Semantic (`.user-card-header`).
- **Global Override**:
  - Các style ghi đè thư viện (Antd, AG Grid) phải đặt trong `globals.css` hoặc wrap trong một class cha cụ thể để tránh side-effect.
  - Sử dụng `!important` một cách thận trọng, chỉ dùng khi override style của thư viện UI cứng đầu.