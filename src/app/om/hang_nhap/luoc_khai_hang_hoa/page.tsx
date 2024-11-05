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

const ProductManifest: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductManifest");
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);

  // Fetch data
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getListContainerExport();
      const allData = res.data.data;

      // Filter data based on search term if provided
      const filteredData = searchText
        ? allData.filter(
            (item: dtoMnfLd) =>
              item.vgm === true && item.blNo?.toString().includes(searchText)
          )
        : allData.filter((item: dtoMnfLd) => item.vgm === true);

      // Calculate occurrences of each blNo and set quantity accordingly
      const blNoCounts: Record<string, number> = {};
      filteredData.forEach((item: dtoMnfLd) => {
        if (item.blNo) {
          blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
        }
      });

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
  };

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Validate row data
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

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
      if (!validateField(t("containerNumber"), data.cntrNo, 50, true)) {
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

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "quantity", headerName: t("quantity"), editable: true },
      { field: "blNo", headerName: t("blNumber"), editable: true },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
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
      { field: "POD", headerName: t("POD"), editable: true },
      { field: "FPOD", headerName: t("FPOD"), editable: true },
      { field: "cjModeCD", headerName: t("cjModeCD"), editable: true },
      { field: "DMethod_CD", headerName: t("DMethod_CD"), editable: true },
      { field: "CusID", headerName: t("cjModeCD"), editable: true },
      { field: "CARGO_TYPE", headerName: t("CARGO_TYPE"), editable: true },
      { field: "CmdID", headerName: t("CmdID"), editable: true },
      { field: "CLASS", headerName: t("CLASS"), editable: true },
      { field: "UNNO", headerName: t("UNNO"), editable: true },
      { field: "Temperature", headerName: t("Temperature"), editable: true },
      { field: "Vent", headerName: t("Vent"), editable: true },
      { field: "Vent_Unit", headerName: t("Vent_Unit"), editable: true },
      { field: "CntrClass", headerName: t("CntrClass"), editable: true },
      { field: "IsLocal", headerName: t("IsLocal"), editable: true },
      { field: "Note", headerName: t("Note"), editable: true },
      { field: "OOG_TOP", headerName: t("OOG_TOP"), editable: true },
      { field: "OOG_LEFT", headerName: t("OOG_LEFT"), editable: true },
      { field: "OOG_RIGHT", headerName: t("OOG_RIGHT"), editable: true },
      { field: "OOG_BACK", headerName: t("OOG_BACK"), editable: true },
      { field: "OOG_FRONT", headerName: t("OOG_FRONT"), editable: true },
      { field: "Term", headerName: t("Term"), editable: true },
      { field: "STT_MNF", headerName: t("STT_MNF"), editable: true },
      { field: "Transist", headerName: t("Transist"), editable: true },
      { field: "Terminal_CD", headerName: t("Terminal_CD"), editable: true },
    ],
    [t, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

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
                quantity: row.quantity,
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
                POD: row.POD,
                FPOD: row.FPOD,
                cjModeCD: row.cjModeCD,
                DMethod_CD: row.DMethod_CD,
                CusID: row.CusID,
                CARGO_TYPE: row.CARGO_TYPE,
                CmdID: row.CmdID,
                CLASS: row.CLASS,
                UNNO: row.UNNO,
                Temperature: row.Temperature,
                Vent: row.Vent,
                Vent_Unit: row.Vent_Unit,
                CntrClass: row.CntrClass,
                IsLocal: row.IsLocal,
                Note: row.Note,
                OOG_TOP: row.OOG_TOP,
                OOG_LEFT: row.OOG_LEFT,
                OOG_RIGHT: row.OOG_RIGHT,
                OOG_BACK: row.OOG_BACK,
                OOG_FRONT: row.OOG_FRONT,
                Term: row.Term,
                STT_MNF: row.STT_MNF,
                Transist: row.Transist,
                Terminal_CD: row.Terminal_CD,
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
  }, [editedRows, rowDataTemp, validateRowData, mes]);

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
          shipKey: "",
          blNo: "",
          cntrNo: "",
          oprCD: "",
          localSZPT: "",
          isoSZTP: "",
          status: "",
          cWeight: 0,
          vgm: null,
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
  }, [newRowsCount, mes, rowData]);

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
                  />
                </Col>
                <Col className="gutter-row" span={7}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("portOfLoading")}`}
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
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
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
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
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
