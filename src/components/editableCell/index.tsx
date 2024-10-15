import React, { useState } from "react";
import {
  Form,
  Input,
  Checkbox,
  DatePicker,
  InputNumber,
  Dropdown,
  Menu,
  Select,
} from "antd";
import moment from "moment";

interface EditableCellProps {
  editing: boolean;
  dataIndex: string;
  title: string;
  record: any;
  rowForms: any;
  onUpdateRow: (updatedRow: any) => void;
  fieldConfig: any; // Nhận fieldConfig từ component cha
  dropdownOptions?: string[];
}
const EditableCell: React.FC<EditableCellProps> = ({
  editing,
  dataIndex,
  record,
  rowForms = { ...record },
  fieldConfig, // Nhận fieldConfig
  dropdownOptions = [],
  children,
  ...restProps
}) => {
  const [inputValue, setInputValue] = useState(record ? record[dataIndex] : "");
  const [isCustomInput, setIsCustomInput] = useState(
    !dropdownOptions.includes(record[dataIndex]) // Mặc định là Input nếu giá trị không có trong danh sách
  );

  const handleInput = (value: string) => {
    setInputValue(value);
    // Nếu giá trị mới nằm trong dropdownOptions, chuyển về Select
    if (dropdownOptions.includes(value)) {
      setIsCustomInput(false);
    } else {
      setIsCustomInput(true); // Nếu không, chuyển thành Input
    }
  };

  const handleBlur = () => {
    handleUpdateRow(inputValue); // Cập nhật giá trị mới khi người dùng click ra ngoài
  };

  const handleSelectChange = (value: string) => {
    if (dropdownOptions.includes(value)) {
      setIsCustomInput(false);
    } else {
      setIsCustomInput(true); // Nếu không, chuyển thành Input
    }
    handleInput(value);
  };
  const getInputComponent = () => {
    const config = fieldConfig[dataIndex];
    switch (config?.inputType) {
      case "number":
        return (
          <InputNumber
            defaultValue={record ? record[dataIndex] : ""}
            onChange={(value) => handleUpdateRow(value)}
          />
        );
      case "checkbox":
        return (
          <Checkbox
            defaultChecked={record[dataIndex]}
            onChange={(e) => handleUpdateRow(e.target.checked)}
          />
        );
      case "Date":
        return (
          <DatePicker
            defaultValue={
              record[dataIndex] ? moment(record[dataIndex]) : undefined
            }
            format="YYYY-MM-DD"
            onChange={(date, dateString) => handleUpdateRow(dateString)}
          />
        );
      case "Select":
        return isCustomInput ? (
          <Input
            value={inputValue}
            onChange={(e) => handleInput(e.target.value)}
            onBlur={handleBlur}
          />
        ) : (
          <Select
            showSearch
            value={inputValue}
            onChange={handleSelectChange}
            onBlur={handleBlur}
            placeholder="Chọn giá trị..."
          >
            {dropdownOptions.map((option) => (
              <Select.Option key={option} value={option}>
                {option}
              </Select.Option>
            ))}
          </Select>
        );
      default:
        return (
          <Input
            type="text"
            defaultValue={record ? record[dataIndex] : ""}
            onChange={(e) => handleUpdateRow(e.target.value)}
          />
        );
    }
  };

  const handleUpdateRow = (value: any) => {
    if (record) {
      const previousRow = rowForms[record.id] || record;
      const updatedRow = {
        ...previousRow,
        [dataIndex]: value,
      };
      restProps.onUpdateRow(updatedRow);
    }
  };

  return (
    <td {...restProps}>
      {editing && fieldConfig[dataIndex] ? (
        <Form.Item
          name={`${record?.id}_${dataIndex}`}
          style={{ margin: 0 }}
          rules={fieldConfig[dataIndex].rules}
        >
          {getInputComponent()}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

export default EditableCell;
