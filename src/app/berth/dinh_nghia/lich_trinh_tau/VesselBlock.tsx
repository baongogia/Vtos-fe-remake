import { Col, ColorPicker, Dropdown, Input, Menu } from "antd";
import React, { useState } from "react";

interface VesselBlockProps {
  id: number;
  name?: string;
  code?: string;
  background?: string;
  isLongBorder?: boolean;
  isLeftBorder?: boolean;
  isBottomBorder?: boolean;
  span?: number;
  style?: React.CSSProperties;
  onUpdate: (
    id: number,
    data: { name: string; code: string; background: string; textColor: string }
  ) => void;
}

const VesselBlock: React.FC<VesselBlockProps> = ({
  id,
  name = "",
  code = "",
  background = "",
  isLongBorder = false,
  isLeftBorder = false,
  onUpdate,
  isBottomBorder = false,
  span = 0,
  style = {},
}) => {
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [blockData, setBlockData] = useState({
    name,
    code,
    background,
    textColor: "#000000",
  });

  const handleChange = (key: string, value: string) => {
    setBlockData((prev) => {
      const updatedData = { ...prev, [key]: value };

      // Chỉ gọi onUpdate nếu dữ liệu thực sự thay đổi
      if (JSON.stringify(prev) !== JSON.stringify(updatedData)) {
        onUpdate(id, updatedData);
      }

      return updatedData;
    });
  };
  const renderColorPicker = (label: string, key: string, value: string) => (
    <div
      style={{
        display: "flex",
        gap: 12,
        justifyContent: "space-between",
        alignItems: "center",
        padding: 8,
      }}
      // Ngăn menu bị đóng
      onClick={(e) => e.stopPropagation()}
    >
      <span>{label}</span>
      <ColorPicker
        value={value} // Giá trị màu hiện tại
        onChangeComplete={(color) => handleChange(key, color.toHexString())} // Cập nhật đúng key
      />
    </div>
  );

  return (
    <Col span={span} style={style} className="vessel_block">
      {/* Tên Block */}
      <div
        style={{
          backgroundColor: blockData.background,
          color: blockData.textColor,
        }}
        className={`vessel_block-name flex-center`}
      >
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item key="bgColor">
                {renderColorPicker(
                  "Màu nền",
                  "background",
                  blockData.background
                )}
              </Menu.Item>
              <Menu.Item key="textColor">
                {renderColorPicker("Màu chữ", "textColor", blockData.textColor)}
              </Menu.Item>
            </Menu>
          }
          trigger={["click"]}
          open={dropdownVisible}
          onOpenChange={(visible) => setDropdownVisible(visible)}
        >
          <Input
            value={blockData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            style={{
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              textAlign: "center",
              color: blockData.textColor,
            }}
          />
        </Dropdown>
      </div>

      {/* Đường kẻ ngang */}
      <div className="flex-center">
        <div
          className={`vessel_block-border ${
            isLeftBorder ? "border-left" : isBottomBorder ? "border-bottom" : ""
          }`}
        ></div>
      </div>

      {/* Tiêu đề Block */}
      <div className="vessel_block-title flex-center">
        <Input
          value={blockData.code}
          onChange={(e) => handleChange("title", e.target.value)}
          style={{
            backgroundColor: "transparent",
            border: "none",
            outline: "none",
            textAlign: "center",
            color: blockData.textColor,
          }}
        />
      </div>

      {/* Đường kẻ phía dưới */}
      <div className="flex-center">
        {isLongBorder ? (
          <div
            className={`vessel_block-border ${
              isLeftBorder
                ? "border-left"
                : isBottomBorder
                ? "border-bottom"
                : ""
            }`}
          ></div>
        ) : (
          <div className={`vessel_block-border-back`}></div>
        )}

        {isBottomBorder ? (
          <div
            style={{ marginLeft: 12 }}
            className="vessel_block-border-bottom"
          ></div>
        ) : (
          ""
        )}
      </div>
    </Col>
  );
};

export default VesselBlock;
