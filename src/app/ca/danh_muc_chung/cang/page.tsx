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
import { dtoTerminals } from "@/model/ca/danh_muc_chung/terminals";
import {
  addTerminal,
  deteleTerminal,
  getTerminal,
  updateTerminal,
} from "@/services/ca/api";
import { toast } from "react-toastify";
import { validateField } from "@/utils/client/validateTable/validateField ";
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

const Port: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoTerminals[]>([]);

  const t = useTranslations("Port");
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();
  const [rowData, setRowData] = useState<dtoTerminals[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoTerminals[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getTerminal();
      const allData = res.data.data;
      const filteredData = allData.filter((item: dtoTerminals) => {
        return (
          item.nationCD?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.portCD?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.portName?.toLowerCase().includes(searchText.toLowerCase())
        );
      });
      setrowDataTemp(filteredData);
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus();
  }, []);
  const validateRowData = useCallback(
    (data: dtoTerminals): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.nationCD) || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("CountryCode"), data.nationCD, true)) {
        newErrors.push("nationCD");
        isValid = false;
      }
      if (!validateField(t("PortCode"), data.portCD, true)) {
        newErrors.push("portCD");
        isValid = false;
      }
      if (!validateField(t("PortName"), data.portName, true)) {
        newErrors.push("portName");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.nationCD, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.nationCD === data.nationCD
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);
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
      {
        field: "portCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("PortCode") + (validationErrors.includes("portCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
      },
      {
        field: "nationCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("CountryCode") +
          (validationErrors.includes("nationCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("nationCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },

      {
        field: "portName",
        headerClass: "header-with-asterisk",
        headerName:
          t("PortName") + (validationErrors.includes("portName") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("portName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
    ],
    [t, validationErrors, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.portCD !== event.data.portCD
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.portCD);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by cusID within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.portCD === row.portCD);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoTerminals[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.portCD === row.portCD && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.portCD }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.portCD === row.portCD)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.portCD === row.portCD
        );
        if (isUpdated && !updatedRowIds.has(row.portCD)) {
          updatedRowIds.add(row.portCD);
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));

          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.portCD === row.portCD)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              await addTerminal(row);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow: dtoTerminals = {
                nationCD: row.nationCD || null,
                portCD: row.portCD || null,
                portName: row.portName || null,
              };
              const finalUpdatedRow = Object.fromEntries(
                Object.entries(updatedRow).filter(([value]) => value !== null)
              ) as dtoTerminals;
              await updateTerminal(row.id, finalUpdatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.nationCD === row.nationCD)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, mes]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoTerminals[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          nationCD: "",
          portCD: "",
          portName: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deteleTerminal(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.nationCD === row.nationCD)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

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
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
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
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
              maxRowsVisible={12}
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
