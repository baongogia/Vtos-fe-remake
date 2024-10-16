import React from "react";
import { Modal } from "antd";
import type { ModalProps } from "antd";

interface MyModalProps
  extends Pick<
    ModalProps,
    "onCancel" | "onOk" | "title" | "children" | "footer" | "open"
  > {}

const Cmodal: React.FC<MyModalProps> = ({
  onCancel,
  onOk,
  open,
  title,
  children,
  footer,
}) => {
  return (
    <Modal
      open={open}
      onCancel={onCancel} // Hàm callback khi Modal bị đóng
      onOk={onOk} // Hàm callback khi người dùng xác nhận
      title={title} // Tiêu đề của Modal
      footer={footer} // Chân Modal (có thể là nút OK, Cancel)
    >
      {children}
    </Modal>
  );
};

export default Cmodal;
