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

interface Commodity {
  id: number;
  commodityCode: string,
  commodityName: string,
  commodityType: string
}

// Declare validation rules for fields
const ruleFields = {
  commodityCode: String,
  commodityName: String,
  commodityType: String
};
const fieldConfig = generateFieldConfig(ruleFields);

const Commodity = () => {
  const t = useTranslations("Commodity");

  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  // Sample data
  const [data, setData] = useState<Commodity[]>([
    {
      id: 1,
      commodityCode: "Code 1",
      commodityName: "Name 1",
      commodityType: "Type 1",
    },
    {
      id: 2,
      commodityCode: "Code 2",
      commodityName: "Name 2",
      commodityType: "Type 2",
    },
    {
      id: 3,
      commodityCode: "Code 3",
      commodityName: "Name 3",
      commodityType: "Type 3",
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: Commodity }>({});
  const isEditing = (record: Commodity) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: Commodity) => {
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
      const updatedRows: Commodity[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof Commodity] !==
              row[key as keyof Commodity]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.id]);
            return { ...rowForms[row.id] };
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
    const newData = data.filter((item) => !selectedRows.includes(item.id));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Commodity) => {
    const newData = {
      id: data.length + 1,
      commodityCode: values.commodityCode,
      commodityName: values.commodityName,
      commodityType: values.commodityType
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
      setSelectedRows(data.map((row) => row.id));
    } else {
      setSelectedRows([]);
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
      render: (_: any, record: Commodity) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: t("commodityCode"),
      dataIndex: "commodityCode",
      key: "commodityCode",
      editable: true,
      sorter: (a: Commodity, b: Commodity) =>
        a.commodityCode.localeCompare(b.commodityCode),
    },
    {
      title: t("commodityName"),
      dataIndex: "commodityName",
      key: "commodityName",
      editable: true,
      sorter: (a: Commodity, b: Commodity) =>
        a.commodityName.localeCompare(b.commodityName),
    },
    {
      title: t("commodityType"),
      dataIndex: "commodityType",
      key: "commodityType",
      editable: true,
      sorter: (a: Commodity, b: Commodity) =>
        a.commodityType.localeCompare(b.commodityType),
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: Commodity) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Commodity,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Commodity) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Commodity]:
                updatedRow[col.dataIndex as keyof Commodity] ??
                previousRow[col.dataIndex as keyof Commodity],
            };
            return {
              ...prev,
              [record.id]: mergedRow,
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
        title={t("addModalTitle")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="commodityCode"
            label={t("commodityCode")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("commodityCode"),
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="commodityName"
            label={t("commodityName")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("commodityName"),
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="commodityType"
            label={t("commodityType")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("fillIn") + t("commodityType") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} /> {t("addModalBtn")}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Commodity;