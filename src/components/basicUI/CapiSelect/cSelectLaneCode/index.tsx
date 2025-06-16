/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { AutoComplete } from "antd";
import "@/components/styles/CustomSelect.scss";
import { getLane } from "@/services/selectTableApi";

// Define the LaneData type
interface LaneData {
  id: string;
  laneCD: string;
  laneName: string;
}

interface AutoCompleteShipProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  label?: string;
  onChange?: (value: string) => void;
  onSelectLane?: (selectedLane: LaneData) => void;
  refetchTrigger?: any; // New prop to trigger data refetch
}

const CSelectLaneCode: React.FC<AutoCompleteShipProps> = ({
  value,
  placeholder = "",
  disabled,
  style,
  className,
  label,
  onChange,
  onSelectLane,
  refetchTrigger,
}) => {
  const [laneData, setLaneData] = useState<LaneData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

  const fetchLaneData = async () => {
    try {
      const res = await getLane();
      const allData = res.data.data;
      const formattedData: LaneData[] = allData.map((lane: any) => ({
        id: lane.id,
        laneCD: lane.laneCD || "",
        laneName: lane.laneName || "",
      }));
      setLaneData(formattedData);
    } catch (error) {
      console.error("Error fetching lane data:", error);
    }
  };

  useEffect(() => {
    fetchLaneData();
  }, []);

  // Add a new useEffect to refetch data when refetchTrigger changes
  useEffect(() => {
    if (refetchTrigger !== undefined) {
      fetchLaneData();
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
          const selectedLane = laneData.find((lane) => lane.laneCD === val);
          if (selectedLane && onSelectLane) {
            onSelectLane(selectedLane);
          }
        }}
        disabled={disabled}
        style={{ height: 36, ...style }}
        placeholder={placeholder}
        options={laneData.map((lane) => ({
          value: lane.laneCD,
          label: lane.laneCD,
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

export default CSelectLaneCode;
