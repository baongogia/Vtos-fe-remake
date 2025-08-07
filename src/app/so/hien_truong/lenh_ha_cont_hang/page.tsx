/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { showError, showWarning } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  FileTextOutlined,
  HomeOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import "./style.scss";

interface ContainerData {
  id: string;
  cntrNo: string;
  bookingNo: string;
  oprCD: string;
  localSztp: string;
  isoSztp: string;
  status: string;
  pod: string;
  fpod: string;
  cargoTypeCD: string;
  goods?: string;
  vgm?: number;
  cmdWeight?: number | null; // Sửa kiểu dữ liệu
  sealNo?: string;
  sealNo1?: string;
  isLocal: string; // "L" hoặc "F"
  terminalCD?: string; // Cảng giao nhận
}

export default function UnloadCont() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedView, setSelectedView] = useState<string>("containerList");
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [rowData, setRowData] = useState<ContainerData[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  // Get item-specific validation errors from Redux store
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const gridRef = useRef<AgGridReact>(null);
  console.log("selectedShipKey:", selectedShipKey);
  const [fe] = useState([
    { label: "Full", value: "F" },
    { label: "Empty", value: "E" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [terminalptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const validateRowData = useCallback(
    (data: ContainerData): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Lấy ID duy nhất cho item
      const errorMessages: string[] = [];

      // Danh sách các trường bắt buộc cơ bản
      const requiredFields: Array<{
        field: keyof ContainerData;
        label: string;
      }> = [
        { field: "cntrNo", label: t("containerNo") },
        { field: "bookingNo", label: t("bookingNo") },
        { field: "localSztp", label: t("internalSize") },
        { field: "oprCD", label: t("operatingCarrier") },
        { field: "isoSztp", label: t("isoSize") },
        { field: "pod", label: t("portOfDischarge") },
        { field: "fpod", label: t("portOfDestination") },
        { field: "cargoTypeCD", label: t("cargoType") },
        { field: "cmdWeight", label: t("cmdWeight") },
        { field: "isLocal", label: t("isLocal") },
        { field: "sealNo", label: "Seal H/Tàu" },
        { field: "sealNo1", label: "Seal H/Quan" },
        { field: "terminalCD", label: t("terminalCD") },
      ];

      // Kiểm tra các trường bắt buộc
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(
            label,
            data[field],
            true,
            field as string,
            "string",
            itemId,
            mes
          )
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
  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setTerminalOptions,
          setCargoOptions,
        },
        offsetRef,
        {
          terminal: true,
          cargo: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  // Fetch data
  useCallback(async () => {
    if (!selectedShipKey) {
      showWarning(mes("warning.selectShipFirst"));
      setLoading(false); // Reset loading state if no shipKey
      return;
    }
    try {
      setLoading(true);
      const oprCd = await getOPRShipKey(selectedShipKey);
      setOprOptions(oprCd.data.data);
      const pod = await await getPORTTableByShipKey(
        selectedShipKey,
        "POD",
        "1"
      );
      setPodOptions(pod.data.data);
      const fpod = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
      setFPodOptions(fpod.data.data);
      setEditedRows([]);
      setDuplicateCusIDs([]);
      setChangedValues([]);
      store.dispatch(clearAllItemErrors());
    } catch (error: any) {
      showError(error.response.data);
    } finally {
      setLoading(false); // Always set loading to false when operation completes
    }
  }, [selectedShipKey, mes]);
  useEffect(() => {
    const fetchInitialLocalSztp = async () => {
      try {
        const response = await getLocalSZPT(); // Gọi API chỉ một lần
        setLocalSztpOptions(response.data.data); // Lưu danh sách vào state
      } catch (error) {
        console.error("Error fetching initial localSztp data:", error);
      }
    };

    fetchAllOptions();
    fetchInitialLocalSztp();
  }, []); // Chỉ gọi một lần khi component được mount

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD) // Lọc theo oprCD
        .map((item) => item.localSztp); // Trả về danh sách localSztp
    },
    [localSztpOptions]
  );
  const updateRowDataAndTrackChanges = useCallback(
    (
      id: string,
      idChange: string,
      updatedData: Partial<any>,
      event?: CellValueChangedEvent
    ) => {
      setRowData((prev) =>
        prev.map((row) =>
          getItemId(row) === id ? { ...row, ...updatedData } : row
        )
      );

      if (idChange) {
        setChangedValues((prev) => {
          const index = prev.findIndex((item) => item.id === idChange);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id: idChange, data: updatedData }];
          }
        });
      }

      setEditedRows((prev) => {
        const existingRowIndex = prev.findIndex((row) => getItemId(row) === id);

        if (existingRowIndex !== -1) {
          const updatedRows = [...prev];
          updatedRows[existingRowIndex] = {
            ...updatedRows[existingRowIndex],
            ...updatedData,
          };
          return updatedRows;
        }

        const fullRowData = rowData.find((row) => getItemId(row) === id);
        if (fullRowData) {
          return [...prev, { ...fullRowData, ...updatedData }];
        }
        return prev;
      });

      if (event && gridRef.current && gridRef.current.api) {
        event.api.refreshCells({
          rowNodes: [event.node],
          columns: Object.keys(updatedData),
        });
      }
    },
    [rowData]
  );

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
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCD: newValue,
              localSztp,
            });
            // Thêm "localSztp" vào danh sách lỗi
            if (!localSztp) {
              showWarning(mes("noLocalSztpForOperator"));
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
            showWarning(mes("noLocalSztpForOperator"));
            return;
          }
          const rowIndex = event.rowIndex ?? -1; // Default to -1 if rowIndex is null
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          // Xóa lỗi "localSztp" nếu trước đó có lỗi
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
          // showSuccess("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      // }
      if (fieldName === "localSztp" && newValue) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          },
          {
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          },
        ];

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }
      // Cập nhật mảng changedValues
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
        const allCusIDs = rowData
          .map((row) => row.cntrNo)
          .filter((id) => id && id.trim() !== "");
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
    [rowData, fetchFilteredLocalSZPTOptions, updateRowDataAndTrackChanges, mes]
  );
  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {}; // Khởi tạo đối tượng chứa các tùy chọn cho từng hàng
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          // Lọc cục bộ dựa trên dữ liệu đã tải
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options; // Lưu các tùy chọn vào newRowOptions
        } else {
          newRowOptions[i] = []; // Nếu không có oprCD, sử dụng mảng rỗng
        }
      }
      setRowOptions(newRowOptions); // Cập nhật trạng thái rowOptions
    };

    if (rowData.length > 0) {
      loadRowOptions(); // Chỉ chạy khi có dữ liệu trong `rowData`
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("containerNo"),
        editable: true,
        filter: true,
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
        },
      },
      {
        field: "bookingNo",
        headerName: t("bookingNo"),
        sortable: true,
      },
      {
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName: t("operatingCarrier"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("internalSize"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [],
          };
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDischarge"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "pod", params);
        },
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDestination"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fpod", params);
        },
        editable: true,
        filter: true,
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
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
          return itemErrorCellStyle(itemId, "cargoTypeCD", params);
        },
      },
      {
        field: "goods",
        headerName: t("goods"),
        sortable: true,
      },
      {
        field: "vgm",
        headerName: "VGM",
        editable: true,
        filter: true,
      },
      {
        field: "cmdWeight",
        headerClass: "header-with-asterisk",
        headerName: t("cmdWeight"),
        editable: true,
        filter: true,
        valueGetter: (params) => {
          // Tự động thêm 2 chữ số sau dấu phẩy
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cmdWeight", params);
        },
      },
      {
        field: "sealNo",
        headerName: "Seal H/Tàu",
        editable: true,
        filter: true,
      },
      {
        field: "sealNo1",
        headerName: "Seal H/Quan",
        editable: true,
        filter: true,
      },
      {
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("isLocal"),
        editable: true,
        filter: true,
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
        field: "terminalCD",
        // headerClass: "header-with-asterisk",
        headerName: t("terminalCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: terminalptions,
        },
        valueFormatter: (params) => {
          const found = terminalptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
    ],
    [
      cargoOptions,
      duplicateCusIDs,
      fPodOptions,
      fe,
      hangNoiNgoaiOptions,
      itemErrorCellStyle,
      oprOptions,
      podOptions,
      rowOptions,
      t,
      terminalptions,
    ]
  );
  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);
  const paymentMethodOptions = [
    { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
    { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
    // { value: "CHUYEN_KHOAN", label: t("paymentMethodOptions.bankTransfer") },
  ];

  const methodOptions = [
    { value: "HA_BAI_XUAT_TAU", label: t("methodOptions.unloadYard") },
    { value: "HA_TRUC_TIEP", label: t("methodOptions.directUnload") },
    { value: "HA_BAI_KHAC", label: t("methodOptions.otherYard") },
  ];

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div className="unload-cont-page">
          {/* Order Information Section */}
          <Card className="order-info-card" title={t("orderInfo")}>
            <Form form={form} layout="vertical" className="order-form">
              {/* Row 1 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="orderDate">
                    <CdatePicker
                      label={t("orderDate")}
                      style={{ width: "100%", height: 36 }}
                      defaultValue={dayjs("2025-08-01 11:29:12")}
                      showTime
                      format="DD/MM/YYYY HH:mm:ss"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="shipKey" required>
                    <InputShip
                      style={{ width: "100%", height: 36 }}
                      onSelectShip={handleSelectShip}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="attachService" valuePropName="checked">
                    <CcheckBox>{t("attachService")}</CcheckBox>
                  </Form.Item>
                </Col>
              </Row>

              {/* Row 2 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="method">
                    <Cselect
                      options={methodOptions}
                      label={t("method")}
                      defaultValue="HA_BAI_XUAT_TAU"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="shipper" required>
                    <CInputLabel label={t("shipper")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <div className="representative-section">
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="idPhone">
                          <CInputLabel label={t("idPhone")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="representativeName">
                          <CInputLabel label={t("representativeName")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="email">
                          <CInputLabel label={t("email")} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>

              {/* Row 3 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="note">
                    <CInputLabel label={t("note")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={6} lg={6}>
                      <Form.Item name="barge" valuePropName="checked">
                        <CcheckBox>{t("barge")}</CcheckBox>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={18} lg={18}>
                      <Form.Item name="codeYearVoyage">
                        <CInputLabel
                          suffix={<SearchOutlined />}
                          label={t("codeYearVoyage")}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Row 4 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="paymentObject">
                    <div style={{ position: "relative" }}>
                      <CInputLabel label={t("paymentObject")} />
                      <SearchOutlined
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#999",
                          cursor: "pointer",
                        }}
                      />
                    </div>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <div className="info-text-container">
                    <FileTextOutlined style={{ color: "#1890ff" }} />
                    <span>{t("paymentObjectName")}</span>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="paymentMethod" required>
                    <Cselect
                      options={paymentMethodOptions}
                      defaultValue="THU_NGAY"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <div className="info-text-container">
                    <HomeOutlined style={{ color: "#1890ff" }} />
                    <span>{t("address")}</span>
                  </div>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* Table Section */}
          <Card className="table-card">
            <AgGridComponent
              loading={loading}
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
              rowSelection="multiple"
              headerHeight={40}
              defaultColDef={{
                resizable: true,
                sortable: true,
                filter: true,
                flex: 1,
                minWidth: 100,
              }}
            />
          </Card>
        </div>
      }
    />
  );
}
