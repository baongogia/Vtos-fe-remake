/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError } from "@/hooks/useNotification";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { getInvoiceIssuance } from "@/services/billing/api";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Checkbox } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoCalculatorOutline } from "react-icons/io5";
import { useSelector } from "react-redux";

interface Props {
  filter: any;
  filterAction: boolean;
  serviceOrderList: string[]; // list of selected ids
  onServiceOrderListChange?: (list: string[]) => void; // callback to update parent
}

const ContainerList: React.FC<Props> = ({
  filter,
  filterAction,
  serviceOrderList,
  onServiceOrderListChange,
}) => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const t = useTranslations("ServiceOrder");
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const fetchData = useCallback(
    async (
      fromDate: string,
      toDate: string,
      invDate: string,
      invType?: string,
      moneyType?: string,
      paymentMethod?: string,
      paymentObject?: string,
      paymentType?: string,
      remark?: string,
      createdBy?: string
    ) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        if (invType)
          searchFilter.push({
            key: "invType",
            type: FilterOperationType.IContains,
            value: invType,
          });
        if (moneyType)
          searchFilter.push({
            key: "moneyType",
            type: FilterOperationType.IContains,
            value: moneyType,
          });
        if (paymentMethod)
          searchFilter.push({
            key: "paymentMethod",
            type: FilterOperationType.IContains,
            value: paymentMethod,
          });
        if (paymentObject)
          searchFilter.push({
            key: "paymentObject",
            type: FilterOperationType.IContains,
            value: paymentObject,
          });
        if (paymentType)
          searchFilter.push({
            key: "paymentType",
            type: FilterOperationType.IContains,
            value: paymentType,
          });
        if (remark)
          searchFilter.push({
            key: "remark",
            type: FilterOperationType.IContains,
            value: remark,
          });
        if (createdBy)
          searchFilter.push({
            key: "createdBy",
            type: FilterOperationType.IContains,
            value: createdBy,
          });

        const res = await getInvoiceIssuance(
          searchFilter,
          fromDate,
          toDate,
          invDate
        );
        const allData = res.data.data; // Retrieve all data
        setRowData(allData);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        showError(mes("error.serverInfor"));
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );

  const fetchDataFilter = useCallback(() => {
    const toUtcStartOfDay = (d: dayjs.Dayjs) =>
      new Date(
        Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)
      ).toISOString();
    const fromDate = filter.filterDateRange[0]
      ? toUtcStartOfDay(filter.filterDateRange[0])
      : "";
    const toDate = filter.filterDateRange[1]
      ? toUtcStartOfDay(filter.filterDateRange[1])
      : "";
    const invDate = String(dayjs(filter.invDate).toISOString()) ?? undefined;

    fetchData(
      fromDate,
      toDate,
      invDate,
      filter.invType || undefined,
      filter.moneyType || undefined,
      filter.paymentMethod || undefined,
      filter.paymentObject || undefined,
      filter.paymentType || undefined,
      filter.remark || undefined,
      filter.createdBy || undefined
    );
  }, [filter, fetchData]);

  useEffect(() => {
    if (filterAction) {
      fetchDataFilter();
    }
  }, [filterAction, filter]);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);

  // --- NEW: handle adding/removing id to serviceOrderList ---
  const handleRowCheckboxChange = useCallback(
    (rowDataItem: any, checked: boolean) => {
      if (!onServiceOrderListChange) return;
      const id = String(getItemId(rowDataItem) ?? "");
      if (!id) return;
      const current = Array.isArray(serviceOrderList) ? serviceOrderList : [];
      let next = [...current];
      if (checked) {
        if (!next.includes(id)) next.push(id);
      } else {
        next = next.filter((x) => x !== id);
      }
      onServiceOrderListChange(next);
    },
    [serviceOrderList, onServiceOrderListChange]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        // first column: custom checkbox per row
        editable: false,
        headerCheckboxSelection: true, // header select-all not implemented here
        cellRendererFramework: (params: any) => {
          const id = String(getItemId(params.data) ?? "");
          const checked = !!(
            serviceOrderList &&
            id &&
            serviceOrderList.includes(id)
          );
          return (
            <Checkbox
              checked={checked}
              onChange={(e) => {
                handleRowCheckboxChange(params.data, e.target.checked);
              }}
            />
          );
        },
        width: 60,
      },
      {
        field: "phieuTinhCuocNo",
        headerName: t("fareNote"),
        editable: false,
      },
      {
        field: "ngayLapPhieu",
        headerName: t("ngayLapPhieu"),
        editable: false,
      },
      {
        field: "orderNo",
        headerName: t("orderNo"),
        editable: true,
      },
      {
        field: "paymentObjectCd",
        headerName: t("paymentObjectCd"),
        editable: true,
      },
      {
        field: "paymentObjectName",
        headerName: t("paymentObjectName"),
        editable: true,
      },
      {
        field: "paymentMethod",
        headerName: t("paymentMethod"),
        editable: true,
      },
      {
        field: "amount",
        headerName: t("amount"),
        editable: true,
      },
      {
        field: "taxAmount",
        headerName: t("taxAmount"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "total",
        headerName: t("totalAmount"),
        editable: true,
      },
      {
        field: "currency",
        headerName: t("currency"),
        editable: true,
      },
      {
        field: "createdBy",
        headerName: t("createdBy"),
        editable: true,
      },
    ],
    [t, itemErrorCellStyle, serviceOrderList, handleRowCheckboxChange]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  const buttonProps = {
    return: (
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          gap: "12px",
          alignItems: "center",
          flexGrow: 1,
        }}
      >
        <Cbutton disabled>
          <IoCalculatorOutline size={20} />
          {t("issuePaperInvoice")}
        </Cbutton>
        <Cbutton>
          <IoCalculatorOutline size={20} />
          {t("issueElectronicInvoice")}
        </Cbutton>
        <Cbutton>
          <IoCalculatorOutline size={20} />
          {t("printChargeSlip")}
        </Cbutton>
        <Button
          className="btn-add"
          style={{
            color: "#265b8e",
            border: "1px solid #265b8e",
            backgroundColor: "white",
            height: "36px",
            borderRadius: "4px",
            fontWeight: "bold",
          }}
        >
          <IoCalculatorOutline size={20} />
          {t("viewDraftInvoice")}
        </Button>
      </div>
    ),
  };

  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={13}
        loading={loading}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          hideDelete: true,
          hideSave: true,
          hideDivider: true,
          showAddRowsModal: true,
          modalInitialCount: 1,
          buttonProps,
        }}
      />
    </>
  );
};

export default ContainerList;
