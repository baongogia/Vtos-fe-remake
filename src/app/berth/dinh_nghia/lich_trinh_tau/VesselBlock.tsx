import { Col, ColorPicker, Dropdown, Input, Menu } from "antd";
import React, { useCallback, useEffect, useState } from "react";

interface VesselBlockProps {
  portSeq: number;
  laneCD: string;
  portCD?: string;
  shortP?: string;
  backColor?: string;
  isLongBorder?: boolean;
  isLeftBorder?: boolean;
  isBottomBorder?: boolean;
  span?: number;
  style?: React.CSSProperties;
  onUpdate: (portSeq: number, data: VesselBlockUpdate) => void;
}
interface VesselBlockUpdate {
  portSeq: number;
  laneCD: string;
  portCD: string;
  shortP: string;
  backColor: string;
  foreColor: string;
}
const VesselBlock: React.FC<VesselBlockProps> = ({
  portSeq,
  laneCD,
  portCD = "",
  shortP = "",
  backColor = "",
  isLongBorder = false,
  isLeftBorder = false,
  onUpdate,
  isBottomBorder = false,
  span = 0,
  style = {},
}) => {
  const [dropdownVisible, setDropdownVisible] = useState(false);

  // Trạng thái dữ liệu của block
  const [blockData, setBlockData] = useState({
    portSeq,
    laneCD,
    portCD,
    shortP,
    backColor,
    foreColor: "#000000",
  });

  // Sử dụng useCallback để giữ tham chiếu ổn định.e
  const handleChange = useCallback((key: string, value: string) => {
    setBlockData((prev) => {
      let updatedValue = value;

      // Giới hạn portCD
      if (key === "portCD") {
        updatedValue = updatedValue.slice(0, 5).toUpperCase(); // Giới hạn 5 ký tự, viết hoa
      }

      // Giới hạn shortP
      if (key === "shortP") {
        updatedValue = updatedValue.slice(0, 1).toUpperCase(); // Giới hạn 1 ký tự, viết hoa
      }

      const updatedData = { ...prev, [key]: updatedValue };

      // Cập nhật dữ liệu, nhưng không gọi onUpdate tại đây
      return updatedData;
    });
  }, []);
  useEffect(() => {
    setBlockData({
      portSeq,
      laneCD,
      portCD,
      shortP,
      backColor,
      foreColor: blockData.foreColor || "#000000",
    });
  }, [portCD, shortP, backColor, blockData.foreColor, portSeq, laneCD]);
  const handleBlur = useCallback(() => {
    // Gọi onUpdate khi mất focus
    onUpdate(portSeq, blockData);
  }, [blockData, onUpdate, portSeq]);

  const RenderColorPicker = React.memo(
    ({
      label,
      fieldKey,
      value,
    }: {
      label: string;
      fieldKey: string;
      value: string;
    }) => (
      <div
        style={{
          display: "flex",
          gap: 12,
          justifyContent: "space-between",
          alignItems: "center",
          padding: 8,
        }}
        onClick={(e) => e.stopPropagation()} // Ngăn việc đóng menu khi nhấn
      >
        <span>{label}</span>
        <ColorPicker
          value={value}
          onChangeComplete={(color) => {
            handleChange(fieldKey, color.toHexString()); // Cập nhật giá trị màu
          }}
        />
      </div>
    )
  );
  // Add a displayName for better debugging
  RenderColorPicker.displayName = "RenderColorPicker";
  return (
    <Col span={span} style={style} className="vessel_block">
      {/* Tên Block */}
      <div
        style={{
          backgroundColor: blockData.backColor,
          color: blockData.foreColor,
        }}
        className={`vessel_block-name flex-center`}
      >
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item key="backColor">
                <RenderColorPicker
                  label="Màu nền"
                  fieldKey="backColor"
                  value={blockData.backColor}
                />
              </Menu.Item>
              <Menu.Item key="foreColor">
                <RenderColorPicker
                  label="màu chữ"
                  fieldKey="foreColor"
                  value={blockData.foreColor}
                />
              </Menu.Item>
            </Menu>
          }
          trigger={["click"]}
          open={dropdownVisible}
          onOpenChange={(visible) => setDropdownVisible(visible)}
        >
          <Input
            value={blockData.portCD}
            onChange={(e) => handleChange("portCD", e.target.value)}
            onBlur={handleBlur}
            style={{
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              textAlign: "center",
              color: blockData.foreColor,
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
          value={blockData.shortP}
          onChange={(e) => handleChange("shortP", e.target.value)}
          style={{
            backgroundColor: "transparent",
            border: "none",
            outline: "none",
            textAlign: "center",
            color: blockData.foreColor,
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

export default React.memo(VesselBlock);
