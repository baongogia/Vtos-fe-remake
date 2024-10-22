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

// import ChooseCategory from "@/components/categoryModal";
interface Chassis {
  chassisID: number;
  group: string;
  description: string;
  weight: string;
}
const ruleFields = {
  chassisID: Number,
  group: String,
  description: String,
  weight: String,
};

const fieldConfig = generateFieldConfig(ruleFields);
const Chassis = () => {
  const t = useTranslations("Chassis");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  // Sample data
  const [data, setData] = useState<Chassis[]>([
    {
      chassisID: 1,
      group: "string",
      description: "string",
      weight: "string",
    },
    {
      chassisID: 2,
      group: "string",
      description: "string",
      weight: "string",
    },
    {
      chassisID: 3,
      group: "string",
      description: "string",
      weight: "string",
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: Chassis }>({});
  const isEditing = (record: Chassis) => editingRows.includes(record.chassisID);

  const onRowDoubleClick = (record: Chassis) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.chassisID]);
      setRowForms((prev) => ({
        ...prev,
        [record.chassisID]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      // Mảng để lưu các hàng đã được chỉnh sửa
      const updatedRows: Chassis[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.chassisID]) {
          const hasChanges = Object.keys(rowForms[row.chassisID]).some(
            (key) =>
              rowForms[row.chassisID][key as keyof Chassis] !==
              row[key as keyof Chassis]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.chassisID]); // Thêm các hàng đã chỉnh sửa vào mảng
            return { ...rowForms[row.chassisID] }; // Cập nhật hàng đã chỉnh sửa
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
    const newData = data.filter(
      (item) => !selectedRows.includes(item.chassisID)
    );
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Chassis) => {
    const newData = {
      id: data.length + 1,
      chassisID: values.chassisID,
      group: values.group,
      description: values.description,
      weight: values.weight,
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
      setSelectedRows(data.map((row) => row.chassisID)); // Chọn tất cả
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
      render: (_: any, record: Chassis) => (
        <Checkbox
          checked={selectedRows.includes(record.chassisID)}
          onChange={() => handleSelect(record.chassisID)}
        />
      ),
    },
    // {
    //   title: t("chassisID"),
    //   dataIndex: "chassisID",
    //   key: "chassisID",
    //   editable: true,
    //   sorter: (a: Chassis, b: Chassis) => a.chassisID - b.chassisID,
    // },
    {
      title: t("group"),
      dataIndex: "group",
      key: "group",
      editable: true,
      sorter: (a: Chassis, b: Chassis) => a.group.localeCompare(b.group),
    },
    {
      title: t("description"),
      dataIndex: "description",
      key: "description",
      editable: true,
      sorter: (a: Chassis, b: Chassis) =>
        a.description.localeCompare(b.description),
    },
    {
      title: t("weight"),
      dataIndex: "weight",
      key: "weight",
      editable: true,
      sorter: (a: Chassis, b: Chassis) => a.weight.localeCompare(b.weight),
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: Chassis) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Chassis,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Chassis) => {
          setRowForms((prev) => {
            const previousRow = prev[record.chassisID] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Chassis]:
                updatedRow[col.dataIndex as keyof Chassis] ??
                previousRow[col.dataIndex as keyof Chassis],
            };
            return {
              ...prev,
              [record.chassisID]: mergedRow,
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
                rowKey="id"
              />
            </Form>
          </>
        }
      />
      <Modal
        title={t("Add rule")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          {/* <Form.Item
            name="chassisID"
            label={t("chassisID")}
            className="antd-form__item"
            required={false}
            rules={[
              { required: true, message: `Vui lòng nhập ${t("chassisID")}` },
            ]}
          >
            <Input type="string" />
          </Form.Item> */}
          <Form.Item
            name="group"
            label={t("group")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("group")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="description"
            label={t("description")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("description")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="weight"
            label={t("weight")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("weight")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} />
              <div className="">{t("add")}</div>
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Chassis;
