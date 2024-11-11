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
import { Modal, InputNumber, Form, Button, Radio } from "antd";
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
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { toast } from "react-toastify";
import {
  addListContainerExport,
  deleteListContainerExport,
  getListContainerExport,
  updateListContainerExport,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";

// Định nghĩa interface Reconcile
const Reconcile: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("Reconcile");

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
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [shipKey, setShipKey] = useState<string>("");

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
                item.shipKey === shipKey &&
                item.cntrNo?.toString().includes(searchText) // Apply searchText if provided
            )
          : allData.filter(
              (item: dtoMnfLd) => !!item.vgm && item.shipKey === shipKey // Only check vgm and shipKey if no searchText
            );

        setrowDataTemp(filteredData);
        setRowData(filteredData);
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

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Col
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "Reconcile",
        headerName: t("reconcile"),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
      },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      {
        field: "oprCD",
        headerName: t("oprCD"),
        editable: true,
      },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "cCangXD", headerName: t("cCangXD"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
        editable: true,
        valueGetter: (params) => params.data.classMode?.className,
        valueSetter: (params) => {
          if (!params.data.classMode) {
            params.data.classMode = {};
          }
          params.data.classMode.className = params.newValue;
          return true;
        },
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
        editable: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: true,
      },
      {
        field: "cargoTypeCD",
        headerName: t("cargoTypeCD"),
        editable: true,
      },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      {
        field: "transistCD",
        headerName: t("transistCD"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "cCangXD", headerName: t("cCangXD"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      {
        field: "classMode.className",
        headerName: t("cntrClass"),
        editable: true,
      },
      { field: "cjModeCD", headerName: t("cjModeCD"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoTypeCD"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
    ],
    [t, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Validate row data

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      const currentStatus = rowStatus.get(data.cntrNo || "") || {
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
        updatedRows.push({ ...event.data });

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(
          Array.from(
            new Set(
              duplicates.filter(
                (id): id is string => id !== null && id !== undefined
              )
            )
          )
        );

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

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
                shipKey: shipKey,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD,
                localSZPT: row.localSZPT,
                isoSZTP: row.isoSZTP,
                status: row.status,
                cmdWeight: row.cmdWeight,
                cCangXD: row.cCangXD,
                pod: row.pod,
                fPod: row.fPod,
                cntrClass: row.cntrClass,
                dMethodCD: row.dMethodCD,
                cjModeCD: row.cjModeCD,
                cargoTypeCD: row.cargoTypeCD,
                isLocal: row.isLocal,
                class: row.class,
                unno: row.unno,
                temperature: row.temperature,
                transistCD: row.transistCD,
              };
              await updateListContainerExport(row.id, updatedRow as dtoMnfLd);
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
          cntrNo: "",
          oprCD: "",
          localSZPT: "",
          isoSZTP: "",
          status: "",
          cmdWeight: 0,
          pod: "",
          fpod: "",
          cntrClass: "",
          dMethodCD: "",
          cjModeCD: "",
          cargoTypeCD: "",
          isLocal: "",
          class: "",
          unno: "",
          temperature: "0",
          transistCD: "",
          hInsCD: "",
          terminalCD: "",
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
    setIsModalVisible(false); // Đóng modal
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
            style={{ display: "flex", alignItems: "center" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 1 }}>
              <InputShip />
            </Form.Item>

            <div>
              <Form.Item
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "20px",
                }}
              >
                <Radio.Group
                  style={{ display: "flex", gap: "12px", alignItems: "center" }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Radio value={1}>{t("all")}</Radio>
                    <Radio value={4}>{t("all")}</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={2}>{t("fit")}</Radio>
                    <Radio value={5}>Manifest</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={3}>{t("nofit")}</Radio>
                    <Radio value={6}>SBP</Radio>
                  </div>
                </Radio.Group>
              </Form.Item>
            </div>

            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("operator")}`}
              />
            </Form.Item>
            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("full/empty")}`}
              />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => fetchDataCus(searchTerm)}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {t("checkall")}
            </Button>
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
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default Reconcile;
