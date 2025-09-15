
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  showError,
} from "@/hooks/useNotification";
import {
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  dtoCustomer,
} from "@/model/ca/danh_muc_chung/customer";
import { getInvoiceIssuanceDetail } from "@/services/billing/apti";
import {
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Checkbox } from "antd";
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
  serviceOrderList: string[];
}

const ServiceOrderDetail: React.FC<Props> = ({ serviceOrderList }) => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoCustomer[]>([]);
  const [loading, setLoading] = useState(false); 
  const t = useTranslations("ServiceOrder");
  const gridRef = useRef<AgGridReact>(null);
  // const [rowSelected, setRowSelected] = useState<number>(0);
  const mes = useTranslations("HandleNotion");
  // const [columnFlex, setColumnFlex] = useState(0);

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  const fetchData = useCallback(
    async (
      serviceOrder: string[],
    ) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        const res = await getInvoiceIssuanceDetail(searchFilter, serviceOrder);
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

  useEffect(() => {
    fetchData(serviceOrderList);
  }, [serviceOrderList]);


  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);



  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        // headerName: t("isOpr"),
        editable: false,
        headerCheckboxSelection: true,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("", e.target.checked); // Update cell value
            }}
          />
        ),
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
        field: "emailDD",
        headerName: t("emailDD"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "total",
        headerName: t("total"),
        editable: true,
      },
      {
        field: "createdBy",
        headerName: t("createdBy"),
        editable: true,
      },
    ],
    [t, itemErrorCellStyle]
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
              gap: "6px",
              alignItems: "center",
              flexGrow: 1,
            }}
          >
            <Cbutton> 
              <IoCalculatorOutline  size={20} /> 
              {t("orderTransfer")}
            </Cbutton>
          </div>
        ),
      };

  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        // onSelectionChanged={onSelectionChanged}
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
          // rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
          buttonProps
        }}
      />
    </>
  );
};


export default ServiceOrderDetail;
