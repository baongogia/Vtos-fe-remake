/* eslint-disable @typescript-eslint/no-explicit-any */
import { getBlock } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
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
  blockProp?: string;
  type?: string;
  label?: string;
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
};

type blockData = {
  blockName: string;
  blockCode: string;
};
interface DataItem {
  block: string;
  mxbay: string;
  mxrow: string;
  mxtier: string;
  // Thêm các thuộc tính khác mà bạn cần từ `allData`
}
const CBayRowTierSelect: React.FC<MySelectProps> = ({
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
  blockProp,
  type,
}) => {
  const [allData, setAllData] = useState<DataItem[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>([]);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  // Giả sử getBlock là hàm API bạn sử dụng để lấy dữ liệu
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getBlock(); // Gọi API để lấy dữ liệu
        setAllData(response.data.data); // Giả sử dữ liệu trả về có dạng { block, row, ... }
      } catch (error) {
        console.error("Error fetching data", error);
      }
    };

    fetchData();
  }, []);

  // Lọc dữ liệu theo blockProp và type
  const filteredData = allData.filter((item) =>
    blockProp ? item.block === blockProp : true
  );

  // Dựa vào type, lấy giá trị từ đúng thuộc tính (block, row)
  const formattedData: blockData[] = filteredData.map((item: DataItem) => {
    if (type === "row") {
      return {
        blockName: item.mxrow || "", // Sử dụng `row` khi type là 'row'
        blockCode: item.mxrow || "", // Sử dụng `row` khi type là 'row'
      };
    } else if (type === "bay")
      return {
        blockName: item.mxbay || "", // Sử dụng `row` khi type là 'row'
        blockCode: item.mxbay || "", // Sử dụng `row` khi type là 'row'
      };
    else if (type === "tier")
      return {
        blockName: item.mxtier || "", // Sử dụng `row` khi type là 'row'
        blockCode: item.mxtier || "", // Sử dụng `row` khi type là 'row'
      };
    // Mặc định sử dụng `block` khi không phải 'row'
    return {
      blockName: item.block || "", // Sử dụng `block` khi type khác
      blockCode: item.block || "", // Sử dụng `block` khi type khác
    };
  });

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const handleChange = (selected: string | null | (string | null)[]) => {
    if (Array.isArray(selected)) {
      // Chế độ multiple
      if (selected.includes(null)) {
        // Nếu chọn '*', chỉ trả về null
        setSelectedValues([null]);
        onChange?.([null], null);
      } else {
        // Nếu không chọn '*', xử lý các giá trị còn lại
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
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={mode === "multiple" ? selectedValues : value} // Xử lý giá trị theo mode
        onChange={(val) =>
          handleChange(
            mode === "multiple"
              ? (val as (string | null)[])
              : (val as string | null)
          )
        }
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...formattedData.map((block, index) => ({
            key: `${block.blockCode}-${index}`,
            value: block.blockName,
            label: block.blockName,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CBayRowTierSelect;
