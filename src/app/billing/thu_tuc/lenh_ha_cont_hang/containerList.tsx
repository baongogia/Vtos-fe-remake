/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  showError,
  showWarning,
  showSuccess,
  showInfo,
} from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
  addItemError,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import { AddCreditLenhHaContHang } from "@/services/so/api";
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
import { Card } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { ContainerData } from "@/model/billing/containerData";
import { GiMoneyStack } from "react-icons/gi";
import CargoTypeModal from "@/components/CargoTypeModal";
interface ContainerListProps {
  selectedShipKey: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  selectedPayer?: string;
  selectedShipper?: string;
  paymentType?: string;
  onPaymentComplete?: (orderCode: string) => void;
}
export interface ContainerListRef {
  validateRows: () => boolean;
}

const ContainerList = forwardRef<ContainerListRef, ContainerListProps>(function ContainerList({
  selectedShipKey,
  rowData,
  setRowData,
  selectedPayer,
  selectedShipper,
  paymentType,
  onPaymentComplete,
}: ContainerListProps, ref) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UnloadCont");
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [editedRows, setEditedRows] = useState<ContainerData[]>([]);
  // const [rowData, setRowData] = useState<ContainerData[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [cargoTypeModalVisible, setCargoTypeModalVisible] = useState(false);
  const [currentCargoType, setCurrentCargoType] = useState<string>("");
  const [currentRowData, setCurrentRowData] = useState<ContainerData | null>(null);
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const isActionRef = useRef("");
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

  const gridRef = useRef<AgGridReact>(null);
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
  >([]);
  const offsetRef = useRef<number>(0);



  const validateRowData = useCallback(
    (data: ContainerData): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof ContainerData;
        label: string;
      }> = [
          { field: "cntrNo", label: t("containerNo") },
          { field: "bookingNo", label: t("bookingNo") },
          { field: "localSztp", label: t("internalSize") },
          { field: "oprCd", label: t("operatingCarrier") },
          { field: "status", label: t("fullEmpty") },
          { field: "pod", label: t("portOfDischarge") },
          { field: "fpod", label: t("portOfDestination") },
          { field: "cargoType", label: t("cargoType") },
          { field: "cmdWeight", label: t("cmdWeight") },
          { field: "isLocal", label: t("isLocal") },
          { field: "goods", label: t("goods") },

        ];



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

      // Kiểm tra nếu cargoType đặc biệt mà chưa nhập đủ -> báo lỗi cargoType
      if (data.cargoType && ["DG", "OG", "RF", "DR", "OD"].includes(data.cargoType)) {
        const hasRequiredFields = (() => {
          if (data.cargoType === "DG") return data.class && data.unno;
          if (data.cargoType === "OG") return data.oogTop && data.oogLeft && data.oogRight && data.oogBack && data.oogFront;
          if (data.cargoType === "OD") return data.class && data.unno && data.oogTop && data.oogLeft && data.oogRight && data.oogBack && data.oogFront;
          if (data.cargoType === "DR") return data.temperature && data.vent && data.ventUnit && data.class && data.unno;
          if (data.cargoType === "RF") return data.temperature && data.vent && data.ventUnit;
          return true;
        })();
        
        if (!hasRequiredFields) {
          // Tạo lỗi trực tiếp cho cargoType field
          store.dispatch(
            addItemError({
              itemId,
              error: {
                field: "cargoType",
                message: t("warning.Required", { fields: t("cargoType") }),
              },
            })
          );
          isValid = false;
        }
      }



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
    [t, mes]
  );
  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);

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
  const fetchShipData = useCallback(async () => {
    if (!selectedShipKey) {
      showWarning(mes("warning.selectShipFirst"));
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const oprCd = await getOPRShipKey(selectedShipKey);
      setOprOptions(oprCd.data.data);
      const pod = await getPORTTableByShipKey(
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
      setLoading(false);
    }
  }, [selectedShipKey, mes]);

  useEffect(() => {
    if (selectedShipKey) {
      fetchShipData();
    }
  }, [selectedShipKey, fetchShipData]);

  useEffect(() => {
    const fetchInitialLocalSztp = async () => {
      try {
        const response = await getLocalSZPT();
        setLocalSztpOptions(response.data.data);
      } catch (error) {
        console.error("Error fetching initial localSztp data:", error);
      }
    };

    fetchAllOptions();
    fetchInitialLocalSztp();
  }, []);

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCd: string) => {
      if (!oprCd) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCd)
        .map((item) => item.localSztp);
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

  const handleCargoTypeModalConfirm = useCallback((modalData: Partial<ContainerData>) => {
    if (currentRowData) {
      const itemId = getItemId(currentRowData);
      const updatedData = { ...modalData };

      updateRowDataAndTrackChanges(
        itemId,
        currentRowData.id || "",
        updatedData
      );

      // Validate ngay dữ liệu hợp nhất để bắt lỗi thiếu trường nếu có
      validateRowData({ ...(currentRowData as ContainerData), ...(updatedData as ContainerData) });
    }
    setCargoTypeModalVisible(false);
    setCurrentRowData(null);
    setCurrentCargoType("");
  }, [currentRowData, updateRowDataAndTrackChanges, validateRowData]);

  const handleCargoTypeModalCancel = useCallback(() => {
    // Khi cancel mà chưa nhập đủ -> vẫn validate để sinh lỗi required
    if (currentRowData) {
      const itemId = getItemId(currentRowData);
      const currentRow = rowData.find(row => getItemId(row) === itemId);
      if (currentRow) {
        validateRowData(currentRow);
      }
    }
    setCargoTypeModalVisible(false);
    setCurrentRowData(null);
    setCurrentCargoType("");
  }, [currentRowData, rowData, validateRowData]);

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

      if (fieldName === "cargoType" && event.oldValue !== newValue) {
        const cargoType = newValue;

        if (cargoType === "DG" || cargoType === "OG" || cargoType === "RF" || cargoType === "DR" || cargoType === "OD") {
          setCurrentCargoType(cargoType);
          setCurrentRowData(event.data);
          setCargoTypeModalVisible(true);
          return;
        }
      }

      if (fieldName === "oprCd" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCd: newValue,
              localSztp,
            });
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
          const rowIndex = event.rowIndex ?? -1;
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      if (fieldName === "localSztp" && newValue) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCd,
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
        const allCusIDs = rowData
          .map((row) => row.cntrNo)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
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
      const newRowOptions: Record<number, string[]> = {};
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCd) {
          const options = fetchFilteredLocalSZPTOptions(row.oprCd);
          newRowOptions[i] = options;
        } else {
          newRowOptions[i] = [];
        }
      }
      setRowOptions(newRowOptions);
    };

    if (rowData.length > 0) {
      loadRowOptions();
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
        headerClass: "header-with-asterisk",
        sortable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "bookingNo", params);
        },
      },
      {
        field: "oprCd",
        headerClass: "header-with-asterisk",
        headerName: t("operatingCarrier"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCd", params);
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
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "status", params);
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
        field: "cargoType",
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
          return itemErrorCellStyle(itemId, "cargoType", params);
        },
      },
      {
        field: "goods",
        headerName: t("goods"),
        headerClass: "header-with-asterisk",
        sortable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "goods", params);
        },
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
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const handleDelete = useCallback(async () => {
    // setLoading(true);
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            // await deleteLenhHaContHang(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(error.response?.data?.message);
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
    // setLoading(false);
  }, [rowData, mes]);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [validationErrors]);

  useEffect(() => {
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

  const onSave = useCallback(async () => {
    if (!selectedShipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    if (editedRows.length > 0) {
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);
      try {
        let allRowsToValidate: any[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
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

        if (newRows.length > 0) {
          const dataNew = newRows.map((row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(
                ([, value]) => value !== null && value !== ""
              )
            ) as ContainerData;

            const dataWithShipInfo = {
              ...filteredRow,
              shipKey: selectedShipKey,
              shipID: selectedShipKey,
              imVoy: selectedShipKey,
              exVoy: selectedShipKey,
              shipYear: selectedShipKey,
              shipVoy: selectedShipKey,
              berthDate: new Date(),
              laneID: '', 
            };
            return dataWithShipInfo;
          });

          const response = await AddCreditLenhHaContHang(dataNew);
          showSuccess(mes("success.rowsAdded", { count: dataNew.length }));

          // Nếu là trả sau và có callback, gọi trang hoàn thành
          if (paymentType === "THU_SAU" && onPaymentComplete) {
            const generatedOrderCode = response?.data?.orderCode || `HA${Date.now()}`;
            onPaymentComplete(generatedOrderCode);
            return;
          }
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
  }, [editedRows, setRowData, fetchAllOptions, validateRowData, rowData, mes, changedValues, selectedShipKey, selectedPayer, selectedShipper]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (!selectedShipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      if (count > 0) {
        const newRows: ContainerData[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            cntrClass: "0",
            cntrNo: "",
            bookingNo: "",
            oprCd: "",
            localSztp: "",
            isoSztp: "",
            status: "",
            pod: "",
            fpod: "",
            cargoType: "",
            goods: "",
            vgm: 0,
            cmdWeight: "",
            sealNo: "",
            sealNo1: "",
            isLocal: "",
            berthDate: new Date(),
            issueDate: new Date(),
            payerType: "",
            paymentType: "",
            cusCd: selectedPayer,
            shipperName: selectedShipper,
            class: "",
            unno: "",
            oogTop: "",
            oogLeft: "",
            oogRight: "",
            oogBack: "",
            oogFront: "",
            temperature: "",
            vent: "",
            ventUnit: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedShipKey, selectedPayer, selectedShipper, t]
  );

  useImperativeHandle(ref, () => ({
    validateRows: () => {
      if (!rowData || rowData.length === 0) {
        return false;
      }
      const invalid = rowData.filter((row) => !validateRowData(row));
      if (invalid.length > 0) {
        if (gridRef.current && gridRef.current.api) {
          const firstIndex = rowData.findIndex((r) => getItemId(r) === getItemId(invalid[0]));
          if (firstIndex >= 0) {
            gridRef.current.api.ensureIndexVisible(firstIndex, "middle");
          }
        }
        return false;
      }
      return true;
    },
  }));

  return (
    <Card className="table-card"
    >
      <AgGridComponent
        loading={loading}
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={4}
        rowSelection="multiple"
        onSelectionChanged={onSelectionChanged}
        showActionButtons={true}
        actionButtonsProps={{
          rowSelected,
          showAddRowsModal: true,
          onModalOk: handleModalOk,
          onDelete: handleDelete,
          modalInitialCount: 1,
          onSave: onSave,
          saveButtonContent: (
            <>
              <GiMoneyStack size={20} /> {paymentType === "THU_SAU" ? "Lưu thu sau" : "Thanh toán"}
            </>
          ),
        }}
      />

      <CargoTypeModal
        visible={cargoTypeModalVisible}
        cargoType={currentCargoType}
        initialData={currentRowData || {}}
        onConfirm={handleCargoTypeModalConfirm}
        onCancel={handleCargoTypeModalCancel}
      />
    </Card>
  );
});

export default ContainerList;
