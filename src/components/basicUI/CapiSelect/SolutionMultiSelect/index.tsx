/* eslint-disable @typescript-eslint/no-explicit-any */
import "@/components/styles/CustomSelect.scss";
import { dtoMethodDelivery } from "@/model/ca/container/method";
import { getModeTable } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";

interface SolutionSelectProps extends MySelectProps {
  isLoLo?: boolean;
  isNonContSrv?: boolean;
}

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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  value?: (string | null)[];
  defaultValue?: (string | null)[];
  onChange?: (value: (string | null)[], event?: any) => void;
};

const CSolutionMultiSelect: React.FC<SolutionSelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  isLoLo,
  isNonContSrv,
  className,
  mode,
  label,
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [modeP, setMode] = useState<dtoMethodDelivery[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>(
    defaultValue || []
  );

  useEffect(() => {
    setIsLabelFloating(
      !!value?.length || !!selectedValues?.length || defaultValue?.length > 0
    );
  }, [value, selectedValues, defaultValue]);

  useEffect(() => {
    const fetchMode = async () => {
      try {
        const searchFilter: any[] = [];

        if (isLoLo) {
          searchFilter.push({
            key: "isLoLo",
            type: FilterOperationType.Eq,
            value: true,
          });
        }

        if (typeof isNonContSrv === "boolean") {
          searchFilter.push({
            key: "isNonContSrv",
            type: FilterOperationType.Eq,
            value: isNonContSrv,
          });
        }

        const res = await getModeTable(searchFilter);
        const allData = res.data.data;
        const formattedData: dtoMethodDelivery[] = allData.map(
          (modeP: { cjModeCD: string; cjModeName: string }) => ({
            cjModeName: modeP.cjModeName || "",
            cjModeCD: modeP.cjModeCD || "",
          })
        );

        setMode(formattedData);
      } catch (error) {
        console.error("Error fetching operator data:", error);
      }
    };

    fetchMode();
  }, [isLoLo, isNonContSrv]); // Thêm `isNonContSrv` vào dependency để cập nhật giá trị khi thay đổi

  const handleChange = (selected: string | null | (string | null)[]) => {
    if (Array.isArray(selected)) {
      if (selected.includes(null)) {
        setSelectedValues([null]);
        onChange?.([null], null);
      } else {
        const filteredValues = selected.filter((val) => val !== null);
        setSelectedValues(filteredValues);
        onChange?.(filteredValues, null);
      }
    } else {
      setSelectedValues([selected]);
      onChange?.([selected], null);
    }
  };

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
        onChange={(val) => {
          handleChange(
            mode === "multiple"
              ? (val as (string | null)[])
              : (val as string | null)
          );
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" },
          ...modeP.map((mode, index) => ({
            key: `${mode.cjModeCD}-${index}`,
            value: mode.cjModeCD,
            label: mode.cjModeName,
          })),
        ]}
        maxTagCount={maxTagCount}
        maxTagPlaceholder={maxTagPlaceholder}
      />
    </div>
  );
};

export default CSolutionMultiSelect;
