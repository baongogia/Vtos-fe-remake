/* eslint-disable @typescript-eslint/no-explicit-any */
import { Select, SelectProps } from "antd";
import React, { useEffect, useState, useMemo } from "react";
import "@/components/styles/CustomSelect.scss";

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

const CSizeSelect: React.FC<MySelectProps> = ({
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

    // Memoized options to avoid recalculating on every render
    const options = useMemo(
        () => [
            { value: "allSize", label: "All" },
            { value: "20", label: "20'" },
            { value: "20HC", label: "20' HC" },
            { value: "40", label: "40'" },
            { value: "40HC", label: "40' HC" },
            { value: "45", label: "45'" },
            { value: "48", label: "48'" },
        ],
        []
    );

    useEffect(() => {
        setIsLabelFloating(!!value);
    }, [value]);

    return (
        <div
            className={`custom-select-container ${isLabelFloating ? "focused" : ""
                }  ${disabled ? "disabled" : ""}`}
        >
            {label && <label className="floating-label">{label}</label>}
            <Select
                allowClear
                defaultValue={defaultValue}
                className={`custom-select ${className || ""}`}
                value={value === null ? "*" : value}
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
                options={options}
                maxTagCount={maxTagCount} // Thêm maxTagCount
                maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
            />
        </div>
    );
};

export default CSizeSelect;
