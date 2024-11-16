import { getStateMode } from "@/services/ca/api";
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
}) => {
    const [states, setStates] = useState<StateData[]>([]);

    const fetchData = async () => {
        try {
            const res = await getStateMode();
            console.log("Fetched data:", res.data.data); // Log the fetched data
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
                { key: "0", value: null, label: "*" }, // Adding a null option
                ...states.map((state) => ({
                    key: state.stateCode,
                    value: state.stateCode,
                    label: state.stateName,
                    // label: `${state.stateCode} ${state.stateName}`.trim(), // Label is stateCode + stateName
                })),
            ]}
        />
    );
};

export default CStateModeSelect;
