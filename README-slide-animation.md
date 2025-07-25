# 🎭 Slide Animation System - Giống SearchContainer

Hệ thống slide animation hoàn chỉnh được tạo ra để áp dụng hiệu ứng "chạy ra" giống SearchContainer cho các component khác.

## 📦 Components & Files Created

### 1. **Core Utilities**
- `src/hooks/useSlideAnimation.ts` - Custom hook quản lý slide animation state
- `src/styles/slideAnimations.scss` - CSS utilities cho slide animations

### 2. **Reusable Components**
- `src/components/SlideModal/` - Modal component với slide animation
- `src/components/SlideModal/demo.tsx` - Demo và hướng dẫn SlideModal

### 3. **BlockDraggable Integration**
- `src/app/yard/ke_hoach/hien_thi_toan_block/BlockDraggable.tsx` - Đã tích hợp slide animation
- `src/components/BlockDraggableDemo/` - Demo BlockDraggable với slide animation
- `src/components/BlockDraggableDemo/usage-example.tsx` - Ví dụ sử dụng

## 🎯 Tính Năng

### **4 Hướng Slide:**
- **Left**: `translateX(-100%) → 0 → translateX(-150%)` ✨ **GIỐNG SEARCHCONTAINER**
- **Right**: `translateX(100%) → 0 → translateX(150%)`
- **Up**: `translateY(100%) → 0 → translateY(-150%)`
- **Down**: `translateY(-100%) → 0 → translateY(150%)`

### **3 Tốc Độ:**
- **Fast**: 0.2s
- **Normal**: 0.3s ✨ **GIỐNG SEARCHCONTAINER**
- **Slow**: 0.5s

### **Tính Năng Khác:**
- ✅ Draggable support
- ✅ Dark mode support
- ✅ Responsive design
- ✅ GPU optimized
- ✅ TypeScript support

## 🚀 Cách Sử Dụng

### **Option 1: SlideModal (Component hoàn chỉnh)**
```tsx
import SlideModal from "@/components/SlideModal";

<SlideModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Tìm kiếm container"
  direction="left"  // giống SearchContainer
  speed="normal"
>
  <YourContent />
</SlideModal>
```

### **Option 2: BlockDraggable (Đã tích hợp)**
```tsx
import BlockDraggable from "@/app/yard/ke_hoach/hien_thi_toan_block/BlockDraggable";

<BlockDraggable
  // ... existing props
  slideDirection="left"        // giống SearchContainer
  slideSpeed="normal"          // 0.3s
  enableSlideAnimation={true}  // bật slide
/>
```

### **Option 3: CSS Classes (Tự custom)**
```tsx
import "@/styles/slideAnimations.scss";

<div className={`slide-container slide-left ${isAnimating ? "hidden" : ""}`}>
  Your content
</div>
```

### **Option 4: Hook Only (Flexible)**
```tsx
import { useSlideAnimation } from "@/hooks/useSlideAnimation";

const { isVisible, isAnimating, show, hide } = useSlideAnimation({
  duration: 300,
  direction: 'left'
});
```

## 📊 Animation Comparison

| Feature | SearchContainer | SlideModal | BlockDraggable |
|---------|----------------|------------|----------------|
| Direction | Left only | 4 directions | 4 directions |
| Speed | 0.3s | 3 speeds | 3 speeds |
| Draggable | ✅ | ✅ | ✅ |
| Custom CSS | ❌ | ✅ | ✅ |
| TypeScript | ✅ | ✅ | ✅ |

## 🎭 Demo Pages

1. **SlideModal Demo**: `src/components/SlideModal/demo.tsx`
2. **BlockDraggable Demo**: `src/components/BlockDraggableDemo/index.tsx`

## 📝 Implementation Details

### **Animation Timeline:**
1. **Show**: `translateX(-100%, opacity: 0)` → `translateX(0, opacity: 1)`
2. **Hide**: `translateX(0, opacity: 1)` → `translateX(-150%, opacity: 0)`

### **Performance Optimizations:**
- `willChange: "transform"` cho GPU acceleration
- Loại bỏ `requestAnimationFrame` delay
- CSS animations thay vì JS animations
- Proper cleanup của timeouts

### **Browser Support:**
- Modern browsers với CSS animations
- Transform và opacity support
- IE11+ (với polyfills)

## 🔧 Customization

### **Tạo Animation Mới:**
```scss
// Trong slideAnimations.scss
@keyframes yourCustomSlide {
  from { transform: rotate(0deg) scale(0); }
  to { transform: rotate(360deg) scale(1); }
}

.slide-container-custom {
  &.slide-rotate {
    animation: yourCustomSlide 0.5s forwards;
  }
}
```

### **Tùy Chỉnh Timing:**
```tsx
const { show, hide } = useSlideAnimation({
  duration: 800,  // Custom duration
  direction: 'left'
});
```

## 🐛 Troubleshooting

### **Animation không chạy:**
- Kiểm tra import `"@/styles/slideAnimations.scss"`
- Đảm bảo `enableSlideAnimation={true}`
- Check CSS classes được apply đúng

### **Drag conflict:**
- Đặt `willChange: "transform"` trong style
- Tránh conflict giữa CSS transition và drag

### **Performance issues:**
- Giảm số lượng elements animate cùng lúc
- Sử dụng `transform` thay vì `left/top`
- Optimize với `will-change` property

## 📈 Future Enhancements

- [ ] Thêm easing functions (ease-in, ease-out, bounce)
- [ ] Support cho stagger animations (multiple elements)
- [ ] Integration với framer-motion
- [ ] Mobile touch gesture support
- [ ] Accessibility improvements (prefers-reduced-motion)

---

**🎉 Thành công tích hợp slide animation giống SearchContainer vào toàn bộ hệ thống!** 