/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import { toast } from "react-toastify";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { message, Upload } from "antd";
import type { GetProp, UploadProps } from "antd";
import { FaRegSave } from "react-icons/fa";
type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

const getBase64 = (img: FileType, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const beforeUpload = (file: FileType) => {
  const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
  if (!isJpgOrPng) {
    message.error("You can only upload JPG/PNG file!");
  }
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error("Image must smaller than 2MB!");
  }
  return isJpgOrPng && isLt2M;
};
interface Port {
  PortID: number;
  CountryCode: string;
  PortCode: string;
  PortName: string;
}
const ruleFields = {
  PortID: Number,
  CountryCode: String,
  PortCode: String,
  PortName: String,
};

const fieldConfig = generateFieldConfig(ruleFields);
const Port = () => {
  const t = useTranslations("Port");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRows, setEditingRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  // Sample data
  const [data, setData] = useState<Port[]>([
    { PortID: 1, CountryCode: "CC829", PortCode: "PC6881", PortName: "Port1" },
    { PortID: 2, CountryCode: "CC694", PortCode: "PC8214", PortName: "Port2" },
    { PortID: 3, CountryCode: "CC757", PortCode: "PC9923", PortName: "Port3" },
    { PortID: 4, CountryCode: "CC527", PortCode: "PC9680", PortName: "Port4" },
    { PortID: 5, CountryCode: "CC885", PortCode: "PC7988", PortName: "Port5" },
    { PortID: 6, CountryCode: "CC861", PortCode: "PC6619", PortName: "Port6" },
    { PortID: 7, CountryCode: "CC939", PortCode: "PC1474", PortName: "Port7" },
    { PortID: 8, CountryCode: "CC730", PortCode: "PC8425", PortName: "Port8" },
    { PortID: 9, CountryCode: "CC421", PortCode: "PC2321", PortName: "Port9" },
    {
      PortID: 10,
      CountryCode: "CC734",
      PortCode: "PC1730",
      PortName: "Port10",
    },
    {
      PortID: 11,
      CountryCode: "CC187",
      PortCode: "PC2491",
      PortName: "Port11",
    },
    {
      PortID: 12,
      CountryCode: "CC209",
      PortCode: "PC3513",
      PortName: "Port12",
    },
    {
      PortID: 13,
      CountryCode: "CC875",
      PortCode: "PC7626",
      PortName: "Port13",
    },
  ]);

  const [rowForms, setRowForms] = useState<{ [key: number]: Port }>({});
  const isEditing = (record: Port) => editingRows.includes(record.PortID);

  const onRowDoubleClick = (record: Port) => {
    if (!isEditing(record)) {
      setEditingRows([...editingRows, record.PortID]);
      setRowForms((prev) => ({
        ...prev,
        [record.PortID]: { ...record },
      }));
    }
  };

  const saveAll = () => {
    try {
      // Mảng để lưu các hàng đã được chỉnh sửa
      const updatedRows: Port[] = [];

      const updatedData = data.map((row) => {
        if (rowForms[row.PortID]) {
          const hasChanges = Object.keys(rowForms[row.PortID]).some(
            (key) =>
              rowForms[row.PortID][key as keyof Port] !== row[key as keyof Port]
          );

          if (hasChanges) {
            updatedRows.push(rowForms[row.PortID]); // Thêm các hàng đã chỉnh sửa vào mảng
            return { ...rowForms[row.PortID] }; // Cập nhật hàng đã chỉnh sửa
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
    const newData = data.filter((item) => !selectedRows.includes(item.PortID));
    setData(newData);
    setSelectedRows([]);
  };

  const handleAdd = (values: Port) => {
    const newData = {
      id: data.length + 1,
      PortID: values.PortID,
      CountryCode: values.CountryCode,
      PortCode: values.PortCode,
      PortName: values.PortName,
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
      setSelectedRows(data.map((row) => row.PortID)); // Chọn tất cả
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
      render: (_: any, record: Port) => (
        <Checkbox
          checked={selectedRows.includes(record.PortID)}
          onChange={() => handleSelect(record.PortID)}
        />
      ),
    },
    {
      title: t("CountryCode"),
      dataIndex: "CountryCode",
      key: "CountryCode",
      editable: true,
      sorter: (a: Port, b: Port) => a.CountryCode.localeCompare(b.CountryCode),
    },
    {
      title: t("PortCode"),
      dataIndex: "PortCode",
      key: "PortCode",
      editable: true,
      sorter: (a: Port, b: Port) => a.PortCode.localeCompare(b.PortCode),
    },
    {
      title: t("PortName"),
      dataIndex: "PortName",
      key: "PortName",
      editable: true,
      sorter: (a: Port, b: Port) => a.PortName.localeCompare(b.PortName),
    },
  ].map((col) => {
    // Add a type guard to handle `dropdownOptions`
    const { dropdownOptions, ...restCol } = col as any; // casting to handle dropdownOptions

    return {
      ...restCol,
      onCell: (record: Port) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex as keyof Port,
        title: col.title as ReactNode,
        editing: isEditing(record),
        onUpdateRow: (updatedRow: Port) => {
          setRowForms((prev) => {
            const previousRow = prev[record.PortID] || record;
            const mergedRow = {
              ...previousRow,
              [col.dataIndex as keyof Port]:
                updatedRow[col.dataIndex as keyof Port] ??
                previousRow[col.dataIndex as keyof Port],
            };
            return {
              ...prev,
              [record.PortID]: mergedRow,
            };
          });
        },
        fieldConfig,
        dropdownOptions: dropdownOptions || undefined, // Only add dropdownOptions if available
      }),
    };
  });
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();

  const handleChange: UploadProps["onChange"] = (info) => {
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }
    if (info.file.status === "done") {
      // Get this url from response in real world.
      getBase64(info.file.originFileObj as FileType, (url) => {
        setLoading(false);
        setImageUrl(url);
      });
    }
  };

  const uploadButton = (
    <button style={{ border: 0, background: "none" }} type="button">
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );
  const createFormItem = (name: string, label: string) => (
    <Form.Item
      className="antd-form__item"
      name={name}
      rules={[{ required: true, message: `Please input the ${label}` }]}
      required={false}
    >
      <CInputLabel label={label} />
    </Form.Item>
  );
  // Form
  const formItem = (
    <>
      {/* Thông tin chung */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("information")}
      </div>

      <Row gutter={24}>
        <Col span={18}>
          {createFormItem("PortCode", t("PortCode"))}
          {createFormItem("shortName", t("shortName"))}
        </Col>
        {/* Upload image */}
        <Col
          span={6}
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "top",
            marginTop: "6px",
          }}
        >
          <Upload
            name="avatar"
            listType="picture-card"
            className="avatar-uploader"
            showUploadList={false}
            action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
            beforeUpload={beforeUpload}
            onChange={handleChange}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              uploadButton
            )}
          </Upload>
        </Col>
      </Row>

      {createFormItem("PortName", t("PortName"))}
      {createFormItem("EnName", t("EnName"))}

      {/* Thông tin liên hệ */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("contact")}
      </div>

      <Row gutter={24}>
        <Col span={12}>{createFormItem("phone", t("phone"))}</Col>
        <Col span={12}>{createFormItem("fax", t("fax"))}</Col>
      </Row>

      {createFormItem("address", t("address"))}

      <Row gutter={24}>
        <Col span={12}>{createFormItem("email", t("email"))}</Col>
        <Col span={12}>{createFormItem("website", t("website"))}</Col>
      </Row>

      {/* Thông tin thuế */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("taxInfor")}
      </div>

      <Row gutter={24}>
        <Col span={12}>{createFormItem("taxCode", t("taxCode"))}</Col>
        <Col span={12}>
          {createFormItem("registrationName", t("registrationName"))}
        </Col>
      </Row>

      {createFormItem("certificate", t("certificate"))}

      {/* Nút lưu */}
      <div style={{ textAlign: "right" }}>
        <Button
          className="btn-save"
          type="primary"
          style={{
            padding: "18px",
            border: "1px solid #12825F",
            borderRadius: "4px",
            backgroundColor: "white",
            color: "#12825F",
            fontWeight: "bold",
          }}
        >
          <FaRegSave size={20} /> {t("save")}
        </Button>
      </div>
    </>
  );

  return (
    <>
      <div style={{ display: "flex", width: "100%" }}>
        {/* Table */}
        <div
          style={{
            width: "65%",
            background: "white",
            padding: "20px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            height: "auto",
          }}
        >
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
        </div>

        {/* Information Box */}
        <div
          style={{
            flexGrow: 1,
            marginLeft: "12px",
            background: "white",
            padding: "20px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            height: "74vh",
          }}
        >
          <Form
            form={form}
            colon={false}
            layout="vertical"
            className="antd-form"
          >
            {formItem}
          </Form>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        title={t("Add rule")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item
            name="CountryCode"
            label={t("CountryCode")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("CountryCode")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="PortCode"
            label={t("PortCode")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("PortCode")}`,
              },
            ]}
          >
            <Input type="string" />
          </Form.Item>
          <Form.Item
            name="PortName"
            label={t("PortName")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: `Vui lòng nhập ${t("PortName")}`,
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

export default Port;
