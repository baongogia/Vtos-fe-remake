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
import { Modal, InputNumber, Button, Col, Row, Form } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import {
  addListCntrDetailsExport,
  deleteListCntrDetailsExport,
  getCntrDetails,
  updateCntrDetailsExport,
} from "@/services/om/api";
import { toast } from "react-toastify";
import { validateField } from "@/utils/client/validateTable/validateField ";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  getCargoType,
  getDeliveryMethod,
  getMethodDelivery,
} from "@/services/ca/api";

interface FormValues {
  searchTerm: string;
  cargoTypeCD?: string;
  oprCD?: string;
  fPod?: string;
}

const StowageBayPlan: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("StowageBayPlan");
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]); // Dữ liệu hiển thị trên bảng
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [shipKey, setShipKey] = useState<string>("");
  const [form] = Form.useForm();
  const [cargoType, setCargoType] = useState([{ code: "", value: "" }]);
  const [dMethodCD, setDMethodCD] = useState([{ dMethodCD: "", value: "" }]);
  const [cjModeCD, setCjModeCD] = useState([{ cjModeCD: "", value: "" }]);
  const [fe] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  // Fetch data
  const fetchDataCus = useCallback(
    async (
      searchTerm: string = "",
      cargoTypeCD?: string,
      oprCD?: string,
      fPod?: string
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        // Filter data based on search term if provided
        const searchFilter: any = searchTerm
          ? [{ key: "shipCode", type: "ilike", value: searchTerm }]
          : [];
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (fPod)
          searchFilter.push({
            key: "fPod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        const res = await getCntrDetails(searchFilter);
        const allData = res.data.data;
        const cargoTypeRes = await getCargoType();
        setCargoType(cargoTypeRes.data.data);

        const dMethodCDRes = await getDeliveryMethod();
        setDMethodCD(dMethodCDRes.data.data);

        const cMethodCDRes = await getMethodDelivery();
        setCjModeCD(cMethodCDRes.data.data);
        // Calculate occurrences of each blNo and set quantity accordingly
        const blNoCounts: Record<string, number> = {};
        allData.forEach((item: dtoCntrDetails) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Map data to include quantity based on blNo counts
        const dataWithQuantity = allData.map((item: dtoCntrDetails) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));

        setrowDataTemp(dataWithQuantity);
        setRowData(dataWithQuantity);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [shipKey, mes]
  );
  const onFinish = (values: FormValues) => {
    console.log("value", values);
    fetchDataCus(searchTerm, values.cargoTypeCD, values.oprCD, values.fPod);
  };
  // Get shipkey from local storage
  useEffect(() => {
    const storedShipKey = localStorage.getItem("shipKey");
    if (storedShipKey) {
      setShipKey(storedShipKey);
    }
  }, []);

  useEffect(() => {
    const storedShipKey = localStorage.getItem("shipKey");
    if (storedShipKey) {
      setShipKey(storedShipKey);
    }
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const updatedShipKey = localStorage.getItem("shipKey");
      if (updatedShipKey !== shipKey) {
        setShipKey(updatedShipKey || "");
      }
    }, 1000);

    // Clear interval on component unmount
    return () => clearInterval(intervalId);
  }, [shipKey]);

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
      const currentStatus = rowStatus.get(data.cntrNo ?? "") || {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true)) {
        newErrors.push("cntrNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo ?? "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cntrNo === data.cntrNo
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

  // Track value changes
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.cntrNo !== event.data.cntrNo
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates = allCusIDs
          .filter((id, index) => allCusIDs.indexOf(id) !== index)
          .map(String); // Ensure duplicates are strings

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

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "isShipside",
        headerName: t("isShipside"),
        valueGetter: (params) => {
          const { cXBay, cXRow, cXTier } = params.data;
          return `${cXBay || ""} - ${cXRow || ""} - ${cXTier || ""}`.trim();
        },
        editable: true,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        editable: true,
      },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "cmStatus", headerName: t("cmStatus"), editable: true },
      {
        field: "status",
        headerName: t("status"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fe.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "portCD", headerName: t("portCD"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fPod", headerName: t("fPod"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cjModeCD.map((item) => item.cjModeCD),
        },
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: dMethodCD.map((item) => item.dMethodCD),
        },
      },
      { field: "cusCD", headerName: t("CusID"), editable: true },
      {
        field: "cargoTypeCD",
        headerName: t("cargoTypeCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoType.map((item) => item.code),
        },
      },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "cusCD", headerName: t("cusCD"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
    ],
    [t, duplicateCusIDs, cargoType, cjModeCD, dMethodCD, fe] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by cusID within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.cntrNo === row.cntrNo);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrDetails[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cntrNo === row.cntrNo
        );
        if (isUpdated && !updatedRowIds.has(row.cntrNo ?? "")) {
          updatedRowIds.add(row.cntrNo ?? "");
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
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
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
              console.log(row);
              await addListCntrDetailsExport(row);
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
              const updatedRow: dtoCntrDetails = {
                ...row,
                code: row.code,
                shipKey: shipKey,
                blNo: row.blNo,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD,
                localSZPT: row.localSZPT,
                isoSZTP: row.isoSZTP,
                cmStatus: row.cmStatus,
                status: row.status,
                cmdWeight: row.cmdWeight,
                vgm: row.vgm,
                sealNo: row.sealNo,
                sealNo1: row.sealNo1,
                portCD: row.portCD,
                pod: row.pod,
                fpod: row.fPod,
                note: row.note,
                cjModeCD: row.cjModeCD,
                dMethodCD: row.dMethodCD,
                cargoTypeCD: row.cargoTypeCD,
                unno: row.unno,
                temperature: row.temperature,
                oogTop: row.oogTop,
                oogLeft: row.oogLeft,
                oogRight: row.oogRight,
                oogBack: row.oogBack,
                oogFront: row.oogFront,
                cusCD: row.cusCD,
                isLocal: row.isLocal,
                transistCD: row.transistCD,
              };
              await updateCntrDetailsExport(
                row.id,
                updatedRow as dtoCntrDetails
              );
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }

      setEditedRows([]);
      setDuplicateCusIDs([]);
      fetchDataCus();
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, fetchDataCus, shipKey]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(async () => {
    if (newRowsCount > 0) {
      try {
        const response = await getCntrDetails();
        const existingCodes = new Set(
          response.data.data.map((item: any) => item.code)
        );

        const newRows: dtoCntrDetails[] = [];
        let newCode = 1;

        for (let i = 0; i < newRowsCount; i++) {
          while (existingCodes.has(newCode)) {
            newCode++;
          }

          newRows.push({
            code: newCode,
            shipKey: shipKey,
            quantity: null,
            blNo: null,
            cntrNo: null,
            oprCD: null,
            localSZPT: null,
            isoSZTP: null,
            cmStatus: null,
            status: null,
            cmdWeight: null,
            vgm: 0,
            sealNo: null,
            sealNo1: null,
            portCD: null,
            pod: null,
            fPod: null,
            note: null,
            cjModeCD: null,
            dMethodCD: null,
            cargoTypeCD: null,
            unno: null,
            temperature: null,
            oogTop: null,
            oogLeft: null,
            oogRight: null,
            oogBack: null,
            oogFront: null,
            cusCD: null,
            isLocal: null,
            terminalCD: "nah",
            cntrClassCD: "1",
            dMethodOutCD: "BAI-SALAN",
            transistCD: "TO",
            cjModeOutCD: "22R1",
            cXBay: "01",
            cXRow: "01",
            cXTier: "01",
          });

          existingCodes.add(newCode);
        }

        setRowData((prev) => [...newRows, ...prev]);
        setIsModalVisible(false);
        toast.success(mes("success.rowsAdded", { count: newRowsCount }));
      } catch (error) {
        console.error("Error fetching existing codes:", error);
        toast.error("Failed to fetch existing codes");
      }
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, shipKey]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      // Lọc chỉ các hàng có id hợp lệ (các hàng đã lưu trong cơ sở dữ liệu)
      const selectedData = selectedNodes
        .map((node) => node.data)
        .filter((data) => data.id);

      if (selectedData.length > 0) {
        try {
          for (const data of selectedData) {
            await deleteListCntrDetailsExport(data.id); // Xóa từng hàng dựa trên id
          }
          // Cập nhật lại rowData để chỉ giữ lại các hàng chưa xóa
          const remainingRows = rowData.filter(
            (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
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
        toast.warning(mes("warning.noRowsSelectedToDelete")); // Cảnh báo nếu không có hàng nào hợp lệ để xóa
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, fetchDataCus]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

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
        layoutType={3}
        content1={
          <Form form={form} onFinish={onFinish}>
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ height: 0 }} name={"oprCD"}>
                  <CoperatorSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("kt")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ height: 0 }} name={"cargoType"}>
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("protype")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ height: 0 }} name={"fPod"}>
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("target")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("method")}`}
                />
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    width: "100%",
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                  onClick={() => fetchDataCus(searchTerm)}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#EFB008";
                  }}
                >
                  <AiOutlineExport color="#EFB008" size={20} />{" "}
                  {t("exportExcel")}
                </Button>

                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#39BF2D";
                  }}
                >
                  <AiOutlineImport color="#39BF2D" size={20} />{" "}
                  {t("importExcel")}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>

                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                  rowSelected={rowSelected}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
