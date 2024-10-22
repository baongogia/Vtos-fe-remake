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

interface Transport {
  transportId: number;
  transportNo: string;
  remoocNo: string;
  truckWeight: number;
  remoocWeight: number;
  truckWeightAllowed: number;
  remoocWeightAllowed: number;
  driverNum: number;
}
//khai báo kiểu dữ liệu validate editCell
const ruleFields = {
  transportNo: String,
  remoocNo: String,
  truckWeight: String,
  remoocWeight: Number,
  truckWeightAllowed: Number,
  remoocWeightAllowed: Number,
  driverNum: Number,
};
const fieldConfig = generateFieldConfig(ruleFields);
const Transportation = () => {
  const t = useTranslations("Transportation");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  // Sample data

  const [data, setData] = useState<Transport[]>([
    {
      transportId: 1,
      transportNo: "T001",
      remoocNo: "R001",
      truckWeight: 5000,
      remoocWeight: 2000,
      truckWeightAllowed: 7000,
      remoocWeightAllowed: 2500,
      driverNum: 1,
    },
    {
      transportId: 2,
      transportNo: "T002",
      remoocNo: "R002",
      truckWeight: 5500,
      remoocWeight: 2200,
      truckWeightAllowed: 7200,
      remoocWeightAllowed: 2600,
      driverNum: 2,
    },
    {
      transportId: 3,
      transportNo: "T003",
      remoocNo: "R003",
      truckWeight: 5300,
      remoocWeight: 2100,
      truckWeightAllowed: 7100,
      remoocWeightAllowed: 2550,
      driverNum: 3,
    },
    {
      transportId: 4,
      transportNo: "T004",
      remoocNo: "R004",
      truckWeight: 5400,
      remoocWeight: 2150,
      truckWeightAllowed: 7300,
      remoocWeightAllowed: 2650,
      driverNum: 4,
    },
    {
      transportId: 5,
      transportNo: "T005",
      remoocNo: "R005",
      truckWeight: 5600,
      remoocWeight: 2250,
      truckWeightAllowed: 7400,
      remoocWeightAllowed: 2700,
      driverNum: 5,
    },
    {
      transportId: 6,
      transportNo: "T006",
      remoocNo: "R006",
      truckWeight: 5700,
      remoocWeight: 2300,
      truckWeightAllowed: 7500,
      remoocWeightAllowed: 2750,
      driverNum: 6,
    },
    {
      transportId: 7,
      transportNo: "T007",
      remoocNo: "R007",
      truckWeight: 5800,
      remoocWeight: 2350,
      truckWeightAllowed: 7600,
      remoocWeightAllowed: 2800,
      driverNum: 7,
    },
    {
      transportId: 8,
      transportNo: "T008",
      remoocNo: "R008",
      truckWeight: 5900,
      remoocWeight: 2400,
      truckWeightAllowed: 7700,
      remoocWeightAllowed: 2850,
      driverNum: 8,
    },
    {
      transportId: 9,
      transportNo: "T009",
      remoocNo: "R009",
      truckWeight: 6000,
      remoocWeight: 2450,
      truckWeightAllowed: 7800,
      remoocWeightAllowed: 2900,
      driverNum: 9,
    },
    {
      transportId: 10,
      transportNo: "T010",
      remoocNo: "R010",
      truckWeight: 6100,
      remoocWeight: 2500,
      truckWeightAllowed: 7900,
      remoocWeightAllowed: 2950,
      driverNum: 10,
    },
  ]);
  const [rowForms, setRowForms] = useState<{ [key: number]: Transport }>({});
  const isEditing = (record: Transport) =>
    editingRows.includes(record.transportId);

  const onRowDoubleClick = (record: Transport) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.transportId]);
      setRowForms((prev) => ({
        ...prev,
        [record.transportId]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      // Mảng để lưu các hàng đã được chỉnh sửa
      const updatedRows: Transport[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.transportId]) {
          const hasChanges = Object.keys(rowForms[row.transportId]).some(
            (key) =>
              rowForms[row.transportId][key as keyof Transport] !==
              row[key as keyof Transport]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.transportId]); // Thêm các hàng đã chỉnh sửa vào mảng
            return { ...rowForms[row.transportId] }; // Cập nhật hàng đã chỉnh sửa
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
      (item) => !selectedRows.includes(item.transportId)
    );
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Transport) => {
    const newData = {
      transportId: data.length + 1,
      transportNo: values.transportNo,
      remoocNo: values.remoocNo,
      truckWeight: values.truckWeight,
      remoocWeight: values.remoocWeight,
      truckWeightAllowed: values.truckWeightAllowed,
      remoocWeightAllowed: values.remoocWeightAllowed,
      driverNum: values.driverNum,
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
      setSelectedRows(data.map((row) => row.transportId)); // Chọn tất cả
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
      render: (_: any, record: Transport) => (
        <Checkbox
          checked={selectedRows.includes(record.transportId)}
          onChange={() => handleSelect(record.transportId)}
        />
      ),
    },
    {
      title: t("transportNo"),
      dataIndex: "transportNo",
      key: "transportNo",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) =>
        a.transportNo.localeCompare(b.transportNo), // Sorting based on string values
    },
    {
      title: t("remoocNo"),
      dataIndex: "remoocNo",
      key: "remoocNo",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) =>
        a.remoocNo.localeCompare(b.remoocNo), // Sorting based on string values
    },
    {
      title: t("truckWeight"),
      dataIndex: "truckWeight",
      key: "truckWeight",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) => a.truckWeight - b.truckWeight, // Sorting based on string values
    },
    {
      title: t("remoocWeight"),
      dataIndex: "remoocWeight",
      key: "remoocWeight",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) => a.remoocWeight - b.remoocWeight, // Sorting based on string values
    },
    {
      title: t("truckWeightAllowed"),
      dataIndex: "truckWeightAllowed",
      key: "truckWeightAllowed",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) =>
        a.truckWeightAllowed - b.truckWeightAllowed, // Sorting based on string values
    },
    {
      title: t("remoocWeightAllowed"),
      dataIndex: "remoocWeightAllowed",
      key: "remoocWeightAllowed",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) =>
        a.remoocWeightAllowed - b.remoocWeightAllowed, // Sorting based on string values
    },
    {
      title: t("driverNum"),
      dataIndex: "driverNum",
      key: "driverNum",
      width: "300px",
      editable: true,
      sorter: (a: Transport, b: Transport) => a.driverNum - b.driverNum, // Sorting based on string values
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: Transport) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Transport,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Transport) => {
          setRowForms((prev) => {
            const previousRow = prev[record.transportId] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Transport]:
                updatedRow[col.dataIndex as keyof Transport] ??
                previousRow[col.dataIndex as keyof Transport],
            };
            return {
              ...prev,
              [record.transportId]: mergedRow,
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
                rowKey="transportId"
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
            name="transportNo"
            label={t("transportNo")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_transport") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="remoocNo"
            label={t("remoocNo")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_remoocNo") }]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="truckWeight"
            label={t("truckWeight")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_truck") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="remoocWeight"
            label={t("remoocWeight")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_remooc") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="truckWeightAllowed"
            label={t("truckWeightAllowed")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_truckWeight") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="remoocWeightAllowed"
            label={t("remoocWeightAllowed")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_remoocWeight") }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="driverNum"
            label={t("driverNum")}
            className="antd-form__item"
            rules={[{ required: true, message: t("error_num") }]}
          >
            <Input type="number" />
          </Form.Item>

          {/* Submit Button */}
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} /> {t("addNew")}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Transportation;
