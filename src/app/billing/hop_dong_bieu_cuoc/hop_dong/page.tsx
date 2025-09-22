/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { TariffDiscountModel } from "@/model/billing/TariffDiscount";
import {
  cntrClassOptionsFull,
  hangNoiNgoaiOptions,
} from "@/model/enumDropdown";
import { deleteHopDong, getHopDong, saveHopDong } from "@/services/billing/api";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import usePasteHandler from "../../../../utils/client/usePasteHandler";
import Filter from "./Filter";
import "./index.scss";
import { FilterRef, FormValues } from "./indexProp";
type TTariffDiscountModel = TariffDiscountModel & {
  unitKey?: string;
};
export default function HopDongPage() {
  const filterRef = useRef<FilterRef>(null);
  const [rowData, setRowData] = useState<TTariffDiscountModel[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("mauBieuCuoc");
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<FormValues>({
    template: "",
    dateRange: null,
    endDate: null,
    nickName: "",
    operationCode: "",
    payer: "",
    paymentType: "",
    refRmk: "",
    lane: "",
    startDate: null,
  });
  const [tariffCodeOptions, setTariffCodeOptions] = useState<
    { label: string; value: string; description?: string }[]
  >([]);
  useEffect(() => {
    const filterData = filterRef.current?.getFormValues();
    setForm(filterData);
  }, [filterRef]);
  // State for form fields

  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [isAddingRows, setIsAddingRows] = useState<boolean>(false);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [allJobTypeOptions, setAllJobTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương thức giao nhận
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Loại hình
  const [deliveryMode, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setMethodOptions,
          setTransitModeOptions,
          setDeliveryModeOptions,
          setAllJobTypeOptions,
        },
        offsetRef,
        {
          cargo: true,
          method: true,
          transit: true,
          deliveryMode: true,
          allJobType: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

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

  // Replace API call with sample data
  const fetchDataCus = async (
    currentPage: number,
    pageSize: number,
    form: FormValues,
    params?: string
  ) => {
    setLoading(true);
    console.log("params in form", form);

    let offset = currentPage - 1;
    if (offset <= 0) {
      offset = 0;
    } else {
      offset = (currentPage - 1) * pageSize;
    }
    try {
      const searchFilter: any = [
        { key: "limit", type: "=", value: pageSize },
        { key: "offset", type: "=", value: offset },
      ];
      const res = await getHopDong(
        searchFilter,
        {
          nickName: form?.nickName || "",
          operationCode: form?.operationCode || "",
          payer: form?.payer || "",
          applyDate:
            form.dateRange && form.dateRange[0]
              ? form.dateRange[0].toISOString()
              : null,
          expireDate:
            form.dateRange && form.dateRange[1]
              ? form.dateRange[1].toISOString()
              : null,
          paymentType: form?.paymentType || "",
          refRmk: form?.refRmk || "",
          lane: form?.lane || "",
        },
        params
      );
      const allData = res.data.data;
      setTotal(res.data.count);
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };
  const onFinish = (values: FormValues) => {
    fetchDataCus(currentPage, pageSize, values, params);
  };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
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
    (data: TTariffDiscountModel): boolean => {
      // Bỏ qua kiểm tra trong lần tải ban đầu hoặc khi đang thêm dòng
      if (isInitialLoad || isAddingRows) {
        return true;
      }

      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof TTariffDiscountModel;
        label: string;
      }> = [
        { field: "tariffCode", label: t("maBieuCuoc") },
        { field: "ixcd", label: t("huongCont") },
        { field: "cargoType", label: t("loaiHang") },
        { field: "jobKind", label: t("loaiCV") },
        { field: "dmethodCd", label: t("ptgn") },
        { field: "transitCd", label: t("loaiHinh") },
        { field: "isLocal", label: t("noiNgoai") },
        { field: "cntrJobType", label: t("phuongAn") },
        { field: "vat", label: t("vat") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t, mes, isInitialLoad, isAddingRows]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  const columnDefs: ColDef<TTariffDiscountModel>[] = useMemo(
    () =>
      [
        {
          field: "tariffCode",
          headerClass: "header-with-asterisk",
          headerName: t("maBieuCuoc"),
          editable: true,
          typeColumn: "Select",
          selectOptions: tariffCodeOptions,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "tariffCode", params);
          },
        },
        {
          field: "trfStdDesc",
          headerClass: "header-with-asterisk",
          headerName: t("dienGiai"),
          editable: true,
          valueGetter: (params: any) => {
            const opt = tariffCodeOptions.find(
              (o) => o.value === params.data?.tariffCode
            );
            return (
              opt?.description ??
              (params.data.tariffCode ? params.data.trfStdDesc : null)
            );
          },
        },
        {
          field: "ixcd",
          headerClass: "header-with-asterisk",
          headerName: t("huongCont"),
          editable: true,
          typeColumn: "Select",
          selectOptions: cntrClassOptionsFull,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "ixcd", params);
          },
        },
        {
          field: "cargoType",
          headerClass: "header-with-asterisk",
          headerName: t("loaiHang"),
          editable: true,
          typeColumn: "Select",
          selectOptions: cargoOptions,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cargoType", params);
          },
        },
        {
          field: "jobKind",
          headerClass: "header-with-asterisk",
          headerName: t("loaiCV"),
          editable: true,
          typeColumn: "Select",
          selectOptions: allJobTypeOptions,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "jobKind", params);
          },
        },
        {
          field: "cntrJobType",
          headerClass: "header-with-asterisk",
          headerName: t("phuongAn"),
          editable: true,
          typeColumn: "Select",
          selectOptions: deliveryMode,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cntrJobType", params);
          },
        },
        {
          field: "dmethodCd",
          headerClass: "header-with-asterisk",
          headerName: t("ptgn"),
          editable: true,
          typeColumn: "Select",
          selectOptions: methodOptions,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "dmethodCd", params);
          },
        },
        {
          field: "transitCd",
          headerClass: "header-with-asterisk",
          headerName: t("loaiHinh"),
          editable: true,
          typeColumn: "Select",
          selectOptions: transitMode,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "transitCd", params);
          },
        },
        {
          field: "isLocal",
          headerClass: "header-with-asterisk",
          headerName: t("noiNgoai"),
          editable: true,
          typeColumn: "Select",
          selectOptions: hangNoiNgoaiOptions,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isLocal", params);
          },
        },
        {
          field: "currencyId",
          headerClass: "header-with-asterisk",
          headerName: t("loaiTien"),
          editable: true,
          cellEditor: "agSelectCellEditor",
          cellEditorParams: {
            values: [
              t("loaiTienOptions.vnd"),
              t("loaiTienOptions.usd"),
              t("loaiTienOptions.eur"),
            ],
          },
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "currencyId", params);
          },
        },
        {
          field: "amtF20",
          headerClass: "header-with-asterisk",
          headerName: t("tien20Full"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "f20", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtF40",
          headerClass: "header-with-asterisk",
          headerName: t("tien40Full"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "f40", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtF45",
          headerClass: "header-with-asterisk",
          headerName: t("tien45Full"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "f45", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtE20",
          headerClass: "header-with-asterisk",
          headerName: t("tien20Empty"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "e20", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtE40",
          headerClass: "header-with-asterisk",
          headerName: t("tien40Empty"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "e40", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtE45",
          headerClass: "header-with-asterisk",
          headerName: t("tien45Empty"),
          editable: true,
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "e45", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "amtNcntr",
          headerName: t("tienNonCont"),
          editable: true,
          headerClass: "header-with-asterisk",
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "amtNcntr", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return new Intl.NumberFormat("vi-VN").format(params.value);
            }
            return "";
          },
        },
        {
          field: "includeVat",
          headerClass: "header-with-asterisk",
          headerName: t("baoGomThue"),
          editable: true,
          cellStyle: { display: "flex", justifyContent: "center" },
          cellEditor: "agCheckboxCellEditor",
          cellRenderer: "agCheckboxCellRenderer",
        },
        {
          field: "vat",
          headerName: t("vat"),
          editable: true,
          headerClass: "header-with-asterisk",
          typeColumn: "Number",
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "vat", params);
          },
          valueFormatter: (params) => {
            if (params.value) {
              return `${params.value}%`;
            }
            return "";
          },
        },
      ] as ColDef<TTariffDiscountModel>[],
    [
      t,
      cntrClassOptionsFull,
      cargoOptions,
      allJobTypeOptions,
      deliveryMode,
      methodOptions,
      transitMode,
      hangNoiNgoaiOptions,
      itemErrorCellStyle,
    ]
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
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      if (fieldName === "tariffCode") {
        const selected = tariffCodeOptions.find((o) => o.value === newValue);
        setRowData((prev) =>
          prev.map((row) =>
            getItemId(row) === itemId
              ? { ...row, tariffName: selected?.description || "" }
              : row
          )
        );
      }
    },
    [rowData, mes, validateField, tariffCodeOptions]
  );

  // !! Step 7
  const { handleFillChanges: fillChangesHandler } = usePasteHandler(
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
    },
    gridRef,
    () => {}
  );

  // !! Step 8
  const onSave = useCallback(async () => {
    const filterData = filterRef.current?.getFormValues();
    console.log("rowData before save", rowData);

    if (filterData) {
      const mappedData = {
        nickName: filterData.nickName || "",
        operationCode: filterData.operationCode || "",
        payer: filterData.payer || "",
        applyDate: filterData.dateRange
          ? filterData.dateRange[0].toISOString()
          : "",
        expireDate: filterData.dateRange
          ? filterData.dateRange[1].toISOString()
          : "",
        paymentType: filterData.paymentType || "",
        refRmk: filterData.refRmk || "",
        lane: filterData.lane || "",
        // terminalCode: "",
      };
      //map vào row
      const updatedRowData = rowData.map((row) => ({
        ...row,
        ...mappedData,
      }));

      try {
        await saveHopDong(updatedRowData);
        fetchDataCus(1, defaultPageSize, form, undefined);
        setCurrentPage(1);
        setPageSize(defaultPageSize);
        setParams(undefined);
        store.dispatch(clearAllItemErrors());
        showSuccess(mes("success.dataSaved"));
        filterRef.current?.refetch();
      } catch (error: any) {
        console.log("Error saving data:", error);
        showWarning(error.response?.data?.message || mes("error.serverInfor"));
      }
    }
  }, [rowData]);

  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      const form = filterRef.current?.getFormValues();
      if (!form?.template && (!form?.startDate || !form?.endDate)) {
        showWarning(
          `${t("ngayBatDau")} / ${t("ngayKetThuc")} ${t("required")}`
        );
        return;
      }
      if (count > 0) {
        setIsAddingRows(true);
        setIsInitialLoad(false);

        const newRows: TTariffDiscountModel[] = Array.from(
          { length: count },
          (_, i) => ({
            unitKey: `${Date.now()}_${i}`,
            operationCode: "",
            lane: "",
            payerType: "",
            payer: "",
            applyDate: "",
            tariffCode: "",
            ixcd: "",
            cargoType: "",
            dmethodCd: "",
            cntrJobType: "",
            jobKind: "",
            currencyId: "",
            amtF20: 0,
            amtE20: 0,
            amtF40: 0,
            amtE40: 0,
            amtF45: 0,
            amtE45: 0,
            amtNcntr: 0,
            fixRate: "",
            expireDate: "",
            refRmk: "",
            isLocal: "",
            nickName: "",
            equType: "",
            trfStdDesc: "",
            paymentType: "",
            vat: 0,
            includeVat: false,
            transitCd: "",
            terminalCode: "",
          })
        );

        setRowData((prev) => [...newRows, ...prev]);

        // Hiển thị thông báo thành công
        showSuccess(mes("success.rowsAdded", { count }));

        // Đặt lại trạng thái sau khi hoàn tất
        setTimeout(() => {
          setIsAddingRows(false);
        }, 1000);
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, t]
  );

  // !! Step 11
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingDisplayRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteHopDong(data.id);
          }

          // Remove from rowData
          const rowDataIndex = remainingDisplayRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (rowDataIndex !== -1) {
            remainingDisplayRows.splice(rowDataIndex, 1);
          }
        }
        setRowData(remainingDisplayRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number
    ) => {
      const form = filterRef.current?.getFormValues();
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(1, paginationSize, form, undefined);
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus(1, paginationSize, form, params);
    },
    []
  );

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Filter
              ref={filterRef}
              onFinish={onFinish}
              onValueData={(tariffCodeOptions) => {
                setTariffCodeOptions(tariffCodeOptions);
              }}
              onReset={() => {
                setRowData([]);
                setCurrentPage(1);
                setTotal(0);
              }}
            />
          </>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onQuicksearch={handleQuicksearch}
              onFillChanges={fillChangesHandler}
              gridRef={gridRef}
              maxRowsVisible={11.5}
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
                fetchDataCus(currentPage, pageSize, form, params);
              }}
              showSearch={true}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                onDelete: deleteRow,
                onModalOk: handleModalOk,
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
}
