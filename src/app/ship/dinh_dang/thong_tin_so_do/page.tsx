/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import LayoutContent from "@/components/layoutContent";
import { ShipInfo } from "@/model/ship/ship-definition/shipInfo";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { ReactNode, useState } from "react";
import { ColumnsType } from "antd/lib/table";
import MyTable from "@/components/basicUI/Ctable";
import EditableCell from "@/components/editableCell";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";
import InputSearch from "@/components/basicUI/InputSearch";
import { useTranslations } from "next-intl";
//khai báo kiểu dữ liệu validate editCell
const shipFields = {
  bay: Number,
  tier: Number, // Định nghĩa kiểu Dropdown
  khoang: Number,
};
// Sinh ra fieldConfig tự động dựa trên shipFields
const fieldConfig = generateFieldConfig(shipFields);
function InfoShip() {
  const t = useTranslations("InfoShip");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]); // Chỉ lưu id của các row đang được chỉnh sửa
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [data, setData] = useState<ShipInfo[]>([
    { id: 1, bay: 1, tier: 2, khoang: 3 },
    { id: 2, bay: 2, tier: 3, khoang: 4 },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: ShipInfo }>({});

  const isEditing = (record: ShipInfo) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: ShipInfo) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.id]);
      setRowForms((prev) => ({
        ...prev,
        [record.id]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      // Mảng để lưu các hàng đã được chỉnh sửa
      const updatedRows: ShipInfo[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof ShipInfo] !==
              row[key as keyof ShipInfo]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.id]); // Thêm các hàng đã chỉnh sửa vào mảng
            return { ...rowForms[row.id] }; // Cập nhật hàng đã chỉnh sửa
          }
        }
        return row;
      });

      // Cập nhật dữ liệu trong state
      setData(updatedData);

      // Log ra mảng các hàng đã chỉnh sửa
      if (updatedRows.length > 0) {
        console.log("Updated rows:", updatedRows);
      } else {
        console.log("No rows updated.");
      }

      // Xóa trạng thái chỉnh sửa và form
      setEditingRows([]);
      setRowForms({});
    } catch (errInfo) {
      console.log("Save failed:", errInfo);
    }
  };

  const handleDelete = () => {
    const newData = data.filter((item) => !selectedRows.includes(item.id));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: ShipInfo) => {
    const newData = {
      id: data.length + 1,
      bay: values.bay,
      tier: values.tier,
      khoang: values.khoang,
    };
    toast.success("Thêm thành công");
    setData([...data, newData]);
    setModalVisible(false);
    form.resetFields();
  };

  const handleSelect = (id: number) => {
    const updatedSelectedRows = selectedRows.includes(id)
      ? selectedRows.filter((selectedId) => selectedId !== id)
      : [...selectedRows, id];
    setSelectedRows(updatedSelectedRows);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(data.map((row) => row.id)); // Chọn tất cả
    } else {
      setSelectedRows([]); // Bỏ chọn tất cả
    }
  };

  const column: ColumnsType<ShipInfo> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: (
        <Checkbox
          checked={selectedRows.length === data.length}
          indeterminate={
            selectedRows.length > 0 && selectedRows.length < data.length
          }
          onChange={(e) => handleSelectAll(e.target.checked)}
        />
      ),
      width: "50px",
      dataIndex: "select",
      key: "select",
      render: (_: any, record: ShipInfo) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: t("bay"),
      dataIndex: "bay",
      key: "bay",
      editable: true,
      sorter: (a: ShipInfo, b: ShipInfo) => a.bay - b.bay,
    },
    {
      title: t("tier"),
      dataIndex: "tier",
      key: "tier",
      editable: true,
      sorter: (a: ShipInfo, b: ShipInfo) => a.tier - b.tier,
      dropdownOptions: ["Option 1", "Option 2", "Option 3"],
    },
    {
      title: t("compartment"),
      dataIndex: "khoang",
      key: "khoang",
      editable: true,
      sorter: (a: ShipInfo, b: ShipInfo) => a.khoang - b.khoang,
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: ShipInfo) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof ShipInfo,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: ShipInfo) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof ShipInfo]:
                updatedRow[col.dataIndex as keyof ShipInfo] ??
                previousRow[col.dataIndex as keyof ShipInfo],
            };
            return {
              ...prev,
              [record.id]: mergedRow,
            };
          });
        },
        fieldConfig,
        dropdownOptions: dropdownOptions || undefined, // Only add dropdownOptions if available
      }),
    };
  });
  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={() => setModalVisible(true)}
                onSave={saveAll}
                onDelete={handleDelete}
              />
            </div>
            <Form form={form} component={false}>
              <MyTable
                components={{
                  body: {
                    cell: EditableCell,
                  },
                }}
                columns={column}
                pageSize={14}
                dataSource={data}
                onRowDoubleClick={onRowDoubleClick}
                rowKey="id"
              />
            </Form>
          </>
        }
      />
      <Modal
        title={t("title")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="bay"
            label={t("bay")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_bay") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="tier"
            label={t("tier")}
            rules={[{ required: true, message: t("error_tier") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="khoang"
            label={t("compartment")}
            rules={[{ required: true, message: t("error_compartment") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} /> Add New
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default InfoShip;
