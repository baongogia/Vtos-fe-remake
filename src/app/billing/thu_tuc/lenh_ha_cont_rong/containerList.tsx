/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Button, Card } from "antd";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { GiMoneyStack } from "react-icons/gi";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  addItemError,
  clearAllItemErrors,
  removeItemError,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { store } from "@/lib/store";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getLocalSZPT, getOperatorDropdown } from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useSelector } from "react-redux";

import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getCntrSztpMap } from "@/services/ca/api";
import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import { ContainerAttachService } from "@/model/billing/containerData";
import { checkContainer } from "@/services/billing/apti";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
import { MesError } from "@/model/error";
import usePasteHandler from "@/utils/client/usePasteHandler";

interface ContainerListProps {
  selectedOwner?: string;
  rowData: ContainerAttachService[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerAttachService[]>>;
  selectedPayer?: string;
  onPaymentComplete?: (generatedOrderCode: string) => void;
}

export interface ContainerListRef {
  validateRows: () => boolean;
  resetData: () => void;
  hasValidationErrors: () => boolean;
}

const ContainerList = forwardRef<ContainerListRef, ContainerListProps>(
  function ContainerList(
    { rowData, setRowData, selectedPayer }: ContainerListProps,
    ref
  ) {
    const t = useTranslations("EmptyContReleaseOrder");
    const gridRef = useRef<AgGridReact>(null);
    const mes = useTranslations("HandleNotion");
    const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
    const [rowSelected, setRowSelected] = useState<number>(0);
    const [loading, setLoading] = useState(false);

    const [localSztpOptions, setLocalSztpOptions] = useState<
      { oprCD: string; localSztp: string }[]
    >([]);
    const [cargoOptions, setCargoOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [oprOptions, setOprOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const offsetRef = useRef<number>(0);
    const itemErrorsFromRedux = useSelector(selectAllItemErrors);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
    const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
    const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
    const [hangNoiNgoaiOptions] = useState([
      { value: "L", label: mes("domestic") },
      { value: "F", label: mes("foreign") },
    ]);
    const fetchAllOptions = useCallback(async () => {
      try {
        await fetchAllDropdownOptions(
          {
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

    useEffect(() => {
      const fetchFilter = async () => {
        try {
          const searchFilter: any = [];
          const resOpr = await getOperatorDropdown(searchFilter);
          setOprOptions(resOpr.data.data || []);
        } catch (error) {
          console.error("Error fetching filter data:", error);
        }
      };
      fetchFilter();
    }, []);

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
            isError: itemErrorsFromRedux.length > 0 ? true : false,
            isSaved: itemErrorsFromRedux.length > 0 ? false : true,
          };
        })
      );
    }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

    const validateRowData = useCallback(
      (data: ContainerAttachService): boolean => {
        let isValid = true;
        const itemId = getItemId(data);
        const errorMessages: string[] = [];

        // Chỉ validate những trường có headerClass: "header-with-asterisk"
        const requiredFields: Array<{
          field: keyof ContainerAttachService;
          label: string;
        }> = [
          { field: "cntrNo", label: t("soCont") },
          { field: "oprCD", label: t("hangKhaiThac") },
          { field: "localSztp", label: t("kichCoNoiBo") },
          { field: "isoSztp", label: t("kichCoISO") },
          { field: "cargoTypeCD", label: t("loaiHang") },
          { field: "cmdWeight", label: t("trongLuong") },
          { field: "isLocal", label: t("noiNgoai") },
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

    const onSelectionChanged = useCallback(() => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);
    const fetchFilteredLocalSZPTOptions = useCallback(
      (oprCD: string) => {
        if (!oprCD) return [];
        return localSztpOptions
          .filter((item) => item.oprCD === oprCD)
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
      [setRowData]
    );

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

    const columnDefs = useMemo(
      () => [
        {
          field: "cntrNo",
          headerClass: "header-with-asterisk",
          headerName: t("soCont"),
          editable: true,
          filter: true,
          cellEditorParams: { maxLength: 11 },
          valueSetter: (params: any) => {
            if (params.newValue) {
              params.data.cntrNo = params.newValue.toUpperCase();
              return true;
            }
            return false;
          },
          cellStyle: (params: any) => {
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
                params: {
                  style: { color: "red" },
                },
              };
            } else {
              return undefined;
            }
          },
        },
        {
          headerName: t("hangKhaiThac"),
          field: "oprCD",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: oprOptions,
          },
          valueFormatter: (params: any) => {
            const found = oprOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "oprCD", params);
          },
          valueSetter: (params: any) => {
            if (params.newValue) {
              params.data.oprCD = params.newValue.toUpperCase();
              return true;
            }
            return false;
          },
        },
        {
          headerName: t("kichCoNoiBo"),
          field: "localSztp",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: (params: any) => {
            const rowIndex = params.node.rowIndex;
            return {
              values: rowOptions[rowIndex] || [],
            };
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "localSztp", params);
          },
        },
        {
          headerName: t("kichCoISO"),
          field: "isoSztp",
          headerClass: "header-with-asterisk",
          editable: false,

          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isoSztp", params);
          },
        },
        {
          headerName: t("loaiHang"),
          field: "cargoTypeCD",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: cargoOptions,
          },
          valueFormatter: (params: any) => {
            const found = cargoOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cargoTypeCD", params);
          },
        },
        {
          headerName: t("trongLuong"),
          field: "cmdWeight",
          type: "number",
          headerClass: "header-with-asterisk",
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cmdWeight", params);
          },
        },
        {
          headerName: t("noiNgoai"),
          field: "isLocal",
          headerClass: "header-with-asterisk",
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: hangNoiNgoaiOptions,
          },
          valueFormatter: (params: any) => {
            const found = hangNoiNgoaiOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isLocal", params);
          },
        },
      ],
      [
        cargoOptions,
        oprOptions,
        duplicateCusIDs,
        hangNoiNgoaiOptions,
        itemErrorCellStyle,
        rowOptions,
        t,
      ]
    );

    // Chỉ validate khi component mount lần đầu, không tự động clear errors
    useEffect(() => {
      store.dispatch(clearAllItemErrors());
      if (rowData.length > 0) {
        rowData.forEach((row) => {
          validateRowData(row);
          checkContainerField(row.unitKey, "", row.cntrNo, row.unitKey, row);
        });
      }
    }, [validateRowData]);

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

    const onCellValueChanged = useCallback(
      async (event: CellValueChangedEvent) => {
        const id = event.data.id;
        const itemId = getItemId(event.data);
        const { newValue, node } = event;
        const fieldName: any = event.colDef.field;
        const unitKey = event.data.unitKey;
        validateField(
          fieldName,
          newValue,
          true,
          fieldName,
          "string",
          itemId,
          mes
        );

        if (fieldName === "cntrNo") {
          // Sử dụng hàm checkContainerField đã được cập nhật để xử lý tất cả validation
          await checkContainerField(itemId, id, newValue, unitKey, node);
        }
        if (fieldName === "oprCD" && event.oldValue !== newValue) {
          try {
            const options = await fetchFilteredLocalSZPTOptions(newValue);
            const localSztp = options.length > 0 ? options[0] : null;

            if (options.length === 0) {
              updateRowDataAndTrackChanges(itemId, id, {
                oprCD: newValue,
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
            // const sortedOptions = sortOptions(options);

            if (rowIndex !== -1) {
              setRowOptions((prev) => ({
                ...prev,
                // [rowIndex]: options,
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
            const cmdWeight = newValue.toString().startsWith("2") ? 2.3 : 4;
            const cargoTypeCD = "MT";
            updateRowDataAndTrackChanges(itemId, id, {
              isoSztp,
              cargoTypeCD,
              cmdWeight,
            });
            setValidationErrors((prev) =>
              prev.filter((error) => error !== "localSztp")
            );
          } catch (error) {
            console.error("Error validating localSztp:", error);
          }
        }
      },
      [
        fetchFilteredLocalSZPTOptions,
        updateRowDataAndTrackChanges,
        checkContainerField,
        mes,
      ]
    );

    const handleModalOk = useCallback(
      (count: number) => {
        if (count > 0) {
          const newRows: ContainerAttachService[] = [];
          for (let i = 0; i < count; i++) {
            newRows.push({
              unitKey: `${Date.now()}_${i}`,
              cntrNo: "",
              oprCD: "",
              localSztp: "",
              isoSztp: "",
              cargoTypeCD: "",
              cmdWeight: 0,
              isLocal: "",
            });
          }
          setRowData((prev) => [...newRows, ...prev]);
          showSuccess(mes("success.rowsAdded", { count: count }));
        } else {
          showError(mes("error.invalidRowCount"));
        }
      },
      [mes, selectedPayer]
    );

    const deleteRow = useCallback(async () => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();

      if (selectedNodes && selectedNodes.length > 0) {
        const selectedData = selectedNodes.map((node) => node.data);
        const remainingRows = [...rowData];

        for (const data of selectedData) {
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          console.log("Deleting row with itemId:", getItemId(data));

          store.dispatch(
            removeItemError({ itemId: getItemId(data), field: "" })
          );

          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }

        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } else {
        showWarning(mes("warning.noRowsSelected"));
      }
    }, [rowData, mes]);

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
        setValidationErrors([]);
        setRowOptions({});
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.clearFocusedCell();
        }
      },
    }));

    useEffect(() => {
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.refreshHeader();
      }
    }, [validationErrors]);
    const foreignKeyMappings = [
      {
        field: "cargoTypeCD",
        options: cargoOptions,
      },
      {
        field: "isLocal",
        options: hangNoiNgoaiOptions,
      },
    ];

    const handleGenerateTemplate = () => {
      generateExcelTemplate(
        columnDefs,
        // "mau-lenh-ha-container-rong",
        "Mẫu lệnh hạ container rỗng",
        foreignKeyMappings
      );
    };
    const normalizeDataTypes = (item: Partial<ContainerAttachService>) => {
      // Danh sách các fields là string hoặc undefined
      const stringFields = [
        "cntrNo",
        "oprCD",
        "localSztp",
        "isoSztp",
        "cargoTypeCD",
        "isLocal",
      ];

      const normalizedData: Partial<ContainerAttachService> = { ...item };
      stringFields.forEach((field) => {
        const value = item[field as keyof ContainerAttachService];
        if (value === undefined || value === null || value === "") {
          normalizedData[field as keyof ContainerAttachService] = undefined;
        } else {
          normalizedData[field as keyof ContainerAttachService] = String(
            value
          ) as any;
        }
      });
      return normalizedData;
    };

    const handleImportData = async (
      data: Partial<ContainerAttachService>[]
    ) => {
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
            }));
            const res = await checkContainer(data);

            let batchErrors: MesError[] = [];
            if (res.data.error) {
              // Thêm lỗi từ batch hiện tại
              console.log("Batch errors:", batch);
              console.log("Batch errors response:", res.data.error);
              const arr2UnitKeys = res.data.error.map((item: any) => item.item);
              const output = batch.filter(
                (item) => !arr2UnitKeys.includes(item.unitKey)
              );
              setRowData(
                (prev) => [...prev, ...output] as ContainerAttachService[]
              );
              batchErrors = res.data.error.map((erro: any) => {
                const mesError = {
                  unitKey: erro.item,
                  field: "cntrNo",
                  mes: erro.message,
                };

                return mesError;
              });
            } else {
              setRowData(
                (prev) => [...prev, ...batch] as ContainerAttachService[]
              );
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
        <ImportExcel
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
    const { handleFillChanges: fillChangesHandler } = usePasteHandler(
      () => rowData,
      (newData) => {
        console.log("Filling changes with new data:", newData);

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

    useEffect(() => {
      // Tự động cập nhật rowOptions cho từng dòng khi rowData hoặc localSztpOptions thay đổi
      const newRowOptions: Record<number, string[]> = {};
      rowData.forEach((row, idx) => {
        if (row.oprCD) {
          newRowOptions[idx] = fetchFilteredLocalSZPTOptions(row.oprCD);
        } else {
          newRowOptions[idx] = [];
        }
      });
      setRowOptions(newRowOptions);
    }, [rowData, localSztpOptions, fetchFilteredLocalSZPTOptions]);

    return (
      <Card
        style={{
          // marginTop: 12,
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
          borderRadius: 8,
        }}
      >
        <AgGridComponent
          loading={loading}
          gridRef={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          onCellValueChanged={onCellValueChanged}
          showSearch={false}
          showActionButtons={true}
          onSelectionChanged={onSelectionChanged}
          exportFileName="Lệnh hạ container rỗng.xlsx"
          importComponent={importExcelComponent}
          showExportExcel={true}
          onFillChanges={fillChangesHandler}
          actionButtonsProps={{
            rowSelected,
            hideSave: true,
            showAddRowsModal: true,
            onModalOk: handleModalOk,
            onDelete: deleteRow,
            modalInitialCount: 1,
            saveButtonContent: (
              <>
                <GiMoneyStack size={20} /> Thanh toán
              </>
            ),
          }}
        />
      </Card>
    );
  }
);

export default ContainerList;
