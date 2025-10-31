/* eslint-disable @typescript-eslint/no-explicit-any */
import { Select, SelectProps } from "antd";
import React, { useEffect, useState, useMemo } from "react";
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
};

const CSizeMultiSelect: React.FC<MySelectProps> = ({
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
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>(
    defaultValue || []
  );
  const [isFocused, setIsFocused] = useState(false);
  const t = useTranslations("MultiSelect");

  // Memoized options to avoid recalculating on every render
  const options = useMemo(
    () => [
      { key: "0", value: null, label: t("all") },
      { value: "20", label: "20'" },
      { value: "20HC", label: "20' HC" },
      { value: "40", label: "40'" },
      { value: "40HC", label: "40' HC" },
      { value: "45", label: "45'" },
      { value: "48", label: "48'" },
    ],
    [t]
  );

  useEffect(() => {
    setIsLabelFloating(
      !!value?.length || !!selectedValues?.length || defaultValue?.length > 0
    );
  }, [value, selectedValues, defaultValue]);

  const handleChange = (selected: string | null | (string | null)[]) => {
    if (Array.isArray(selected)) {
      // Chế độ multiple
      const hasAll = selected.includes(null);
      const hasOtherValues = selected.some((val) => val !== null);

      if (hasAll && hasOtherValues) {
        // Nếu đã chọn "Tất cả" và chọn thêm item khác, chỉ giữ lại item khác
        const filteredValues = selected.filter((val) => val !== null);
        setSelectedValues(filteredValues);
        onChange?.(filteredValues, null);
      } else if (hasAll && !hasOtherValues) {
        // Nếu chỉ chọn "Tất cả"
        setSelectedValues([null]);
        onChange?.([null], null);
      } else {
        // Nếu không chọn "Tất cả", xử lý các giá trị còn lại
        const filteredValues = selected.filter((val) => val !== null);
        setSelectedValues(filteredValues);
        onChange?.(filteredValues, null);
      }
    } else {
      // Chế độ single
      setSelectedValues([selected]);
      onChange?.([selected], null);
    }
  };

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={mode === "multiple" ? selectedValues : value} // Xử lý giá trị theo mode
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
        style={{ height: 36, minWidth: "120px", ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={options}
        maxTagCount={maxTagCount || 2} // Giới hạn hiển thị tối đa 2 tag
        maxTagPlaceholder={
          maxTagPlaceholder ||
          ((omittedValues: any[]) => `+${omittedValues.length}`)
        } // Hiển thị số lượng còn lại
        tagRender={(props: any) => {
          const { label, closable, onClose } = props;
          // Xử lý hiển thị cho giá trị null (Tất cả)
          const displayLabel = label === null ? t("all") : label;
          return (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 6px",
                margin: "1px",
                backgroundColor: "#f0f0f0",
                border: "1px solid #d9d9d9",
                borderRadius: "4px",
                fontSize: "12px",
                maxWidth: "80px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayLabel}
              {closable && (
                <span
                  onClick={onClose}
                  style={{
                    marginLeft: "4px",
                    cursor: "pointer",
                    fontSize: "10px",
                  }}
                >
                  ×
                </span>
              )}
            </span>
          );
        }}
      />
    </div>
  );
};

export default CSizeMultiSelect;
