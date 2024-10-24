/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import {
  Modal,
  InputNumber,
  message,
  Form,
  Row,
  Col,
  Upload,
  Button,
  GetProp,
  Image,
} from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { UploadProps } from "antd/lib";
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

// Định nghĩa interface Port
export interface Port {
  PortID: number;
  CountryCode: string;
  PortCode: string;
  PortName: string;
}

const Port: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Port[]>([]);
  const [rowData, setRowData] = useState<Port[]>([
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
  const t = useTranslations("Port");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();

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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "PortID", headerName: t("portID"), editable: true },
      { field: "CountryCode", headerName: t("CountryCode"), editable: true },
      { field: "PortCode", headerName: t("PortCode"), editable: true },
      { field: "PortName", headerName: t("PortName"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.PortID === event.data.PortID);
      if (existingRow) {
        return prev.map((row) =>
          row.PortID === event.data.PortID ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Port[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          PortID: currentRowCount + i + 1,
          CountryCode: "",
          PortCode: "",
          PortName: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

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
          span={5}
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
              <Image
                src={imageUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">Số dòng bạn muốn thêm:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={2}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={1}
            />
          </>
        }
        content2={
          <>
            <Form
              form={form}
              colon={false}
              layout="vertical"
              className="antd-form"
            >
              {formItem}
            </Form>
          </>
        }
      />
    </div>
  );
};

export default Port;
