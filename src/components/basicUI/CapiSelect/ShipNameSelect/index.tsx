import React, { useEffect, useState } from "react";
import { AutoComplete } from "antd";
import { getShipInfor } from "@/services/ship-planning/api";
import "@/components/styles/CustomSelect.scss";

type MyAutoCompleteProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  label?: string;
  onSelectShip?: (selectedShip: ShipData) => void;
};

type ShipData = {
  shipCD: string;
  shipName: string;
  oprID: string;
};

const CShipAutoComplete: React.FC<MyAutoCompleteProps> = ({
  value,
  onChange,
  placeholder,
  disabled,
  style,
  className,
  label,
  onSelectShip,
}) => {
  const [shipData, setShipData] = useState<ShipData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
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
      console.error("Error fetching ship data:", error);
    }
  };

  useEffect(() => {
    fetchShip();
  }, []);

  const options = shipData.map((ship) => ({
    value: ship.shipCD,
    label: ship.shipName,
  }));

  return (
    <div
      className={`custom-autocomplete-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <AutoComplete
        value={value}
        options={options}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(val) => {
          onChange?.(val);
          setIsLabelFloating(!!val);
        }}
        onSelect={(val) => {
          const selectedShip = shipData.find((ship) => ship.shipName === val);
          if (selectedShip && onSelectShip) {
            onSelectShip(selectedShip);
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        className={`custom-autocomplete ${className || ""}`}
        filterOption={(inputValue, option) =>
          option?.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
        }
      />
    </div>
  );
};

export default CShipAutoComplete;
