/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import SlideModal from "./index";
import { Button, Space, Card } from "antd";

const SlideModalDemo: React.FC = () => {
  const [leftModal, setLeftModal] = useState(false);
  const [rightModal, setRightModal] = useState(false);
  const [upModal, setUpModal] = useState(false);
  const [downModal, setDownModal] = useState(false);

  return (
    <div style={{ padding: "20px" }}>
      <Card title="🎯 Demo Slide Animation - Giống SearchContainer">
        <Space wrap>
          <Button type="primary" onClick={() => setLeftModal(true)}>
            Slide Left (như SearchContainer)
          </Button>
          <Button onClick={() => setRightModal(true)}>
            Slide Right
          </Button>
          <Button onClick={() => setUpModal(true)}>
            Slide Up
          </Button>
          <Button onClick={() => setDownModal(true)}>
            Slide Down
          </Button>
        </Space>
      </Card>

      {/* Left Modal - giống SearchContainer */}
      <SlideModal
        isOpen={leftModal}
        onClose={() => setLeftModal(false)}
        title="🏃‍♂️ Slide Left - Giống SearchContainer"
        direction="left"
        speed="normal"
      >
        <div>
          <h3>Hiệu ứng chạy từ trái sang phải</h3>
          <p>Animation này giống hệt SearchContainer:</p>
          <ul>
            <li>slideIn: translateX(-100%) → translateX(0)</li>
            <li>slideOut: translateX(0) → translateX(-150%)</li>
            <li>Thời gian: 0.3s</li>
            <li>Có thể drag được</li>
          </ul>
        </div>
      </SlideModal>

      {/* Right Modal */}
      <SlideModal
        isOpen={rightModal}
        onClose={() => setRightModal(false)}
        title="➡️ Slide Right"
        direction="right"
        speed="fast"
      >
        <div>
          <h3>Hiệu ứng chạy từ phải sang trái</h3>
          <p>Tốc độ: Fast (0.2s)</p>
        </div>
      </SlideModal>

      {/* Up Modal */}
      <SlideModal
        isOpen={upModal}
        onClose={() => setUpModal(false)}
        title="⬆️ Slide Up"
        direction="up"
        speed="slow"
        isDraggable={false}
      >
        <div>
          <h3>Hiệu ứng chạy từ dưới lên trên</h3>
          <p>Tốc độ: Slow (0.5s)</p>
          <p>Không thể drag (isDraggable=false)</p>
        </div>
      </SlideModal>

      {/* Down Modal */}
      <SlideModal
        isOpen={downModal}
        onClose={() => setDownModal(false)}
        title="⬇️ Slide Down"
        direction="down"
      >
        <div>
          <h3>Hiệu ứng chạy từ trên xuống dưới</h3>
          <p>Tốc độ: Normal (0.3s)</p>
        </div>
      </SlideModal>
    </div>
  );
};

export default SlideModalDemo;

// ============================================
// 📖 HƯỚNG DẪN SỬ DỤNG TRONG COMPONENT KHÁC
// ============================================

/*
// 1. Import
import SlideModal from "@/components/SlideModal";

// 2. Sử dụng cơ bản (giống SearchContainer)
<SlideModal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  title="Tìm kiếm container"
  direction="left"  // left | right | up | down
  speed="normal"    // fast | normal | slow
>
  <YourContent />
</SlideModal>

// 3. Hoặc chỉ sử dụng CSS classes
import "@/styles/slideAnimations.scss";

<div className={`slide-container slide-left ${isAnimating ? "hidden" : ""}`}>
  Your content
</div>

// 4. Hoặc chỉ sử dụng hook
import { useSlideAnimation } from "@/hooks/useSlideAnimation";

const { isVisible, isAnimating, show, hide, toggle } = useSlideAnimation({
  duration: 300,
  direction: 'left'
});
*/ 