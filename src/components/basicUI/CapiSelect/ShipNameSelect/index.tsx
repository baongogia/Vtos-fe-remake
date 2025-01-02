import "@/components/styles/CustomSelect.scss";
import { getShipInfor } from "@/services/ship-planning/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";

type MySelectProps = Pick<
  SelectProps,
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "showSearch"
  | "mode"
  | "className"
  | "defaultValue"
  | "allowClear"
> & {
  label?: string;
  onSelectShip?: (selectedShip: ShipData) => void;
};

type ShipData = {
  shipCD: string;
  shipName: string;
  oprID: string;
};

const CShipSelect: React.FC<MySelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  label,
  onSelectShip,
}) => {
  const [shipData, setShipData] = useState<ShipData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchShip = async () => {
    try {
      const res = await getShipInfor();
      const allData = res.data.data;
      const formattedData: ShipData[] = allData.map(
        (shipData: {
          shipCD: string;
          shipName: string;
          oprID: string;
        }): ShipData => ({
          shipCD: shipData.shipCD || "",
          shipName: shipData.shipName || "",
          oprID: shipData.oprID || "",
        })
      );
      setShipData(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchShip();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`custom-select ${className || ""}`}
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);

          if (onSelectShip) {
            const selectedShip = shipData.find((r) => r.shipName === val);
            if (selectedShip) {
              onSelectShip(selectedShip);
            }
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...shipData.map((ship, index) => ({
            key: `${ship.shipCD}-${index}`,
            value: ship.shipCD,
            label: ship.shipName,
          })),
        ]}
      />
    </div>
  );
};

export default CShipSelect;
