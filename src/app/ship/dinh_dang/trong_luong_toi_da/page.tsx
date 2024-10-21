/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import LayoutContent from "@/components/layoutContent";
import { maxWeight } from "@/model/ship-definition/maxWeight";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal, Table } from "antd";
import React, { ReactNode, useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";

const ruleFields = {
  cVBay: String,
  cVRow: String,
  cLoai: String,
  maxWeight: Number,
};
const fieldConfig = generateFieldConfig(ruleFields);
function WeightMax() {
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const [data, setData] = useState<maxWeight[]>([
    {
      id: 1,
      cVBay: "cVBay1",
      cVRow: "cVRow1",
      cLoai: "cLoai1",
      maxWeight: 10,
    },
    {
      id: 2,
      cVBay: "cVBay2",
      cVRow: "cVRow2",
      cLoai: "cLoai2",
      maxWeight: 20,
    },
    {
      id: 3,
      cVBay: "cVBay3",
      cVRow: "cVRow3",
      cLoai: "cLoai3",
      maxWeight: 30,
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: maxWeight }>({});
  const isEditing = (record: maxWeight) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: maxWeight) => {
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
      const updatedRows: maxWeight[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof maxWeight] !==
              row[key as keyof maxWeight]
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

  const handleAdd = (values: maxWeight) => {
    const newData = {
      id: data.length + 1,
      cVBay: values.cVBay,
      cVRow: values.cVRow,
      cLoai: values.cLoai,
      maxWeight: values.maxWeight,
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
      render: (_: any, record: maxWeight) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: "cVBay",
      dataIndex: "cVBay",
      key: "cVBay",
      editable: true,
      // Enable sorting if you have relevant data, otherwise keep it undefined
      sorter: (a: maxWeight, b: maxWeight) => a.cVBay.localeCompare(b.cVBay), // Example sorter, adjust as needed
    },
    {
      title: "cVRow",
      dataIndex: "cVRow",
      key: "cVRow",
      editable: true,
      sorter: (a: maxWeight, b: maxWeight) => a.cVRow.localeCompare(b.cVRow), // Sorting based on string values
    },
    {
      title: "cLoai",
      dataIndex: "cLoai",
      key: "cLoai",
      editable: true,
      sorter: (a: maxWeight, b: maxWeight) => a.cLoai.localeCompare(b.cLoai), // Sorting based on string values
    },
    {
      title: "Trọng lượng tối đa (kg)",
      dataIndex: "maxWeight",
      key: "maxWeight",
      editable: true,
      sorter: (a: maxWeight, b: maxWeight) => a.maxWeight - b.maxWeight, // Sorting based on number values
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: maxWeight) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof maxWeight,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: maxWeight) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof maxWeight]:
                updatedRow[col.dataIndex as keyof maxWeight] ??
                previousRow[col.dataIndex as keyof maxWeight],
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
              <InputSearch placeholder="Tìm kiếm trọng lượng tối đa..." />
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
        title="Thêm mới"
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="cVBay"
            label="cVBay"
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: "Vui lòng nhập cVBay" }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="cVRow"
            label="cVRow"
            rules={[{ required: true, message: "Vui lòng nhập cVRow" }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="cLoai"
            label="cLoai"
            rules={[{ required: true, message: "Vui lòng nhập cLoai" }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="maxWeight"
            label="Trọng lượng tối đa (Kg)"
            rules={[
              { required: true, message: "Vui lòng nhập trọng lượng tối đa" },
            ]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} /> Thêm mới
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default WeightMax;
