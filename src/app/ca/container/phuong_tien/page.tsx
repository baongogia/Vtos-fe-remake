/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { dtoWeightCategory } from "@/model/ca/container/weightCategory";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  addWeightCategory,
  deteleWeightCategory,
  getWeightCategory,
  updateWeightCategory,
} from "@/services/ca/api";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const Transportation = () => {
  const t = useTranslations("Transportation");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoWeightCategory[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoWeightCategory[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoWeightCategory[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);

  const fetchDataCus = async () => {
    try {
      setLoading(true); // Bật trạng thái loading
      const res = await getWeightCategory();
      const allData = res.data.data; // Retrieve all data
      setrowDataTemp(allData);
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    } finally {
      setLoading(false); // Tắt trạng thái loading
    }
  };
  // usePasteHandler(
  //   () => rowData, // Hàm lấy dữ liệu hiện tại
  //   (newData) => {
  //     // Cập nhật rowData
  //     setRowData(newData);
  //     // Xử lý và lưu vào changedValues và editedRows
  //     setChangedValues((prevChangedValues) => {
  //       // Tạo danh sách các giá trị mới thay đổi
  //       const pastedChanges = newData.map((row) => ({
  //         id: row.id, // Giả sử id là duy nhất hoặc dùng trường khác
  //         data: { ...row }, // Dữ liệu đầy đủ của hàng được dán
  //       }));
  //       return [...prevChangedValues, ...pastedChanges];
  //     });

  //     setEditedRows((prevEditedRows) => {
  //       // Xác định các dòng mới hoặc đã chỉnh sửa
  //       const updatedEditedRows = [...prevEditedRows];
  //       newData.forEach((row) => {
  //         const exists = updatedEditedRows.some(
  //           (editedRow) => editedRow.unitKey === row.unitKey
  //         );
  //         if (!exists) {
  //           updatedEditedRows.push(row);
  //         }
  //       });
  //       return updatedEditedRows;
  //     });

  //     console.log(newData); // In ra dữ liệu dán mới
  //   },
  //   gridRef // Tham chiếu tới bảng
  // );
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const validateRowData = useCallback(
    (data: dtoWeightCategory): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.licensePlate) || {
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
      if (
        !validateField(
          t("transportNo"),
          data.licensePlate,
          true,
          "licensePlate"
        )
      ) {
        newErrors.push("licensePlate");
        isValid = false;
      }
      if (!validateField(t("remoocNo"), data.rmNo, true, "rmNo")) {
        newErrors.push("rmNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.licensePlate, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.licensePlate === data.licensePlate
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "licensePlate",
        headerClass: "header-with-asterisk",
        headerName:
          t("transportNo") +
          (validationErrors.includes("licensePlate") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "licensePlate")
            ?.message || "",
        editable: (params) => !params.data.id,
        cellStyle: (params) => {
          const key = `${params.data.licensePlate}-${params.data.rmNo}`;
          return duplicateCusIDs.includes(key)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        width: 230,
      },
      {
        field: "rmNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("remoocNo") + (validationErrors.includes("rmNo") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "rmNo")
            ?.message || "",
        editable: (params) => !params.data.id,
        cellStyle: (params) => {
          const key = `${params.data.licensePlate}-${params.data.rmNo}`;
          return duplicateCusIDs.includes(key)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        width: 230,
      },
      {
        field: "trailerWeight",
        headerName: t("truckWeight"),
        editable: true,
        valueParser: (params) => parseFloat(params.newValue) || 0,
        type: "numberColumn",
        width: 230,
      },
      {
        field: "romoocWeight",
        headerName: t("remoocWeight"),
        editable: true,
        valueParser: (params) => parseFloat(params.newValue) || 0,
        type: "numberColumn",
        width: 230,
      },
      {
        field: "allowedTrailerWeight",
        headerName: t("truckWeightAllowed"),
        editable: true,
        valueParser: (params) => parseFloat(params.newValue) || 0,
        width: 300,
      },
      {
        field: "allowedRoomocWeight",
        headerName: t("remoocWeightAllowed"),
        editable: true,
        valueParser: (params) => parseFloat(params.newValue) || 0,
        type: "numberColumn",
        width: 300,
      },
      {
        field: "phoneNumber",
        headerName: t("driverNum"),
        editable: true,
      },
    ],
    [t, validationErrors, duplicateCusIDs, validationErrorsFromRedux] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi);
  );

  useEffect(() => {
    // Apply custom CSS for tooltips
    const styleElement = document.createElement("style");
    styleElement.textContent = `
      .ag-tooltip {
        background-color: #ffeeee !important;
        color: #d32f2f !important;
        font-weight: bold !important;
        border: 1px solid #d32f2f !important;
        padding: 6px 10px !important;
      }
    `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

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
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id) {
          return prevChangedValues;
        }
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );

        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.unitKey !== unitKey);
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Detect duplicates by combining licensePlate and rmNo
        const allKeys = rowData.map((row) => `${row.licensePlate}-${row.rmNo}`);
        const duplicates = allKeys.filter(
          (key, index) => allKeys.indexOf(key) !== index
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

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData, // Hàm lấy dữ liệu hiện tại
    (newData) => {
      setRowData(newData); // Cập nhật dữ liệu mới
      // console.log("Dữ liệu sau khi paste:", newData);
      // Kiểm tra và thêm vào `editedRows`
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => editedItem.licensePlate === newItem.licensePlate
          );

          if (existingIndex !== -1) {
            // Nếu mục đã tồn tại, cập nhật
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            // Nếu mục chưa tồn tại, thêm vào
            updatedEditedRows.push(newItem);
          }
        });

        // console.log("editedRows sau khi cập nhật:", updatedEditedRows);
        return updatedEditedRows;
      });
    }, // Hàm cập nhật dữ liệu
    gridRef, // Tham chiếu tới bảng
    (changes) => {
      // console.log("Danh sách các thay đổi khi paste:", changes);
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          // Bỏ qua các mục không có id
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            // Nếu id đã tồn tại, cập nhật data
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            // Nếu id chưa tồn tại, thêm vào danh sách
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );
  const onSave = useCallback(async () => {
    // if (gridRef.current) {
    //   gridRef.current.api.stopEditing();
    if (editedRows.length > 0) {
      // Remove duplicates by licensePlate and rmNo within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.licensePlate === row.licensePlate);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoWeightCategory[]);

      // Check for duplicates by licensePlate and rmNo in the current data
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.licensePlate === row.licensePlate &&
            existingRow.rmNo === row.rmNo &&
            existingRow !== row &&
            !row.id
        )
      );

      if (duplicateRows.length > 0) {
        // Đánh dấu lỗi cho các dòng trùng lặp
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            duplicateRows.some(
              (dupRow) =>
                dupRow.licensePlate === row.licensePlate &&
                dupRow.rmNo === row.rmNo
            )
              ? { ...row, isError: true }
              : row
          )
        );

        // Hiển thị thông báo lỗi
        toast.error(
          mes("error.duplicateIDs", {
            ids: duplicateRows
              .map((row) => `${row.licensePlate}-${row.rmNo}`)
              .join(", "),
          })
        );

        return; // Dừng lưu nếu phát hiện trùng lặp
      }

      const updatedRowIds = new Set<string>();
      // Xác định các hàng mới (không có id)
      const newRows = editedRows.filter(
        (row) =>
          !rowDataTemp.some(
            (existing) =>
              existing.licensePlate === row.licensePlate &&
              existing.rmNo === row.rmNo
          )
      );

      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.licensePlate === row.licensePlate
        );
        if (isUpdated && !updatedRowIds.has(row.licensePlate)) {
          updatedRowIds.add(row.licensePlate);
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
              invalidRows.some(
                (invalidRow) => invalidRow.licensePlate === row.licensePlate
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }
        const processedNewRows = newRows.map((row) => ({
          ...row,
          trailerWeight: String(row.trailerWeight || ""),
          romoocWeight: String(row.romoocWeight || ""),
          allowedTrailerWeight: String(row.allowedTrailerWeight || ""),
          allowedRoomocWeight: String(row.allowedRoomocWeight || ""),
        }));
        // Xử lý thêm các hàng mới
        if (processedNewRows.length > 0) {
          await Promise.all(
            processedNewRows.map(async (row) => {
              await addWeightCategory(row);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: processedNewRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow: dtoWeightCategory = {
                ...row.data,
              };
              await updateWeightCategory(row.id, updatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => editedRow.licensePlate === row.licensePlate
            )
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
    // }
  }, [editedRows, rowDataTemp, validateRowData, mes, changedValues]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoWeightCategory[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          licensePlate: "",
          trailerWeight: "1",
          romoocWeight: "1",
          allowedTrailerWeight: "1",
          allowedRoomocWeight: "1",
          rmNo: "",
          phoneNumber: "",
          trailerDate: new Date(),
          romoocDate: new Date(),
        });
      }
      // Thêm dòng mới vào rowData
      setRowData((prev) => [...newRows, ...prev]);

      // Đồng thời thêm vào editedRows để xử lý lưu
      setEditedRows((prev) => [...prev, ...newRows]);

      setIsModalVisible(false); // Đóng modal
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
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleWeightCategory(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.licensePlate === data.licensePlate
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => row.unitKey !== data.unitKey)
          );
        }
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("tittle")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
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
              maxRowsVisible={14}
              columnFlex={0}
              loading={loading} // Truyền trạng thái loading
            />
          </>
        }
      />
    </div>
  );
};

export default Transportation;
