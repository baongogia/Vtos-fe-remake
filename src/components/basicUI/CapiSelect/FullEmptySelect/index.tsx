import { Select, SelectProps } from "antd";
import React from "react";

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
>;

const getDomesticOrForeignOptions = () => {
    return [
        {
            value: "F",
            label: "Full",
        },
        {
            value: "E",
            label: "Empty",
        },
    ];
};

const CFESelect: React.FC<MySelectProps> = ({
    value,
    defaultValue,
    onChange,
    placeholder,
    disabled,
    style,
    showSearch = true,
    className,
    mode,
}) => {
    const options = getDomesticOrForeignOptions();

    return (
        <Select
            allowClear
            defaultValue={defaultValue}
            className={className}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            style={style}
            showSearch={showSearch}
            mode={mode}
            optionFilterProp="label"
            options={options}
        />
    );
};

export default CFESelect;
