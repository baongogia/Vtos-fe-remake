/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import BookingNoSelect from "@/components/basicUI/CapiSelect/BookingNoSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import {
  getCargoType,
  getDeliveryMethod,
  getMethodDelivery,
  getTransit,
} from "@/services/ca/api";
import {
  addListContainerExport,
  deleteListContainerExport,
  getListContainerExportParams,
  updateListContainerExport,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { toast } from "react-toastify";

interface PreBookedProps {
  shipKey: string;
  activeTabKey: string;
}

const PreBooked: React.FC<PreBookedProps> = ({ shipKey, activeTabKey }) => {
  console.log(activeTabKey);
  const t = useTranslations("PreBooked");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [data] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  const [cargoType, setCargoType] = useState<string[]>([]);
  const [transitOptions, setTransitOptions] = useState<string[]>([]);
  const [modeOptions, setModeOptions] = useState<string[]>([]);
  const [totalContainers, setTotalContainers] = useState(0);
  const [totalWeight, setTotalWeight] = useState(0);
  const [contCount, setContCount] = useState({
    "20E": 0,
    "20F": 0,
    "40E": 0,
    "40F": 0,
    "45E": 0,
    "45F": 0,
  });

  const fetchAllOptions = useCallback(async () => {
    try {
      const deliRes = await getDeliveryMethod();
      setMethodOptions(deliRes.data.data.map((item: any) => item.dMethodCD));
      const cargoRes = await getCargoType();
      setCargoType(cargoRes.data.data.map((item: any) => item.code));
      const methodRes = await getMethodDelivery();
      setModeOptions(methodRes.data.data.map((item: any) => item.cjModeCD));
      const transitRes = await getTransit();
      setTransitOptions(
        transitRes.data.data.map((item: any) => item.transitCD)
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // Search function
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getListContainerExportParams();
      const allData = res.data.data; // Retrieve all data
      const filteredByShipKey = shipKey
        ? allData.filter((item: dtoMnfLd) => item.shipKey === shipKey)
        : [];
      const filteredData = searchText
        ? filteredByShipKey.filter(
            (item: dtoMnfLd) =>
              item?.cntrNo &&
              item.cntrNo.toLowerCase().includes(searchText.toLowerCase())
          )
        : filteredByShipKey;
      setrowDataTemp(allData);
      setRowData(filteredData);
      fetchAllOptions();
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const handleQuery = async () => {
    try {
      const values = await form.validateFields();
      const contType = values.contType;
      const contSize = values.contSize;
      const statusSelected = values.statusSelected;
      const cjMode = values.cjMode;
      const searchFilter = Object.keys(values)
        .filter(
          (key) =>
            values[key] !== undefined &&
            values[key] !== null &&
            values[key] !== "" &&
            key !== "contType" &&
            key !== "contSize" &&
            key !== "cjMode"
        )
        .map((key) => ({
          key,
          type: FilterOperationType.IContains,
          value: values[key],
        }));
      const res = await getListContainerExportParams(
        searchFilter,
        contType,
        contSize,
        statusSelected,
        cjMode
      );
      const fetchedData = res.data.data;
      setTotalContainers(fetchedData.length);
      const totalWeightSum = fetchedData.reduce(
        (sum: number, item: any) => sum + (parseFloat(item.cmdWeight) || 0),
        0
      );
      setTotalWeight(totalWeightSum);
      if (fetchedData.some((item: dtoMnfLd) => item.shipKey === shipKey)) {
        const filteredData = fetchedData.filter(
          (item: dtoMnfLd) => item.shipKey === shipKey
        );
        setrowDataTemp(filteredData);
        setRowData(filteredData);
        const newCount = {
          "20E": 0,
          "20F": 0,
          "40E": 0,
          "40F": 0,
          "45E": 0,
          "45F": 0,
        };
        filteredData.forEach((item: any) => {
          const isoSizeType = item.isoSZTP;
          const status = item.status;
          if (isoSizeType.startsWith("20") && status === "F") {
            newCount["20F"] += 1;
          } else if (isoSizeType.startsWith("20") && status === "E") {
            newCount["20E"] += 1;
          } else if (isoSizeType.startsWith("40") && status === "F") {
            newCount["40F"] += 1;
          } else if (isoSizeType.startsWith("40") && status === "E") {
            newCount["40E"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "F") {
            newCount["45F"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "E") {
            newCount["45E"] += 1;
          }
        });
        setContCount(newCount);
      } else {
        console.log("No data matches the current shipKey.");
        setRowData([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo) || {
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
        new Map(prevStatus).set(data.cntrNo, {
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

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.cntrNo !== event.data.cntrNo
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "cntrNo",
      },
      { headerName: t("operator"), field: "oprCD", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookNo",
        editable: true,
      },
      { headerName: t("size"), field: "localSZPT", editable: true },
      { headerName: t("isoSize"), field: "isoSZTP", editable: true },
      {
        headerName: t("feType"),
        field: "status",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      { headerName: t("loadingPort"), field: "cCangXD", editable: true },
      {
        headerName: t("dischargePort"),
        field: "pod",
        editable: true,
      },
      {
        headerName: t("destinationPort"),
        field: "fpod",
        editable: true,
      },
      { headerName: t("cargoWeight"), field: "cWeight", editable: true },
      {
        headerName: t("vgm"),
        field: "vgm",
        editable: true,
      },
      { headerName: t("temperature"), field: "temperature", editable: true },
      { headerName: t("vent"), field: "vent", editable: true },
      { headerName: t("ventUnit"), field: "ventUnit", editable: true },
      { headerName: t("sealNumber"), field: "sealNo", editable: true },
      { headerName: t("sealNumber2"), field: "sealNo2", editable: true },
      {
        headerName: t("solution"),
        field: "cjModeCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions,
        },
      },
      {
        headerName: t("deliveryMethod"),
        field: "dMethodCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions,
        },
      },
      { headerName: t("shipper"), field: "cusCD", editable: true },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoType,
        },
      },
      { headerName: t("cargoClass"), field: "class", editable: true },
      { headerName: t("unno"), field: "unno", editable: true },
      {
        headerName: t("goodsDescription"),
        field: "dgCD",
        editable: true,
      },
      {
        headerName: t("containerClass"),
        field: "cntrClass",
        editable: true,
      },
      {
        headerName: t("domesticForeign"),
        field: "isLocal",
        editable: true,
      },
      { headerName: t("notes"), field: "note", editable: true },
      { headerName: t("oogTop"), field: "oogTop", editable: true },
      { headerName: t("oogLeft"), field: "oogLeft", editable: true },
      { headerName: t("oogRight"), field: "oogRight", editable: true },
      { headerName: t("oogBack"), field: "oogBack", editable: true },
      { headerName: t("oogFront"), field: "oogFront", editable: true },
      {
        headerName: t("handlingInstructions"),
        field: "hInsCD",
        editable: true,
      },
      { headerName: t("team"), field: "staffCD", editable: true },
      {
        headerName: t("transshipmentPort"),
        field: "transistCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitOptions,
        },
      },
      { headerName: t("deliveryPort"), field: "terminalCD", editable: true },
    ],
    [t, methodOptions, modeOptions, transitOptions, cargoType] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
      }, [] as dtoMnfLd[]);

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
        if (isUpdated && !updatedRowIds.has(row.cntrNo)) {
          updatedRowIds.add(row.cntrNo);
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
              await addListContainerExport(row);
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
              const updatedRow: dtoMnfLd = {
                ...row,
                code: row.code,
                shipKey: row.shipKey,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD,
                bookNo: row.bookNo,
                localSZPT: row.localSZPT,
                isoSZTP: row.isoSZTP,
                status: row.status,
                cCangXD: row.cCangXD,
                pod: row.pod,
                fpod: row.fpod,
                cmdWeight: row.cmdWeight,
                vgm: row.vgm,
                temperature: row.temperature,
                vent: row.vent,
                ventUnit: row.ventUnit,
                sealNo: row.sealNo,
                sealNo2: row.sealNo2,
                cjModeCD: row.cjModeCD,
                dMethodCD: row.dMethodCD,
                cusCD: row.cusCD,
                cargoTypeCD: row.cargoTypeCD,
                class: row.class,
                unno: row.unno,
                cntrClass: 1,
                hInsCD: row.hInsCD,
                isLocal: row.isLocal,
                note: row.note,
                oogTop: row.oogTop,
                oogLeft: row.oogLeft,
                oogRight: row.oogRight,
                oogBack: row.oogBack,
                oogFront: row.oogFront,
                staffCD: row.staffCD,
                transistCD: row.transistCD,
                terminalCD: row.terminalCD,
              };
              await updateListContainerExport(row.id, updatedRow);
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

  const handleModalOk = useCallback(async () => {
    if (newRowsCount > 0) {
      try {
        const response = await getListContainerExportParams();
        const apiCodes = response.data.data.map((item: any) => item.code);
        const existingCodes = new Set([
          ...apiCodes,
          ...rowDataTemp.map((row) => row.code),
        ]);

        const newRows: dtoMnfLd[] = [];
        let newCode = 1;

        for (let i = 0; i < newRowsCount; i++) {
          while (existingCodes.has(newCode)) {
            newCode++;
          }
          const newRow: dtoMnfLd = {
            code: newCode,
            shipKey: shipKey,
            quantity: 0,
            blNo: "",
            cntrNo: "",
            oprCD: "",
            localSZPT: "",
            isoSZTP: "",
            status: "",
            cWeight: 0,
            vgm: false,
            cmdWeight: 0,
            sealNo: "",
            sealNo2: "",
            cCangXD: "",
            pod: "",
            fpod: "",
            cjModeCD: "",
            dMethodCD: "",
            cusCD: "",
            cargoTypeCD: "",
            cmdCD: "",
            class: "",
            unno: "",
            temperature: "",
            vent: 0,
            ventUnit: "",
            cntrClass: "",
            isLocal: "",
            note: "",
            oogTop: "",
            oogLeft: "",
            oogRight: "",
            oogBack: "",
            oogFront: "",
            term: "",
            sttMnf: "",
            transistCD: "",
            terminalCD: "",
            hInsCD: "",
          };
          // Thêm mã mới vào tập hợp kiểm tra trùng lặp
          existingCodes.add(newCode);

          // Thêm dòng mới vào danh sách
          newRows.push(newRow);

          // Tăng mã mới cho dòng tiếp theo
          newCode++;
        }
        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        setIsModalVisible(false); // Close modal
        toast.success(mes("success.rowsAdded", { count: newRowsCount }));
      } catch (error) {
        console.error("Error fetching existing codes:", error);
        toast.error("Failed to fetch existing codes");
      }
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteListContainerExport(data.id); // Xóa từng khách hàng dựa trên cusID
        }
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
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);
  if (!isClient) {
    return null;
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
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form form={form}>
                <div
                  style={{
                    marginBottom: "-12px",
                    display: "flex",
                    gap: "22px",
                  }}
                  className=""
                >
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      width: "50%",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="bookingNo" style={{ marginTop: "12px" }}>
                        <BookingNoSelect
                          label={t("bookingNumber")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="oprCD" style={{ marginTop: "12px" }}>
                        <CoperatorSelect
                          isOpr
                          label={t("kt")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={8}>
                      {/* chưa biết trường loại container */}
                      <Form.Item name="contType">
                        <CntrTypeSelect
                          label={t("contype")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={8}>
                      <Form.Item name="cargoTypeCD">
                        <CcargoTypeSelect
                          label={t("protype")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={8}>
                      <Form.Item name="fpod">
                        <CportFpodSelect
                          label={t("target")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  {/* Radio checkbox */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: "12px",
                      width: "50%",
                    }}
                    gutter={12}
                  >
                    {[
                      {
                        span: 5,
                        title: t("size"),
                        name: "contSize",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "20", label: "20" },
                          { value: "40", label: "40" },
                          { value: "45", label: "45" },
                        ],
                      },
                      {
                        span: 5,
                        title: t("method"),
                        name: "cjMode",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "XTAU", label: t("exportport") },
                          { value: "XGTH", label: t("exportstraight") },
                        ],
                      },
                      {
                        span: 4,
                        title: t("domesticForeign"),
                        name: "isLocal",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "L", label: t("domestic") },
                          { value: "F", label: t("foreign") },
                        ],
                      },
                      {
                        span: 5,
                        title: t("full/empty"),
                        name: "status",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "F", label: "Full" },
                          { value: "E", label: "Empty" },
                        ],
                      },
                      {
                        span: 5,
                        title: t("direction"),
                        name: "classMode.className",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "NHẬP", label: t("import") },
                          { value: "XUẤT", label: t("export") },
                        ],
                      },
                    ].map((item, index) => (
                      <Col key={index} className="gutter-row" span={item.span}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "10px",
                            height: "85%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Radio.Group
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                              }}
                            >
                              {item.options.map((option, idx) => (
                                <Radio key={idx} value={option.value}>
                                  {option.label}
                                </Radio>
                              ))}
                            </Radio.Group>
                          </Form.Item>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>

                {/* Button */}
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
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

                    <Button
                      className="btn-query"
                      type="default"
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleQuery}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                    <ActionButtons
                      onAdd={addRow}
                      onDelete={deleteRow}
                      onSave={onSave}
                    />
                  </div>
                </div>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: </b> {contCount["20F"]}
                </span>
                <span>
                  <b>20E: </b>
                  {contCount["20E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: </b>
                  {contCount["40F"]}
                </span>
                <span>
                  <b>40E: </b>
                  {contCount["40E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: </b>
                  {contCount["45F"]}
                </span>
                <span>
                  <b>45E: </b>
                  {contCount["45E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: </b> {totalContainers}
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}</b>: {totalWeight}
            </div>
          </div>
        }
      />
    </div>
  );
};

export default PreBooked;
