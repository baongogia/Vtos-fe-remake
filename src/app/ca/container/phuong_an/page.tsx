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

// Define the interface for your method data
interface Method {
  serviceCode: number;
  serviceName: string;
  cfsService: string;
  shipService: boolean;
  yardService: boolean;
  nonContainerService: boolean;
  sanitationService: boolean;
  executionTime: Date;
}

// Declare validation field types based on the Method interface
const methodFields = {
  serviceCode: Number,
  serviceName: String,
  cfsService: String,
  shipService: Checkbox,
  yardService: Checkbox,
  nonContainerService: Checkbox,
  sanitationService: Checkbox,
  executionTime: Date,
};

// Automatically generate fieldConfig based on the methodFields
const fieldConfig = generateFieldConfig(methodFields);

function InfoMethod() {
  const t = useTranslations("InfoMethod");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]); // Store IDs of rows being edited
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [data, setData] = useState<Method[]>([
    {
      serviceCode: 1,
      serviceName: "Service 1",
      cfsService: "CFS 1",
      shipService: true,
      yardService: false,
      nonContainerService: true,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 2,
      serviceName: "Service 2",
      cfsService: "CFS 2",
      shipService: true,
      yardService: true,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: Method }>({});

  const isEditing = (record: Method) =>
    editingRows.includes(record.serviceCode);

  const onRowDoubleClick = (record: Method) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.serviceCode]);
      setRowForms((prev) => ({
        ...prev,
        [record.serviceCode]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      const updatedRows: Method[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.serviceCode]) {
          const hasChanges = Object.keys(rowForms[row.serviceCode]).some(
            (key) =>
              rowForms[row.serviceCode][key as keyof Method] !==
              row[key as keyof Method]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.serviceCode]);
            return { ...rowForms[row.serviceCode] };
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
      (item) => !selectedRows.includes(item.serviceCode)
    );
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Method) => {
    const newData = {
      serviceCode: data.length + 1,
      serviceName: values.serviceName,
      cfsService: values.cfsService,
      shipService: values.shipService,
      yardService: values.yardService,
      nonContainerService: values.nonContainerService,
      sanitationService: values.sanitationService,
      executionTime: values.executionTime,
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
      setSelectedRows(data.map((row) => row.serviceCode));
    } else {
      setSelectedRows([]);
    }
  };

  const columns: ColumnsType<Method> = [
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
      render: (_: any, record: Method) => (
        <Checkbox
          checked={selectedRows.includes(record.serviceCode)}
          onChange={() => handleSelect(record.serviceCode)}
        />
      ),
    },
    {
      title: t("serviceCode"),
      dataIndex: "serviceCode",
      key: "serviceCode",
      width: "150px",
      editable: true,
      sorter: (a: Method, b: Method) => a.serviceCode - b.serviceCode,
    },
    {
      title: t("serviceName"),
      dataIndex: "serviceName",
      key: "serviceName",
      editable: true,
      width: "300px",
      sorter: (a: Method, b: Method) =>
        a.serviceName.localeCompare(b.serviceName),
    },
    {
      title: t("cfsService"),
      dataIndex: "cfsService",
      key: "cfsService",
      editable: true,
    },
    {
      title: t("shipService"),
      dataIndex: "shipService",
      key: "shipService",
      editable: true,
      render: (value: boolean, record: Method) => (
        <Checkbox
          checked={value}
          onChange={(e) =>
            setRowForms((prev) => ({
              ...prev,
              [record.serviceCode]: {
                ...prev[record.serviceCode],
                shipService: e.target.checked,
              },
            }))
          }
        />
      ),
    },
    {
      title: t("yardService"),
      dataIndex: "yardService",
      key: "yardService",
      editable: true,
      render: (value: boolean, record: Method) => (
        <Checkbox
          checked={value}
          onChange={(e) =>
            setRowForms((prev) => ({
              ...prev,
              [record.serviceCode]: {
                ...prev[record.serviceCode],
                yardService: e.target.checked,
              },
            }))
          }
        />
      ),
    },
    {
      title: t("nonContainerService"),
      dataIndex: "nonContainerService",
      key: "nonContainerService",
      editable: true,
      render: (value: boolean, record: Method) => (
        <Checkbox
          checked={value}
          onChange={(e) =>
            setRowForms((prev) => ({
              ...prev,
              [record.serviceCode]: {
                ...prev[record.serviceCode],
                nonContainerService: e.target.checked,
              },
            }))
          }
        />
      ),
    },
    {
      title: t("sanitationService"),
      dataIndex: "sanitationService",
      key: "sanitationService",
      editable: true,
      render: (value: boolean, record: Method) => (
        <Checkbox
          checked={value}
          onChange={(e) =>
            setRowForms((prev) => ({
              ...prev,
              [record.serviceCode]: {
                ...prev[record.serviceCode],
                sanitationService: e.target.checked,
              },
            }))
          }
        />
      ),
    },
    {
      title: t("executionTime"),
      dataIndex: "executionTime",
      key: "executionTime",
      editable: true,
      render: (value: Date) => value.toLocaleString(),
      sorter: (a: Method, b: Method) =>
        a.executionTime.getTime() - b.executionTime.getTime(),
    },
  ].map((col) => {
    const { ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: Method) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Method,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Method) => {
          setRowForms((prev) => {
            const previousRow = prev[record.serviceCode] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Method]:
                updatedRow[col.dataIndex as keyof Method] ??
                previousRow[col.dataIndex as keyof Method],
            };
            return {
              ...prev,
              [record.serviceCode]: mergedRow,
            };
          });
        },
        fieldConfig,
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
                columns={columns}
                pageSize={14}
                dataSource={data}
                onRowDoubleClick={onRowDoubleClick}
                rowKey="serviceCode"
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
            name="serviceCode"
            label={t("serviceCode")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_serviceCode") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="serviceName"
            label={t("serviceName")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_serviceName") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="cfsService"
            label={t("cfsService")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_cfsService") }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="shipService"
            label={t("shipService")}
            className="antd-form__item"
            valuePropName="checked"
            rules={[{ required: true, message: t("error_shipService") }]}
          >
            <Checkbox />
          </Form.Item>
          <Form.Item
            name="yardService"
            label={t("yardService")}
            className="antd-form__item"
            valuePropName="checked"
            rules={[{ required: true, message: t("error_yardService") }]}
          >
            <Checkbox />
          </Form.Item>
          <Form.Item
            name="nonContainerService"
            label={t("nonContainerService")}
            className="antd-form__item"
            valuePropName="checked"
            rules={[
              { required: true, message: t("error_nonContainerService") },
            ]}
          >
            <Checkbox />
          </Form.Item>
          <Form.Item
            name="sanitationService"
            label={t("sanitationService")}
            className="antd-form__item"
            valuePropName="checked"
            rules={[{ required: true, message: t("error_sanitationService") }]}
          >
            <Checkbox />
          </Form.Item>
          <Form.Item
            name="executionTime"
            label={t("executionTime")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_executionTime") }]}
          >
            <Input type="datetime-local" />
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

export default InfoMethod;
