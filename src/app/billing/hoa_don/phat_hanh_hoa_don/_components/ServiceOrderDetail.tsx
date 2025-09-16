
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  showError,
} from "@/hooks/useNotification";
import {
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { getInvoiceIssuanceDetail } from "@/services/billing/apti";
import {
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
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
import { useSelector } from "react-redux";

interface Props {
  serviceOrderList: string[];
}

const ServiceOrderDetail: React.FC<Props> = ({ serviceOrderList }) => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  // const [loading, setLoading] = useState(false); 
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
        // setLoading(true);
        const searchFilter: any = [];
        const res = await getInvoiceIssuanceDetail(searchFilter, serviceOrder);
        const allData = res.data.data; // Retrieve all data
        setRowData(allData);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        showError(mes("error.serverInfor"));
      } finally {
        // setLoading(false);
      }
    },
    [mes]
  );

   const fetchDataFilter = useCallback(() => {
    fetchData(serviceOrderList);
    }, [fetchData, serviceOrderList]);

  useEffect(() => {
    fetchDataFilter();
  }, [fetchDataFilter]);


  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);



  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "phieuTinhCuocNo",
        headerName: t("fareNote"),
        editable: false,
      },
      {
        field: "tariffCD",
        headerName: t("tariffCD"),
        editable: false,
      },
      {
        field: "description",
        headerName: t("description"),
        editable: false,
      },
      {
        field: "measurementUnit",
        headerName: t("measurementUnit"),
        editable: true,
      },
      {
        field: "cargoType",
        headerName: t("cargoType"),
        editable: true,
      },
      {
        field: "localSztp",
        headerName: t("localSztp"),
        editable: true,
      },
      {
        field: "fe",
        headerName: t("fe"),
        editable: true,
      },
      {
        field: "isLocal",
        headerName: t("domesticForeign"),
        editable: true,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "unitPrice",
        headerName: t("unitPrice"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "discountPercent",
        headerName: t("discountPercent"),
        editable: true,
      },
      {
        field: "discountUnitPrice",
        headerName: t("discountUnitPrice"),
        editable: true,
      },
      {
        field: "unitPriceAfterDiscount",
        headerName: t("unitPriceAfterDiscount"),
        editable: true,
      },
      {
        field: "amount",
        headerName: t("amount"),
        editable: true,
      },
      {
        field: "vat",
        headerName: t("vat"),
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
        field: "totalAmount",
        headerName: t("totalAmount"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "note",
        headerName: t("note"),
        editable: true,
      },
      {
        field: "detail",
        headerName: t("detail"),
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

  // const buttonProps = {
  //       return: (
  //         <div
  //           style={{
  //             display: "flex",
  //             justifyContent: "flex-start",
  //             gap: "6px",
  //             alignItems: "center",
  //             flexGrow: 1,
  //           }}
  //         >
  //           <Cbutton> 
  //             <IoCalculatorOutline  size={20} /> 
  //             {t("orderTransfer")}
  //           </Cbutton>
  //         </div>
  //       ),
  //     };

  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        // onSelectionChanged={onSelectionChanged}
        maxRowsVisible={13}
        // loading={loading}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={false}
      />
    </>
  );
};


export default ServiceOrderDetail;
