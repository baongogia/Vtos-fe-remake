/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { AutoComplete } from "antd";
import "@/components/styles/CustomSelect.scss";
import { getShipInfor } from "@/services/ship-planning/api";

// Define the ShipData type
interface ShipData {
  shipCD: string;
  shipName: string;
}

interface AutoCompleteShipProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  label?: string;
  onChange?: (value: string) => void;
  onSelectShip?: (selectedShip: ShipData) => void;
}

const CSelectShipName: React.FC<AutoCompleteShipProps> = ({
  value,
  placeholder,
  disabled,
  style,
  className,
  label,
  onChange,
  onSelectShip,
}) => {
  const [shipData, setShipData] = useState<ShipData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

  const fetchShipData = async () => {
    try {
      const res = await getShipInfor();
      const allData = res.data;
      const formattedData: ShipData[] = allData.map((ship: any) => ({
        shipCD: ship.shipCD || "",
        shipName: ship.shipName || "",
      }));
      const uniqueData = formattedData.filter(
        (ship, index, self) =>
          index === self.findIndex((s) => s.shipName === ship.shipName)
      );
      setShipData(uniqueData);
    } catch (error) {
      console.error("Error fetching ship data:", error);
    }
  };

  useEffect(() => {
    fetchShipData();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <AutoComplete
        allowClear
        showSearch
        className={`custom-auto-complete ${className || ""}`}
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(val) => {
          onChange?.(val);
          setIsLabelFloating(!!val);
          const exist = shipData.some((ship) => ship.shipName === val);
          if (!exist && onSelectShip) {
            onSelectShip(undefined as any);
          }
        }}
        onSelect={(val) => {
          const selectedShip = shipData.find((ship) => ship.shipName === val);
          if (selectedShip && onSelectShip) {
            onSelectShip(selectedShip);
          }
        }}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        placeholder={placeholder}
        options={shipData.map((ship) => ({
          value: ship.shipName,
          label: ship.shipName,
        }))}
        filterOption={(inputValue, option) => {
          if (!option?.value) return false;
          return option.value
            .toString()
            .toLowerCase()
            .includes(inputValue.toLowerCase());
        }}
      />
    </div>
  );
};

export default CSelectShipName;
