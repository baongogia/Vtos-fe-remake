import React from "react";
import { Card } from "antd";
import type { CardProps } from "antd";

interface MyCardProps
  extends Pick<
    CardProps,
    "title" | "extra" | "children" | "style" | "actions"
  > {}

const Ccard: React.FC<MyCardProps> = ({
  title,
  extra,
  children,
  style,
  actions,
}) => {
  return (
    <Card
      title={title} // Tiêu đề của card
      extra={extra} // Phần thêm (extra), thường là nút hoặc liên kết
      style={style} // Áp dụng style tuỳ chỉnh
      actions={actions} // Hành động (nút, biểu tượng) ở dưới cùng của card
    >
      {children}
    </Card>
  );
};

export default Ccard;
