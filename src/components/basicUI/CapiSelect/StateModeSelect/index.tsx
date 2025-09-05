import { getStateMode } from "@/services/ca/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { useTranslations } from "next-intl";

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
  defaultValue?: string;
};

type StateData = {
  stateCode: string;
  stateName: string;
};

const CStateModeSelect: React.FC<MySelectProps> = ({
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
}) => {
  const [states, setStates] = useState<StateData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
    const t = useTranslations("MultiSelect");
  
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchData = async () => {
    try {
      const res = await getStateMode();
      const allData = res.data.data; // Access the data array in the response
      const formattedData: StateData[] = allData.map(
        (state: { stateCode: string; stateName: string }): StateData => ({
          stateCode: state.stateCode || "",
          stateName: state.stateName || "",
        })
      );
      setStates(formattedData);
    } catch (error) {
      console.error("Error fetching state data:", error);
    }
  };

  useEffect(() => {
    fetchData();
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
        value={value === null ? "" : value}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: t("all") }, // Adding a null option
          ...states.map((state) => ({
            key: state.stateCode,
            value: state.stateCode,
            label: state.stateName,
            // label: `${state.stateCode} ${state.stateName}`.trim(), // Label is stateCode + stateName
          })),
        ]}
      />
    </div>
  );
};

export default CStateModeSelect;
