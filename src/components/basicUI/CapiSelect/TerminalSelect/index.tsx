import { getTerminal } from "@/services/ca/api";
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
>;

type portData = {
    portCD: string;
    portName: string;
};

const CPortSelect: React.FC<MySelectProps> = ({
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
    const [port, setPort] = useState<portData[]>([]);

    const fetchData = async () => {
        try {
            const res = await getTerminal();
            console.log("Fetched data:", res.data.data); // Thêm log để kiểm tra dữ liệu
            const allData = res.data.data; // Truy cập mảng `data` trong phản hồi
            const formattedData: portData[] = allData.map(
                (port: { portCD: string; portName: string }): portData => ({
                    portCD: port.portCD || "",
                    portName: port.portName || "",
                })
            );

            setPort(formattedData);
        } catch (error) {
            console.error("Error fetching port data:", error);
        }
    };


    useEffect(() => {
        fetchData();
    }, []);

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
            options={[
                { key: "0", value: null, label: "*" }, // Thêm một lựa chọn null
                ...port.map((port) => ({
                    key: port.portCD,
                    value: port.portCD,
                    label: `${port.portCD} ${port.portName}`.trim(), // Label là portCD + portName
                })),
            ]}
        />

    );
};

export default CPortSelect;
