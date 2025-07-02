import "@/components/styles/CustomSelect.scss";
import { getVesselVoy } from "@/services/selectTableApi";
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
  shipCD?: string | null;
  shipYear?: string | null;
};

type VesselVoyData = {
  shipVoy: string;
};

const CVesselVoySelect: React.FC<MySelectProps> = ({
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
  shipCD,
  shipYear,
}) => {
  const [shipVoy, setShipVoy] = useState<VesselVoyData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  useEffect(() => {
    if (shipCD && shipYear) {
      const fetchVesselVoy = async () => {
        try {
          const res = await getVesselVoy(shipCD, shipYear);
          const allData = res.data.data;
          const formattedData: VesselVoyData[] = allData.map(
            (voyData: { shipVoy: string }): VesselVoyData => ({
              shipVoy: voyData.shipVoy || "",
            })
          );
          const sortedData = formattedData.sort((a, b) => {
            const voyA = parseInt(a.shipVoy) || 0;
            const voyB = parseInt(b.shipVoy) || 0;
            return voyA - voyB;
          });
          setShipVoy(sortedData);
        } catch (error) {
          console.error("Error fetching vessel years:", error);
        }
      };

      fetchVesselVoy();
    }
  }, [shipCD, shipYear]);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value === null ? "" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...shipVoy.map((voyData, index) => ({
            key: `${voyData.shipVoy}-${index}`,
            value: voyData.shipVoy,
            label: voyData.shipVoy,
          })),
        ]}
      />
    </div>
  );
};

export default CVesselVoySelect;
