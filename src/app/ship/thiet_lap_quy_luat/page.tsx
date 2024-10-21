/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import LayoutContent from "@/components/layoutContent";
import { Setting } from "@/model/setting";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";
// import ChooseCategory from "@/components/categoryModal";

//khai báo kiểu dữ liệu validate editCell
const ruleFields = {
  terminal: String,
  code: String,
  dienGai: String,
};
const fieldConfig = generateFieldConfig(ruleFields);
const SetTing = () => {
  const t = useTranslations("SetTing");
  //Khai báo state quản lý mở modal
  // const [isModalOpen, setIsModalOpen] = useState(false);
  // const showModal = () => {
  //   setIsModalOpen(true);
  // };
  // const handleClose = () => {
  //   setIsModalOpen(false);
  // };
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  // Sample data
  const [data, setData] = useState<Setting[]>([
    {
      id: 1,
      terminal: "Terminal 1",
      code: "Code 1",
      dienGai: "Event 1",
    },
    {
      id: 2,
      terminal: "Terminal 2",
      code: "Code 2",
      dienGai: "Event 2",
    },
    {
      id: 3,
      terminal: "Terminal 3",
      code: "Code 3",
      dienGai: "Event 3",
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: Setting }>({});
  const isEditing = (record: Setting) => editingRows.includes(record.id);

  const onRowDoubleClick = (record: Setting) => {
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
      const updatedRows: Setting[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.id]) {
          const hasChanges = Object.keys(rowForms[row.id]).some(
            (key) =>
              rowForms[row.id][key as keyof Setting] !==
              row[key as keyof Setting]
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

  const handleAdd = (values: Setting) => {
    const newData = {
      id: data.length + 1,
      terminal: values.terminal,
      code: values.code,
      dienGai: values.dienGai,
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
      render: (_: any, record: Setting) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleSelect(record.id)}
        />
      ),
    },
    {
      title: t("terminal"),
      dataIndex: "terminal",
      key: "terminal",
      editable: true,
      sorter: (a: Setting, b: Setting) => a.terminal.localeCompare(b.terminal), // Sorting based on string values
    },
    {
      title: t("code"),
      dataIndex: "code",
      key: "code",
      editable: true,
      sorter: (a: Setting, b: Setting) => a.code.localeCompare(b.code), // Sorting based on string values
    },
    {
      title: t("description"),
      dataIndex: "dienGai",
      key: "dienGai",
      editable: true,
      sorter: (a: Setting, b: Setting) => a.dienGai.localeCompare(b.dienGai), // Sorting based on string values
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: Setting) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Setting,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Setting) => {
          setRowForms((prev) => {
            const previousRow = prev[record.id] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Setting]:
                updatedRow[col.dataIndex as keyof Setting] ??
                previousRow[col.dataIndex as keyof Setting],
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
        title="Thêm quy luật"
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="terminal"
            label={t("terminal")}
            className="antd-form__item"
            required={false}
            rules={[{ required: true, message: "Vui lòng nhập terminal" }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="code"
            label={t("code")}
            rules={[{ required: true, message: "Vui lòng nhập code" }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            className="antd-form__item"
            required={false}
            name="dienGiai"
            label={t("description")}
            rules={[{ required: true, message: "Vui lòng nhập diễn giải" }]}
          >
            <Input type="string" />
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
};

export default SetTing;
