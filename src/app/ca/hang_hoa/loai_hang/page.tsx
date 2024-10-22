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

 interface CommodityType {
  id: number;
  commodityTypeCode: string;
  commodityTypeDescription: string;
}

// Declare validation rules for fields
const ruleFields = {
  commodityTypeCode: String,
  commodityTypeDescription: String,
};
const fieldConfig = generateFieldConfig(ruleFields);

const CommodityType = () => {
  const t = useTranslations("CommodityType");

  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  // Sample data
  const [data, setData] = useState<CommodityType[]>([
    {
      id: 1,
      commodityTypeCode: "Code 1",
      commodityTypeDescription: "Description 1",
    },
    {
      id: 2,
      commodityTypeCode: "Code 2",
      commodityTypeDescription: "Description 2",
    },
    {
      id: 3,
      commodityTypeCode: "Code 3",
      commodityTypeDescription: "Description 3",
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: CommodityType }>({});
  const isEditing = (record: CommodityType) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: CommodityType) => {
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
      const updatedRows: CommodityType[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof CommodityType] !==
              row[key as keyof CommodityType]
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

  const handleAdd = (values: CommodityType) => {
    const newData = {
      id: data.length + 1,
      commodityTypeCode: values.commodityTypeCode,
      commodityTypeDescription: values.commodityTypeDescription,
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
      render: (_: any, record: CommodityType) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: t("commodityTypeCode"),
      dataIndex: "commodityTypeCode",
      key: "commodityTypeCode",
      editable: true,
      sorter: (a: CommodityType, b: CommodityType) =>
        a.commodityTypeCode.localeCompare(b.commodityTypeCode),
    },
    {
      title: t("commodityTypeDescription"),
      dataIndex: "commodityTypeDescription",
      key: "commodityTypeDescription",
      editable: true,
      sorter: (a: CommodityType, b: CommodityType) =>
        a.commodityTypeDescription.localeCompare(b.commodityTypeDescription),
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: CommodityType) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof CommodityType,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: CommodityType) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof CommodityType]:
                updatedRow[col.dataIndex as keyof CommodityType] ??
                previousRow[col.dataIndex as keyof CommodityType],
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
            name="commodityTypeCode"
            label={t("commodityTypeCode")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("commodityTypeCode"),
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>

          <Form.Item
            className="antd-form__item"
            required={false}
            name="commodityTypeDescription"
            label={t("commodityTypeDescription")}
            rules={[{ required: true, message: t("fillIn") + t("commodityTypeDescription") }]}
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

export default CommodityType;
