/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import LayoutContent from "@/components/layoutContent";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";
import { Tabs } from "antd";
import type { TabsProps } from "antd";

// import ChooseCategory from "@/components/categoryModal";
interface Custommer {
  noID: number;
  cusName: string;
  noTax: string;
  typeCus: string;
  phone: number;
}
const ruleFields = {
  noID: Number,
  cusName: String,
  noTax: String,
  typeCus: String,
  phone: Number,
};

const fieldConfig = generateFieldConfig(ruleFields);
const Custommer = () => {
  const t = useTranslations("Custommer");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  // Sample data
  const [data, setData] = useState<Custommer[]>([
    {
      noID: 2,
      cusName: "Customer A",
      noTax: "TX123456",
      typeCus: "Retail",
      phone: 123456789,
    },
    {
      noID: 1,
      cusName: "Customer B",
      noTax: "TX789012",
      typeCus: "Wholesale",
      phone: 987654321,
    },
    {
      noID: 3,
      cusName: "Customer C",
      noTax: "TX345678",
      typeCus: "Retail",
      phone: 234567890,
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: Custommer }>({});
  const isEditing = (record: Custommer) => editingRows.includes(record.noID);

  const onRowDoubleClick = (record: Custommer) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.noID]);
      setRowForms((prev) => ({
        ...prev,
        [record.noID]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      // Mảng để lưu các hàng đã được chỉnh sửa
      const updatedRows: Custommer[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.noID]) {
          const hasChanges = Object.keys(rowForms[row.noID]).some(
            (key) =>
              rowForms[row.noID][key as keyof Custommer] !==
              row[key as keyof Custommer]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.noID]); // Thêm các hàng đã chỉnh sửa vào mảng
            return { ...rowForms[row.noID] }; // Cập nhật hàng đã chỉnh sửa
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
    const newData = data.filter((item) => !selectedRows.includes(item.noID));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Custommer) => {
    const newData = {
      id: data.length + 1,
      noID: values.noID,
      cusName: values.cusName,
      noTax: values.noTax,
      typeCus: values.typeCus,
      phone: values.phone,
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
      setSelectedRows(data.map((row) => row.noID)); // Chọn tất cả
    } else {
      setSelectedRows([]); // Bỏ chọn tất cả
    }
  };
  const columns = [
    {
      title: "",
      dataIndex: "key",
      width: "60px",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
      sorter: (a: any, b: any) => a.key - b.key,
      fixed: true,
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
      render: (_: any, record: Custommer) => (
        <Checkbox
          checked={selectedRows.includes(record.noID)}
          onChange={() => handleSelect(record.noID)}
        />
      ),
    },
    {
      title: t("noID"),
      dataIndex: "noID",
      key: "noID",
      editable: true,
      sorter: (a: Custommer, b: Custommer) => a.noID - b.noID,
    },
    {
      title: t("Customer Name"),
      dataIndex: "cusName",
      key: "cusName",
      width: "350px",
      editable: true,
      sorter: (a: Custommer, b: Custommer) =>
        a.cusName.localeCompare(b.cusName),
    },
    {
      title: t("Tax Number"),
      dataIndex: "noTax",
      key: "noTax",
      editable: true,
      sorter: (a: Custommer, b: Custommer) => a.noTax.localeCompare(b.noTax),
    },
    {
      title: t("Customer Type"),
      dataIndex: "typeCus",
      key: "typeCus",
      editable: true,
      sorter: (a: Custommer, b: Custommer) =>
        a.typeCus.localeCompare(b.typeCus),
    },
    {
      title: t("Phone"),
      dataIndex: "phone",
      key: "phone",
      editable: true,
      sorter: (a: Custommer, b: Custommer) => a.phone - b.phone,
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: Custommer) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Custommer,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Custommer) => {
          setRowForms((prev) => {
            const previousRow = prev[record.noID] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Custommer]:
                updatedRow[col.dataIndex as keyof Custommer] ??
                previousRow[col.dataIndex as keyof Custommer],
            };
            return {
              ...prev,
              [record.noID]: mergedRow,
            };
          });
        },
        fieldConfig,
        dropdownOptions: dropdownOptions || undefined, // Only add dropdownOptions if available
      }),
    };
  });

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Operator"),
      children: "",
    },
    {
      key: "2",
      label: t("Agent"),
      children: "",
    },
    {
      key: "3",
      label: t("Shipper"),
      children: "",
    },
  ];

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Tabs defaultActiveKey="1" items={items} tabBarGutter={100} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={() => setModalVisible(true)}
                onSave={saveAll}
                onDelete={handleDelete}
              />
            </div>
            <Form form={form} component={false}>
              <Ctable
                components={{
                  body: {
                    cell: EditableCell,
                  },
                }}
                columns={columns}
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
        title={t("Add rule")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="noID"
            label={t("noID")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: `Vui lòng nhập ${t("noID")}` }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="cusName"
            label={t("Customer Name")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("Customer Name")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="noTax"
            label={t("Tax Number")}
            className="antd-form__item"
            required={false}
            rules={[
              { required: true, message: `Vui lòng nhập ${t("Tax Number")}` },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="typeCus"
            label={t("Customer Type")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("Customer Type")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="phone"
            label={t("Phone")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("Phone")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} />
              <div className="">{t("add")}</div>
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Custommer;
