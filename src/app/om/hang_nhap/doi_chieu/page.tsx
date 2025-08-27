/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getListContainerExport,
  updateImportReconcile,
} from "@/services/om/api";
import {
  getCargoTypeTableNew,
  getCntrClass,
  getDeliveryMethodNew,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
  getTransitModeN,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
// Định nghĩa interface Reconcile
interface FormValues {
  shipKeyFromForm?: string;
  matchOption?: string;
  option?: string;
  oprCD?: string;
  status?: string;
}
interface ChangedValue {
  mId: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}

const Reconcile: React.FC = () => {
  const t = useTranslations("Reconcile");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoReconcile[]>([]);
  const isActionRef = useRef("");
  const gridRef = useRef<AgGridReact>(null);
  const [loading, setLoading] = useState(false);
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [modeOptions] = useState([
    { value: "NTAU", label: t("inboundVoyage") },
    { value: "NGTH", label: t("directImport") },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [cntrClassOptions, setCntrClassOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
      const cargoType = await getCargoTypeTableNew();
      setCargoOptions(cargoType.data);

      const method = await getDeliveryMethodNew();
      setMethodOptions(method.data);

      const cntrClass = await getCntrClass();
      const cntrClasss = cntrClass.data.data.map((item: any) => ({
        label: item.className, // Hiển thị tên
        value: item.classCode, // Lưu mã
      }));
      setCntrClassOptions(cntrClasss);

      const transitMode = await getTransitModeN();
      setTransitModes(transitMode.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // Fetch data
  const fetchDataCus = useCallback(
    async (
      shipKeyFromForm?: string,
      matchOption?: string,
      option?: string,
      oprCD?: string,
      status?: string
    ) => {
      if (!shipKeyFromForm) {
        return;
      }
      setLoading(true);
      try {
        const searchFilter: any = [];

        const res = await getListContainerExport(
          searchFilter,
          matchOption || "all_match",
          option || "all_list",
          shipKeyFromForm,
          oprCD || "",
          status || ""
        );
        const allData = res.data.data;
        setRowData(allData);
        const oprCd = await getOPRShipKey(shipKeyFromForm);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(shipKeyFromForm, "POL", "1");
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(
          shipKeyFromForm,
          "POD",
          "1"
        );
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(shipKeyFromForm, "FPOD", "1");
        setFPodOptions(fpod.data.data);

        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        showError(error.response.data || "Lỗi khi tải dữ liệu.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp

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
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const { data, newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường

      const mId = event.data.mId;
      const cId = event.data.cId;

      // Update function to modify `changedValues` and `editedRows`
      const updateRowChanges = (updatedData: Partial<any>) => {
        // Update rowData
        setRowData((prev) =>
          prev.map((row) =>
            row.mCntrNo === event.data.mCntrNo
              ? { ...row, ...updatedData }
              : row
          )
        );
        // Update changedValues
        setChangedValues((prev: any) => {
          if (!mId) {
            return prev;
          }
          const index = prev.findIndex((item: any) => item.mId === mId);
          const existingData = index !== -1 ? prev[index].data : {};
          const mergedData = {
            ...existingData,
            ...updatedData,
            mId,
            cId,
          };

          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              mId,
              data: mergedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { mId, cId, data: mergedData }];
          }
        });

        // Refresh grid cells to reflect changes
        api.refreshCells({
          rowNodes: [node],
          columns: Object.keys(updatedData),
        });
      };
      if (
        (fieldName === "mOprCD" || fieldName === "cOprCD") &&
        event.oldValue !== newValue
      ) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const mLocalSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default
          const cLocalSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default
          if (options.length === 0) {
            if (fieldName === "mOprCD") {
              updateRowChanges({ mOprCD: newValue, mLocalSztp });
            } else {
              updateRowChanges({ cOprCD: newValue, cLocalSztp });
            }

            // Thêm "localSztp" vào danh sách lỗi
            if (!mLocalSztp) {
              showWarning(mes("noLocalSztpForOperator"));
              return;
            }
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
          // showSuccess("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      // }
      if (
        (fieldName === "mLocalSztp" || fieldName === "cLocalSztp") &&
        newValue
      ) {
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
            if (fieldName === "mLocalSztp") {
              updateRowChanges({ mIsoSztp: null });
            } else {
              updateRowChanges({ cIsoSztp: null });
            }

            showWarning(t("localSztpNotExist"));
            return;
          }
          const mIsoSztp = res.data.data[0]?.isoSztp || "";
          const cIsoSztp = res.data.data[0]?.isoSztp || "";
          if (fieldName === "mLocalSztp") {
            updateRowChanges({ mIsoSztp });
          } else {
            updateRowChanges({ cIsoSztp });
          }
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!mId) {
          return prevChangedValues;
        }
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.mId === mId
        );

        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
              mId, // Always include mId
              cId: data?.cId, // Include cId if available, default to null
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            {
              mId,
              data: {
                [fieldName]: newValue,
                mId, // Always include mId
                cId,
              },
            },
          ];
        }
      });
    },
    [fetchFilteredLocalSZPTOptions]
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {}; // Khởi tạo đối tượng chứa các tùy chọn cho từng hàng
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.mOprCD) {
          // Lọc cục bộ dựa trên dữ liệu đã tải
          const options = fetchFilteredLocalSZPTOptions(row.mOprCD);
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
  }, [rowData, fetchFilteredLocalSZPTOptions]); // Gồm cả rowData và hàm lọc trong dependencies
  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const matchOption = form.getFieldValue("matchOption");
    const option = form.getFieldValue("option");
    if (!shipKeyFromForm) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    fetchDataCus(
      shipKeyFromForm,
      matchOption,
      option,
      values.oprCD,
      values.status
    );
  };

  const matchOption = form.getFieldValue("matchOption");
  const option = form.getFieldValue("option");

  const handleSelectShip = (selectedShip: any) => {
    if (selectedShip && selectedShip.shipKey) {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    } else {
      showWarning(mes("warning.selectShipFirst"));
    }
  };

  const checkFieldEquality = useCallback(
    (rowData: any, field1: string, field2: string): boolean => {
      // So sánh hai trường trong dòng
      const value1 = rowData[field1];
      const value2 = rowData[field2];

      return value1 === value2; // Kiểm tra nếu giá trị của hai trường giống nhau
    },
    []
  );

  const applyTextColor = useCallback(
    (
      params: any,
      field1: string,
      field2: string,
      matchOption: string,
      option: string
    ) => {
      const rowData = params.node.data; // Lấy dữ liệu dòng hiện tại
      const isMatched = checkFieldEquality(rowData, field1, field2); // Kiểm tra nếu hai trường khớp

      // Dựa trên matchOption và option, quyết định màu sắc chữ cho ô
      if (matchOption === "all_match" && option === "all_list") {
        return { color: isMatched ? "green" : "red" };
      } else if (matchOption === "matched" && option === "all_list") {
        return isMatched ? { color: "green" } : { color: "red" };
      } else if (matchOption === "unmatched" && option === "all_list") {
        return !isMatched ? { color: "red" } : { color: "green" };
      } else if (
        matchOption === "all_match" &&
        (option === "manifest" || option === "spb")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      } else if (
        (matchOption === "matched" || matchOption === "unmatched") &&
        (option === "manifest" || option === "spb")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      }

      return null;
    },
    [checkFieldEquality]
  );
  // ColumnDefs
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hasCompared",
        headerName: t("reconcile"),
        cellStyle: { display: "flex", justifyContent: "center" },
        cellRenderer: "agCheckboxCellRenderer",
        editable: (params: any) => isRowValid(params.data),
      },
      {
        editable: false,
        field: "mCntrNo",
        headerName: t("cntrNo"),
        cellEditorParams: {
          maxLength: 11,
        },
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrNo",
            "cCntrNo",
            matchOption,
            option
          );
        },
      },
      {
        editable: true,
        field: "mOprCD",
        headerName: t("operator"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mOprCD",
            "cOprCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
      },
      {
        editable: true,
        field: "mLocalSztp",
        headerName: t("size"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mLocalSztp",
            "cLocalSztp",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              // setSelectedValue(newValue); // Lưu giá trị mới vào state
              // Dừng chế độ chỉnh sửa khi giá trị được chọn
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
      },
      {
        editable: false,
        field: "mIsoSztp",
        headerName: t("isoSize"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsoSztp",
            "cIsoSztp",
            matchOption,
            option
          );
        },
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.mLocalSztp ? params.data.mIsoSztp : null;
        },
      },
      {
        editable: true,
        field: "mStatus",
        headerName: t("status"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mStatus",
            "cStatus",
            matchOption,
            option
          );
        },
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
        editable: true,
        field: "mCmdWeight",
        headerName: t("cargoWeight"),
        valueGetter: (params) => {
          // Tự động thêm 2 chữ số sau dấu phẩy
          const value = params.data.mCmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },

        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCmdWeight",
            "cCmdWeight",
            matchOption,
            option
          );
        },
      },
      {
        editable: true,
        field: "mCCangXD",
        headerName: t("cCangXD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCCangXD",
            "cPortCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        editable: true,
        field: "mPod",
        headerName: t("pod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mPod", "cPod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        editable: true,
        field: "mFpod",
        headerName: t("fpod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        editable: true,
        field: "mCntrClass",
        headerName: t("cntrClass"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrClass",
            "cCntrClass",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cntrClassOptions,
        },
        valueFormatter: (params) => {
          const found = cntrClassOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        editable: true,
        field: "mDMethodCD",
        headerName: t("dMethodCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mDMethodCD",
            "cDMethodCD",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: true,
        field: "mCJModeCD",
        headerName: t("cjModeCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCJModeCD",
            "cCJModeCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        editable: true,
        field: "mCargoTypeCD",
        headerName: t("cargoType"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCargoTypeCD",
            "cCargoTypeCD",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: true,
        field: "mIsLocal",
        headerName: t("isLocal"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsLocal",
            "cIsLocal",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: true,
        field: "mClass",
        headerName: "CLASS",
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mClass",
            "cClass",
            matchOption,
            option
          );
        },
      },
      {
        editable: true,
        field: "mUnno",
        headerName: "UNNO",
        cellStyle: (params) => {
          return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
        },
      },
      {
        editable: true,
        field: "mTemperature",
        headerName: t("temperature"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTemperature",
            "cTemperature",
            matchOption,
            option
          );
        },
      },
      {
        editable: true,
        field: "mTransist",
        headerName: t("transistCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTransist",
            "cTransist",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        editable: false,
        field: "cCntrNo",
        headerName: t("cntrNo"),
        cellEditorParams: {
          maxLength: 11,
        },
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrNo",
            "cCntrNo",
            matchOption,
            option
          );
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cOprCD",
        headerName: t("operator"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mOprCD",
            "cOprCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          // allowAddOption: true, // Cho phép thêm option mới
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cLocalSztp",
        headerName: t("size"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mLocalSztp",
            "cLocalSztp",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              // setSelectedValue(newValue); // Lưu giá trị mới vào state
              // Dừng chế độ chỉnh sửa khi giá trị được chọn
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
      },
      {
        editable: false,
        field: "cIsoSztp",
        headerName: t("isoSize"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsoSztp",
            "cIsoSztp",
            matchOption,
            option
          );
        },
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.cLocalSztp ? params.data.cIsoSztp : null;
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cStatus",
        headerName: t("status"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mStatus",
            "cStatus",
            matchOption,
            option
          );
        },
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
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cCmdWeight",
        headerName: t("cmdWeight"),
        valueGetter: (params: any) => {
          // Tự động thêm 2 chữ số sau dấu phẩy
          const value = params.data.cCmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCmdWeight",
            "cCmdWeight",
            matchOption,
            option
          );
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cPortCD",
        headerName: t("cCangXD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCCangXD",
            "cPortCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cPod",
        headerName: t("pod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mPod", "cPod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cFpod",
        headerName: t("fpod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cCntrClass",
        headerName: t("cntrClass"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrClass",
            "cCntrClass",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cntrClassOptions,
        },
        valueFormatter: (params) => {
          const found = cntrClassOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cDMethodCD",
        headerName: t("dMethodCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mDMethodCD",
            "cDMethodCD",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cCJModeCD",
        headerName: t("cjModeCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCJModeCD",
            "cCJModeCD",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cCargoTypeCD",
        headerName: t("cargoType"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCargoTypeCD",
            "cCargoTypeCD",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cIsLocal",
        headerName: t("isLocal"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsLocal",
            "cIsLocal",
            matchOption,
            option
          );
        },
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
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cClass",
        headerName: "CLASS",
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mClass",
            "cClass",
            matchOption,
            option
          );
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cUnno",
        headerName: "UNNO",
        cellStyle: (params) => {
          return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cTemperature",
        headerName: t("temperature"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTemperature",
            "cTemperature",
            matchOption,
            option
          );
        },
      },
      {
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        field: "cTransist",
        headerName: t("transistCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTransist",
            "cTransist",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      matchOption,
      option,
      applyTextColor,
      hangNoiNgoaiOptions,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      transitMode,
      modeOptions,
      methodOptions,
      fe,
      oprOptions,
      cntrClassOptions,
      rowOptions,
    ]
  );

  const onSave = useCallback(async () => {
    if (changedValues.length === 0) {
      showInfo(mes("info.noChanges"));
      return;
    }
    try {
      const shipKeyFromForm = form.getFieldValue("shipKey");
      await Promise.all(
        changedValues.map(async (row: any) => {
          const updateData: any = {
            shipKey: shipKeyFromForm,
            mId: row.mId, // Đảm bảo luôn có mId
            cId: row.cId, // Đảm bảo luôn có cId
            ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
          };

          // // Kiểm tra nếu không có bất kỳ thuộc tính nào bắt đầu bằng "m"
          // const hasMKeys = Object.keys(row.data).some(
          //   (key) => key.startsWith("m") && key !== "mId"
          // );
          // if (!hasMKeys) {
          //   delete updateData.mId; // Xóa `mId` nếu không có thuộc tính khác bắt đầu bằng "m"
          // }

          // // Kiểm tra nếu không có bất kỳ thuộc tính nào bắt đầu bằng "c"
          // const hasCKeys = Object.keys(row.data).some(
          //   (key) => key.startsWith("c") && key !== "cId"
          // );
          // if (!hasCKeys) {
          //   delete updateData.cId; // Xóa `cId` nếu không có thuộc tính khác bắt đầu bằng "c"
          // }
          console.log(updateData);
          await updateImportReconcile(updateData);
        })
      );
      showSuccess(
        mes("success.customersUpdated", { count: changedValues.length })
      );

      isActionRef.current = "action";
      setChangedValues([]);
      fetchDataCus();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
    }
  }, [mes, fetchDataCus, changedValues, form]);

  // Hàm kiểm tra một hàng có hợp lệ hay không
  const isRowValid = useCallback((row: any): boolean => {
    // Danh sách các cặp field cần so sánh
    const fieldPairs: [string, string][] = [
      ["mCntrNo", "cCntrNo"],
      ["mOprCD", "cOprCD"],
      ["mLocalSztp", "cLocalSztp"],
      ["mIsoSztp", "cIsoSztp"],
      ["mStatus", "cStatus"],
      ["mCmdWeight", "cCmdWeight"],
      ["mCCangXD", "cPortCD"],
      ["mPod", "cPod"],
      ["mFpod", "cFpod"],
      ["mCntrClass", "cCntrClass"],
      ["mDMethodCD", "cDMethodCD"],
      ["mCJModeCD", "cCJModeCD"],
      ["mCargoTypeCD", "cCargoTypeCD"],
      ["mIsLocal", "cIsLocal"],
      ["mClass", "cClass"],
      ["mUnno", "cUnno"],
      ["mTemperature", "cTemperature"],
      ["mTransist", "cTransist"],
    ];

    // Nếu có bất kỳ cặp nào mà giá trị không khớp thì hàng đó được coi là có lỗi (sẽ hiển thị màu đỏ)
    return fieldPairs.every(([mField, cField]) => row[mField] === row[cField]);
  }, []);

  const handleCheckAll = useCallback(() => {
    const updatedData = rowData.map((row) => ({
      ...row,
      hasCompared: isRowValid(row) ? true : row.hasCompared,
    }));
    setRowData(updatedData);
    const newChangedValues = updatedData.filter(
      (row, index) => row.hasCompared !== rowData[index]?.hasCompared
    );
    setChangedValues(newChangedValues as any);
  }, [rowData, isRowValid]);

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            layout="inline"
            style={{ display: "flex", alignItems: "center" }}
          >
            {/* Choose Ship */}
            <Form.Item name="shipKey" style={{ flexGrow: 1 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>
            {/* Radio check box  */}
            <Form.Item
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "20px",
              }}
            >
              <Col span={24}>
                <Form.Item name="matchOption" initialValue="all_match">
                  <Radio.Group>
                    <Radio value="all_match">{t("all")}</Radio>
                    <Radio value="matched">{t("fit")}</Radio>
                    <Radio value="unmatched">{t("nofit")}</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="option" initialValue="all_list">
                  <Radio.Group>
                    <Radio value="all_list">{t("all")}</Radio>
                    <Radio value="spb">SBP</Radio>
                    <Radio style={{ marginLeft: 7 }} value="manifest">
                      Manifest
                    </Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Form.Item>

            <Form.Item name="oprCD" style={{ flexGrow: 1, flexShrink: 0 }}>
              <CoperatorSelect
                isOpr
                style={{ minWidth: "100px", height: "36px" }}
                label={`${t("operator")}`}
              />
            </Form.Item>

            <Form.Item name="status" style={{ flexGrow: 1, flexShrink: 0 }}>
              <Cselect
                style={{ minWidth: "100px", height: "36px" }}
                label={`${t("full/empty")}`}
                options={[
                  { value: "F", label: "Full" },
                  { value: "E", label: "Empty" },
                ]}
              />
            </Form.Item>
            {/* Button */}
            <Button
              className="btn-query"
              type="default"
              htmlType="submit"
              style={{
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
                height: "36px",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>

            <Button
              className="btn-query"
              type="default"
              style={{
                height: "36px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={handleCheckAll}
            >
              {t("checkall")}
            </Button>
          </Form>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              loading={loading}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                hideDivider: true,
                onSave: onSave,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default Reconcile;
