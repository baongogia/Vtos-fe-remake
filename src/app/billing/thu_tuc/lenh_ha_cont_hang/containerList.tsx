/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import CargoTypeModal from "@/components/CargoTypeModal";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  addItemError,
  clearAllItemErrors,
  removeItemError,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ContainerData } from "@/model/billing/containerData";
import { MesError } from "@/model/error";
import { checkContainer } from "@/services/billing/apti";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card } from "antd";
import { Checkbox } from "antd/lib";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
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
  resetData: () => void;
  hasValidationErrors: () => boolean;
}

const ContainerList = forwardRef<ContainerListRef, ContainerListProps>(
  function ContainerList(
    {
      selectedShipKey,
      rowData,
      setRowData,
      selectedPayer,
      selectedShipper,
    }: ContainerListProps,
    ref
  ) {
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("UnloadCont");
    const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
    const [rowSelected, setRowSelected] = useState<number>(0);
    const [cargoTypeModalVisible, setCargoTypeModalVisible] = useState(false);
    const [currentCargoType, setCurrentCargoType] = useState<string>("");
    const [currentRowData, setCurrentRowData] = useState<ContainerData | null>(
      null
    );
    const [localSztpOptions, setLocalSztpOptions] = useState<
      { oprCD: string; localSztp: string }[]
    >([]);
    const [cargoOptions, setCargoOptions] = useState<
      { label: string; value: string }[]
    >([]);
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
          const hasErrors = errorMessages.length > 0;
          return {
            ...row,
            errorMessages: errorMessages,
            isError: hasErrors,
            isSaved: !hasErrors,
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
          { field: "bookingNo", label: t("bookingNoOrBL") },
          { field: "localSztp", label: t("internalSize") },
          { field: "oprCd", label: t("operatingCarrier") },
          { field: "status", label: t("fullEmpty") },
          { field: "pod", label: t("portOfDischarge") },
          { field: "fpod", label: t("portOfDestination") },
          { field: "cargoTypeCD", label: t("cargoType") },
          { field: "cmdWeight", label: t("cmdWeight") },
          { field: "isLocal", label: t("isLocal") },
          { field: "cmdCd", label: t("goods") },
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

        // Kiểm tra nếu cargoTypeCD đặc biệt mà chưa nhập đủ -> báo lỗi cargoTypeCD
        if (
          data.cargoTypeCD &&
          ["DG", "OG", "RF", "DR", "OD"].includes(data.cargoTypeCD)
        ) {
          const hasRequiredFields = (() => {
            if (data.cargoTypeCD === "DG") return data.class && data.unno;
            if (data.cargoTypeCD === "OG")
              return (
                data.oogTop &&
                data.oogLeft &&
                data.oogRight &&
                data.oogBack &&
                data.oogFront
              );
            if (data.cargoTypeCD === "OD")
              return (
                data.class &&
                data.unno &&
                data.oogTop &&
                data.oogLeft &&
                data.oogRight &&
                data.oogBack &&
                data.oogFront
              );
            if (data.cargoTypeCD === "DR")
              return (
                data.temperature &&
                data.vent &&
                data.ventUnit &&
                data.class &&
                data.unno
              );
            if (data.cargoTypeCD === "RF")
              return data.temperature && data.vent && data.ventUnit;
            return true;
          })();

          if (!hasRequiredFields) {
            // Tạo lỗi trực tiếp cho cargoTypeCD field
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field: "cargoTypeCD",
                  message: t("warning.Required", { fields: t("cargoTypeCD") }),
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
        const pod = await getPORTTableByShipKey(selectedShipKey, "POD", "1");
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
        setFPodOptions(fpod.data.data);
        setDuplicateCusIDs([]);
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
          // Sắp xếp theo localSztp (A -> Z, có hỗ trợ tiếng Việt)
          const sorted = response.data.data
            .slice()
            .sort((a: { localSztp: string }, b: { localSztp: string }) =>
              a.localSztp.localeCompare(b.localSztp, "vi")
            );

          setLocalSztpOptions(sorted);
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

        if (event && gridRef.current && gridRef.current.api) {
          event.api.refreshCells({
            rowNodes: [event.node],
            columns: Object.keys(updatedData),
          });
        }
      },
      [rowData]
    );

    const handleCargoTypeModalConfirm = useCallback(
      (modalData: Partial<ContainerData>) => {
        if (currentRowData) {
          const itemId = getItemId(currentRowData);
          const updatedData = { ...modalData };

          updateRowDataAndTrackChanges(
            itemId,
            currentRowData.id || "",
            updatedData
          );

          // Validate ngay dữ liệu hợp nhất để bắt lỗi thiếu trường nếu có
          validateRowData({
            ...(currentRowData as ContainerData),
            ...(updatedData as ContainerData),
          });
        }
        setCargoTypeModalVisible(false);
        setCurrentRowData(null);
        setCurrentCargoType("");
      },
      [currentRowData, updateRowDataAndTrackChanges, validateRowData]
    );

    const handleCargoTypeModalCancel = useCallback(() => {
      // Khi cancel mà chưa nhập đủ -> vẫn validate để sinh lỗi required
      if (currentRowData) {
        const itemId = getItemId(currentRowData);
        const currentRow = rowData.find((row) => getItemId(row) === itemId);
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
        const { newValue, node } = event;
        const fieldName: any = event.colDef.field;
        const unitKey = event.data.unitKey;

        // Chỉ validate các field required
        const requiredFields = [
          "cntrNo",
          "bookingNo",
          "localSztp",
          "oprCd",
          "status",
          "pod",
          "fpod",
          "cargoTypeCD",
          "cmdWeight",
          "isLocal",
          "cmdCd",
        ];

        if (requiredFields.includes(fieldName)) {
          validateField(
            fieldName,
            newValue,
            true,
            fieldName,
            "string",
            itemId,
            mes
          );
        }
        if (fieldName === "cntrNo") {
          // Sử dụng hàm checkContainerField đã được cập nhật để xử lý tất cả validation
          await checkContainerField(itemId, id, newValue, unitKey, node);
        }

        if (fieldName === "status") {
          // Nếu nhập status mà chưa có cntrNo thì không check
          if (!event.data.cntrNo) {
            store.dispatch(removeItemError({ itemId, field: "cntrNo" }));
          }
        }

        if (fieldName === "cargoTypeCD" && event.oldValue !== newValue) {
          const cargoTypeCD = newValue;

          if (
            cargoTypeCD === "DG" ||
            cargoTypeCD === "OG" ||
            cargoTypeCD === "RF" ||
            cargoTypeCD === "DR" ||
            cargoTypeCD === "OD"
          ) {
            setCurrentCargoType(cargoTypeCD);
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
            const cmdWeight = newValue.toString().startsWith("2") ? 2.3 : 4;
            updateRowDataAndTrackChanges(itemId, id, { isoSztp, cmdWeight });
            setValidationErrors((prev) =>
              prev.filter((error) => error !== "localSztp")
            );
          } catch (error) {
            console.error("Error validating localSztp:", error);
          }
        }
      },
      [mes, fetchFilteredLocalSZPTOptions, updateRowDataAndTrackChanges]
    );

    useEffect(() => {
      const loadRowOptions = () => {
        const newRowOptions: Record<number, string[]> = {};
        for (let i = 0; i < rowData.length; i++) {
          const row = rowData[i];
          if (row.oprCd) {
            // Luôn fetch lại options theo oprCd hiện tại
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
    }, [rowData, localSztpOptions, fetchFilteredLocalSZPTOptions]);

    // Hàm kiểm tra trùng lặp container trong danh sách hiện tại
    const checkDuplicateContainers = useCallback(
      (containerNo: string, currentUnitKey: string): boolean => {
        const duplicates = rowData.filter(
          (row) => row.cntrNo === containerNo && row.unitKey !== currentUnitKey
        );

        if (duplicates.length > 0) {
          setDuplicateCusIDs(duplicates.map((row) => row.cntrNo));
          return true; // Có trùng lặp
        }

        // Xóa khỏi danh sách trùng lặp nếu không còn trùng
        setDuplicateCusIDs((prev) =>
          prev.filter((cntr) => cntr !== containerNo)
        );
        return false; // Không trùng lặp
      },
      [rowData]
    );

    // Hàm riêng để check container
    const checkContainerField = useCallback(
      async (
        itemId: string,
        id: string,
        newValue: string,
        unitKey: string,
        node: any
      ) => {
        // Kiểm tra trùng lặp local trước
        const hasLocalDuplicate = checkDuplicateContainers(newValue, unitKey);

        if (hasLocalDuplicate) {
          store.dispatch(
            addItemError({
              itemId,
              error: {
                field: "cntrNo",
                message: "Số container đã tồn tại trong danh sách!",
              },
            })
          );

          updateRowDataAndTrackChanges(
            itemId,
            id,
            { isError: true, isSaved: false },
            undefined
          );

          if (gridRef.current && gridRef.current.api) {
            gridRef.current.api.refreshCells({
              rowNodes: [node],
              columns: ["cntrNo"],
            });
          }

          showError("Số container đã tồn tại trong danh sách!");
          return false;
        }

        // Nếu không trùng local, kiểm tra với hệ thống
        const data = [
          {
            unitKey: String(unitKey),
            cntrNo: newValue,
          },
        ];

        try {
          const resError = await checkContainer(data);
          if (resError.data.error) {
            // Có lỗi - container đã tồn tại trong hệ thống
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field: "cntrNo",
                  message:
                    resError.data.error[0]?.message ||
                    "Số container đã tồn tại trong hệ thống!",
                },
              })
            );

            updateRowDataAndTrackChanges(
              itemId,
              id,
              { isError: true, isSaved: false },
              undefined
            );

            if (gridRef.current && gridRef.current.api) {
              gridRef.current.api.refreshCells({
                rowNodes: [node],
                columns: ["cntrNo"],
              });
            }

            showError("Số container đã tồn tại trong hệ thống!");
            return false;
          } else {
            // Xóa lỗi cntrNo nếu có
            store.dispatch(removeItemError({ itemId, field: "cntrNo" }));

            // Cập nhật trạng thái thành công
            updateRowDataAndTrackChanges(
              itemId,
              id,
              { isError: false, isSaved: true },
              undefined
            );

            return true;
          }
        } catch (error) {
          console.error("Lỗi khi check container:", error);
          showError("Có lỗi xảy ra khi kiểm tra container!");
          return false;
        }
      },
      [updateRowDataAndTrackChanges, checkDuplicateContainers]
    );

    // Effect để check container khi component mount
    useEffect(() => {
      if (rowData.length > 0) {
        rowData.forEach((row) => {
          if (row.cntrNo) {
            checkContainerField(
              getItemId(row),
              "",
              row.cntrNo,
              row.unitKey,
              row
            );
          }
        });
      }
    }, []);

    const columnDefs: ColDef[] = useMemo(
      () => [
        {
          field: "cntrNo",
          headerClass: "header-with-asterisk",
          headerName: t("containerNo"),
          editable: true,
          filter: true,
          cellEditorParams: { maxLength: 11 },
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
          cellRendererSelector: (params: any) => {
            if (!isValidISOContainerNo(params.value)) {
              return {
                component: CustomInvalidCntrNoISORenderer,
                params: { style: { color: "red" } },
              };
            }
            return undefined;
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
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isoSztp", params);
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
          field: "cmdCd",
          headerName: t("goods"),
          headerClass: "header-with-asterisk",
          sortable: true,
          cellStyle: (params) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cmdCd", params);
          },
        },
        {
          field: "vgm",
          headerName: "VGM",
          cellEditor: "agCheckboxCellEditor",
          cellStyle: { display: "flex", justifyContent: "center" },
          cellRenderer: (params: any) => {
            const checked = params.data.vgm;
            const itemId = getItemId(params.data);
            return (
              <Checkbox
                key={`vgm-${itemId}`}
                checked={checked}
                onChange={(e) => {
                  const newVal = e.target.checked;
                  // 1) cập nhật trực tiếp vào ag-grid row data
                  params.node.setDataValue("vgm", newVal);
                  setRowData((prev: any[]) =>
                    prev.map((item) => {
                      if (getItemId(item) === itemId) {
                        return { ...item, vgm: newVal };
                      }
                      return item;
                    })
                  );
                }}
              />
            );
          },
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
          field: "terminalCode",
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

    const handleGenerateTemplate = () => {
      generateExcelTemplate(
        columnDefs,
        "lenh-ha-cont-hang-template",
        foreignKeyMappings
      );
    };

    const foreignKeyMappings = [
      {
        field: "oprCd",
        options: oprOptions.map((value) =>
          typeof value === "string" ? { label: value, value: value } : value
        ),
      },
      {
        field: "status",
        options: [
          { label: "Full", value: "F" },
          { label: "Empty", value: "E" },
        ],
      },
      {
        field: "pod",
        options: podOptions.map((value) =>
          typeof value === "string" ? { label: value, value: value } : value
        ),
      },
      {
        field: "fpod",
        options: fPodOptions.map((value) =>
          typeof value === "string" ? { label: value, value: value } : value
        ),
      },
      {
        field: "cargoTypeCD",
        options: cargoOptions,
      },
      {
        field: "isLocal",
        options: hangNoiNgoaiOptions,
      },
      {
        field: "terminalCode",
        options: terminalptions,
      },
      {
        field: "vgm",
        options: [
          { label: "Có", value: "true" },
          { label: "Không", value: "false" },
        ],
      },
    ];
    const normalizeDataTypes = (item: Partial<ContainerData>) => {
      // Danh sách các fields là string hoặc undefined
      const stringFields = [
        "cntrNo",
        "bookingNo",
        "oprCd",
        "localSztp",
        "isoSztp",
        "status",
        "pod",
        "fpod",
        "cargoTypeCD",
        "cmdCd",
        "vgm",
        "cmdWeight",
        "sealNo",
        "sealNo1",
        "isLocal",
        "payerType",
        "paymentType",
        "cusCd",
        "shipperName",
        "terminalCode",
        "class",
        "unno",
        "oogTop",
        "oogLeft",
        "oogRight",
        "oogBack",
        "oogFront",
        "temperature",
        "vent",
        "ventUnit",
      ];

      const normalizedData: Partial<ContainerData> = { ...item };
      stringFields.forEach((field) => {
        const value = item[field as keyof ContainerData];
        if (value === undefined || value === null || value === "") {
          normalizedData[field as keyof ContainerData] = undefined;
        } else {
          normalizedData[field as keyof ContainerData] = String(value) as any;
        }
      });
      return normalizedData;
    };

    const handleImportData = async (data: Partial<ContainerData>[]) => {
      setLoading(true);
      let dataMes: MesError[] = [];
      const batchSize = 100;

      try {
        console.log("Importing data:", data);
        const dataWithShipKey = data.map((item) => ({
          ...normalizeDataTypes(item),
          unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
        }));

        // Chia dữ liệu thành các batch
        const batches = [];
        for (let i = 0; i < dataWithShipKey.length; i += batchSize) {
          batches.push(dataWithShipKey.slice(i, i + batchSize));
        }

        showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);

        // Xử lý tất cả batch song song
        const batchPromises = batches.map(async (batch, batchIndex) => {
          try {
            const data = batch.map((item) => ({
              unitKey: item.unitKey,
              cntrNo: item.cntrNo,
              fe: item.status,
            }));
            const res = await checkContainer(data);

            let batchErrors: MesError[] = [];
            if (res.data.error) {
              // Thêm lỗi từ batch hiện tại
              const arr2UnitKeys = res.data.error.map((item: any) => item.item);
              const output = batch.filter(
                (item) => !arr2UnitKeys.includes(item.unitKey)
              );
              setRowData((prev) => [...prev, ...output] as ContainerData[]);
              batchErrors = res.data.error.map((erro: any) => {
                const mesError = {
                  unitKey: erro.item,
                  field: "cntrNo",
                  mes: erro.message,
                };
                return mesError;
              });
            } else {
              setRowData((prev) => [...prev, ...batch] as ContainerData[]);
            }
            return {
              batchIndex,
              success: true,
              errors: batchErrors,
              processedCount: batch.length,
            };
          } catch (batchError: any) {
            console.error(`Lỗi khi xử lý batch ${batchIndex + 1}:`, batchError);
            // Tạo lỗi cho tất cả records trong batch này
            const batchErrors = batch.map((item, index) => ({
              unitKey: item.unitKey || `batch_${batchIndex}_${index}`,
              field: "cntrNo",
              mes:
                batchError.response?.data?.message ||
                batchError.message ||
                "Lỗi không xác định",
            }));

            return {
              batchIndex,
              success: false,
              errors: batchErrors,
              processedCount: batch.length,
            };
          }
        });

        // Chờ tất cả batch hoàn thành
        const batchResults = await Promise.all(batchPromises);
        console.log("batchResults", batchResults);

        // Tổng hợp kết quả
        batchResults.forEach((result) => {
          dataMes = [...dataMes, ...result.errors];
        });

        // const successfulBatches = batchResults.filter((r) => r.success).length;
        // showInfo(
        //   `Đã hoàn thành ${successfulBatches}/${batches.length} batch(s) thành công`
        // );
        if (dataMes.length > 0) {
          showWarning(`Có ${dataMes.length} records gặp lỗi khi import`);
        }
      } catch (error: any) {
        console.error("Lỗi tổng quát khi import:", error);
        showError(
          error.response?.data?.message ||
            error.message ||
            "Lỗi không xác định khi import dữ liệu"
        );
      } finally {
        setLoading(false);
      }
      return dataMes;
    };
    const importExcelComponent = (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          minWidth: "120px",
        }}
      >
        <ImportExcel<ContainerData>
          columns={columnDefs}
          onImport={handleImportData}
          buttonText="Nhập Excel"
          uniqueFields={["cntrNo"]}
          foreignKeyMappings={foreignKeyMappings}
        />
        <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
          Tải mẫu Excel
        </Button>
      </div>
    );

    const handleDelete = useCallback(async () => {
      // setLoading(true);
      const selectedNodes = gridRef.current?.api.getSelectedNodes();

      if (selectedNodes && selectedNodes.length > 0) {
        const selectedData = selectedNodes.map((node) => node.data);
        const remainingRows = [...rowData];

        for (const data of selectedData) {
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          store.dispatch(
            removeItemError({ itemId: getItemId(data), field: "" })
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setRowData(remainingRows);
      } else {
        showWarning(mes("warning.noRowsSelected"));
      }
    }, [rowData]);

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
              cntrNo: "",
              bookingNo: "",
              oprCd: "",
              localSztp: "",
              isoSztp: "",
              status: "",
              pod: "",
              fpod: "",
              cargoTypeCD: "",
              cmdCd: "",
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
              terminalCode: "",
              class: "",
              unno: "",
              oogTop: "",
              oogLeft: "",
              oogRight: "",
              oogBack: "",
              oogFront: "",
              vgm: false,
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

        // Kiểm tra trùng lặp container trong toàn bộ danh sách
        const duplicateContainers = new Map<string, string[]>();
        rowData.forEach((row) => {
          if (row.cntrNo) {
            if (!duplicateContainers.has(row.cntrNo)) {
              duplicateContainers.set(row.cntrNo, []);
            }
            duplicateContainers.get(row.cntrNo)!.push(row.unitKey);
          }
        });

        // Tìm các container bị trùng lặp
        const hasDuplicates = Array.from(duplicateContainers.entries()).some(
          ([, unitKeys]) => unitKeys.length > 1
        );

        if (hasDuplicates) {
          const duplicateList = Array.from(duplicateContainers.entries())
            .filter(([, unitKeys]) => unitKeys.length > 1)
            .map(([cntrNo]) => cntrNo);

          setDuplicateCusIDs(duplicateList);
          showWarning(
            `Có ${
              duplicateList.length
            } container bị trùng lặp: ${duplicateList.join(", ")}`
          );
          return false;
        }

        // Kiểm tra validation từng row
        const invalid = rowData.filter((row) => !validateRowData(row));
        if (invalid.length > 0) {
          if (gridRef.current && gridRef.current.api) {
            const firstIndex = rowData.findIndex(
              (r) => getItemId(r) === getItemId(invalid[0])
            );
            if (firstIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(firstIndex, "middle");
            }
          }
          return false;
        }
        return true;
      },
      hasValidationErrors: () => {
        // Kiểm tra xem có lỗi validation nào trong itemErrorsFromRedux không
        return Object.keys(itemErrorsFromRedux).length > 0;
      },
      resetData: () => {
        store.dispatch(clearAllItemErrors()); // Clear errors khi reset
        setRowData([]);
        setDuplicateCusIDs([]);
        setRowSelected(0);
        setCargoTypeModalVisible(false);
        setCurrentCargoType("");
        setCurrentRowData(null);
        setValidationErrors([]);
        setRowOptions({});
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.clearFocusedCell();
        }
      },
    }));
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

    return (
      <Card className="table-card">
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
          onFillChanges={fillChangesHandler}
          actionButtonsProps={{
            rowSelected,
            hideSave: true,
            showAddRowsModal: true,
            onModalOk: handleModalOk,
            onDelete: handleDelete,
            modalInitialCount: 1,
          }}
          showExportExcel={true}
          exportFileName="Mẫu-Quay-Job-Nhập-sà-lan.xlsx"
          importComponent={importExcelComponent}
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
  }
);

export default ContainerList;
