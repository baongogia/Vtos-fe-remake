/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoListBitt } from "@/model/berth/dinh_nghia/listBitt";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  addListBitt,
  deleteListBitt,
  getListBitt,
  updateListBitt,
} from "@/services/berth/api";
import { getBerth } from "@/services/selectTableApi";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Modal } from "antd"; // Import Modal và InputNumber từ Ant Design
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
import "@/app/globals.css";
import InputSearch from "@/components/basicUI/InputSearch";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { store } from "@/lib/store";

const BittList: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("BittList"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoListBitt[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoListBitt[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const [berthOptions, setBerthOptions] = useState<string[]>([]);
  const [form] = Form.useForm();

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  const fetchOptions = useCallback(async () => {
    try {
      const berthRes = await getBerth();
      const options = berthRes.data.data.map((item: any) => item.berthCD);
      setBerthOptions(["", ...options]);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const res = await getListBitt();
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, []);

  const onFinish = () => {
    // const berthCD = form.getFieldValue("berthCD");
    fetchData();
  };

  useEffect(() => {
    fetchData();
    fetchOptions();
  }, []);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "berthCD",
        headerName: t("dockCode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: berthOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "berthCD", params);
        },
      },
      {
        field: "bittCD",
        headerName: t("bittCode"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "bittCD", params);
        },
      },
      {
        field: "coordX",
        headerName: t("meterFrom"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "coordX", params);
        },
      },
      {
        field: "coordY",
        headerName: t("meterTo"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "coordY", params);
        },
      },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t, duplicateCusIDs, berthOptions, itemErrorCellStyle]
  );

  const validateRowData = useCallback(
    (data: dtoListBitt): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{ field: keyof dtoListBitt; label: string }> =
        [
          { field: "berthCD", label: t("dockCode") },
          { field: "bittCD", label: t("bittCode") },
          { field: "coordX", label: t("meterFrom") },
          { field: "coordY", label: t("meterTo") },
        ];

      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId)) {
          isValid = false;
          const errorMsg = `${label} không được để trống`;
          if (!errorMessages.includes(errorMsg)) {
            errorMessages.push(errorMsg);
          }
        }
      });

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t]
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;

      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;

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
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.bittCD || "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [rowData]
  );

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<string>();
      //newRows nếu có thuộc t unique thì sẽ là hàng mới
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });
      try {
        // Bước 4: Kiểm tra tính hợp lệ của tất cả các dòng trước khi lưu (cả thêm mới và cập nhật)
        let allRowsToValidate: any[] = [];

        // Kiểm tra các dòng mới thêm
        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        // Kiểm tra các dòng cập nhật
        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }
        // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => invalidRow.unitKey === row.unitKey
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          // Cuộn đến dòng lỗi đầu tiên nếu có thể
          if (
            gridRef.current &&
            gridRef.current.api &&
            invalidRows.length > 0
          ) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => getItemId(row) === getItemId(invalidRows[0])
            );
            if (firstInvalidRowIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(
                firstInvalidRowIndex,
                "middle"
              );
            }
          }

          return; // Dừng lại nếu có lỗi
        }

        if (newRows.length > 0) {
          // Bước 5: Thực hiện thêm các hàng mới
          // Store unitKeys of the rows that will be added
          // const addedUnitKeys = newRows.map((row) => row.unitKey);

          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as dtoListBitt;
              await addListBitt(filteredRow);
            })
          );

          // Remove successfully added rows from editedRows by unitKey
          // setEditedRows((prev) =>
          //   prev.filter((row) => !addedUnitKeys.includes(row.unitKey))
          // );

          toast.success(
            mes("success.newCustomersAdded", { count: newEntries.length })
          );
        }

        // Bước 6: Thực hiện cập nhật các hàng đã có
        if (changedValues.length > 0) {
          // const changedValuesById = changedValues.map((row) => row.id);
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateListBitt(row.id, updateData);
            })
          );
          // setChangedValues((prev) =>
          //   prev.filter((row) => !changedValuesById.includes(row.id))
          // );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        fetchData();
        store.dispatch(clearAllItemErrors());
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
    rowData,
    validateRowData,
    mes,
    fetchData,
    changedValues,
    duplicateCusIDs,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoListBitt[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          berthCD: "",
          bittCD: "",
          coordX: "",
          coordY: "",
          note: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.enterValidRowsCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListBitt(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(error.response?.data?.message);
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

  usePasteHandler(
    () => rowData,
    (newData) => {
      // Convert string boolean values to actual booleans
      const processedData = newData.map((item) => {
        const processedItem = { ...item };

        // Check for boolean fields based on columnDefs
        columnDefs.forEach((col) => {
          const field = col.field as string;
          if (field && processedItem[field] !== undefined) {
            // Handle known boolean fields explicitly
            if (field === "vgm") {
              if (typeof processedItem[field] === "string") {
                processedItem[field] =
                  processedItem[field]?.toString().toLowerCase() === "true" ||
                  processedItem[field] === "1";
              }
            }
          }
        });

        return processedItem;
      });

      setRowData(processedData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        processedData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      // Apply the same boolean conversion to changes
      const processedChanges = changes.map((change) => {
        if (!change.id || !change.data) return change;

        const processedData = { ...change.data };
        // Handle known boolean fields
        if ("vgm" in processedData && typeof processedData.vgm === "string") {
          processedData.vgm =
            processedData.vgm?.toString().toLowerCase() === "true" ||
            processedData.vgm === "1";
        }

        return { ...change, data: processedData };
      });

      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        processedChanges.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

  useEffect(() => {
      document.body.style.overflowX = "hidden";
      document.documentElement.style.overflowX = "hidden";
  
      return () => {
        document.body.style.overflowX = "auto";
        document.documentElement.style.overflowX = "auto";
      };
    }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("addRow")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
        <input
          type="number"
          title="newRowsCount"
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
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                {/* <Form.Item name="berthCD" style={{ margin: 0 }}>
                  <CberthSelect
                    style={{ width: "321px", height: "36px" }}
                    label={`${t("dockCode")}`}
                  />
                </Form.Item> */}
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
                />
                <div style={{ display: "flex" }}>
                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                    rowSelected={rowSelected}
                  />
                  <Button
                    htmlType="submit"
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
                      marginLeft: "12px",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
                </div>
              </div>
            </Form>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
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

export default BittList;
