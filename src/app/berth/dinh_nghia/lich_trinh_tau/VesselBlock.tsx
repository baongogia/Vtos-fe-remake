import useDebounce from "@/hooks/useDebounce";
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
  backColor = "#FFFFFF",
  isLongBorder = false,
  isLeftBorder = false,
  onUpdate,
  isBottomBorder = false,
  span = 0,
  style = {},
}) => {
  const [dropdownVisible, setDropdownVisible] = useState(false);

  // Khởi tạo blockData với màu mặc định
  const [blockData, setBlockData] = useState({
    portSeq,
    laneCD,
    portCD,
    shortP,
    backColor: backColor || "#FFFFFF",
    foreColor: "#000000",
  });

  // Tạo state riêng cho giá trị input
  const [inputValue, setInputValue] = useState({ key: "", value: "" });

  // Sử dụng useDebounce
  const debouncedValue = useDebounce(inputValue, 500);

  // Sử dụng useCallback để giữ tham chiếu ổn định.e
  const handleChange = useCallback((key: string, value: string) => {
    // Cập nhật UI ngay lập tức
    const updatedValue =
      key === "portCD"
        ? value.slice(0, 5).toUpperCase()
        : key === "shortP"
        ? value.slice(0, 1).toUpperCase()
        : value;

    setBlockData((prev) => ({
      ...prev,
      [key]: updatedValue,
    }));
    // Set giá trị để debounce
    setInputValue({ key, value });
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

  // Theo dõi sự thay đổi của debouncedValue để gọi onUpdate
  useEffect(() => {
    if (
      debouncedValue.key === "portCD" ||
      debouncedValue.key === "shortP" ||
      debouncedValue.value
    ) {
      const updatedValue =
        debouncedValue.key === "portCD"
          ? debouncedValue.value.slice(0, 5).toUpperCase()
          : debouncedValue.key === "shortP"
          ? debouncedValue.value.slice(0, 1).toUpperCase()
          : debouncedValue.value;

      onUpdate(portSeq, {
        ...blockData,
        [debouncedValue.key]: updatedValue,
      });
    }
  }, [debouncedValue]);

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
                  label="Màu chữ"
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
            color: "#000000",
            width: "100%",
            padding: 0,
            margin: 0,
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
