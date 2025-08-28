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
// import { dtoCntrSztpMap } from '@/model/ca/container/cntrSztpMap';
import { store } from '@/lib/store';
import ModalContPicker from './chooseContModal';
import { ContainerItem } from '@/model/billing/booking';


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
          showSuccess(mes("success.successLoaded"));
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

  // handleModalSelect: nhận từ ModalContPicker và cập nhật rowData / changedValues / editedRows
  const handleModalSelect = useCallback(
    (changedConts: ContainerItem[]) => {
      if (!modalRow) return;
      const rowId = modalRow.id;
  
      const origBooking: any[] = Array.isArray(modalRow.bookingContainers) ? [...modalRow.bookingContainers] : [];
  
      // build map by assignedCont (or prefer cntrDetailId if bạn muốn)
      const map = new Map<string, any>();
      origBooking.forEach((b) => {
        const key = String(b.assignedCont ?? b.cntrNo ?? "");
        if (key) map.set(key, { ...b });
      });
  
      (changedConts || []).forEach((ch) => {
        const key = String(ch.assignedCont ?? "");
        if (!key) return;
  
        if (ch.isAddCont) {
          if (map.has(key)) {
            const existing = map.get(key);
            map.set(key, { ...existing, isAddCont: true, cntrDetailId: ch.cntrDetailId ?? existing.cntrDetailId });
          } else {
            map.set(key, { cntrDetailId: ch.cntrDetailId ?? null, assignedCont: ch.assignedCont, isAddCont: true });
          }
        } else {
          // remove from UI list
          if (map.has(key)) map.delete(key);
        }
      });
  
      // Rebuild array: preserve original order, then append new ones
      const mergedArr: any[] = [];
      const seen = new Set<string>();
      origBooking.forEach((b) => {
        const k = String(b.assignedCont ?? b.cntrNo ?? "");
        if (k && map.has(k)) {
          mergedArr.push(map.get(k));
          seen.add(k);
          map.delete(k);
        }
      });
  
      // append remaining (newly added) -- use Array.from to avoid TS iterator error
      Array.from(map.values()).forEach((v) => {
        const k = String(v.assignedCont ?? "");
        if (!seen.has(k)) {
          mergedArr.push(v);
          seen.add(k);
        }
      });
  
      // update UI state
      setRowData((prev) =>
        prev.map((r) => (r.id !== rowId ? r : { ...r, bookingContainers: mergedArr }))
      );
  
      // mark changedValues for save
      setChangedValues((prev: any[]) => {
        const idx = prev.findIndex((p) => p.id === rowId);
        const entry = { id: rowId, data: { bookingContainers: mergedArr } };
        if (idx > -1) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], data: { ...copy[idx].data, bookingContainers: mergedArr } };
          return copy;
        }
        return [...prev, entry];
      });
  
      // update editedRows
      setEditedRows((prev) => {
        const filtered = prev.filter((r) => getItemId(r) !== getItemId(modalRow));
        return [...filtered, { ...modalRow, bookingContainers: mergedArr }];
      });
  
      // update localStorage/modalInitialCsv if needed
      const assignedCsv = mergedArr.map((b: any) => String(b.assignedCont ?? b.cntrNo ?? "")).filter(Boolean).join(",");
      if (assignedCsv) {
        localStorage.setItem("assignedCont", assignedCsv);
      } else {
        localStorage.removeItem("assignedCont");
      }
  
      closeModalPicker();
    },
    [modalRow]
  );
  
  
  

  const closeModalPicker = () => {
    setIsModalPickerOpen(false);
    setModalRow(null);
    setModalInitialCsv(null);
  };


  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "bookStatus", headerName: t("status"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      {
        field: "expDate",
        headerName: t("expDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "oprCD", headerName: t("oprCD"), editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      { field: "localSztp", headerName: t("localSztp"), editable: true },
      { field: "isoSztp", headerName: t("isoSztp"), editable: true },
      { field: "bookAmount", headerName: t("quantityRegis"), editable: true },
      { field: "stackingAmount", headerName: t("quantityIssued"), editable: false },
      {
        field: "bookingContainers",
        headerName: t("registedCont"),
        editable: true,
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
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cusName", headerName: t("owner"), editable: false },
      { field: "note", headerName: t("note"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "shipVoy", headerName: t("shipVoy"), editable: true },
      { field: "pol", headerName: t("pol"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      { field: "cmdCode", headerName: t("cargo"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "dgCd", headerName: t("dgCD"), editable: true },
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

    const onSave = useCallback(async () => {
      if (editedRows.length > 0) {
        try {
          if (changedValues.length > 0) {
            await Promise.all(
              changedValues.map(async (row: any) => {
                // Lấy dữ liệu gốc hiện tại từ rowData (nếu có) và merge với phần changed
                const original = rowData.find((r) => r.id === row.id) || {};
                const merged = { ...original, ...(row.data || {}) };
    
                // Chuẩn hóa bookingContainers từ merged
                const bookingContainers = (merged.bookingContainers || []).map((b: any) => ({
                  cntrDetailId: typeof b.cntrDetailId === "number" ? b.cntrDetailId : Number(b.cntrDetailId) || b.cntrDetailId,
                  assignedCont: b.assignedCont ?? b.cntrNo ?? "",
                  isAddCont: b.isAddCont,
                }));
    
                // chuẩn hóa expDate -> ISO nếu có
                let expDateIso: string | null = null;
                if (merged.expDate) {
                  const d = new Date(merged.expDate);
                  if (!Number.isNaN(d.getTime())) expDateIso = d.toISOString();
                }
    
                // Build payload theo yêu cầu
                const payload: any = {
                  bookingNo: merged.bookingNo ?? "",
                  bookingContainers,
                  expDate: expDateIso,
                  oprCD: merged.oprCD ?? "",
                  localSztp: merged.localSztp ?? "",
                  isoSztp: merged.isoSztp ?? "",
                  bookAmount: Number(merged.bookAmount) || 0,
                  cargoType: merged.cargoType ?? "",
                  shipName: merged.shipName ?? merged.vesselName ?? "",
                  note: merged.note ?? "",
                  vesselName: merged.vesselName ?? "",
                  shipVoy: merged.shipVoy ?? "",
                  pol: merged.pol ?? "",
                  pod: merged.pod ?? "",
                  fpod: merged.fpod ?? "",
                  cmdCD: merged.cmdCode ?? merged.cmdCD ?? "",
                  temperature: merged.temperature ?? "",
                  dgCD: merged.dgCd ?? merged.dgCD ?? "",
                };
    
                // Gọi API update với payload đã format
                await updateBooking(row.id, payload);
              })
            );
    
            showSuccess(mes("success.customersUpdated", { count: changedValues.length }));
          }
    
          // Sau khi save: cập nhật trạng thái UI giống trước
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some((editedRow) => getItemId(editedRow) === getItemId(row))
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
          setEditedRows([]);
          setChangedValues([]);
          await fetchData(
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
          const errorMessage = error.response?.data?.message || error.message || "Unknown error";
          showError(mes("save.error", { error: errorMessage }));
        }
      } else {
        showInfo(mes("info.noChanges"));
      }
    }, [
      editedRows,
      mes,
      changedValues,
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
      rowData,
    ]);
    
      const deleteRow = useCallback(async () => {
        const selectedNodes = gridRef.current?.api.getSelectedNodes();
    
        if (selectedNodes && selectedNodes.length > 0) {
          const selectedData = selectedNodes.map((node) => node.data);
          const remainingRows = [...rowData];
    
          try {
            for (const data of selectedData) {
              if (data.id) {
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
            showSuccess(mes("success.dataDeleted"));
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
