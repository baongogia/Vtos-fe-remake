"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import ActionButtons from "@/components/action-button";
import MyTable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { ColumnsType } from "antd/lib/table";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";

// Define interface for CleaningType
interface CleaningType {
  code: string;
  description: string;
}

// Define validation fields for CleaningType
const cleaningTypeFields = {
  code: String,
  description: String,
};

// Generate field configuration based on CleaningType interface
const fieldConfig = generateFieldConfig(cleaningTypeFields);

function CleaningType() {
  const t = useTranslations("CleaningType");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [data, setData] = useState<CleaningType[]>([
    { code: "CT001", description: "General Cleaning" },
    { code: "CT002", description: "Deep Cleaning" },
    { code: "CT003", description: "Window Cleaning" },
    { code: "CT004", description: "Carpet Cleaning" },
    { code: "CT005", description: "Office Cleaning" },
    { code: "CT006", description: "Home Cleaning" },
    { code: "CT007", description: "After-Party Cleaning" },
    { code: "CT008", description: "Move-in/Move-out Cleaning" },
    { code: "CT009", description: "Sanitization" },
    { code: "CT010", description: "Spring Cleaning" },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: string]: CleaningType }>({});

  const isEditing = (record: CleaningType) => editingRows.includes(record.code);

  const onRowDoubleClick = (record: CleaningType) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.code]);
      setRowForms((prev) => ({
        ...prev,
        [record.code]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: CleaningType[] = [];
      const updatedData = data.map((row) => {
        if (rowForms[row.code]) {
          const hasChanges = Object.keys(rowForms[row.code]).some(
            (key) =>
              rowForms[row.code][key as keyof CleaningType] !==
              row[key as keyof CleaningType]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.code]);
            return { ...rowForms[row.code] };
          }
        }
        return row;
      });

      setData(updatedData);

      if (updatedRows.length > 0) {
        console.log("Updated rows:", updatedRows);
      } else {
        console.log("No rows updated.");
      }

      setEditingRows([]);
      setRowForms({});
    } catch (errInfo) {
      console.log("Save failed:", errInfo);
    }
  };

  const handleDelete = () => {
    const newData = data.filter((item) => !selectedRows.includes(item.code));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: CleaningType) => {
    const newData = {
      code: `CT${data.length + 1}`,
      description: values.description,
    };
    toast.success("Thêm thành công");
    setData([...data, newData]);
    setModalVisible(false);
    form.resetFields();
  };

  const handleSelect = (code: string) => {
    const updatedSelectedRows = selectedRows.includes(code)
      ? selectedRows.filter((selectedCode) => selectedCode !== code)
      : [...selectedRows, code];
    setSelectedRows(updatedSelectedRows);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(data.map((row) => row.code));
    } else {
      setSelectedRows([]);
    }
  };

  const column: ColumnsType<CleaningType> = [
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
      render: (_: any, record: CleaningType) => (
        <Checkbox
          checked={selectedRows.includes(record.code)}
          onChange={() => handleSelect(record.code)}
        />
      ),
    },
    {
      title: t("code"),
      dataIndex: "code",
      key: "code",
      editable: true,
      sorter: (a: CleaningType, b: CleaningType) =>
        a.code.localeCompare(b.code),
    },
    {
      title: t("description"),
      dataIndex: "description",
      key: "description",
      editable: true,
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: CleaningType) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof CleaningType,
        title: col.title as React.ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: CleaningType) => {
          setRowForms((prev) => {
            const previousRow = prev[record.code] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof CleaningType]:
                updatedRow[col.dataIndex as keyof CleaningType] ??
                previousRow[col.dataIndex as keyof CleaningType],
            };
            return {
              ...prev,
              [record.code]: mergedRow,
            };
          });
        },
        fieldConfig,
        dropdownOptions: dropdownOptions || undefined,
      }),
    };
  });

  return (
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
          rowKey="code"
        />
      </Form>

      <Modal
        title={t("title")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="code"
            label={t("code")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_code") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="description"
            label={t("description")}
            rules={[{ required: true, message: t("error_description") }]}
          >
            <Input />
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

export default CleaningType;
