/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import "./index.scss";
import { useTranslations } from 'next-intl';
import LayoutContent from '@/components/layoutContent';
import { Card, Segmented } from 'antd';
import { AgGridReact } from '@ag-grid-community/react';
import { showError, showInfo, showSuccess, showWarning } from '@/hooks/useNotification';
import AgGridComponent from '@/components/basicUI/cTableAG';
import { CellValueChangedEvent, ColDef } from '@ag-grid-community/core';
import FilterBooking from './filter';
import AssignBooking from './assign';
import NotAssignBooking from './notAssign';
import { deleteBooking, getBooking, updateBooking } from '@/services/billing/apti';
import dayjs from 'dayjs';
import { getItemId, useHasItemFieldError, useItemErrorCellStyle } from '@/utils/client/validationHelpers';
import { clearAllItemErrors, selectAllItemErrors } from '@/lib/store/slices/validationErrorsSlice';
import { useSelector } from 'react-redux';
import { FilterOperationType } from '@chax-at/prisma-filter-common';
import { buildQuicksearchParams } from '@/utils/client/buildQuicksearchParams/buildQuicksearchParams';
import { ChangedValue } from '@/model/dtoUpdate';
import { validateField } from '@/utils/client/validateTable/validateField ';
import { dtoCntrSztpMap } from '@/model/ca/container/cntrSztpMap';
import { store } from '@/lib/store';
import ModalContPicker from './chooseContModal';


export default function BookingRegistration() {
  const t = useTranslations("BookingRegistration");
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedFromDate, setSelectedFromDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [selectedBookingNo, setSelectedBookingNo] = useState("");
  const [selectedOprCd, setSelectedOprCd] = useState("");
  const [selectedLocalSztp, setSelectedLocalSztp] = useState("");
  const [selectedShipKey, setSelectedShipKey] = useState("");

  const [selectedPol, setSelectedPol] = useState("");
  const [selectedPod, setSelectedPod] = useState("");
  const [selectedFpod, setSelectedFpod] = useState("");
  const [selectedBookingType, setSelectedBookingType] = useState<boolean>(false);
  const [selectedCusName, setSelectedCusName] = useState("");
  const [selectedCargoType, setSelectedCargoType] = useState("");
  const [activeSegment, setActiveSegment] = useState<'1' | '2' | '3'>('1');
  const [params, setParams] = useState<any | undefined>(undefined);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [filterAction, setFilterAction] = useState<boolean>(false);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); 

  const [isModalPickerOpen, setIsModalPickerOpen] = useState(false);
  const [modalRow, setModalRow] = useState<any | null>(null);
  const [modalInitialCsv, setModalInitialCsv] = useState<string | null>(null);

  const fetchData = useCallback(
    async (
      fromDate: string,
      toDate: string,
      params?: any,
      bookingNo?: string,
      oprCD?: string,
      shipKey?: string,
      localSztp?: string,
      pol?: string,
      pod?: string,
      fpod?: string,
      bookingType?: boolean,
      cusName?: string,
      cargoType?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (bookingNo)
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.IContains,
            value: bookingNo,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (shipKey)
          searchFilter.push({
            key: "shipName",
            type: FilterOperationType.IContains,
            value: shipKey,
          });
        if (localSztp)
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: localSztp,
          });
        if (pol)
          searchFilter.push({
            key: "pol",
            type: FilterOperationType.IContains,
            value: pol,
          });
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
          if (fpod)
            searchFilter.push({
              key: "fpod",
              type: FilterOperationType.IContains,
              value: fpod,
            });
        if (bookingType !== undefined) {
          searchFilter.push({
            key: "isAssignCntr",
            type: FilterOperationType.Eq,
            value: bookingType,
          });
        }
        if (cusName)
          searchFilter.push({
            key: "shipName",
            type: FilterOperationType.IContains,
            value: cusName,
          });
        if (cargoType)
          searchFilter.push({
            key: "cargoType",
            type: FilterOperationType.IContains,
            value: cargoType,
          });

        const res = await getBooking(searchFilter, fromDate, toDate, params);
        const allData = res.data.data;
        setRowData(allData);
        if (!allData || allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(t("success"));
        }
      } catch (error: any) {
        showError(error?.message || String(error));
      }
    },
    [t]
  );

  // NEW: open modal for specific row
  const openAddContModalForRow = (row: any) => {
    setModalRow(row);
    // construct initial CSV from existing bookingContainers if any
    const csv = (row?.bookingContainers ?? [])
      .map((c: any) => c.assignedCont)
      .filter(Boolean)
      .join(",");
    setModalInitialCsv(csv || null);
    setIsModalPickerOpen(true);
  };

  // NEW: handle containers selected in modal -> update rowData for that booking (in-memory)
  const handleModalSelect = (selected: { cntrDetailId: string; assignedCont: string }[]) => {
    if (!modalRow) {
      setIsModalPickerOpen(false);
      return;
    }

    const bookingNo = modalRow.bookingNo;
    const updatedRowData = rowData.map((r) => {
      if (r.bookingNo === bookingNo) {
        const newBookingContainers = selected.map((s) => ({
          cntrDetailId: s.cntrDetailId,
          assignedCont: s.assignedCont,
        }));
        return {
          ...r,
          bookingContainers: newBookingContainers,
        };
      }
      return r;
    });

    setRowData(updatedRowData);
    // optionally: call API to persist containers assignment for that booking here
    setIsModalPickerOpen(false);
  };

  const closeModalPicker = () => {
    setIsModalPickerOpen(false);
    setModalRow(null);
    setModalInitialCsv(null);
  };


  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "bookStatus", headerName: t("status"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: false },
      {
        field: "expDate",
        headerName: t("expDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "oprCD", headerName: t("oprCD"), editable: false,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      { field: "localSztp", headerName: t("localSztp"), editable: false },
      { field: "isoSztp", headerName: t("isoSztp"), editable: false },
      { field: "bookAmount", headerName: t("quantityRegis"), editable: false },
      { field: "stackingAmount", headerName: t("quantityIssued"), editable: false },
      {
        field: "bookingContainers",
        headerName: t("registedCont"),
        editable: false,
        valueGetter: (params: any) => {
          const containers = params.data?.bookingContainers;
          if (!containers || !Array.isArray(containers) || containers.length === 0) return "";
          return containers
            .map((c: any) => c.assignedCont)
            .filter(Boolean)
            .join(", ");
        },
        cellRenderer: (params: any) => {
          const containers = params.data?.bookingContainers || [];
          const assignedList = (containers || []).map((c: any) => c.assignedCont).filter(Boolean);
          const assignedText = assignedList.length ? assignedList.join(", ") : "";

          // When selectedBookingType is true (global), show link
          if (selectedBookingType) {
            // Use a button / anchor that triggers modal open
            return (
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <a
                  style={{ cursor: "pointer", textDecoration: "underline" }}
                  onClick={() => {
                    // pass row's oprCD, localSztp, bookAmount to modal via modalRow state
                    openAddContModalForRow(params.data);
                  }}
                >
                  THÊM CONT
                </a>
                <span style={{ color: "#444", fontSize: 12 }}>{assignedText}</span>
              </div>
            );
          }

          // otherwise just show assignedText
          return <span>{assignedText}</span>;
        },
      },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "cusName", headerName: t("owner"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
      { field: "shipName", headerName: t("shipName"), editable: false },
      { field: "shipVoy", headerName: t("shipVoy"), editable: false },
      { field: "pol", headerName: t("pol"), editable: false },
      { field: "pod", headerName: t("pod"), editable: false },
      { field: "fpod", headerName: t("fpod"), editable: false },
      { field: "cmdCode", headerName: t("cargo"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "dgCd", headerName: t("dgCD"), editable: false },
      { field: "createdBy", headerName: t("createdBy"), editable: false },
      // { field: "isAssignCntr", headerName: "isAssignCntr", hide: true },
    ],
    [t, itemErrorCellStyle, selectedBookingType]
  );


  useEffect(() => {
    if (filterAction) {
      fetchData(
        selectedFromDate,
        selectedToDate,
        params,
        selectedBookingNo,
        selectedOprCd,
        selectedShipKey,
        selectedLocalSztp,
        selectedPol,
        selectedPod,
        selectedFpod,
        selectedBookingType,
        selectedCusName,
        selectedCargoType
      );

      setFilterAction(false);
    }
  }, [
    filterAction,
    selectedFromDate,
    selectedToDate,
    selectedBookingNo,
    selectedOprCd,
    selectedPol,
    selectedPod,
    selectedFpod,
    selectedBookingType,
    selectedCusName,
    selectedCargoType,
    fetchData,
    params,
    selectedLocalSztp,
    selectedShipKey,
  ]);

  const onCellValueChanged = useCallback(
      (event: CellValueChangedEvent) => {
        const { newValue } = event;
        const id = event.data.id; // Lấy id của dòng
        const itemId = getItemId(event.data);
        const fieldName: any = event.colDef.field; // Tên trường
        validateField(fieldName, newValue, true, fieldName, "string", itemId, mes);
        // Cập nhật mảng changedValues
        setChangedValues((prevChangedValues: any) => {
          if (!id) return prevChangedValues;
  
          const existingItemIndex = prevChangedValues.findIndex(
            (item: any) => item.id === id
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
          // const allCusIDs = rowData
          //   .map((row) => row.localSztp)
          //   .filter((id) => id && id.trim() !== "");
          // const duplicates = allCusIDs.filter(
          //   (id, index) => allCusIDs.indexOf(id) !== index
          // );
          // // Update duplicateCusIDs with only duplicate IDs
          // setDuplicateCusIDs(Array.from(new Set(duplicates)));
  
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

    const validateRowData = useCallback(
        (data: dtoCntrSztpMap): boolean => {
          let isValid = true;
          const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
          const errorMessages: string[] = [];
    
          const requiredFields: Array<{
            field: keyof dtoCntrSztpMap;
            label: string;
          }> = [
              { field: "localSztp", label: t("size") },
              { field: "isoSztp", label: t("isoSize") },
              { field: "szCD", label: t("SZ_CD") },
              { field: "heighCD", label: t("heigh_CD") },
              { field: "cntrType", label: t("cntrType_CD") },
            ];
    
          requiredFields.forEach(({ field, label }) => {
            if (!validateField(label, data[field], true, field, "string", itemId, mes)) {
              isValid = false;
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
      
    const onSave = useCallback(async () => {
        if (editedRows.length > 0) {
          // if (duplicateCusIDs.length > 0) {
          //   showError(mes("error.duplicateIDs"));
          //   return;
          // }
          const updatedRowIds = new Set<string>();
          const newRows = editedRows.filter(
            (row) => !row.id && row.unitKey !== undefined
          );
    
          const updatedRows = editedRows.filter((row) => {
            if (row.id) {
              updatedRowIds.add(row.id);
              return true;
            }
            return false;
          });
    
          try {
            let allRowsToValidate: any[] = [];
    
            if (newRows.length > 0) {
              allRowsToValidate = [...allRowsToValidate, ...newRows];
            }
    
            if (updatedRows.length > 0) {
              allRowsToValidate = [...allRowsToValidate, ...updatedRows];
            }
    
            const invalidRows = allRowsToValidate.filter(
              (row) => !validateRowData(row)
            );
    
            if (invalidRows.length > 0) {
              setRowData((prevRowData) =>
                prevRowData.map((row) =>
                  invalidRows.some(
                    (invalidRow) => getItemId(invalidRow) === getItemId(row)
                  )
                    ? { ...row, isError: true, isSaved: false }
                    : row
                )
              );
    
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
    
              return;
            }
    
            // Xử lý cập nhật các hàng đã có
            if (changedValues.length > 0) {
              await Promise.all(
                changedValues.map(async (row: any) => {
                  const updateData: any = {
                    ...row.data, 
                  };
                  await updateBooking(row.id, updateData);
                })
              );
              showSuccess(
                mes("success.customersUpdated", { count: changedValues.length })
              );
            }
    
            setRowData((prevRowData) =>
              prevRowData.map((row) =>
                editedRows.some(
                  (editedRow) => getItemId(editedRow) === getItemId(row)
                )
                  ? { ...row, isError: false, isSaved: true }
                  : row
              )
            );
            setEditedRows([]);
            // setDuplicateCusIDs([]);
            setChangedValues([]);
            fetchData(
              selectedFromDate,
              selectedToDate,
              params,
              selectedBookingNo,
              selectedOprCd,
              selectedShipKey,
              selectedLocalSztp,
              selectedPol,
              selectedPod,
              selectedFpod,
              selectedBookingType,
              selectedCusName,
              selectedCargoType
            );
            store.dispatch(clearAllItemErrors());
          } catch (error: any) {
            const errorMessage =
              error.response?.data?.message || error.message || "Unknown error";
            showError(mes("error.processingRows", { error: errorMessage }));
          }
        } else {
          showInfo(mes("info.noChanges"));
        }
      }, [
        editedRows,
        mes,
        changedValues,
        validateRowData,
        rowData,
        fetchData,
        params,
        selectedBookingNo,
        selectedBookingType,
        selectedCargoType,
        selectedCusName,
        selectedFpod,
        selectedFromDate,
        selectedLocalSztp,
        selectedOprCd,
        selectedPod,
        selectedPol,
        selectedShipKey,
        selectedToDate,
      ]);

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchData(
          selectedFromDate,
          selectedToDate,
          undefined,
          selectedBookingNo,
          selectedOprCd,
          selectedShipKey,
          selectedLocalSztp,
          selectedPol,
          selectedPod,
          selectedFpod,
          selectedBookingType,
          selectedCusName,
          selectedCargoType
        );
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchData(
        selectedFromDate,
        selectedToDate,
        params,
        selectedBookingNo,
        selectedOprCd,
        selectedShipKey,
        selectedLocalSztp,
        selectedPol,
        selectedPod,
        selectedFpod,
        selectedBookingType,
        selectedCusName,
        selectedCargoType
      );
    },
    []
  );

  const deleteRow = useCallback(async () => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
  
      if (selectedNodes && selectedNodes.length > 0) {
        const selectedData = selectedNodes.map((node) => node.data);
        const remainingRows = [...rowData];
  
        try {
          for (const data of selectedData) {
            if (data.id) {
              // Xóa thông qua API nếu có id
              await deleteBooking(data.id);
              fetchData(
                selectedFromDate,
                selectedToDate,
                undefined,
                selectedBookingNo,
                selectedOprCd,
                selectedShipKey,
                selectedLocalSztp,
                selectedPol,
                selectedPod,
                selectedFpod,
                selectedBookingType,
                selectedCusName,
                selectedCargoType
              );
            }
            // Dù có id hay không, cũng xóa dòng khỏi rowData
            const index = remainingRows.findIndex(
              (row) => row.localSztp === data.localSztp
            );
            if (index !== -1) {
              remainingRows.splice(index, 1);
            }
          }
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter(
              (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
            )
          );
          setRowData(remainingRows);
          showSuccess(mes("success.rowsDeleted"));
        } catch (error: any) {
          showError(
            mes("error.deletingRows", { error: error.response?.data?.message })
          );
        }
      } else {
        showWarning(mes("warning.noRowsSelected"));
      }
    }, [
      rowData,
      mes,
      fetchData,
      selectedBookingNo,
      selectedBookingType,
      selectedCargoType,
      selectedCusName,
      selectedFpod,
      selectedFromDate,
      selectedLocalSztp,
      selectedOprCd,
      selectedPod,
      selectedPol,
      selectedShipKey,
      selectedToDate,
    ]);

  const onSelectionChanged = useCallback(() => {
      // Cập nhật số lượng dòng được chọn
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const segmentOptions = [
    { label: t("query"), value: '1' },
    { label: t("assign"), value: '2' },
    { label: t("notAssign"), value: '3' },
  ];

  return (
    <div className="booking-registration-page">
      <LayoutContent
        layoutType={5}
        option={{
          floatButton: true,
          sizeAdjust: [3, 7]
        }}
        content1={
          <Card
            className="order-info-card"
            title="Thao tác booking"
            headStyle={{
              background:
                "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
              textAlign: "center",
              textTransform: "uppercase",
              fontSize: "16px",
              fontWeight: "bold",
              color: "white", // White text for better contrast
              padding: "12px",
            }}
            bodyStyle={{
              padding: "24px 5px !important",
              overflowY: "auto",
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Segmented
                options={segmentOptions}
                value={activeSegment}
                onChange={(val) => setActiveSegment(val as '1' | '2' | '3')}
                style={{ width: '100%' }}
              />

              {activeSegment === '1' && (
                <FilterBooking
                  setSelectedFromDate={setSelectedFromDate}
                  setSelectedToDate={setSelectedToDate}
                  setSelectedBookingNo={setSelectedBookingNo}
                  setSelectedOprCd={setSelectedOprCd}
                  setSelectedShipKey={setSelectedShipKey}
                  setSelectedLocalSztp={setSelectedLocalSztp}
                  setSelectedPol={setSelectedPol}
                  setSelectedPod={setSelectedPod}
                  setSelectedFpod={setSelectedFpod}
                  setSelectedBookingType={setSelectedBookingType}
                  setSelectedCusName={setSelectedCusName}
                  setSelectedCargoType={setSelectedCargoType}
                  setFilterAction={setFilterAction}
                />
              )}

              {activeSegment === '2' && <AssignBooking />}

              {activeSegment === '3' && <NotAssignBooking />}
            </div>
          </Card>
        }
        content2={
          <div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onQuicksearch={handleQuicksearch}
              gridRef={gridRef}
              maxRowsVisible={13}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                hideAdd: true,
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
              columnFlex={0}
            />

            {modalRow && (
              <ModalContPicker
                open={isModalPickerOpen}
                onClose={closeModalPicker}
                selectedQty={Number(modalRow?.bookAmount ?? 1)}
                selectedOpr={modalRow?.oprCD ?? ""}
                selectedSizeFindCont={modalRow?.localSztp ?? ""}
                selectedBookingNoRow={modalRow?.bookingNo ?? ""}
                initialAssignedCsv={modalInitialCsv}
                onSelectCont={handleModalSelect}
              />
            )}
          </div>
        }
      />
    </div>
  )
};
