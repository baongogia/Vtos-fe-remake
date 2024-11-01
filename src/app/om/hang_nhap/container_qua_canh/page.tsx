/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import { deleteCntrThru, getCntrThru } from "@/services/om/api";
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
  console.log(mes);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrThru[]>([]); // Track các dòng đã được chỉnh sửa
  console.log(editedRows);
  const [rowData, setRowData] = useState<dtoCntrThru[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState(""); // State cho từ khóa tìm kiếm
  // const [rowDataTemp, setrowDataTemp] = useState<dtoCntrThru[]>([]);
  const [validationErrors] = useState<string[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  // Fetch data with search term
  const fetchDataCus = async (searchText = "") => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = searchText
        ? [{ key: "cusName", type: "contains", value: searchText }]
        : [];
      const res = await getCntrThru(searchFilter);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching customer data");
    }
  };
  // Cập nhật data mỗi khi thay đổi `searchTerm`
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // const validateRowData = useCallback(
  //   (data: dtoCntrThru): boolean => {
  //     // Retrieve or set default status
  //     const currentStatus = rowStatus.get(data.shipKey) || {
  //       isSaved: false,
  //       isError: false,
  //     };

  //     // Skip validation if the row is already saved
  //     if (currentStatus.isSaved) {
  //       return true;
  //     }

  //     let isValid = true;
  //     const newErrors: string[] = [];

  //     // Apply validation checks
  //     if (!validateField(t("containerNumber"), data.cntrNo, 50, true)) {
  //       newErrors.push("cntrNo");
  //       isValid = false;
  //     }

  //     setValidationErrors(newErrors);

  //     // Update rowStatus with the current validation outcome
  //     setRowStatus((prevStatus) =>
  //       new Map(prevStatus).set(data.shipKey, {
  //         isSaved: isValid,
  //         isError: !isValid,
  //       })
  //     );

  //     // Update rowData with validation result
  //     setRowData((prevRowData) =>
  //       prevRowData.map((row) =>
  //         row.shipKey === data.shipKey
  //           ? { ...row, isError: !isValid, isSaved: isValid }
  //           : row
  //       )
  //     );

  //     return isValid;
  //   },
  //   [t, rowStatus]
  // );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.shipKey !== event.data.shipKey
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.shipKey);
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
      { field: "position", headerName: t("position"), editable: true },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSzpt", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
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
      { field: "dMethodCD", headerName: t("planCode"), editable: true },
      { field: "ptgn", headerName: t("ptgn"), editable: true },
      { field: "cWeight", headerName: t("cargoWeight"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "shiftTime", headerName: t("shifting"), editable: true },
      { field: "newPosition", headerName: t("newPosition"), editable: true },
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
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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

  // const onSave = useCallback(async () => {
  //   if (editedRows.length > 0) {
  //     // Remove duplicates by cusID within editedRows (keep the latest entry)
  //     const uniqueEditedRows = editedRows.reduce((acc, row) => {
  //       const exists = acc.some((r) => r.code === row.code);
  //       if (!exists) acc.push(row);
  //       return acc;
  //     }, [] as dtoCntrThru[]);

  //     // Check if there are any duplicate cusID entries compared to rowDataTemp
  //     const duplicateRows = uniqueEditedRows.filter((row) =>
  //       rowDataTemp.some(
  //         (existingRow) => existingRow.code === row.code && existingRow !== row
  //       )
  //     );

  //     if (duplicateRows.length > 0) {
  //       setValidationErrors(
  //         duplicateRows.map((row) => t("duplicateID", { id: row.code }))
  //       );
  //       toast.error(t("error.duplicateIDs"));
  //       return;
  //     }
  //     const updatedRowIds = new Set<string>();
  //     const newRows = editedRows.filter(
  //       (row) =>
  //         !rowDataTemp.some((existing) => existing.shipKey === row.shipKey)
  //     );
  //     const updatedRows = editedRows.filter((row) => {
  //       const isUpdated = rowDataTemp.some(
  //         (existing) => existing.shipKey === row.shipKey
  //       );
  //       if (isUpdated && !updatedRowIds.has(row.shipKey)) {
  //         updatedRowIds.add(row.shipKey);
  //         return true;
  //       }
  //       return false;
  //     });

  //     try {
  //       // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
  //       const invalidRows = editedRows.filter((row) => !validateRowData(row));

  //       if (invalidRows.length > 0) {
  //         toast.error(t("error.invalidData"));

  //         // Đánh dấu lỗi cho các dòng không hợp lệ
  //         setRowData((prevRowData) =>
  //           prevRowData.map((row) =>
  //             invalidRows.some(
  //               (invalidRow) => invalidRow.shipKey === row.shipKey
  //             )
  //               ? { ...row, isError: true, isSaved: false }
  //               : row
  //           )
  //         );
  //         return; // Dừng lại nếu có lỗi
  //       }

  //       // Xử lý thêm các hàng mới
  //       if (newRows.length > 0) {
  //         await Promise.all(
  //           newRows.map(async (row) => {
  //             await addCntrThru(row);
  //           })
  //         );
  //         toast.success(
  //           t("success.newCustomersAdded", { count: newRows.length })
  //         );
  //       }

  //       // Xử lý cập nhật các hàng đã có
  //       if (updatedRows.length > 0) {
  //         await Promise.all(
  //           updatedRows.map(async (row: any) => {
  //             // Define `row` with the required fields for update
  //             const updatedRow = {
  //               cusID: row.cusID,
  //               cusName: row.cusName || "",
  //               fax: row.fax || "",
  //               cusType: row.cusType || "",
  //               tel: row.tel || "",
  //               isOwner: row.isOwner || false,
  //               isLogis: row.isLogis || false,
  //               isTrans: row.isTrans || false,
  //               isOther: row.isOther || false,
  //               isActive: row.isActive || true,
  //               isAgency: row.isAgency || false,
  //               isOpr: row.isOpr || false,
  //             };
  //             await updateCntrThru(row.id, updatedRow);
  //           })
  //         );
  //         toast.success(
  //           t("success.customersUpdated", { count: updatedRows.length })
  //         );
  //       }

  //       // Sau khi lưu thành công, đặt lại cờ cho các dòng
  //       setRowData((prevRowData) =>
  //         prevRowData.map((row) =>
  //           editedRows.some((editedRow) => editedRow.shipKey === row.shipKey)
  //             ? { ...row, isError: false, isSaved: true }
  //             : row
  //         )
  //       );
  //     } catch (error: any) {
  //       const errorMessage =
  //         error.response?.data?.message || error.message || "Unknown error";
  //       toast.error(t("error.processingRows", { error: errorMessage }));
  //     }

  //     setEditedRows([]);
  //     setDuplicateCusIDs([]);
  //     fetchDataCus();
  //   } else {
  //     toast.info(t("info.noChanges"));
  //   }
  // }, [editedRows, rowDataTemp, validateRowData, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  // const handleModalOk = useCallback(() => {
  //   if (newRowsCount > 0) {
  //     const newRows: dtoCntrThru[] = [];
  //     for (let i = 0; i < newRowsCount; i++) {
  //       newRows.push({
  //         cusID: "",
  //         cusName: "",
  //         fax: "",
  //         cusType: "",
  //         tel: "",
  //         isOwner: false,
  //         isLogis: false,
  //         isTrans: false,
  //         isOther: false,
  //         isActive: true,
  //         isAgency: false,
  //         isOpr: false,
  //       });
  //     }

  //     // Use unshift to add new rows to the top
  //     setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
  //     setIsModalVisible(false); // Close modal
  //     toast.success(t("success.rowsAdded", { count: newRowsCount }));
  //   } else {
  //     toast.error(t("error.invalidRowCount"));
  //   }
  // }, [newRowsCount, t]);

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
          (row) => !selectedData.some((data) => data.shipKey === row.shipKey)
        );
        setRowData(remainingRows);
        toast.success(t("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          t("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(t("warning.noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        // onOk={handleModalOk}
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
              <InputShip />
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
                  // onSave={onSave}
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
