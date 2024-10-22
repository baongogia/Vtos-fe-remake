"use client"; /* eslint-disable @typescript-eslint/no-explicit-any */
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
interface ProductionShift {
  noId: number;
  fromTime: Date;
  toTime: Date;
}

// Define validation fields for ProductionShift
const ProductionShiftFields = {
  noId: Number,
  fromTime: Date,
  toTime: Date,
};

// Generate field configuration based on ProductionShift interface
const fieldConfig = generateFieldConfig(ProductionShiftFields);
function ProductionShift() {
  const t = useTranslations("ProductionShift");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [data, setData] = useState<ProductionShift[]>([
    {
      noId: 1,
      fromTime: new Date("2024-10-01"),
      toTime: new Date("2024-10-15"),
    },
    {
      noId: 2,
      fromTime: new Date("2024-11-01"),
      toTime: new Date("2024-11-15"),
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: ProductionShift }>(
    {}
  );

  const isEditing = (record: ProductionShift) =>
    editingRows.includes(record.noId);

  const onRowDoubleClick = (record: ProductionShift) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.noId]);
      setRowForms((prev) => ({
        ...prev,
        [record.noId]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: ProductionShift[] = [];
      const updatedData = data.map((row) => {
        if (rowForms[row.noId]) {
          const hasChanges = Object.keys(rowForms[row.noId]).some(
            (key) =>
              rowForms[row.noId][key as keyof ProductionShift] !==
              row[key as keyof ProductionShift]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.noId]);
            return { ...rowForms[row.noId] };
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
    const newData = data.filter((item) => !selectedRows.includes(item.noId));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: ProductionShift) => {
    const newData = {
      noId: data.length + 1,
      fromTime: values.fromTime,
      toTime: values.toTime,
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
      setSelectedRows(data.map((row) => row.noId));
    } else {
      setSelectedRows([]);
    }
  };

  const column: ColumnsType<ProductionShift> = [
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
      render: (_: any, record: ProductionShift) => (
        <Checkbox
          checked={selectedRows.includes(record.noId)}
          onChange={() => handleSelect(record.noId)}
        />
      ),
    },
    {
      title: t("noId"),
      dataIndex: "noId",
      key: "noId",
      editable: true,
      sorter: (a: ProductionShift, b: ProductionShift) => a.noId - b.noId,
    },
    {
      title: t("fromTime"),
      dataIndex: "fromTime",
      key: "fromTime",
      editable: true,
      sorter: (a: ProductionShift, b: ProductionShift) =>
        new Date(a.fromTime).getTime() - new Date(b.fromTime).getTime(),
      render: (text: string, record: ProductionShift) =>
        record.fromTime.toLocaleDateString(),
    },
    {
      title: t("toTime"),
      dataIndex: "toTime",
      key: "toTime",
      editable: true,
      sorter: (a: ProductionShift, b: ProductionShift) =>
        new Date(a.toTime).getTime() - new Date(b.toTime).getTime(),
      render: (text: string, record: ProductionShift) =>
        record.toTime.toLocaleDateString(),
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: ProductionShift) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof ProductionShift,
        title: col.title as React.ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: ProductionShift) => {
          setRowForms((prev) => {
            const previousRow = prev[record.noId] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof ProductionShift]:
                updatedRow[col.dataIndex as keyof ProductionShift] ??
                previousRow[col.dataIndex as keyof ProductionShift],
            };
            return {
              ...prev,
              [record.noId]: mergedRow,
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
            rowKey="noId"
          />
        </Form>
      </>

      <Modal
        title={t("title")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="noId"
            label={t("noId")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_noId") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="fromTime"
            label={t("fromTime")}
            rules={[{ required: true, message: t("error_fromTime") }]}
          >
            <Input type="date" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="toTime"
            label={t("toTime")}
            rules={[{ required: true, message: t("error_toTime") }]}
          >
            <Input type="date" />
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

export default ProductionShift;
