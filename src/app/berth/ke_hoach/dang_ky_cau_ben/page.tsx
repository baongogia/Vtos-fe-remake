/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Col, Row, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import dayjs from "dayjs";
import "./index.scss";
import { dtoBerthRegister } from "@/model/berth/ke_hoach/berthRegister";
import {
  getBerthCD,
  getBitCD,
  getLane,
  getOPRMain,
  getTeminal,
  getVesseDetail,
  getVesselName,
} from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { addBerthRegister } from "@/services/berth/api";
import "@/app/globals.css";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { useSelector } from "react-redux";
import {
  addItemError,
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { store } from "@/lib/store";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";

const BerthRegister: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("BerthRegister"); // Use translations for ContainerStatus
  const isActionRef = useRef("");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoBerthRegister[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [terminalOptions, setTerminalOptions] = useState<string[]>([]);
  const [serviceOptions, setServiceOptions] = useState<string[]>([]);
  const [shipCDOptions, setShipCDOptions] = useState<string[]>([]);
  const [bitCDData, setBitCDData] = useState<any[]>([]);
  const [shipNameOptions, setShipNameOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [berthCDOptions, setBerthCDOptions] = useState<string[]>([]);
  const [bitCDOptions, setBitCDOptions] = useState<string[]>([]);
  const [selectedBitCD, setSelectedBitCDBitCD] = useState<string>(""); // Lưu giá trị bitCD
  const [chooseYear, setChooseYear] = useState<string>(dayjs().format("YYYY")); // Lưu trữ năm được chọn

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);
  // Add a function to collect all error messages for a specific item
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    // Update the rowData to include error messages for tooltips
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
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  const fetchAllOptions = useCallback(async () => {
    try {
      const shipCd = await getVesselName();
      const shipCds = shipCd.data.map((item: any) => item.shipCD);
      // Ensure the special item is always included
      const enhancedShipCd = [...shipCds];
      setShipCDOptions(enhancedShipCd);

      const shipName = await getVesselName();
      const shipNames = shipName.data.map((item: any) => ({
        label: item.shipName, // Hiển thị tên
        value: item.shipCD, // Lưu mã
      }));
      const enhancedShipNames = [{ value: null, lable: "" }, ...shipNames];
      setShipNameOptions(enhancedShipNames);

      const oprCd = await getOPRMain("opr");
      const options = oprCd.data.data.map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = [...options];
      setOprOptions(enhancedOptions);

      const berthCD = await getBerthCD();
      const berthCDs = berthCD.data.data.map((item: any) => ({
        value: item.berthCD,
        label: item.berthCD,
      }));
      console.log("berthCDs", berthCDs);
      
      setBerthCDOptions(berthCDs);
      // Ensure the special item is always included
      const enhancedBerthCDs = [...berthCDs];
      setBerthCDOptions(enhancedBerthCDs);

      const bitCD = await getBitCD(selectedBitCD);
      setBitCDData(bitCD.data.data);
      const bitCDs = bitCD.data.data.map((item: any) => item.bittCD);
      // Ensure the special item is always included
      const enhancedBitCDs = [...bitCDs];
      setBitCDOptions(enhancedBitCDs);

      const service = await getLane();
      const services = service.data.data.map((item: any) => item.laneCD);

      // Ensure the special item is always included
      const enhancedServices = [...services];
      setServiceOptions(enhancedServices);

      const terminal = await getTeminal();
      const terminals = terminal.data.data.map((item: any) => item.gnrlCode);
      // Ensure the special item is always included
      const enhancedTerminal = [...terminals];
      setTerminalOptions(enhancedTerminal);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [selectedBitCD]);

  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

  const validateRowData = useCallback(
    (data: dtoBerthRegister): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoBerthRegister;
        label: string;
      }> = [
        { field: "shipCD", label: t("shipCode") },
        { field: "shipVoy", label: t("voyage") },
        { field: "berthNo", label: t("dockCode") },
        { field: "bittCD", label: t("bittCode") },
        { field: "laneCD", label: t("serviceIn") },
        { field: "imVoy", label: t("ImVou") },
        { field: "exVoy", label: t("ExVoy") },
        { field: "eta", label: "ETA" },
        { field: "etb", label: "ETB" },
        { field: "etw", label: "ETW" },
        { field: "etd", label: "ETD" },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(
            label,
            data[field as keyof dtoBerthRegister],
            true,
            field,
            "string",
            itemId
          )
        ) {
          isValid = false;
          const errorMsg = `${label} không được để trống`;
          if (!errorMessages.includes(errorMsg)) {
            errorMessages.push(errorMsg);
          }
        }
      });

      // 2. Validate date fields
      const dateFields: Array<keyof dtoBerthRegister> = [
        "eta",
        "etb",
        "etw",
        "etd",
      ];
      const now = new Date();

      // Check each date field against current time
      dateFields.forEach((field) => {
        const value = data[field as keyof dtoBerthRegister];
        if (value) {
          const date = new Date(value);
          if (date < now) {
            isValid = false;
            errorMessages.push(
              `${field.toUpperCase()} không được nhỏ hơn ngày hiện tại`
            );
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field,
                  message: `${field.toUpperCase()} không được nhỏ hơn ngày hiện tại`,
                },
              })
            );
          }
        }
      });

      // Check date sequence
      for (let i = 1; i < dateFields.length; i++) {
        const prevField = dateFields[i - 1];
        const currField = dateFields[i];
        const prevValue = data[prevField as keyof dtoBerthRegister];
        const currValue = data[currField as keyof dtoBerthRegister];

        if (prevValue && currValue) {
          if (new Date(currValue) <= new Date(prevValue)) {
            isValid = false;
            errorMessages.push(
              `${currField.toUpperCase()} phải lớn hơn ${prevField.toUpperCase()}`
            );
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field: currField,
                  message: `${currField.toUpperCase()} phải lớn hơn ${prevField.toUpperCase()}`,
                },
              })
            );
          }
        }
      }

      // 3. Update row data with validation results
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

      // 4. Clear errors if valid
      if (isValid) {
        store.dispatch(clearAllItemErrors());
      }

      return isValid;
    },
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "shipCD",
        headerClass: "header-with-asterisk",
        headerName: t("shipCode"),
        editable: true,
        // cellEditorParams: {
        //   values: shipCDOptions,
        //   valueChanged: true,
        //   onValueChange: () => {
        //     const focusedCell = gridRef.current?.api.getFocusedCell();
        //     if (focusedCell) {
        //       gridRef.current?.api.stopEditing();
        //     }
        //   },
        // } as ISelectCellEditorParams,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: shipCDOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      {
        field: "shipName",
        headerClass: "header-with-asterisk",
        headerName: t("shipName"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: shipNameOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
        valueFormatter: (params) => {
          const found = shipNameOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "shipYear", headerName: t("year"), editable: true },
      {
        field: "shipVoy",
        headerName: t("voyage"),
        editable: true,
        valueFormatter: (params) => params.value.toString().padStart(4, "0"),
      },
      {
        field: "oprCD",
        headerName: t("operator"),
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
      { field: "callNo", headerName: t("callOn"), editable: true },
      {
        field: "berthNo",
        headerClass: "header-with-asterisk",
        headerName: t("dockCode"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: berthCDOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "berthNo", params);
        },
      },
      {
        field: "bittCD",
        headerClass: "header-with-asterisk",
        headerName: t("bittCode"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: berthCDOptions ? bitCDOptions : "",
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "bittCD", params);
        },
      },
      {
        field: "alongSide",
        headerName: t("alongSide"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: ["", "P", "S"],
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "alongSide", params);
        },
      },
      { field: "fromPos", headerName: t("fromPOS"), editable: true },
      {
        field: "laneCD",
        headerClass: "header-with-asterisk",
        headerName: t("serviceIn"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: serviceOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "laneCD", params);
        },
      },
      {
        field: "outLane",
        headerClass: "header-with-asterisk",
        headerName: t("serviceOut"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: serviceOptions,
        },
      },
      {
        field: "imVoy",
        headerClass: "header-with-asterisk",
        headerName: t("ImVou"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "imVoy", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.imVoy = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "exVoy",
        headerClass: "header-with-asterisk",
        headerName: t("ExVoy"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "exVoy", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.exVoy = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "eta",
        headerClass: "header-with-asterisk",
        headerName: "ETA",
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "eta", params);
        },
      },
      {
        field: "etb",
        headerClass: "header-with-asterisk",
        headerName: "ETB",
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "etb", params);
        },
      },
      {
        field: "etw",
        headerClass: "header-with-asterisk",
        headerName: "ETW",
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "etw", params);
        },
      },
      {
        field: "etd",
        headerClass: "header-with-asterisk",
        headerName: "ETD",
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "etd", params);
        },
      },
      {
        field: "terminalCD",
        headerName: t("deliveryPort"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: terminalOptions,
        },
      },
      { field: "remark", headerName: t("note"), editable: true },
    ],
    [
      t,
      serviceOptions,
      terminalOptions,
      oprOptions,
      shipCDOptions,
      shipNameOptions,
      berthCDOptions,
      bitCDOptions,
      itemErrorCellStyle,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;

      if (fieldName === "berthNo") {
        try {
          const response = await getBitCD(newValue);
          const bitCDs = response.data.data.map((item: any) => item.bittCD);
          if (!bitCDs.length) {
            event.node.setDataValue("bittCD", "");
          } else {
            setBitCDOptions(bitCDs);
          }
        } catch (error) {
          console.error("Error fetching bitCD:", error);
        }
      }
      if (
        event.colDef.cellEditor === SearchableSelectCellEditor &&
        newValue !== undefined
      ) {
        // Thoát chế độ chỉnh sửa ngay lập tức khi giá trị được chọn
        gridRef.current?.api.stopEditing();
      }
      try {
        if (fieldName === "shipCD") {
          const res = await getVesseDetail(newValue, event.data.shipYear);

          setRowData((prev) => {
            // Tìm các row cùng shipCD
            const sameShipRows = prev.filter(
              (row) => row.shipCD === newValue && row !== event.data
            );

            // Tính shipVoy mới = max + 1
            const maxVoy =
              sameShipRows.length > 0
                ? Math.max(
                    ...sameShipRows.map((row) => parseInt(row.shipVoy) || 0)
                  )
                : parseInt(res.data.shipVoy) || 0;

            const newShipVoy = (maxVoy + 1).toString();

            return prev.map((row) => {
              if (row === event.data) {
                return {
                  ...row,
                  shipCD: newValue,
                  shipName: res.data.shipName,
                  shipVoy: newShipVoy,
                  oprCD: res.data.oprCD,
                };
              }
              return row;
            });
          });
        }

        if (fieldName === "shipName") {
          if (newValue) {
            const res = await getVesseDetail(
              newValue ? newValue : event.data.shipCD,
              chooseYear
            );
            setRowData((prev) =>
              prev.map((row) =>
                row.shipCD === event.data.shipCD
                  ? {
                      ...row,
                      shipCD: res.data.shipCD,
                      shipName: newValue,
                      shipVoy: (Number(res.data.shipVoy) + 1).toString(),
                      oprCD: res.data.oprCD,
                      id: res.data.id,
                    }
                  : row
              )
            );
          }
        }

        if (fieldName === "berthNo") {
          setSelectedBitCDBitCD(newValue); // Store the selected berth code
        }

        if (fieldName === "bittCD") {
          const target = bitCDData.find((item) => item.bittCD === newValue);
          setRowData((prev) =>
            prev.map((row) =>
              row.shipCD === event.data.shipCD
                ? {
                    ...row,
                    fromPos: target ? target.fromPos : "",
                  }
                : row
            )
          );
        }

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

          if (gridRef.current && gridRef.current.api) {
            gridRef.current.api.refreshCells({
              force: true,
              rowNodes: [event.node],
            });
          }

          return updatedRows;
        });
      } catch (error) {
        console.error("Error while fetching vessel details:", error);
      }
    },
    [chooseYear, bitCDData]
  );

  // Thêm Modal để nhập số dòng mới

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            shipCD: "",
            shipName: "",
            shipYear: chooseYear,
            shipVoy: "",
            oprCD: "",
            callNo: "",
            berthNo: "",
            bittCD: "",
            alongside: "",
            fromPos: "",
            laneCD: "",
            outLane: "",
            imVoy: "",
            exVoy: "",
            eta: "",
            etb: "",
            etw: "",
            etd: "",
            terminalCD: "",
            remark: "",
            isNew: true,
          });
        }
        setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
        showSuccess(`${count} ` + mes("success.enterValidRowsCount"));
      } else {
        showError(mes("error.enterValidRowsCount"));
      }
    },
    [chooseYear, mes]
  );

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<string>();
      //newRows nếu có thuộc t unique thì sẽ là hàng mới
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });
      try {
        // Bước 4: Kiểm tra tính hợp lệ của tất cả các dòng trước khi lưu (cả thêm mới và cập nhật)
        let allRowsToValidate: any[] = [];

        // Kiểm tra các dòng mới thêm
        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        // Kiểm tra các dòng cập nhật
        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }
        // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          // Cuộn đến dòng lỗi đầu tiên nếu có thể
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

          return; // Dừng lại nếu có lỗi
        }

        if (newRows.length > 0) {
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as dtoBerthRegister;
              // ShipVoy padding for new rows
              if (filteredRow.shipVoy) {
                filteredRow.shipVoy = filteredRow.shipVoy
                  .toString()
                  .padStart(4, "0");
              }
              await addBerthRegister(filteredRow);
            })
          );

          showSuccess(
            mes("success.newCustomersAdded", { count: newEntries.length })
          );
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        isActionRef.current = "action";
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        setChangedValues([]);
        fetchAllOptions();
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
    rowData,
    validateRowData,
    mes,
    fetchAllOptions,
    changedValues,
  ]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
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
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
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

  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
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
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="berthRegister-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} initialValues={{ year: dayjs() }} className="">
              <Row gutter={24}>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="month">
                    <Cselect
                      label={t("monthChoose")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        { value: 1, label: t("month1") },
                        { value: 2, label: t("month2") },
                        { value: 3, label: t("month3") },
                        { value: 4, label: t("month4") },
                        { value: 5, label: t("month5") },
                        { value: 6, label: t("month6") },
                        { value: 7, label: t("month7") },
                        { value: 8, label: t("month8") },
                        { value: 9, label: t("month9") },
                        { value: 10, label: t("month10") },
                        { value: 11, label: t("month11") },
                        { value: 12, label: t("month12") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="year">
                    <CdatePicker
                      label={t("yearChoose")}
                      picker="year"
                      placeholder=""
                      style={{ width: "100%", height: "36px" }}
                      onChange={(date) =>
                        setChooseYear(date?.format("YYYY") || "")
                      }
                    />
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
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default BerthRegister;
