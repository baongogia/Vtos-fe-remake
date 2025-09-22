/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { useTranslations } from "next-intl";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "../../../../utils/client/usePasteHandler";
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
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import Cselect from "@/components/basicUI/Cselect";
import { Button, Col, Row, Form } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import "./index.scss";
import {
  getDropdownTariffCodes,
  getTemplateHopDong,
  getHopDong,
  saveHopDong,
  deleteHopDong,
} from "@/services/billing/api";
import { TariffDiscountModel } from "@/model/billing/TariffDiscount";
import { dtoTemplateHopDong } from "@/model/billing/TemplateHopDong";
interface FormValues {
  template: string;
  startDate: dayjs.Dayjs | null;
  endDate: dayjs.Dayjs | null;
  reference: string;
}
type TTariffDiscountModel = TariffDiscountModel & {
  unitKey?: string;
};
export default function HopDongPage() {
  const [rowData, setRowData] = useState<TTariffDiscountModel[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [editedRows, setEditedRows] = useState<TTariffDiscountModel[]>([]);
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
  const [form] = Form.useForm();
  const [params, setParams] = useState<string | undefined>(undefined);
  const [operationOptions, setOperationOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [payerOptions, setPayerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [paymentTypeOptions, setPaymentTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [laneOptions, setLaneOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [cntrClassOptions] = useState([
    { value: "*", label: "*" },
    { value: "1", label: "Import" },
    { value: "2", label: "Import Storage " },
    { value: "3", label: "Export" },
    { value: "4", label: "Export Storage" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: mes("domestic") },
    { value: "F", label: mes("foreign") },
  ]);
  // State for form fields
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [operationCode, setOperationCode] = useState<string>("");
  const [payer, setPayer] = useState<string>("");
  const [paymentType, setPaymentType] = useState<string>("");
  const [nickName, setNickName] = useState<string>("");
  const [lane, setLane] = useState<string>("");
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);
  const [refRmk, setRefRmk] = useState<string>("");
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [isAddingRows, setIsAddingRows] = useState<boolean>(false);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [templateOptions, setTemplateOptions] = useState<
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
  const [tariffCodeOptions, setTariffCodeOptions] = useState<
    { label: string; value: string; description?: string }[]
  >([]);
  const [templateData, setTemplateData] = useState<dtoTemplateHopDong[]>([]);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  // Chuẩn hóa thời gian về UTC đầu ngày để đồng bộ với truy vấn
  const toUtcStartOfDayIso = useCallback(
    (d: dayjs.Dayjs) =>
      new Date(
        Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)
      ).toISOString(),
    []
  );
  // Khóa nhận diện bản ghi để so trùng
  const keyFields: Array<keyof TTariffDiscountModel> = [
    "tariffCode",
    "ixcd",
    "cargoType",
    "jobKind",
    "cntrJobType",
    "dmethodCd",
    "transitCd",
    "isLocal",
  ];
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setMethodOptions,
          setTransitModeOptions,
          setDeliveryModeOptions,
          setAllJobTypeOptions,
          setOperationOptions,
          setPayerOptions,
          setPaymentTypeOptions,
          setLaneOptions,
        },
        offsetRef,
        {
          cargo: true,
          method: true,
          transit: true,
          deliveryMode: true,
          allJobType: true,
          operation: true,
          payer: true,
          paymentType: true,
          lane: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    const fetchTariffCodes = async () => {
      try {
      } catch (error) {
        console.error("Error fetching tariff codes:", error);
      }
    };
    fetchTariffCodes();
  }, []);
  useEffect(() => {
    const fetchFilter = async () => {
      try {
        const resTariff = await getDropdownTariffCodes();
        const res = await getTemplateHopDong();
        const optionsrTariff = (resTariff?.data?.data || []).map(
          (item: any) => ({
            label: item.label,
            value: item.value,
            description: item.description,
          })
        );
        const options = res.data
          .filter((item) => Boolean(Object.keys(item ?? {}).length))
          .map((item) => ({
            label: (item.templateCode || "").replace("NA", "").trim() || "",
            value: (item.templateCode || "").replace("NA", "").trim() || "",
          }));
        setTariffCodeOptions(optionsrTariff);
        setTemplateData(res.data);
        setTemplateOptions(options);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    };
    fetchFilter();
    fetchAllOptions();
  }, [fetchAllOptions]);

  console.log("templateData", templateData);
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
    params?: string,
    template?: string,
    startDate?: dayjs.Dayjs | null,
    endDate?: dayjs.Dayjs | null,
    reference?: string
  ) => {
    setLoading(true);
    // if (startDate && endDate && template) {
    //   showWarning("Vui lòng chọn mẫu biểu cước!!");
    //   return;
    // }
    let offset = currentPage - 1;
    if (offset <= 0) {
      offset = 0;
    } else {
      offset = (currentPage - 1) * pageSize;
    }
    try {
      console.log("Fetching data with params:", {
        currentPage,
        pageSize,
        params,
        template,
        startDate,
        endDate,
        reference,
      });
      const toUtcStartOfDay = (d: dayjs.Dayjs) =>
        new Date(
          Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)
        ).toISOString();
      const fromDate = startDate ? toUtcStartOfDay(startDate) : "";
      const toDate = endDate ? toUtcStartOfDay(endDate) : "";
      const searchFilter: any = [
        { key: "limit", type: "=", value: pageSize },
        { key: "offset", type: "=", value: offset },
      ];
      const res = await getHopDong(searchFilter, {
        nickName: "",
        lane: "",
        operationCode: "",
        payer: "",
        applyDate: fromDate,
        expireDate: toDate,
        paymentType: "",
        refRmk: "",
      });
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
    fetchDataCus(
      currentPage,
      pageSize,
      params,
      values.template,
      startDate,
      endDate,
      values.reference
    );
  };

  // Handle template selection
  const handleTemplateChange = useCallback(
    (value: string) => {
      setSelectedTemplate(value);

      if (value) {
        const parts = value.split("-");
        if (parts.length >= 3) {
          const startDateStr = parts[0].trim();
          const endDateStr = parts[1].trim();
          const referencePart = parts.slice(2).join("-").trim();

          // Set dates
          const parsedStartDate = dayjs(startDateStr, "DD/MM/YYYY");
          const parsedEndDate = dayjs(endDateStr, "DD/MM/YYYY");
          setStartDate(parsedStartDate);
          setEndDate(parsedEndDate);
          form.setFieldsValue({
            dateRange: [parsedStartDate, parsedEndDate], // Update dateRange field
            reference: referencePart,
          });

          // Set reference
          setRefRmk(referencePart);
          setCurrentPage(1);
          setEditedRows([]);
          setChangedValues([]);
          setIsInitialLoad(true);
          setIsAddingRows(false);

          showSuccess(mes("success.successLoaded"));
        }
      } else {
        setRowData([]);
        setTotal(0);
        setStartDate(null);
        setEndDate(null);
        setRefRmk("");
        setEditedRows([]);
        setChangedValues([]);
        form.setFieldsValue({
          dateRange: null,
          reference: "",
        });
      }
    },
    [pageSize, mes]
  );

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
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: tariffCodeOptions,
          },
          valueFormatter: (params) => {
            const found = tariffCodeOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "tariffCode", params);
          },
        },
        {
          field: "trfStdDesc",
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
          cellEditor: AntdSelectCellEditor,
          type: "string",
          cellEditorParams: {
            values: cntrClassOptions,
          },
          valueFormatter: (params) => {
            const found = cntrClassOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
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
          cellEditor: AntdSelectCellEditor,
          type: "string",
          cellEditorParams: {
            values: cargoOptions,
          },
          valueFormatter: (params) => {
            const found = cargoOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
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
          cellEditor: AntdSelectCellEditor,
          type: "string",
          cellEditorParams: {
            values: allJobTypeOptions,
          },
          valueFormatter: (params) => {
            const found = allJobTypeOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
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
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: deliveryMode,
          },
          valueFormatter: (params) => {
            const found = deliveryMode.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          type: "string",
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
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: methodOptions,
          },
          valueFormatter: (params) => {
            const found = methodOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          type: "string",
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
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: transitMode,
          },
          valueFormatter: (params) => {
            const found = transitMode.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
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
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: hangNoiNgoaiOptions,
          },
          valueFormatter: (params) => {
            const found = hangNoiNgoaiOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isLocal", params);
          },
        },
        {
          field: "currencyId",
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
          headerName: t("tien20Full"),
          editable: true,
          type: "numericColumn",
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
          headerName: t("tien40Full"),
          editable: true,
          type: "numericColumn",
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
          headerName: t("tien45Full"),
          editable: true,
          type: "numericColumn",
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
          headerName: t("tien20Empty"),
          editable: true,
          type: "numericColumn",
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
          headerName: t("tien40Empty"),
          editable: true,
          type: "numericColumn",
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
          headerName: t("tien45Empty"),
          editable: true,
          type: "numericColumn",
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
          type: "numericColumn",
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
          type: "numericColumn",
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
      cntrClassOptions,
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

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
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

      setChangedValues((prevChangedValues) => {
        const rowId = id;
        if (!rowId) return prevChangedValues;

        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === rowId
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
            { id: rowId, data: { [fieldName]: newValue } },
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
    [rowData, mes, validateField, tariffCodeOptions]
  );

  // !! Step 7
  // Sử dụng hook để hỗ trợ dán dữ liệu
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

  // !! Step 8
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // if (duplicateCusIDs.length > 0) {
      //   showError(mes("error.duplicateIDs"));
      //   return;
      // }

      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      try {
        let allRowsToValidate: TTariffDiscountModel[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (changedValues.length > 0) {
          const updatedRows = editedRows.filter((row) =>
            changedValues.some((change) => change.id === row.id)
          );
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) =>
                  (invalidRow.unitKey && invalidRow.unitKey === row.unitKey) ||
                  (invalidRow.id && invalidRow.id === row.id)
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

        // Kiểm tra trùng cho split và update
        const duplicateRows: string[] = [];
        newRows.forEach((newRow) => {
          const hasRequiredFields = keyFields.every(
            (field) =>
              newRow[field] && newRow[field] !== "" && newRow[field] !== "*"
          );

          if (hasRequiredFields) {
            const existingRow = rowData.find(
              (existing) =>
                existing.id && // Chỉ check với dòng đã lưu
                keyFields.every((field) => existing[field] === newRow[field])
            );
            if (existingRow) {
              const existingRowIndex =
                rowData.findIndex((r) => r.id === existingRow.id) + 1;
              duplicateRows.push(`Dòng mới trùng với hàng ${existingRowIndex}`);
            }
          }
        });

        // Kiểm tra changedValues (update/split)
        changedValues.forEach((change) => {
          if (change.id && change.data) {
            const rowToUpdate = editedRows.find((row) => row.id === change.id);
            if (rowToUpdate) {
              const updatedRowData = { ...rowToUpdate, ...change.data };

              // Kiểm tra trùng với dòng khác (không phải chính nó)
              const duplicateRow = rowData.find(
                (existing) =>
                  existing.id &&
                  existing.id !== change.id && // Không check với chính nó
                  keyFields.every(
                    (field) => existing[field] === updatedRowData[field]
                  )
              );

              if (duplicateRow) {
                const currentRowIndex =
                  rowData.findIndex((r) => r.id === change.id) + 1;
                const duplicateRowIndex =
                  rowData.findIndex((r) => r.id === duplicateRow.id) + 1;
                duplicateRows.push(
                  `Hàng ${currentRowIndex} trùng với hàng ${duplicateRowIndex}`
                );
              }
            }
          }
        });

        if (duplicateRows.length > 0) {
          showWarning(`Phát hiện dữ liệu trùng:\n${duplicateRows.join("\n")}`);
          return;
        }

        if (newRows.length > 0) {
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as TTariffDiscountModel;
              // Xóa unitKey trước khi gửi API
              delete filteredRow.unitKey;
              // Chuẩn hóa ngày về UTC đầu ngày (kể cả khi đã có sẵn trên dòng split)
              if (startDate) {
                filteredRow.applyDate = toUtcStartOfDayIso(startDate);
              } else if (filteredRow.applyDate) {
                filteredRow.applyDate = toUtcStartOfDayIso(
                  dayjs(filteredRow.applyDate)
                );
              }
              if (endDate) {
                filteredRow.expireDate = toUtcStartOfDayIso(endDate);
              } else if (filteredRow.expireDate) {
                filteredRow.expireDate = toUtcStartOfDayIso(
                  dayjs(filteredRow.expireDate)
                );
              }
              await saveHopDong([filteredRow]);
            })
          );

          showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
        }

        if (changedValues.length > 0) {
          const splitFields = new Set([
            "cntrClassCD",
            "cargoType",
            "jobCode",
            "cntrJobType",
            "dMethodCD",
            "transitCode",
            "isLocal",
          ]);

          await Promise.all(
            changedValues.map(async (change) => {
              if (change.id && change.data) {
                const rowToUpdate = editedRows.find(
                  (row) => row.id === change.id
                );
                if (rowToUpdate) {
                  const hasSplitFieldChanged = Object.keys(change.data).some(
                    (k) => splitFields.has(k)
                  );
                  if (hasSplitFieldChanged) {
                    const createData: TTariffDiscountModel = {
                      ...rowToUpdate,
                      ...change.data,
                      id: undefined,
                      unitKey: undefined,
                    } as any;
                    await saveHopDong([createData]);
                  } else {
                    const updatedData = {
                      ...rowToUpdate,
                      ...change.data,
                    };
                    await saveHopDong([updatedData]);
                  }
                }
              }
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

        await fetchDataCus(
          currentPage,
          pageSize,
          params,
          form.getFieldValue("template"),
          startDate,
          endDate,
          form.getFieldValue("reference")
        );

        setEditedRows([]);
        setChangedValues([]);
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
    fetchDataCus,
    currentPage,
    pageSize,
    params,
    form,
    startDate,
    endDate,
    changedValues,
    validateRowData,
    rowData,
  ]);

  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      if (!selectedTemplate && (!startDate || !endDate)) {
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
    [mes, startDate, endDate, selectedTemplate, t]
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
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data) => getItemId(row) === getItemId(data))
          )
        );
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
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          currentPage,
          paginationSize,
          undefined,
          form.getFieldValue("template"),
          startDate,
          endDate,
          form.getFieldValue("reference")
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
      fetchDataCus(
        currentPage,
        paginationSize,
        params,
        form.getFieldValue("template"),
        startDate,
        endDate,
        form.getFieldValue("reference")
      );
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
            <Form form={form} onFinish={onFinish} className="form-container">
              <Row gutter={[12, 16]}>
                <Col span={6}>
                  <Form.Item name="template">
                    <Cselect
                      allowClear
                      label={t("mauBieuCuocLabel")}
                      value={selectedTemplate}
                      onChange={handleTemplateChange}
                      style={{ width: "100%", height: "36px" }}
                      options={templateOptions}
                    />
                  </Form.Item>
                </Col>

                {/* Tên hợp đồng */}
                <Col span={6}>
                  <Form.Item name="nickName">
                    <CInputLabel
                      label={t("tenHopDongLabel")}
                      style={{ width: "100%", height: 36 }}
                      value={nickName || ""}
                      onChange={(e) => setNickName(e.target.value)}
                    />
                  </Form.Item>
                </Col>

                {/* Hãng khai thác */}
                <Col span={6}>
                  <Form.Item name="operationCode">
                    <Cselect
                      allowClear
                      label={t("hangKhaiThacLabel")}
                      value={operationCode || ""}
                      onChange={(e) => setOperationCode(e.target.value)}
                      style={{ width: "100%", height: "36px" }}
                      options={operationOptions}
                    />
                  </Form.Item>
                </Col>

                {/* Đối tượng thanh toán */}
                <Col span={6}>
                  <Form.Item name="payer">
                    <Cselect
                      allowClear
                      label={t("doiTuongThanhToanLabel")}
                      value={payer || ""}
                      onChange={(e) => setPayer(e.target.value)}
                      style={{ width: "100%", height: "36px" }}
                      options={payerOptions}
                    />
                  </Form.Item>
                </Col>

                {/* Đối tượng thanh toán */}
                <Col span={6}>
                  <Form.Item name="payer">
                    <Cselect
                      allowClear
                      label={t("doiTuongThanhToanLabel")}
                      value={paymentType || ""}
                      onChange={(e) => setPaymentType(e.target.value)}
                      style={{ width: "100%", height: "36px" }}
                      options={paymentTypeOptions}
                    />
                  </Form.Item>
                </Col>

                {/* Hình thức thanh toán */}
                <Col span={6}>
                  <Form.Item name="paymentType">
                    <Cselect
                      allowClear
                      label={t("hinhThucThanhToanLabel")}
                      value={paymentType || ""}
                      onChange={(e) => setPaymentType(e.target.value)}
                      style={{ width: "100%", height: "36px" }}
                      options={paymentTypeOptions}
                    />
                  </Form.Item>
                </Col>

                {/* Hành trình tàu */}
                <Col span={6}>
                  <Form.Item name="lane">
                    <Cselect
                      allowClear
                      label={t("hanhTrinhTauLabel")}
                      value={lane || ""}
                      onChange={(e) => setLane(e.target.value)}
                      style={{ width: "100%", height: "36px" }}
                      options={laneOptions}
                    />
                  </Form.Item>
                </Col>

                <Col span={6}>
                  <Form.Item
                    name="dateRange"
                    rules={
                      !selectedTemplate
                        ? [
                            {
                              required: true,
                              message: `${t("ngayBatDau")} / ${t(
                                "ngayKetThuc"
                              )} ${t("required")}`,
                            },
                          ]
                        : []
                    }
                  >
                    <CRangePicker
                      placeholder={[t("ngayBatDau"), t("ngayKetThuc")]}
                      style={{ width: "100%", height: "36px" }}
                      format={"DD/MM/YYYY HH:mm:ss"}
                      value={startDate && endDate ? [startDate, endDate] : null}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          setStartDate(dates[0]);
                          setEndDate(dates[1]);
                        } else {
                          setStartDate(null);
                          setEndDate(null);
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="reference">
                    <CInputLabel
                      label={t("thamChieu")}
                      style={{ width: "100%", height: 36 }}
                      value={refRmk}
                      onChange={(e) => setRefRmk(e.target.value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item>
                    <Button
                      className="query-btn"
                      type="primary"
                      style={{
                        padding: "12px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        height: "36px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                      htmlType="submit"
                    >
                      <AiOutlineLoading3Quarters
                        size={20}
                        className="loading-icon"
                      />
                      {t("truyVan")}
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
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
                fetchDataCus(
                  currentPage,
                  pageSize,
                  params,
                  form.getFieldValue("template"),
                  startDate,
                  endDate,
                  form.getFieldValue("reference")
                );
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
