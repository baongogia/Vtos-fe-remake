/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { AutoComplete } from "antd";
import "@/components/styles/CustomSelect.scss";
import { getEquipment } from "@/services/yard/api";

// Define the Equipment type
interface Equipment {
  id: string;
  equNo: string;
  equName: string;
}

interface AutoCompleteEquipProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  label?: string;
  onChange?: (value: string) => void;
  onSelectEquipment?: (selectedEquipment: Equipment) => void;
  selectedGroup?: string;
  refetchTrigger?: any; // New prop to trigger data refetch
}

const CSelectEquipmentNo: React.FC<AutoCompleteEquipProps> = ({
  value,
  placeholder = "",
  disabled,
  style,
  className,
  label,
  onChange,
  onSelectEquipment,
  selectedGroup,
  refetchTrigger,
}) => {
  const [equipmentData, setEquipmentData] = useState<Equipment[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

  const fetchEquipmentData = async () => {
    try {
      if (!selectedGroup) {
        return;
      }

      const res = await getEquipment(selectedGroup);
      const allData = res.data;
      const formattedData: Equipment[] = allData.map((equip: any) => ({
        id: equip.id,
        equNo: equip.equNo || "",
        equName: equip.equName || "",
      }));
      setEquipmentData(formattedData);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  useEffect(() => {
    fetchEquipmentData();
  }, [selectedGroup, refetchTrigger]);

  // Add a new useEffect to refetch data when refetchTrigger changes
  useEffect(() => {
    if (refetchTrigger !== undefined) {
      fetchEquipmentData();
    }
  }, [refetchTrigger]);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <AutoComplete
        className={`custom-auto-complete ${className || ""}`}
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(val) => {
          onChange?.(val);
          setIsLabelFloating(!!val);
        }}
        onSelect={(val) => {
          const selectedEquipment = equipmentData.find(
            (equip) => equip.equNo === val
          );
          if (selectedEquipment && onSelectEquipment) {
            onSelectEquipment(selectedEquipment);
          }
        }}
        disabled={disabled}
        style={{ height: 36, ...style }}
        placeholder={placeholder}
        options={equipmentData.map((equip) => ({
          value: equip.equNo,
          label: equip.equNo,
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

export default CSelectEquipmentNo;
