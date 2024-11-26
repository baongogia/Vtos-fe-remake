/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import {
  addCntrThru,
  deleteCntrThru,
  getCntrDetails,
  getCntrThru,
  updateCntrThru,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, InputNumber, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

const TransitContainer: React.FC = () => {
  const t = useTranslations("TransitContainer");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrThru[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrThru[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState(""); // State cho từ khóa tìm kiếm
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrThru[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [cntrDetailID, setCntrDetailID] = useState([{ id: "" }]);

  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const gridRef = useRef<AgGridReact>(null);
  const [shipKey, setShipKey] = useState<string>("");
  const [form] = Form.useForm();
  // Fetch data with search term
  const fetchDataCus = useCallback(
    async (searchText = "") => {
      try {
        const res = await getCntrThru();
        const allData = res.data.data;
        const cntrDetail = await getCntrDetails();
        setCntrDetailID(cntrDetail.data.data);
        // Filter data based on search term if provided
        const filteredData = searchText
          ? allData.filter(
              (item: dtoCntrThru) =>
                item.shipKey === shipKey &&
                item.cntrNo?.toString().includes(searchText)
            )
          : allData.filter((item: dtoCntrThru) => item.shipKey === shipKey);

        setrowDataTemp(filteredData);
        setRowData(filteredData);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [shipKey]
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setShipKey(selectedShip.shipKey);
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const validateRowData = useCallback(
    (data: dtoCntrThru): boolean => {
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
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
              }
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrClass", headerName: t("position"), editable: true },
      {
        field: "cntrNo" + (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        headerName: t("containerNumber"),
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSzpt", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "portCD",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "cusCD", headerName: t("owner"), editable: true },
      { field: "cjModeCD", headerName: t("planCode"), editable: true },
      { field: "dMethodCD", headerName: t("ptgn"), editable: true },
      { field: "cWeight", headerName: t("cargoWeight"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "shiftTime", headerName: t("shifting"), editable: true },
      { field: "cVBayNext", headerName: t("newPosition"), editable: true },
      {
        field: "tractor",
        headerName: t("towingVehicle"),
        editable: true,
      },
      { field: "cBlock", headerName: "Block", editable: true },
      { field: "cBay", headerName: "Bay", editable: true },
      { field: "cRow", headerName: "Row", editable: true },
      { field: "cTier", headerName: "Tier", editable: true },
      { field: "cArea", headerName: t("region"), editable: true },
      { field: "term", headerName: t("tag"), editable: true },
      { field: "note", headerName: t("notes"), editable: true },
      {
        field: "cntrDetailID",
        headerName: "Container Detail ID",
        hide: true,
        editable: false,
      },
    ],
    [t, duplicateCusIDs, validationErrors] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.code === row.code);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrThru[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) => existingRow.code === row.code && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        console.log("Duplicate rows:", duplicateRows);
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.code }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.code === row.code)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.code === row.code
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
          return;
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== "")
              ) as dtoCntrThru;
              await addCntrThru(filteredRow);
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
                cntrDetailID: cntrDetailID[0].id,
                cntrClass: row.cntrClass,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD,
                localSzpt: row.localSzpt,
                isoSztp: row.isoSztp,
                status: row.status,
                sealNo: row.sealNo,
                portCD: row.portCD,
                pod: row.pod,
                fpod: row.fpod,
                cusCD: row.cusCD,
                cjModeCD: row.cjModeCD,
                dMethodCD: row.dMethodCD,
                cWeight: row.cWeight,
                cargoType: row.cargoType,
                oogTop: row.oogTop,
                oogLeft: row.oogLeft,
                oogRight: row.oogRight,
                oogBack: row.oogBack,
                oogFront: row.oogFront,
                shiftTime: row.shiftTime,
                cVBayNext: row.cVBayNext,
                tractor: row.tractor,
                cBlock: row.cBlock,
                cBay: row.cBay,
                cRow: row.cRow,
                cTier: row.cTier,
                cArea: row.cArea,
                term: row.term,
                note: row.note,
              };
              await updateCntrThru(row.id, updatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.shipKey === row.shipKey)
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
  }, [
    editedRows,
    rowDataTemp,
    validateRowData,
    mes,
    fetchDataCus,
    shipKey,
    cntrDetailID,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(async () => {
    const cntrDetail = await getCntrDetails();
    setCntrDetailID(cntrDetail.data.data);
    console.log({ cntrDetailID });
    if (newRowsCount > 0) {
      try {
        const response = await getCntrThru();
        const existingCodes = new Set(
          response.data.data.map((item: any) => item.code)
        );

        const newRows: dtoCntrThru[] = [];
        let newCode = 1;

        for (let i = 0; i < newRowsCount; i++) {
          while (existingCodes.has(newCode)) {
            newCode++;
          }

          newRows.push({
            code: newCode,
            shipKey: shipKey,
            cntrDetailID: cntrDetailID[0].id,
            shipCD: "BDMR",
            cmdCD: "HH01",
            cntrClass: "",
            cntrNo: "",
            oprCD: "",
            localSzpt: "",
            isoSztp: "",
            status: "",
            sealNo: "",
            portCD: "",
            pod: "",
            fpod: "",
            cusCD: "",
            cjModeCD: "",
            dMethodCD: "",
            cargoType: "",
            cWeight: "",
            oogTop: "1",
            oogLeft: "1",
            oogRight: "1",
            oogBack: "1",
            oogFront: "1",
            shiftTime: "",
            cVBayNext: "",
            tractor: "",
            cBlock: "",
            cBay: "",
            cRow: "",
            cTier: "",
            cArea: "",
            term: "",
            note: "",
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
  }, [newRowsCount, mes, shipKey, cntrDetailID]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteCntrThru(data.id); // Xóa từng khách hàng dựa trên cusID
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
          <Form
            style={{ display: "flex", justifyContent: "space-between" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 0.15 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>

            <Button
              className="btn-query"
              type="default"
              style={{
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
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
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
                >
                  {t("print")}
                </Button>

                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>
                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default TransitContainer;
