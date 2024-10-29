import React from "react";
import { Modal } from "antd";
import type { ModalProps } from "antd";

type MyModalProps = Pick<
  ModalProps,
  | "onCancel"
  | "onOk"
  | "title"
  | "children"
  | "footer"
  | "open"
  | "className"
  | "width"
>;

const Cmodal: React.FC<MyModalProps> = ({
  onCancel,
  onOk,
  open,
  title,
  children,
  footer,
  className,
  width,
}) => {
  return (
    <Modal
      open={open}
      className={className}
      onCancel={onCancel} // Hàm callback khi Modal bị đóng
      onOk={onOk} // Hàm callback khi người dùng xác nhận
      title={title} // Tiêu đề của Modal
      footer={footer} // Chân Modal (có thể là nút OK, Cancel)
      width={width}
    >
      {children}
    </Modal>
  );
};

export default Cmodal;
