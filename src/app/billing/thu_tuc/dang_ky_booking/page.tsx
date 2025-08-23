/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import "./index.scss";
import { useTranslations } from 'next-intl';
import LayoutContent from '@/components/layoutContent';
import { Card, Segmented } from 'antd';
import { AgGridReact } from '@ag-grid-community/react';
import { showError, showSuccess, showWarning } from '@/hooks/useNotification';
import AgGridComponent from '@/components/basicUI/cTableAG';
import { ColDef } from '@ag-grid-community/core';
import FilterBooking from './filter';
import AssignBooking from './assign';
import NotAssignBooking from './notAssign';
import { getBooking } from '@/services/billing/apti';
import dayjs from 'dayjs';
import { getItemId, useHasItemFieldError, useItemErrorCellStyle } from '@/utils/client/validationHelpers';
import { selectAllItemErrors } from '@/lib/store/slices/validationErrorsSlice';
import { useSelector } from 'react-redux';
import { FilterOperationType } from '@chax-at/prisma-filter-common';
import { buildQuicksearchParams } from '@/utils/client/buildQuicksearchParams/buildQuicksearchParams';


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
    [t, itemErrorCellStyle]
  );

  console.log("selectedOprCd:", selectedOprCd);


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
              // onCellValueChanged={onCellValueChanged}
              onQuicksearch={handleQuicksearch}
              gridRef={gridRef}
              maxRowsVisible={13}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
            // columnFlex={1}
            />
          </div>
        }
      />
    </div>
  )
};
