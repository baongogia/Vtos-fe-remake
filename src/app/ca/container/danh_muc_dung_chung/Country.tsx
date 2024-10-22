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

// Define interface for Country
interface Country {
  nationNo: string;
  nationName: string;
}

// Define validation fields for Country
const countryFields = {
  nationNo: String,
  nationName: String,
};

// Generate field configuration based on Country interface
const fieldConfig = generateFieldConfig(countryFields);

function Country() {
  const t = useTranslations("Country");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [data, setData] = useState<Country[]>([
    { nationNo: "N001", nationName: "United States" },
    { nationNo: "N002", nationName: "Canada" },
    { nationNo: "N003", nationName: "Mexico" },
    { nationNo: "N004", nationName: "Brazil" },
    { nationNo: "N005", nationName: "Argentina" },
    { nationNo: "N006", nationName: "United Kingdom" },
    { nationNo: "N007", nationName: "France" },
    { nationNo: "N008", nationName: "Germany" },
    { nationNo: "N009", nationName: "Japan" },
    { nationNo: "N010", nationName: "Australia" },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: string]: Country }>({});

  const isEditing = (record: Country) => editingRows.includes(record.nationNo);

  const onRowDoubleClick = (record: Country) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.nationNo]);
      setRowForms((prev) => ({
        ...prev,
        [record.nationNo]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: Country[] = [];
      const updatedData = data.map((row) => {
        if (rowForms[row.nationNo]) {
          const hasChanges = Object.keys(rowForms[row.nationNo]).some(
            (key) =>
              rowForms[row.nationNo][key as keyof Country] !==
              row[key as keyof Country]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.nationNo]);
            return { ...rowForms[row.nationNo] };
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
    const newData = data.filter((item) => !selectedRows.includes(item.nationNo));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Country) => {
    const newData = {
      nationNo: `N${data.length + 1}`,
      nationName: values.nationName,
    };
    toast.success("Thêm thành công");
    setData([...data, newData]);
    setModalVisible(false);
    form.resetFields();
  };

  const handleSelect = (nationNo: string) => {
    const updatedSelectedRows = selectedRows.includes(nationNo)
      ? selectedRows.filter((selectedNo) => selectedNo !== nationNo)
      : [...selectedRows, nationNo];
    setSelectedRows(updatedSelectedRows);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(data.map((row) => row.nationNo));
    } else {
      setSelectedRows([]);
    }
  };

  const column: ColumnsType<Country> = [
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
      render: (_: any, record: Country) => (
        <Checkbox
          checked={selectedRows.includes(record.nationNo)}
          onChange={() => handleSelect(record.nationNo)}
        />
      ),
    },
    {
      title: t("nationNo"),
      dataIndex: "nationNo",
      key: "nationNo",
      editable: true,
      sorter: (a: Country, b: Country) => a.nationNo.localeCompare(b.nationNo),
    },
    {
      title: t("nationName"),
      dataIndex: "nationName",
      key: "nationName",
      editable: true,
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: Country) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Country,
        title: col.title as React.ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Country) => {
          setRowForms((prev) => {
            const previousRow = prev[record.nationNo] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Country]:
                updatedRow[col.dataIndex as keyof Country] ?? previousRow[col.dataIndex as keyof Country],
            };
            return {
              ...prev,
              [record.nationNo]: mergedRow,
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
          rowKey="nationNo"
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
            name="nationNo"
            label={t("nationNo")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_nationNo") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="nationName"
            label={t("nationName")}
            rules={[{ required: true, message: t("error_nationName") }]}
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

export default Country;

