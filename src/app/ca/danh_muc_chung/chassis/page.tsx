/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoChassis } from "@/model/ca/danh_muc_chung/chassis";
import { getChassis } from "@/services/ca/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";

const Chassis: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<dtoChassis[]>([]);
  const t = useTranslations("Chassis");
  // const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  // const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoChassis[]>([]);
  // const [rowDataTemp, setrowDataTemp] = useState<dtoChassis[]>([]);
  // const [rowStatus, setRowStatus] = useState<
  //   Map<string, { isSaved: boolean; isError: boolean }>
  // >(new Map());
  // const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getChassis();
      const allData = res.data.data;
      const filteredData = allData.filter((item: dtoChassis) => {
        return (
          item.chzGroup?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.groupDESC?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.tareWGT?.toString().includes(searchText.toLowerCase())
        );
      });
      // setrowDataTemp(res.data.data);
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
  // Filter rowData based on searchTerm
  // Filter rowData based only on id

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "id",
        headerName: t("chassisID"),
        editable: false,
      },
      {
        field: "chzGroup",
        headerName: t("group"),
        editable: false,
        // cellStyle: (params) =>
        //   params.data.isError && validationErrors.includes("chzGroup")
        //     ? { border: "1px solid orange" }
        //     : null, // Trả về null nếu không có lỗi
      },
      {
        field: "groupDESC",
        headerName: t("description"),
        editable: false,
        // cellStyle: (params) =>
        //   params.data.isError && validationErrors.includes("groupDESC")
        //     ? { border: "1px solid orange" }
        //     : null, // Trả về null nếu không có lỗi
      },
      {
        field: "tareWGT",
        headerName: t("weight"),
        editable: false,
        // valueParser: (params) => {
        //   // Chuyển đổi giá trị nhập vào thành số, hoặc trả về 0 nếu không hợp lệ
        //   const parsedValue = parseFloat(params.newValue);
        //   return isNaN(parsedValue) ? 0 : parsedValue;
        // },
        // cellStyle: (params) =>
        //   params.data.isError && validationErrors.includes("tareWGT")
        //     ? { border: "1px solid orange" }
        //     : null,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  // const validateRowData = useCallback(
  //   (data: dtoChassis): boolean => {
  //     // Retrieve or set default status
  //     const currentStatus = rowStatus.get(data.id) || {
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
  //     if (!validateField(t("group"), data.chzGroup, 400, true)) {
  //       newErrors.push("chzGroup");
  //       isValid = false;
  //     }
  //     if (!validateField(t("description"), data.groupDESC, 400, true)) {
  //       newErrors.push("groupDESC");
  //       isValid = false;
  //     }

  //     setValidationErrors(newErrors);

  //     // Update rowStatus with the current validation outcome
  //     setRowStatus((prevStatus) =>
  //       new Map(prevStatus).set(data.id, {
  //         isSaved: isValid,
  //         isError: !isValid,
  //       })
  //     );

  //     // Update rowData with validation result
  //     setRowData((prevRowData) =>
  //       prevRowData.map((row) =>
  //         row.id === data.id
  //           ? { ...row, isError: !isValid, isSaved: isValid }
  //           : row
  //       )
  //     );

  //     return isValid;
  //   },
  //   [t, rowStatus]
  // );
  // useEffect(() => {
  //   if (gridRef.current) {
  //     gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
  //   }
  // }, [validationErrors]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // // Xử lý sự kiện khi thay đổi dữ liệu ô
  // const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
  //   setEditedRows((prev) => {
  //     const existingRow = prev.find((row) => row.id === event.data.id);
  //     if (existingRow) {
  //       return prev.map((row) =>
  //         row.id === event.data.id ? { ...event.data } : row
  //       );
  //     }
  //     return [...prev, { ...event.data }];
  //   });
  // }, []);

  // const onSave = useCallback(async () => {
  //   if (editedRows.length > 0) {
  //     const updatedRowIds = new Set<string>();
  //     const newRows = editedRows.filter(
  //       (row) => !rowDataTemp.some((existing) => existing.id === row.id)
  //     );
  //     const updatedRows = editedRows.filter((row) => {
  //       const isUpdated = rowDataTemp.some(
  //         (existing) => existing.id === row.id
  //       );
  //       if (isUpdated && !updatedRowIds.has(row.id)) {
  //         updatedRowIds.add(row.id);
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
  //             invalidRows.some((invalidRow) => invalidRow.id === row.id)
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
  //             await addChassis(row);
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
  //               id: row.id,
  //               chzGroup: row.chzGroup || "",
  //               groupDESC: row.groupDESC || "",
  //               tareWGT: row.tareWGT || "",
  //             };
  //             await updateChassis(row.id, updatedRow);
  //           })
  //         );
  //         toast.success(
  //           t("success.customersUpdated", { count: updatedRows.length })
  //         );
  //       }

  //       // Sau khi lưu thành công, đặt lại cờ cho các dòng
  //       setRowData((prevRowData) =>
  //         prevRowData.map((row) =>
  //           editedRows.some((editedRow) => editedRow.id === row.id)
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
  //     fetchDataCus();
  //   } else {
  //     toast.info(t("info.noChanges"));
  //   }
  // }, [editedRows, rowDataTemp, validateRowData, t]);

  // Thêm Modal để nhập số dòng mới
  // const addRow = useCallback(() => {
  //   setIsModalVisible(true); // Hiển thị modal
  // }, []);

  // const handleModalOk = useCallback(() => {
  //   if (newRowsCount > 0) {
  //     const newRows: dtoChassis[] = [];
  //     for (let i = 0; i < newRowsCount; i++) {
  //       newRows.push({
  //         id: "",
  //         chzGroup: "",
  //         groupDESC: "",
  //         tareWGT: 1,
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
  // const handleModalCancel = useCallback(() => {
  //   setIsModalVisible(false); // Đóng modal
  // }, []);

  // const deleteRow = useCallback(async () => {
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();

  //   if (selectedNodes && selectedNodes.length > 0) {
  //     const selectedData = selectedNodes.map((node) => node.data);
  //     try {
  //       for (const data of selectedData) {
  //         await deteleChassis(data.id); // Xóa từng khách hàng dựa trên cusID
  //       }
  //       const remainingRows = rowData.filter(
  //         (row) => !selectedData.some((data) => data.cusID === row.id)
  //       );
  //       setRowData(remainingRows);
  //       toast.success(t("success.rowsDeleted"));
  //       fetchDataCus();
  //     } catch (error: any) {
  //       toast.error(
  //         t("error.deletingRows", { error: error.response?.data?.message })
  //       );
  //     }
  //   } else {
  //     toast.warning(t("warning.noRowsSelected"));
  //   }
  // }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* <Modal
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
      </Modal> */}
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "left",
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Chassis;
