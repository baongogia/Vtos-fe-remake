/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getListContainerExport,
  updateImportReconcile,
} from "@/services/om/api";
import {
  getCargoTypeTable,
  getCntrClass,
  getDeliveryMethod,
  getFPODTable,
  getLocalSZPT,
  getModeTable,
  getOPR,
  getPODTable,
  getPORTCDTable,
  getTransitMode,
} from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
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
import { toast } from "react-toastify";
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
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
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
      const searchOprFilter: any = [];
      searchOprFilter.push({
        key: "isOpr",
        type: "=",
        value: true,
      });
      const oprCd = await getOPR(searchOprFilter);
      const options = oprCd.data.data.map((item: any) => item.cusCD);
      // Ensure the special item is always included
      setOprOptions(options);
      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      setPortCDOptions(ports);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      setPodOptions(pods);

      const fPod = await getFPODTable();
      const fPods = fPod.data.map((item: any) => item.portCD);
      setFPodOptions(fPods);

      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      setCargoOptions(cargoTypes);
      const mode = await getModeTable();
      const modes = mode.data.data.map((item: any) => ({
        label: item.cjModeName, // Hiển thị tên
        value: item.cjModeCD, // Lưu mã
      }));
      setModeOptions(modes);

      const method = await getDeliveryMethod();
      const methods = method.data.data.map((item: any) => ({
        label: item.dMethodName, // Hiển thị tên
        value: item.dMethodCD, // Lưu mã
      }));
      setMethodOptions(methods);

      const cntrClass = await getCntrClass();
      const cntrClasss = cntrClass.data.data.map((item: any) => ({
        label: item.className, // Hiển thị tên
        value: item.classCode, // Lưu mã
      }));
      setCntrClassOptions(cntrClasss);

      const transitMode = await getTransitMode();
      const transitModes = transitMode.data.data.map((item: any) => ({
        label: item.transitName, // Hiển thị tên
        value: item.transitCD, // Lưu mã
      }));
      setTransitModes(transitModes);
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
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            toast.warning(mes("nofind")); // Không tìm thấy
          } else {
            toast.success(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        toast.error(error.response.data || "Lỗi khi tải dữ liệu.");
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
              mId, data: mergedData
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
              toast.warning(
                "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
              );
              return;
            }
            toast.warning(
              "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
            );
            return;
          }
          const rowIndex = event.rowIndex ?? -1; // Default to -1 if rowIndex is null
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          toast.success("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          toast.error("Có lỗi xảy ra khi lấy kích cỡ nội bộ");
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

            toast.warning("Kích cỡ nội bộ không tồn tại");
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
          toast.error("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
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
      toast.warning(mes("warning.selectShipFirst"));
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
      toast.warning(mes("warning.selectShipFirst"));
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
        cellEditor: SearchableSelectCellEditor,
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
      toast.success(
        mes("success.customersUpdated", { count: changedValues.length })
      );

      isActionRef.current = "action";
      setChangedValues([]);
      fetchDataCus();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      toast.error(mes("error.processingRows", { error: errorMessage }));
    }
  }, [mes, fetchDataCus, changedValues]);

  // Hàm kiểm tra một hàng có hợp lệ hay không
  const isRowValid = (row: any): boolean => {
    // Danh sách các cặp field cần so sánh
    const fieldPairs: [string, string][] = [
      ['mCntrNo', 'cCntrNo'],
      ['mOprCD', 'cOprCD'],
      ['mLocalSztp', 'cLocalSztp'],
      ['mIsoSztp', 'cIsoSztp'],
      ['mStatus', 'cStatus'],
      ['mCmdWeight', 'cCmdWeight'],
      ['mCCangXD', 'cPortCD'],
      ['mPod', 'cPod'],
      ['mFpod', 'cFpod'],
      ['mCntrClass', 'cCntrClass'],
      ['mDMethodCD', 'cDMethodCD'],
      ['mCJModeCD', 'cCJModeCD'],
      ['mCargoTypeCD', 'cCargoTypeCD'],
      ['mIsLocal', 'cIsLocal'],
      ['mClass', 'cClass'],
      ['mUnno', 'cUnno'],
      ['mTemperature', 'cTemperature'],
      ['mTransist', 'cTransist'],
    ];

    // Nếu có bất kỳ cặp nào mà giá trị không khớp thì hàng đó được coi là có lỗi (sẽ hiển thị màu đỏ)
    return fieldPairs.every(([mField, cField]) => row[mField] === row[cField]);
  };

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
              onClick={() => {
                const updatedData = rowData.map((row) => ({
                  ...row,
                  hasCompared: isRowValid(row) ? true : row.hasCompared,
                }));
                setRowData(updatedData);
              }}
            >
              {t("checkall")}
            </Button>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                // marginBottom: 12,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={() => { }}
                onDelete={() => { }}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default Reconcile;
