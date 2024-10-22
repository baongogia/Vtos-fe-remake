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

interface WorkerTeam {
  id: number;
  workerCode: string;
  fullName: string;
  groupType: string;
  operationalStatus: string;
  branch: string;
}

// Declare validation rules for fields
const ruleFields = {
  workerCode: String,
  fullName: String,
  groupType: String,
  operationalStatus: String,
  branch: String,
};

const fieldConfig = generateFieldConfig(ruleFields);

const WorkerTeam = () => {
  const t = useTranslations("WorkerTeam");

  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  // Sample data
  const [data, setData] = useState<WorkerTeam[]>([
    {
      id: 1,
      workerCode: "W001",
      fullName: "John Doe",
      groupType: "Type A",
      operationalStatus: "Active",
      branch: "New York"
    },
    {
      id: 2,
      workerCode: "W002",
      fullName: "Jane Smith",
      groupType: "Type B",
      operationalStatus: "Inactive",
      branch: "Los Angeles"
    },
    {
      id: 3,
      workerCode: "W003",
      fullName: "Emily Johnson",
      groupType: "Type C",
      operationalStatus: "Active",
      branch: "Chicago"
    }
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: WorkerTeam }>({});
  const isEditing = (record: WorkerTeam) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: WorkerTeam) => {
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
      const updatedRows: WorkerTeam[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof WorkerTeam] !==
              row[key as keyof WorkerTeam]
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

  const handleAdd = (values: WorkerTeam) => {
    const newData = {
      id: data.length + 1,
      workerCode: values.workerCode,
      fullName: values.fullName,
      groupType: values.groupType,
      operationalStatus: values.operationalStatus,
      branch: values.branch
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
      render: (_: any, record: WorkerTeam) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: t("workerCode"),
      dataIndex: "workerCode",
      key: "workerCode",
      editable: true,
      sorter: (a: WorkerTeam, b: WorkerTeam) =>
        a.workerCode.localeCompare(b.workerCode),
    },
    {
      title: t("fullName"),
      dataIndex: "fullName",
      key: "fullName",
      editable: true,
      sorter: (a: WorkerTeam, b: WorkerTeam) =>
        a.fullName.localeCompare(b.fullName),
    },
    {
      title: t("groupType"),
      dataIndex: "groupType",
      key: "groupType",
      editable: true,
      sorter: (a: WorkerTeam, b: WorkerTeam) =>
        a.groupType.localeCompare(b.groupType),
    },
    {
      title: t("operationalStatus"),
      dataIndex: "operationalStatus",
      key: "operationalStatus",
      editable: true,
      sorter: (a: WorkerTeam, b: WorkerTeam) =>
        a.operationalStatus.localeCompare(b.operationalStatus),
    },
    {
      title: t("branch"),
      dataIndex: "branch",
      key: "branch",
      editable: true,
      sorter: (a: WorkerTeam, b: WorkerTeam) =>
        a.branch.localeCompare(b.branch),
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;

    return {
      ...restCol,
      onCell: (record: WorkerTeam) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof WorkerTeam,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: WorkerTeam) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof WorkerTeam]:
                updatedRow[col.dataIndex as keyof WorkerTeam] ??
                previousRow[col.dataIndex as keyof WorkerTeam],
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
            name="workerCode"
            label={t("workerCode")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("workerCode"),
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="fullName"
            label={t("fullName")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("fullName"),
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="groupType"
            label={t("groupType")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("fillIn") + t("groupType") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="operationalStatus"
            label={t("operationalStatus")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("fillIn") + t("operationalStatus") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="branch"
            label={t("branch")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: t("fillIn") + t("branch") }]}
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

export default WorkerTeam;
