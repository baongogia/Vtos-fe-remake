/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import LayoutContent from "@/components/layoutContent";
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

// Define the new MapSize interface
interface MapSize {
  operator: number;
  size: string;
  isoSize: string;
  SZ_CD: string;
  heigh_CD: string;
  cntrType_CD: string;
}

// Define validation fields
const mapSizeFields = {
  operator: Number,
  size: String,
  isoSize: String,
  SZ_CD: String,
  heigh_CD: String,
  cntrType_CD: String,
};

// Generate field configuration based on the new interface
const fieldConfig = generateFieldConfig(mapSizeFields);

function MapSize() {
  const t = useTranslations("MapSize");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]); // Track editing rows by ID
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [data, setData] = useState<MapSize[]>([
    {
      operator: 1,
      size: "40",
      isoSize: "ISO123",
      SZ_CD: "SZ001",
      heigh_CD: "H1",
      cntrType_CD: "CT01",
    },
    {
      operator: 2,
      size: "20",
      isoSize: "ISO456",
      SZ_CD: "SZ002",
      heigh_CD: "H2",
      cntrType_CD: "CT02",
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: MapSize }>({});

  const isEditing = (record: MapSize) => editingRows.includes(record.operator);

  const onRowDoubleClick = (record: MapSize) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.operator]);
      setRowForms((prev) => ({
        ...prev,
        [record.operator]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: MapSize[] = [];
      const updatedData = data.map((row) => {
        if (rowForms[row.operator]) {
          const hasChanges = Object.keys(rowForms[row.operator]).some(
            (key) =>
              rowForms[row.operator][key as keyof MapSize] !==
              row[key as keyof MapSize]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.operator]);
            return { ...rowForms[row.operator] };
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
    const newData = data.filter(
      (item) => !selectedRows.includes(item.operator)
    );
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: MapSize) => {
    const newData = {
      operator: data.length + 1,
      size: values.size,
      isoSize: values.isoSize,
      SZ_CD: values.SZ_CD,
      heigh_CD: values.heigh_CD,
      cntrType_CD: values.cntrType_CD,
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
      setSelectedRows(data.map((row) => row.operator));
    } else {
      setSelectedRows([]);
    }
  };

  const column: ColumnsType<MapSize> = [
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
      render: (_: any, record: MapSize) => (
        <Checkbox
          checked={selectedRows.includes(record.operator)}
          onChange={() => handleSelect(record.operator)}
        />
      ),
    },
    {
      title: t("operator"),
      dataIndex: "operator",
      key: "operator",
      editable: true,
      sorter: (a: MapSize, b: MapSize) => a.operator - b.operator,
    },
    {
      title: t("size"),
      dataIndex: "size",
      key: "size",
      editable: true,
      sorter: (a: MapSize, b: MapSize) => a.size.localeCompare(b.size),
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      editable: true,
      sorter: (a: MapSize, b: MapSize) => a.isoSize.localeCompare(b.isoSize),
    },
    {
      title: t("SZ_CD"),
      dataIndex: "SZ_CD",
      key: "SZ_CD",
      editable: true,
      sorter: (a: MapSize, b: MapSize) => a.SZ_CD.localeCompare(b.SZ_CD),
    },
    {
      title: t("heigh_CD"),
      dataIndex: "heigh_CD",
      key: "heigh_CD",
      editable: true,
      sorter: (a: MapSize, b: MapSize) => a.heigh_CD.localeCompare(b.heigh_CD),
    },
    {
      title: t("cntrType_CD"),
      dataIndex: "cntrType_CD",
      key: "cntrType_CD",
      editable: true,
      sorter: (a: MapSize, b: MapSize) =>
        a.cntrType_CD.localeCompare(b.cntrType_CD),
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: MapSize) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof MapSize,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: MapSize) => {
          setRowForms((prev) => {
            const previousRow = prev[record.operator] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof MapSize]:
                updatedRow[col.dataIndex as keyof MapSize] ??
                previousRow[col.dataIndex as keyof MapSize],
            };
            return {
              ...prev,
              [record.operator]: mergedRow,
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
                rowKey="operator"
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
            name="operator"
            label={t("operator")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_operator") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="size"
            label={t("size")}
            rules={[{ required: true, message: t("error_size") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="isoSize"
            label={t("isoSize")}
            rules={[{ required: true, message: t("error_isoSize") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="SZ_CD"
            label={t("SZ_CD")}
            rules={[{ required: true, message: t("error_SZ_CD") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="heigh_CD"
            label={t("heigh_CD")}
            rules={[{ required: true, message: t("error_heigh_CD") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="cntrType_CD"
            label={t("cntrType_CD")}
            rules={[{ required: true, message: t("error_cntrType_CD") }]}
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

export default MapSize;
