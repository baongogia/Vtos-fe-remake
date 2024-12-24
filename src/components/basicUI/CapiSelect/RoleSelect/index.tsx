import "@/components/styles/CustomSelect.scss";
import { dtoRole } from "@/model/sa/role";
import { getRole } from "@/services/sa/api";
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
  onSelectRole?: (selectedData: dtoRole) => void;
};

const CRoleSelect: React.FC<MySelectProps> = ({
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
  onSelectRole,
}) => {
  const [role, setRole] = useState<dtoRole[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchRole = async () => {
    try {
      const res = await getRole();
      const allData = res.data;
      const formattedData: dtoRole[] = allData.map(
        (role: { roleName: string; description: string }): dtoRole => ({
          roleName: role.roleName || "",
          description: role.description || "",
        })
      );
      setRole(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchRole();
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
        className={`custom-select ${className || ""}`}
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);

          if (onSelectRole) {
            const selectedRole = role.find((r) => r.roleName === val);
            if (selectedRole) {
              onSelectRole(selectedRole);
            }
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...role.map((roleData, index) => ({
            key: `${roleData.roleName}-${index}`,
            value: roleData.roleName,
            label: roleData.roleName,
          })),
        ]}
      />
    </div>
  );
};

export default CRoleSelect;
