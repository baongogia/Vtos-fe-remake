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
import { Modal, InputNumber, Form, Button, Row, Col } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  addListContainerExport,
  deleteListContainerExport,
  getListContainerExport,
  updateListContainerExport,
} from "@/services/om/api";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { toast } from "react-toastify";
import { validateField } from "@/utils/client/validateTable/validateField ";
import CportwgSelect from "@/components/basicUI/CapiSelect/PortWgSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportDtlSelect from "@/components/basicUI/CapiSelect/PortDtlSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";

const ProductManifest: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductManifest");
  const gridRef = useRef<AgGridReact>(null);
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [blNumbers, setBlNumbers] = useState<string[]>([]);
  const [portOfLoading, setPortOfLoading] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [shipKey, setShipKey] = useState<string>("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());

  // Fetch data
  const fetchDataCus = useCallback(
    async (searchText = "") => {
      try {
        const res = await getListContainerExport();
        const allData = res.data.data;

        // Filter data based on search term if provided
        const filteredData = searchText
          ? allData.filter(
              (item: dtoMnfLd) =>
                item.vgm === true &&
                item.shipKey === shipKey &&
                item.blNo?.toString().includes(searchText) // Apply searchText if provided
            )
          : allData.filter(
              (item: dtoMnfLd) => item.vgm === true && item.shipKey === shipKey // Only check vgm and shipKey if no searchText
            );

        // Calculate occurrences of each blNo and set quantity accordingly
        const blNoCounts: Record<string, number> = {};
        filteredData.forEach((item: dtoMnfLd) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Set blNumbers based on the filtered data
        const blNumbersFromData = allData
          .filter((item: any) => item.vgm === true && item.blNo)
          .map((item: any) => item.blNo);
        setBlNumbers(blNumbersFromData);
        // Set portofloading based on the filtered data
        const portsFromData = allData
          .filter((item: any) => item.vgm === true && item.cCangXD)
          .map((item: any) => item.cCangXD);
        setPortOfLoading(portsFromData);
        // Map data to include quantity based on blNo counts
        const dataWithQuantity = filteredData.map((item: dtoMnfLd) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0, // Set quantity based on blNo count
        }));

        setrowDataTemp(dataWithQuantity);
        setRowData(dataWithQuantity);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [shipKey]
  );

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

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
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

  // Track value changes
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.code !== event.data.code);
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.code);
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
        field: "quantity",
        headerName: t("quantity"),
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        editable: true,
      },
      { field: "blNo", headerName: t("blNumber"), editable: true },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "cWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "cmdWeight", headerName: t("category"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      {
        field: "cCangXD",
        headerName: t("portOfLoading"),
        editable: true,
      },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      { field: "cjModeCD", headerName: t("cjModeCD"), editable: true },
      { field: "dMethodCD", headerName: t("dMethodCD"), editable: true },
      { field: "cusCD", headerName: t("CusID"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoTypeCD"), editable: true },
      { field: "cmdCD", headerName: t("cmdCD"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "term", headerName: t("term"), editable: true },
      { field: "sttMnf", headerName: t("sttMnf"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
      { field: "terminalCD", headerName: t("terminalCD"), editable: true },
    ],
    [t, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by code within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.code === row.code);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoMnfLd[]);

      // Check if there are any duplicate code entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) => existingRow.code === row.code && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.code }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<number>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.code === row.code)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.code === row.code
        );
        if (isUpdated && !updatedRowIds.has(row.code)) {
          updatedRowIds.add(row.code);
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
              invalidRows.some((invalidRow) => invalidRow.code === row.code)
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
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== "")
              ) as dtoMnfLd;
              await addListContainerExport(filteredRow);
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
              const updatedRow = {
                ...row,
                code: row.code,
                shipKey: shipKey,
                blNo: row.blNo,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD,
                localSZPT: row.localSZPT,
                isoSZTP: row.isoSZTP,
                status: row.status,
                cWeight: row.cWeight,
                vgm: row.vgm,
                cmdWeight: row.cmdWeight,
                sealNo: row.sealNo,
                sealNo2: row.sealNo2,
                cCangXD: row.cCangXD,
                pod: row.pod,
                fpod: row.fpod,
                cjModeCD: row.cjModeCD,
                dMethodCD: row.dMethodCD,
                cusCD: row.cusCD,
                cargoTypeCD: row.cargoTypeCD,
                cmdCD: row.cmdCD,
                class: row.class,
                unno: row.unno,
                temperature: row.temperature,
                vent: row.vent,
                ventUnit: row.ventUnit,
                cntrClass: row.cntrClass,
                isLocal: row.isLocal,
                note: row.note,
                oogTop: row.oogTop,
                oogLeft: row.oogLeft,
                oogRight: row.oogRight,
                oogBack: row.oogBack,
                oogFront: row.oogFront,
                term: row.term,
                sttMnf: row.sttMnf,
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
            editedRows.some((editedRow) => editedRow.code === row.code)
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
  }, [editedRows, rowDataTemp, validateRowData, mes, fetchDataCus, shipKey]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const existingCodes = new Set(rowData.map((row) => row.code));
      const newRows: dtoMnfLd[] = [];
      let currentCode = 9;
      for (let i = 0; i < newRowsCount; i++) {
        while (existingCodes.has(currentCode)) {
          currentCode++;
        }
        newRows.push({
          code: currentCode,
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
          oogTop: 0,
          oogLeft: 0,
          oogRight: 0,
          oogBack: 0,
          oogFront: 0,
          term: "",
          sttMnf: "",
          transistCD: "",
          terminalCD: "",
          hInsCD: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, rowData, shipKey]);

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
  }, [rowData, mes, fetchDataCus]);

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
        layoutType={3}
        content1={
          <div className="">
            <Form>
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <InputShip />
                </Col>
                <Col className="gutter-row" span={7}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("blNumber")}`}
                    options={blNumbers.map((bl) => ({ value: bl, label: bl }))}
                  />
                </Col>
                <Col className="gutter-row" span={7}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("portOfLoading")}`}
                    options={portOfLoading.map((port) => ({
                      value: port,
                      label: port,
                    }))}
                  />
                </Col>
                <Col span={2}>
                  <Button
                    className="btn-query"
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
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CportwgSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn cảng"
                  />
                </Col>
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn cảng đích"
                  />
                </Col>{" "}
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CportDtlSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn cảng dỡ"
                  />
                </Col>{" "}
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CoperatorSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn hãng khai thác"
                  />
                </Col>
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn loại hàng hoá"
                  />
                </Col>
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CblockSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn Block"
                  />
                </Col>
                <Col style={{ marginTop: 8 }} className="gutter-row" span={6}>
                  <CareaSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Chọn Area"
                  />
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={rowSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
            />
          </>
        }
      />
    </div>
  );
};

export default ProductManifest;
