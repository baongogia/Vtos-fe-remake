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
import { toast } from "react-toastify";

interface InfoMethod {
  methodId: number;
  transportationCode: string;
  transportationName: string;
  deliveryDirection: string;
  methodType: string;
}
//khai báo kiểu dữ liệu validate editCell
const ruleFields = {
  transportationCode: String,
  transportationName: String,
  deliveryDirection: String,
  methodType: String,
};
const fieldConfig = generateFieldConfig(ruleFields);
const Method = () => {
  const t = useTranslations("Method");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [data, setData] = useState<InfoMethod[]>([
    {
      methodId: 1,
      transportationCode: "T001",
      transportationName: "Transport 1",
      deliveryDirection: "North",
      methodType: "Type A",
    },
    {
      methodId: 2,
      transportationCode: "T002",
      transportationName: "Transport 2",
      deliveryDirection: "South",
      methodType: "Type B",
    },
    {
      methodId: 3,
      transportationCode: "T003",
      transportationName: "Transport 3",
      deliveryDirection: "East",
      methodType: "Type C",
    },
    {
      methodId: 4,
      transportationCode: "T004",
      transportationName: "Transport 4",
      deliveryDirection: "West",
      methodType: "Type A",
    },
    {
      methodId: 5,
      transportationCode: "T005",
      transportationName: "Transport 5",
      deliveryDirection: "North",
      methodType: "Type B",
    },
    {
      methodId: 6,
      transportationCode: "T006",
      transportationName: "Transport 6",
      deliveryDirection: "South",
      methodType: "Type C",
    },
    {
      methodId: 7,
      transportationCode: "T007",
      transportationName: "Transport 7",
      deliveryDirection: "East",
      methodType: "Type A",
    },
    {
      methodId: 8,
      transportationCode: "T008",
      transportationName: "Transport 8",
      deliveryDirection: "West",
      methodType: "Type B",
    },
    {
      methodId: 9,
      transportationCode: "T009",
      transportationName: "Transport 9",
      deliveryDirection: "North",
      methodType: "Type C",
    },
    {
      methodId: 10,
      transportationCode: "T010",
      transportationName: "Transport 10",
      deliveryDirection: "South",
      methodType: "Type A",
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: InfoMethod }>({});
  const isEditing = (record: InfoMethod) =>
    editingRows.includes(record.methodId);

  const onRowDoubleClick = (record: InfoMethod) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.methodId]);
      setRowForms((prev) => ({
        ...prev,
        [record.methodId]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: InfoMethod[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.methodId]) {
          const hasChanges = Object.keys(rowForms[row.methodId]).some(
            (key) =>
              rowForms[row.methodId][key as keyof InfoMethod] !==
              row[key as keyof InfoMethod]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.methodId]);
            return { ...rowForms[row.methodId] };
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
      (item) => !selectedRows.includes(item.methodId)
    );
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: InfoMethod) => {
    const newData: InfoMethod = {
      methodId: data.length + 1,
      transportationCode: values.transportationCode,
      transportationName: values.transportationName,
      deliveryDirection: values.deliveryDirection,
      methodType: values.methodType,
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
      setSelectedRows(data.map((row) => row.methodId));
    } else {
      setSelectedRows([]);
    }
  };

  // // Handle checkbox change
  // const handleCheckboxChange = (checkedValues: any) => {
  //   console.log("Checked values: ", checkedValues);
  // };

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
      render: (_: any, record: InfoMethod) => (
        <Checkbox
          checked={selectedRows.includes(record.methodId)}
          onChange={() => handleSelect(record.methodId)}
        />
      ),
    },
    {
      title: t("transportationCode"),
      dataIndex: "transportationCode",
      key: "transportationCode",
      editable: true,
      sorter: (a: InfoMethod, b: InfoMethod) =>
        a.transportationCode.localeCompare(b.transportationCode),
    },
    {
      title: t("transportationName"),
      dataIndex: "transportationName",
      key: "transportationName",
      editable: true,
      sorter: (a: InfoMethod, b: InfoMethod) =>
        a.transportationName.localeCompare(b.transportationName),
    },
    {
      title: t("deliveryDirection"),
      dataIndex: "deliveryDirection",
      key: "deliveryDirection",
      editable: true,
      sorter: (a: InfoMethod, b: InfoMethod) =>
        a.deliveryDirection.localeCompare(b.deliveryDirection),
    },
    {
      title: t("methodType"),
      dataIndex: "methodType",
      key: "methodType",
      editable: true,
      sorter: (a: InfoMethod, b: InfoMethod) =>
        a.methodType.localeCompare(b.methodType),
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: InfoMethod) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof InfoMethod,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: InfoMethod) => {
          setRowForms((prev) => {
            const previousRow = prev[record.methodId] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof InfoMethod]:
                updatedRow[col.dataIndex as keyof InfoMethod] ??
                previousRow[col.dataIndex as keyof InfoMethod],
            };
            return {
              ...prev,
              [record.methodId]: mergedRow,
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
                rowKey="methodId"
              />
            </Form>
          </>
        }
      />
      <Modal
        title={t("tittle")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="transportationCode"
            label={t("transportationCode")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("error_code") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="transportationName"
            label={t("transportationName")}
            rules={[{ required: true, message: t("error_name") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="deliveryDirection"
            label={t("deliveryDirection")}
            rules={[{ required: true, message: t("error_direction") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="methodType"
            label={t("methodType")}
            rules={[{ required: true, message: t("error_type") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Button htmlType="submit" type="primary">
            {t("btnSave")}
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default Method;
