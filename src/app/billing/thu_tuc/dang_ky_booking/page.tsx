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


export default function BookingRegistration() {
  const t = useTranslations("BookingRegistration");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedFromDate, setSelectedFromDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [selectedBookingNo, setSelectedBookingNo] = useState("");
  const [selectedOprCd, setSelectedOprCd] = useState("");
  const [selectedShipKey, setSelectedShipKey] = useState("");
  const [selectedPol, setSelectedPol] = useState("");
  const [selectedPod, setSelectedPod] = useState("");
  const [selectedFpod, setSelectedFpod] = useState("");
  const [selectedBookingType, setSelectedBookingType] = useState("");
  const [selectedBookingStatus, setSelectedBookingStatus] = useState<any[]>([]);
  const [activeSegment, setActiveSegment] = useState<'1' | '2' | '3'>('1');

  const fetchData = async (
    fromDate: string,
    toDate: string,
    bookingNo?: string,
    oprCd?: string,
    shipKey?: string,
    pol?: string,
    pod?: string,
    fpod?: string,
    bookingType?: string,
    bookingStatus?: string[],
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getBooking(
        searchFilter,
        fromDate,
        toDate,
        bookingNo,
        oprCd,
        shipKey,
        pol,
        pod,
        fpod,
        bookingType,
        bookingStatus,
      );
      const allData = res.data.data;
      setRowData(allData);
      if (allData.length === 0) {
        showWarning(t("noData"));
      } else {
        showSuccess(t("success"));
      }
    } catch (error: any) {
      showError(error.message);
    }
  };

  useEffect(() => {
    fetchData(
      selectedFromDate,
      selectedToDate,
      selectedBookingNo,
      selectedOprCd,
      selectedShipKey,
      selectedPol,
      selectedPod,
      selectedFpod,
      selectedBookingType,
      selectedBookingStatus
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "status", headerName: t("status"), editable: false },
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
      { field: "oprCd", headerName: t("oprCd"), editable: false },
      { field: "localSztp", headerName: t("localSztp"), editable: false },
      { field: "isoSztp", headerName: t("isoSztp"), editable: false },
      { field: "quantityRegis", headerName: t("quantityRegis"), editable: false },
      { field: "quantityIssued", headerName: t("quantityIssued"), editable: false },
      { field: "registedCont", headerName: t("registedCont"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "owner", headerName: t("owner"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
      { field: "shipName", headerName: t("shipName"), editable: false },
      { field: "shipVoy", headerName: t("shipVoy"), editable: false },
      { field: "pol", headerName: t("pol"), editable: false },
      { field: "pod", headerName: t("pod"), editable: false },
      { field: "fpod", headerName: t("fpod"), editable: false },
      { field: "cargo", headerName: t("cargo"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "dgCD", headerName: t("dgCD"), editable: false },
      { field: "createdBy", headerName: t("createdBy"), editable: false },
    ],
    [t]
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
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Segmented
                options={segmentOptions}
                value={activeSegment}
                onChange={(val) => setActiveSegment(val as '1' | '2' | '3')}
              />

              {/* Nội dung tương ứng với segment */}
              {activeSegment === '1' && (
                <FilterBooking
                  setSelectedFromDate={setSelectedFromDate}
                  setSelectedToDate={setSelectedToDate}
                  setSelectedBookingNo={setSelectedBookingNo}
                  setSelectedOprCd={setSelectedOprCd}
                  setSelectedShipKey={setSelectedShipKey}
                  setSelectedPol={setSelectedPol}
                  setSelectedPod={setSelectedPod}
                  setSelectedFpod={setSelectedFpod}
                  setSelectedBookingType={setSelectedBookingType}
                  setSelectedBookingStatus={setSelectedBookingStatus}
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
