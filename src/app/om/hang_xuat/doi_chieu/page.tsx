/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SearchContainer from "@/components/SearchContainer";
// import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cbutton from "@/components/basicUI/Cbutton";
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
import { reconcileExport, updateImportReconcile } from "@/services/om/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoIosSave } from "react-icons/io";

interface FormValues {
  shipKey?: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
  matchOption?: string;
  option?: string;
}

interface ChangedValue {
  mId: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}

const OMReconcile: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("OMReconcile");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoReconcile[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 10;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const isActionRef = useRef("");
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [modeOptions] = useState([
    { value: "XTAU", label: t("xtau") },
    { value: "XGTH", label: t("xgth") },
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
  const [cntrClassOptions] = useState([
    { value: null, label: "" },
    { value: "3", label: t("export") },
    { value: "5", label: t("exportSo") },
  ]);
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [terminalOptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [containerStatusOptions, setContainerStatusOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setMethodOptions,
          setTransitModeOptions,
          setTerminalOptions,
          setContainerStatusOptions,
        },
        offsetRef,
        {
          cargo: true,
          method: true,
          transit: true,
          terminal: true,
          containerStatus: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchDataCus = useCallback(
    async (
      currentPage: number,
      pageSize: number,
      params?: string,
      shipKey?: string,
      opr?: string,
      status?: string,
      cntrNo?: string[],
      matchOptions?: string,
      option?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      setLoading(true);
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
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }

        const res = await reconcileExport(
          searchFilter,
          shipKey,
          params,
          opr,
          matchOptions,
          option
        );
        const allData = res.data.data;
        setTotal(res.data.count);
        setRowData(allData);
        const oprCd = await getOPRShipKey(shipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(shipKey, "POL", "2");
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(shipKey, "POD", "2");
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(shipKey, "FPOD", "2");
        setFPodOptions(fpod.data.data);
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        showError(error.response?.data || "Failed to fetch data");
      }
    },
    [mes]
  );

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);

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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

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
  }, [rowData, fetchFilteredLocalSZPTOptions]);

  const onFinish = (values: FormValues) => {
    isActionRef.current = "";
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const oprFromForm = form.getFieldValue("oprCD");
    fetchDataCus(
      currentPage,
      pageSize,
      params,
      shipKeyFromForm,
      oprFromForm,
      values.status,
      cntrNo,
      values.matchOption,
      values.option
    );
  };

  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };

  const handleCheckAll = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setSelected(true);
      });
      // setRowSelected(gridRef.current.api.getSelectedNodes().length);
      showSuccess(t("allChecked"));
    }
  }, [t]);

  const handleCheckAllVGM = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setDataValue("mVgm", true);
      });
      showSuccess(t("allVGMsChecked"));
    }
  }, [t]);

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
        (option === "loadingList" || option === "inYard")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      } else if (
        (matchOption === "matched" || matchOption === "unmatched") &&
        (option === "loadingList" || option === "inYard")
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

  const matchOption = form.getFieldValue("matchOption");
  const option = form.getFieldValue("option");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hasCompared",
        headerName: t("reconcile"),
        cellStyle: { display: "flex", justifyContent: "center" },
        editable: (params: any) => isRowValid(params.data),
      },
      {
        field: "mCntrNo",
        headerName: t("containerNumber"),
        editable: false,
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
        field: "mShipCd",
        headerName: t("vesselCode"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipCd",
            "cShipCd",
            matchOption,
            option
          );
        },
      },
      {
        field: "mShipYear",
        headerName: t("year"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipYear",
            "cShipYear",
            matchOption,
            option
          );
        },
      },
      {
        field: "mShipVoy",
        headerName: t("voyage"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipVoy",
            "cShipVoy",
            matchOption,
            option
          );
        },
      },
      {
        field: "mOprCd",
        headerName: t("operator"),
        editable: true,
        cellStyle: (params) => {
          console.log("mOprCd", params.data.mOprCd);
          return applyTextColor(
            params,
            "mOprCd",
            "cOprCd",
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
        field: "mLocalSzpt",
        headerName: t("size"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mLocalSzpt",
            "cLocalSzpt",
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
        field: "mIsoSztp",
        headerName: t("isoSize"),
        editable: false,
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
          return params.data.mLocalSzpt ? params.data.mIsoSztp : null;
        },
      },
      {
        field: "mStatus",
        headerName: t("containerStatus"),
        editable: true,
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
        field: "mCmdWeight",
        headerName: t("cargoWeight"),
        editable: true,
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
        field: "mVgm",
        headerName: t("vgm"),
        editable: true,
        cellStyle: (params) => {
          return {
            ...applyTextColor(params, "mVgm", "cVgm", matchOption, option),
            justifyContent: "center",
          };
        },
      },
      {
        field: "mcCangXd",
        headerName: t("portOfLoading"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mcCangXd",
            "cPortCd",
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
        field: "mPod",
        headerName: t("dischargePort"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(params, "mPod", "cPod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "mFpod",
        headerName: t("destinationPort"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "mCntrClass",
        headerName: t("direction"),
        editable: true,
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
        field: "mCjModeCd",
        headerName: t("planCode"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCjModeCd",
            "cCjModeCd",
            matchOption,
            option
          );
        },
        width: 200,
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
        field: "mDMethodCd",
        headerName: t("gnMethod"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mDMethodCd",
            "cDMethodCd",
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
        field: "mCargoType",
        headerName: t("cargoType"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCargoType",
            "cCargoType",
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
        field: "mIsLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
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
        field: "mClass",
        headerName: t("class"),
        editable: true,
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
        field: "mUnno",
        headerName: t("unno"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
        },
      },
      {
        field: "mTemperature",
        headerName: t("temperature"),
        editable: true,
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
        field: "mTerminalCd",
        headerName: t("deliveryPort"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTerminalCd",
            "cTerminalCd",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: terminalOptions,
        },
        valueFormatter: (params) => {
          const found = terminalOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "mTransist",
        headerName: t("transitPort"),
        editable: true,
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

      // Part 2
      {
        field: "cCntrNo",
        headerName: t("containerNumber"),
        editable: false,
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
        field: "cShipID",
        headerName: t("vesselCode"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipCd",
            "cShipID",
            matchOption,
            option
          );
        },
      },
      {
        field: "cShipYear",
        headerName: t("year"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipYear",
            "cShipYear",
            matchOption,
            option
          );
        },
      },
      {
        field: "cShipVoy",
        headerName: t("voyage"),
        editable: false,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mShipVoy",
            "cShipVoy",
            matchOption,
            option
          );
        },
      },
      {
        field: "cOprCd",
        headerName: t("operator"),
        editable: true,
        cellStyle: (params) => {
          console.log("cOprCd", params.data.cOprCd);
          return applyTextColor(
            params,
            "mOprCd",
            "cOprCd",
            matchOption,
            option
          );
        },
      },
      {
        field: "cLocalSzpt",
        headerName: t("size"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mLocalSzpt",
            "cLocalSzpt",
            matchOption,
            option
          );
        },
      },
      {
        field: "cIsoSztp",
        headerName: t("isoSize"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsoSztp",
            "cIsoSztp",
            matchOption,
            option
          );
        },
      },
      {
        field: "cStatus",
        headerName: t("containerStatus"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "cStatus",
            "mStatus",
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
        field: "cCmdWeight",
        headerName: t("cargoWeight"),
        editable: true,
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
        field: "cVgm",
        headerName: t("vgm"),
        editable: true,
        cellEditor: "agCheckboxCellEditor",
        cellRenderer: "agCheckboxCellRenderer", // Hiển thị checkbox
        cellStyle: (params) => {
          return {
            ...applyTextColor(params, "cVgm", "mVgm", matchOption, option),
            justifyContent: "center",
          };
        },
      },
      {
        field: "cPortCd",
        headerName: t("portOfLoading"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mcCangXd",
            "cPortCd",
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
        field: "cPod",
        headerName: t("dischargePort"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(params, "mPod", "cPod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "cFpod",
        headerName: t("destinationPort"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "cCntrClass",
        headerName: t("direction"),
        editable: true,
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
        field: "cCJModeOUTCD",
        headerName: t("planCode"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCjModeCd",
            "cCJMODEOUTCD",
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
        field: "cDMethodOUTCD",
        headerName: t("gnMethod"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mDMethodCd",
            "cDMethodOUTCD",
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
        field: "cCargoType",
        headerName: t("cargoType"),
        editable: true,
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCargoTypeCD",
            "cCargoType",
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
        field: "cIsLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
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
        headerName: t("class"),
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
        field: "cUnno",
        headerName: t("unno"),
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        cellStyle: (params) => {
          return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
        },
      },
      {
        field: "cTemperature",
        headerName: t("temperature"),
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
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
        field: "cTerminalCd",
        headerName: t("deliveryPort"),
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTerminalCd",
            "cTerminalCd",
            matchOption,
            option
          );
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: terminalOptions,
        },
        valueFormatter: (params) => {
          const found = terminalOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cTransist",
        headerName: t("transitPort"),
        editable: (params: any) => {
          if (!params.data.cCntrNo) {
            return false;
          }
          return true;
        },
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
        field: "cCmStatus",
        headerName: t("cmstatus"),
        editable: false,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: containerStatusOptions,
        },
        valueFormatter: (params) => {
          const found = containerStatusOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "ccTLHQ",
        headerName: t("customsDeclaration"),
        editable: false,
      },
      { field: "cSealNo", headerName: t("sealNumber"), editable: false },
      {
        field: "cBooking",
        headerName: t("bookingNumber"),
        editable: true,
      },
    ],
    [
      applyTextColor,
      cargoOptions,
      cntrClassOptions,
      fPodOptions,
      fe,
      hangNoiNgoaiOptions,
      matchOption,
      methodOptions,
      modeOptions,
      oprOptions,
      option,
      podOptions,
      portCDOptions,
      rowOptions,
      t,
      terminalOptions,
      transitMode,
      containerStatusOptions,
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
            ...row.data,
          };
          await updateImportReconcile(updateData);
        })
      );
      showSuccess(
        mes("success.customersUpdated", { count: changedValues.length })
      );

      isActionRef.current = "action";
      setChangedValues([]);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
    }
  }, [mes, fetchDataCus, changedValues, form]);

  // Hàm kiểm tra một hàng có hợp lệ hay không
  const isRowValid = (row: any): boolean => {
    // Danh sách các cặp field cần so sánh
    const fieldPairs: [string, string][] = [
      ["mCntrNo", "cCntrNo"],
      ["mShipCd", "cShipID"],
      ["mShipYear", "cShipYear"],
      ["mShipVoy", "cCShipVoy"],
      ["mOprCd", "cOprCd"],
      ["mLocalSztp", "cLocalSztp"],
      ["mIsoSztp", "cIsoSztp"],
      ["mStatus", "cStatus"],
      ["mCmdWeight", "cCmdWeight"],
      ["mVgm", "cVgm"],
      ["mcCangXd", "cPortCd"],
      ["mPod", "cPod"],
      ["mFpod", "cFpod"],
      ["mCntrClass", "cCntrClass"],
      ["mCjModeCd", "cCjModeCd"],
      ["mDMethodCd", "cDMethodCd"],
      ["mCargoTypeCD", "cCargoTypeCD"],
      ["mIsLocal", "cIsLocal"],
      ["mClass", "cClass"],
      ["mUnno", "cUnno"],
      ["mTemperature", "cTemperature"],
      ["mTerminalCd", "cTerminalCd"],
      ["mTransist", "cTransist"],
    ];

    // Nếu có bất kỳ cặp nào mà giá trị không khớp thì hàng đó được coi là có lỗi (sẽ hiển thị màu đỏ)
    return fieldPairs.every(([mField, cField]) => row[mField] === row[cField]);
  };

  // const onFilterTextBoxChanged = useCallback(() => {
  //   gridRef.current!.api.setGridOption(
  //     "quickFilterText",
  //     (document.getElementById("filter-text-box") as HTMLInputElement).value
  //   );
  // }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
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
          form.getFieldValue("shipKey"),
          form.getFieldValue("oprCD"),
          form.getFieldValue("status"),
          cntrNo,
          form.getFieldValue("matchOption"),
          form.getFieldValue("option")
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
        form.getFieldValue("shipKey"),
        form.getFieldValue("oprCD"),
        form.getFieldValue("status"),
        cntrNo,
        form.getFieldValue("matchOption"),
        form.getFieldValue("option")
      );
    },
    []
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Modal */}
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
              form={form}
              onFinish={onFinish}
            >
              <Row gutter={12}>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item style={{ margin: 0 }} name="oprCD">
                    <CoperatorSelect
                      isOpr={true}
                      label={t("kt")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item style={{ margin: 0 }} name="status">
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("full/empty")}`}
                      options={[
                        { label: "", value: null },
                        { label: "Full", value: "F" },
                        { label: "Empty", value: "E" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item
                    name="matchOption"
                    style={{ margin: 0 }}
                    initialValue="all_match"
                  >
                    <Radio.Group>
                      <Radio value="all_match">{t("all")}</Radio>
                      <Radio value="matched">{t("fit")}</Radio>
                      <Radio value="unmatched">{t("nofit")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item
                    name="option"
                    style={{ margin: 0 }}
                    initialValue="all_list"
                  >
                    <Radio.Group>
                      <Radio value="all_list">{t("all")}</Radio>
                      <Radio value="loadingList">{t("exportlist")}</Radio>
                      <Radio value="inYard">{t("inyard")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
              {/* Check box */}

              <Row gutter={12}></Row>

              {/* Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                className=""
              >
                {/* Search cont button */}
                <div style={{ display: "flex", gap: "12px" }}>
                  <Cbutton
                    className="btn-add"
                    origin={{
                      bgcolor: "#FFF",
                      color: "#5DC9EF",
                      hoverBgColor: "#5DC9EF",
                      hoverColor: "#fff",
                      border: "1px solid gray",
                    }}
                    onClick={toggleModal}
                  >
                    {mes("searchCont")}
                  </Cbutton>
                  <SearchContainer
                    isOpen={isSearchContainerOpen}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNo(data);
                      setIsSearchContainerOpen(false);
                      form.submit();
                    }}
                  />
                  <span
                    style={{
                      paddingTop: "7px",
                      paddingLeft: "4px",
                      paddingRight: "12px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "black",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </div>
                {/* Query & check all button */}
                <div style={{ display: "flex", gap: "12px" }}>
                  <Button
                    className="btn-query"
                    type="default"
                    htmlType="submit"
                    style={{
                      padding: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      paddingLeft: "24px",
                      paddingRight: "24px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#5DC9EF",
                      color: "white",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleCheckAllVGM}
                  >
                    <IoIosSave size={20} />
                    {t("checkallvgm")}
                  </Button>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      paddingLeft: "24px",
                      paddingRight: "24px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#5DC9EF",
                      color: "white",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleCheckAll}
                  >
                    <IoIosSave size={20} />
                    {t("checkall")}
                  </Button>
                </div>
              </div>
            </Form>
          </>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
              showSearch={true}
              // inputSearchProps={{
              //   id: "filter-text-box",
              //   placeholder: t("search"),
              //   onInput: onFilterTextBoxChanged,
              // }}
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              paginationCurrentPage={currentPage}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
                fetchDataCus(
                  currentPage,
                  pageSize,
                  params,
                  form.getFieldValue("shipKey"),
                  form.getFieldValue("oprCD"),
                  form.getFieldValue("status"),
                  cntrNo,
                  form.getFieldValue("matchOption"),
                  form.getFieldValue("option")
                );
              }}
              onQuicksearch={handleQuicksearch}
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

export default OMReconcile;
