/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dataTotal, TotalComponent } from "@/components/basicUI/Ctotal";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hook/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hook/useInfiniteScroll";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addListContExportTab1,
  deleteListContainerExport,
  getListContainerExportParams,
  updateListContExportTab1,
} from "@/services/om/api";
import {
  getCargoTypeTableNew,
  getCMDNew,
  getDeliveryMethodNew,
  getDMGTable,
  getDropdownShipper,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
  getTransitModeN,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { excelUtils } from "@/utils/client/excelUtils";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  Button,
  Col,
  Form,
  InputNumber,
  Modal,
  Radio,
  Row,
  Upload,
} from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

interface TemporaryLoadListProps {
  shipKey: string;
  shipCD: string;
  shipYear: string;
  shipVoy: string;
}

interface FormValues {
  shipKey?: string;
  contType?: string;
  contSize?: string;
  statusSelected?: number;
  cjMode?: string;
  cntrNo?: string;
  pod?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  isLocal?: string;
  status?: string;
}

interface BoardCastChannelNew {
  quickSearch: string;
}

const TemporaryLoadList: React.FC<TemporaryLoadListProps> = ({
  shipKey,
  shipCD,
  shipYear,
  shipVoy,
}) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TemporaryLoadList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [keyCago, setKeyCago] = useState<string>("");
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [cntrClassOptions] = useState([
    { value: "3", label: "Export" },
    { value: "5", label: "Export Storage" },
  ]);
  const [modeOptions] = useState([
    { value: "XTAU", label: "Xuất tàu" },
    { value: "XGTH", label: "Xuất  giao thẳng" },
  ]);
  const [dmgOptions, setDmgOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]);
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [commodity, setCommodity] = useState<
    { label: string; value: string }[]
  >([]);
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const isActionRef = useRef("");
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const offsetRef = useRef<number>(0);

  const fetchAllOptions = useCallback(async () => {
    try {
      // chủ hàng
      const searchOwnweFilter: any = [];
      searchOwnweFilter.push({
        key: "limit",
        type: "=",
        value: 15, // Add limit parameter with desired value
      });
      searchOwnweFilter.push({
        key: "offset",
        type: "=",
        value: 0, // Initial offset is always 0
      });
      const ownerOptions = await getDropdownShipper(
        searchOwnweFilter,
        undefined
      );
      setOwnerOptions(ownerOptions.data.data);
      offsetRef.current = 15;

      // Phương án giao nhận
      const method = await getDeliveryMethodNew();
      setMethodOptions(method.data);

      // Loại hàng
      const cargoType = await getCargoTypeTableNew();
      setCargoOptions(cargoType.data);

      // hàng hóa
      const commodity = await getCMDNew();
      setCommodity(commodity.data);

      const transitMode = await getTransitModeN();
      setTransitModes(transitMode.data);

      const searchFilter: any = [];
      searchFilter.push({
        key: "gnrlType",
        type: "ilike",
        value: "REP",
      });
      const dmg = await getDMGTable(searchFilter);
      const dmgs = dmg.data.data.map((item: any) => ({
        label: item.gnrlNm, // Hiển thị tên
        value: item.gnrlCode, // Lưu mã
      }));
      const enhancedDmgs = [...dmgs];
      setDmgOptions(enhancedDmgs);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const boardCastQuickSearch =
    useBroadcastChannel<BoardCastChannelNew>("quickSearch");

  const {
    data: ownerOptionsData,
    isLoading: isLoadingOwnerOptions,
    handleScroll: handleOwnerScroll,
  } = useSearchWithInfiniteScroll<
    { label: string; value: string },
    BoardCastChannelNew
  >({
    getData: async (offset, searchTerm) => {
      const searchOwnweFilter: any = [
        { key: "limit", type: "=", value: 15 },
        { key: "offset", type: "=", value: offset },
      ];

      try {
        const response = await getDropdownShipper(
          searchOwnweFilter,
          searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined
        );
        return response.data.data;
      } catch (error) {
        console.error("Error fetching owners:", error);
        return [];
      }
    },
    broadcastChannel: {
      message: boardCastQuickSearch.message ?? undefined,
      searchTermExtractor: (message) => {
        if (message?.quickSearch) {
          return message.quickSearch;
        }
        return undefined;
      },
    },
  });

  useEffect(() => {
    if (ownerOptionsData.length > 0) {
      setOwnerOptions(ownerOptionsData);
      offsetRef.current = ownerOptionsData.length;
    }
  }, [ownerOptionsData]);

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
  }, [fetchAllOptions]); // Chỉ gọi một lần khi component được mount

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

  const fetchData = useCallback(
    async (
      shipKey?: string,
      contType?: string,
      contSize?: string,
      statusSelected?: number,
      cjMode?: string,
      cntrNo?: string,
      podFilter?: string,
      cargoTypeCD?: string,
      oprCD?: string,
      isLocal?: string,
      status?: string
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKey,
          });
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (podFilter) {
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: podFilter,
          });
        }
        if (cargoTypeCD) {
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        }
        if (isLocal) {
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        }
        const res = await getListContainerExportParams(
          searchFilter,
          contType,
          contSize,
          statusSelected,
          cjMode
        );
        const data = res.data.data.data;
        const oprCd = await getOPRShipKey(shipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(shipKey, "POL", "2");
        setPortCDOptions(portCd.data.data);
        const pod = await getPORTTableByShipKey(shipKey, "POD", "2");
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(shipKey, "FPOD", "2");
        setFPodOptions(fpod.data.data);

        setrowDataTemp(data);
        setRowData(data);
        if (isActionRef.current !== "action") {
          if (data.length <= 0) {
            toast.warning(mes("nofind")); // Không tìm thấy
          } else {
            toast.success(mes("successs")); // Tải dữ liệu thành công
          }
        }
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        setContCount(res.data.sumCont);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = shipKey;
    isActionRef.current = "";
    fetchData(
      shipKeyFromForm,
      values.contType,
      values.contSize,
      values.statusSelected,
      values.cjMode,
      values.cntrNo,
      values.pod,
      values.cargoTypeCD,
      values.oprCD,
      values.isLocal,
      values.status
    );
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
    );
  }, []);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo) || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      if (!validateField(t("containerClass"), data.cntrNo, true, "cntrClass")) {
        newErrors.push("cntrClass");
        isValid = false;
      }
      if (!validateField(t("operator"), data.oprCD, true, "oprCD")) {
        newErrors.push("oprCD");
        isValid = false;
      }
      if (!validateField(t("size"), data.localSztp, true, "localSztp")) {
        newErrors.push("localSztp");
        isValid = false;
      }
      if (!validateField(t("feType"), data.status, true, "status")) {
        newErrors.push("status");
        isValid = false;
      }
      if (!validateField(t("domesticForeign"), data.isLocal, true, "isLocal")) {
        newErrors.push("isLocal");
        isValid = false;
      }
      if (!validateField(t("loadingPort"), data.cCangXD, true, "cCangXD")) {
        newErrors.push("cCangXD");
        isValid = false;
      }
      if (!validateField(t("dischargePort"), data.pod, true, "pod")) {
        newErrors.push("pod");
        isValid = false;
      }
      if (!validateField(t("solution"), data.cjModeCD, true, "cjModeCD")) {
        newErrors.push("cjModeCD");
        isValid = false;
      }
      if (
        !validateField(t("deliveryMethod"), data.dMethodCD, true, "dMethodCD")
      ) {
        newErrors.push("dMethodCD");
        isValid = false;
      }
      if (
        !validateField(t("cargoType"), data.cargoTypeCD, true, "cargoTypeCD")
      ) {
        newErrors.push("cargoTypeCD");
        isValid = false;
      }

      if (keyCago === "DG") {
        if (!validateField("CLASS", data.class, true, "class")) {
          newErrors.push("class");
          isValid = false;
        }
        if (!validateField(t("unno"), data.unno, true, "unno")) {
          newErrors.push("unno");
          isValid = false;
        }
      }

      if (keyCago === "DR") {
        if (!validateField("CLASS", data.class, true, "class")) {
          newErrors.push("class");
          isValid = false;
        }
        if (!validateField(t("unno"), data.unno, true, "unno")) {
          newErrors.push("unno");
          isValid = false;
        }
        if (
          !validateField(
            t("temperature"),
            data.temperature,
            true,
            "temperature"
          )
        ) {
          newErrors.push("temperature");
          isValid = false;
        }
      }

      if (keyCago === "OO" || keyCago === "OG") {
        if (!validateField(t("oogLeft"), data.oogLeft, true, "oogLeft")) {
          newErrors.push("oogLeft");
          isValid = false;
        }
        if (!validateField(t("oogTop"), data.oogTop, true, "oogTop")) {
          newErrors.push("oogTop");
          isValid = false;
        }
        if (!validateField(t("oogRight"), data.oogRight, true, "oogRight")) {
          newErrors.push("oogRight");
          isValid = false;
        }
        if (!validateField(t("oogBack"), data.oogBack, true, "oogBack")) {
          newErrors.push("oogBack");
          isValid = false;
        }
        if (!validateField(t("oogFront"), data.oogFront, true, "oogFront")) {
          newErrors.push("oogFront");
          isValid = false;
        }
      }

      if (keyCago === "OD") {
        if (!validateField("CLASS", data.class, true, "class")) {
          newErrors.push("class");
          isValid = false;
        }
        if (!validateField(t("unno"), data.unno, true, "unno")) {
          newErrors.push("unno");
          isValid = false;
        }
        if (!validateField(t("oogLeft"), data.oogLeft, true, "oogLeft")) {
          newErrors.push("oogLeft");
          isValid = false;
        }
        if (!validateField(t("oogTop"), data.oogTop, true, "oogTop")) {
          newErrors.push("oogTop");
          isValid = false;
        }
        if (!validateField(t("oogRight"), data.oogRight, true, "oogRight")) {
          newErrors.push("oogRight");
          isValid = false;
        }
        if (!validateField(t("oogBack"), data.oogBack, true, "oogBack")) {
          newErrors.push("oogBack");
          isValid = false;
        }
        if (!validateField(t("oogFront"), data.oogFront, true, "oogFront")) {
          newErrors.push("oogFront");
          isValid = false;
        }
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cntrNo === data.cntrNo
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus, keyCago]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng
      const { newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      // Update function to modify `changedValues` and `editedRows`
      const updateRowChanges = (updatedData: Partial<any>) => {
        // Update rowData
        setRowData((prev) =>
          prev.map((row) =>
            row.cntrNo === event.data.cntrNo ? { ...row, ...updatedData } : row
          )
        );
        // Update changedValues
        setChangedValues((prev: any) => {
          if (!id) {
            return prev;
          }
          const index = prev.findIndex((item: any) => item.id === id);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id, data: updatedData }];
          }
        });

        setEditedRows((prev) => {
          // Kiểm tra hàng đã tồn tại bằng cách so sánh unitKey
          const existingRowIndex = prev.findIndex(
            (row) => row.unitKey === unitKey
          );

          // Nếu không tìm thấy, kiểm tra bằng id
          const existingRowIndexById = prev.findIndex(
            (row) => row.id === event.data.id
          );

          // Cập nhật giá trị mới cho hàng hiện tại
          const updatedRow = { ...event.data, ...updatedData };

          if (existingRowIndex !== -1) {
            // Nếu đã tồn tại, cập nhật hàng hiện có
            const updatedRows = [...prev];
            updatedRows[existingRowIndex] = updatedRow;
            return updatedRows;
          } else if (existingRowIndexById !== -1) {
            // Nếu đã tồn tại bằng id, cập nhật hàng hiện có
            const updatedRows = [...prev];
            updatedRows[existingRowIndexById] = updatedRow;
            return updatedRows;
          }

          // Nếu chưa tồn tại, thêm hàng mới vào danh sách
          return [...prev, updatedRow];
        });
        // Refresh grid cells to reflect changes
        api.refreshCells({
          rowNodes: [node],
          columns: Object.keys(updatedData),
        });
      };
      if (fieldName === "cargoTypeCD" && newValue) {
        setKeyCago(newValue);
      }
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default

          if (options.length === 0) {
            updateRowChanges({ oprCD: newValue, localSztp });
            // Thêm "localSztp" vào danh sách lỗi
            if (!localSztp) {
              toast.warning(
                "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
              );
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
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
          // Xóa lỗi "localSztp" nếu trước đó có lỗi
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
          toast.success("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          toast.error("Có lỗi xảy ra khi lấy kích cỡ nội bộ");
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
            updateRowChanges({ isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            toast.warning("Kích cỡ nội bộ không tồn tại");
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowChanges({ isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
          toast.error("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id) {
          return prevChangedValues;
        }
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
        const updatedRows = prev.filter((row) => {
          // Check for unitKey first, then fall back to id if unitKey is missing
          if (unitKey && row.unitKey) {
            return row.unitKey !== unitKey;
          } else if (event.data.id && row.id) {
            return row.id !== event.data.id;
          }
          // If we can't determine either way, keep it in the list to be safe
          return true;
        });
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node], // Chỉ làm mới dòng đã chỉnh sửa
          });
        }
        return updatedRows;
      });
    },
    [fetchFilteredLocalSZPTOptions, rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: { value: string }) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cntrNo")
            ?.message || "",
      },
      {
        headerName: t("bookingNumber"),
        editable: true,
        field: "bookNo",
      },
      {
        field: "oprCD",
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("oprCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        filter: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oprCD")
            ?.message || "",
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName:
          t("size") + (validationErrors.includes("localSztp") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("localSztp")
            ? { border: "1px solid orange" }
            : null,

        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [],
            onValueChange: () => {
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
        filter: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "localSztp")
            ?.message || "",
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
        headerClass: "header-with-asterisk",
        headerName:
          t("feType") + (validationErrors.includes("status") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("status")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "status")
            ?.message || "",
      },
      {
        field: "cCangXD",
        headerClass: "header-with-asterisk",
        headerName:
          t("loadingPort") +
          (validationErrors.includes("cCangXD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cCangXD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cCangXD")
            ?.message || "",
      },
      {
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName:
          t("dischargePort") + (validationErrors.includes("pod") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("pod")
            ? { border: "1px solid orange" }
            : null,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "pod")
            ?.message || "",
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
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
        headerName: t("cargoWeight"),
        editable: true,
        field: "cmdWeight",
      },
      {
        headerName: t("vgm"),
        editable: true,
        field: "vgm",
      },
      {
        headerName:
          t("temperature") +
          (validationErrors.includes("temperature") ? " ⚠️" : ""),
        editable: true,
        field: "temperature",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("temperature")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "temperature")
            ?.message || "",
      },
      {
        headerName: t("vent"),
        editable: true,
        field: "vent",
      },
      {
        headerName: t("ventUnit"),
        editable: true,
        field: "ventUnit",
      },
      {
        headerName: t("sealNumber"),
        editable: true,
        field: "sealNo",
      },
      {
        headerName: t("sealNumber2"),
        editable: true,
        field: "sealNo2",
      },
      {
        field: "cjModeCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("solution") + (validationErrors.includes("cjModeCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cjModeCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cjModeCD")
            ? { border: "1px solid orange" }
            : null,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodCD",
        headerName:
          t("deliveryMethod") +
          (validationErrors.includes("dMethodCD") ? " ⚠️" : ""),
        editable: true,
        headerClass: "header-with-asterisk",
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "dMethodCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("dMethodCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        headerName: t("shipper"),
        editable: true,
        field: "cusCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: ownerOptions,
          onScroll: (itemIndex: number) =>
            handleOwnerScroll(itemIndex, ownerOptions.length),
          isLoading: isLoadingOwnerOptions,
        },
        valueFormatter: (params) => {
          const found = ownerOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        editable: true,
        headerName:
          t("cargoType") +
          (validationErrors.includes("cargoTypeCD") ? " ⚠️" : ""),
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cargoTypeCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cargoTypeCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        headerName: "CLASS" + (validationErrors.includes("class") ? " ⚠️" : ""),
        field: "class",
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("class")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "class")
            ?.message || "",
      },
      {
        headerName:
          t("unno") + (validationErrors.includes("unno") ? " ⚠️" : ""),
        editable: true,
        field: "unno",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("unno")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "unno")
            ?.message || "",
      },
      {
        headerName: t("goodsDescription"),
        field: "cmdCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: commodity,
          allowAddOption: true, // Cho phép thêm option mới
        },
        valueFormatter: (params) => {
          const found = commodity.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "cntrClass",
        headerClass: "header-with-asterisk",
        headerName:
          t("containerClass") +
          (validationErrors.includes("cntrClass") ? " ⚠️" : ""),
        editable: true,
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cntrClass")
            ?.message || "",
      },
      {
        headerName:
          t("domesticForeign") +
          (validationErrors.includes("isLocal") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("isLocal")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        field: "isLocal",
        headerClass: "header-with-asterisk",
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "isLocal")
            ?.message || "",
      },
      { headerName: t("notes"), field: "note", editable: true },
      {
        headerName:
          t("oogTop") + (validationErrors.includes("oogTop") ? " ⚠️" : ""),
        field: "oogTop",
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogTop")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogTop")
            ?.message || "",
      },
      {
        headerName:
          t("oogLeft") + (validationErrors.includes("oogLeft") ? " ⚠️" : ""),
        field: "oogLeft",
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogLeft")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogLeft")
            ?.message || "",
      },
      {
        headerName:
          t("oogRight") + (validationErrors.includes("oogRight") ? " ⚠️" : ""),
        field: "oogRight",
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogRight")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogRight")
            ?.message || "",
      },
      {
        headerName:
          t("oogBack") + (validationErrors.includes("oogBack") ? " ⚠️" : ""),
        field: "oogBack",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogBack")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogBack")
            ?.message || "",
        editable: true,
      },
      {
        headerName:
          t("oogFront") + (validationErrors.includes("oogFront") ? " ⚠️" : ""),
        field: "oogFront",
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogFront")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogFront")
            ?.message || "",
      },
      {
        headerName: t("handlingInstructions"),
        field: "hInsCD",
        editable: true,
      },
      { headerName: t("team"), field: "staffCD", editable: true },
      { headerName: "Term", field: "term", editable: true },
      {
        headerName: t("transshipmentPort"),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("transistCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        field: "transistCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("deliveryPort"),
        editable: true,
        field: "terminalCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: dmgOptions,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      fe,
      oprOptions,
      duplicateCusIDs,
      validationErrors,
      methodOptions,
      modeOptions,
      transitMode,
      cargoOptions,
      hangNoiNgoaiOptions,
      dmgOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
      rowOptions,
      validationErrorsFromRedux,
      cntrClassOptions,
      commodity,
      handleOwnerScroll,
      isLoadingOwnerOptions,
      ownerOptions,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  //handle Save
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some(
          (r) => r.cntrNo === row.cntrNo // So sánh theo cntrNo
        );
        if (!exists) acc.push(row); // Thêm vào nếu chưa tồn tại
        return acc;
      }, [] as dtoMnfLd[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && // So sánh cntrNo
            !row.id &&
            existingRow !== row // Đảm bảo không phải cùng tham chiếu
        )
      );
      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }

      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }
        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as dtoMnfLd;
              filteredRow.shipKey = shipKey;
              filteredRow.shipCD = shipCD;
              filteredRow.shipYear = shipYear;
              filteredRow.shipVoy = shipVoy;
              await addListContExportTab1(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              updateData.shipCD = shipCD;
              updateData.shipYear = shipYear;
              updateData.shipVoy = shipVoy;
              await updateListContExportTab1(row.id, updateData as dtoMnfLd);
            })
          );
          setChangedValues([]);
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        isActionRef.current = "action";
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        fetchData(shipKey);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowDataTemp,
    shipCD,
    shipKey,
    shipVoy,
    shipYear,
    validateRowData,
    mes,
    changedValues,
    fetchData,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoMnfLd[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
          quantity: 0,
          blNo: "",
          cntrNo: "",
          oprCD: "",
          bookNo: "",
          localSztp: "",
          isoSztp: "",
          status: "",
          cWeight: "",
          vgm: false,
          cmdWeight: "",
          sealNo: "",
          sealNo2: "",
          cCangXD: "",
          pod: "",
          fpod: "",
          cjModeCD: "",
          dMethodCD: "",
          cusCD: "",
          cargoTypeCD: "",
          cmdCD: "",
          class: "",
          unno: "",
          temperature: "",
          vent: "",
          ventUnit: "",
          cntrClass: "3",
          isLocal: "",
          note: "",
          oogTop: "",
          oogLeft: "",
          oogRight: "",
          oogBack: "",
          oogFront: "",
          term: "",
          staffCD: "",
          transistCD: "",
          terminalCD: "",
          hInsCD: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListContainerExport(data.id);
            fetchData();
          }
          // Remove from `rowData` by `unitKey`
          const index = remainingRows.findIndex(
            (row) => row.unitKey === data.unitKey
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          // Remove from `editedRows` by `unitKey`
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => row.unitKey !== data.unitKey)
          );
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, fetchData, mes]);
  const handleExport = () => {
    excelUtils.exportToExcelSimple({
      columns: columnDefs, // Pass column definitions
      data: rowData, // Pass table data
      fileName: "danhsachcontainerxuattau.xlsx",
      decorated: true, // Enable decoration
    });
  };
  const handleImportToAdd = useCallback(
    async (file: File) => {
      if (!file) {
        toast.warning("Please select a file to import.");
        return;
      }

      try {
        await excelUtils.importToAdd({
          file, // Pass the file directly
          columns: columnDefs, // Use columnDefs from state
          existingData: rowData, // Use rowData from state
          onSuccess: (newData: any[]) => {
            setRowData((prevData) => [...prevData, ...newData]); // enable to add data
            // setRowData(newData); // enable to replace all data
            toast.success(`${newData.length} rows imported successfully.`);
          },
          onError: (error: Error) => {
            console.error("Error importing file:", error);
            toast.error("Failed to import data. Please check the file format.");
          },
        });
      } catch (error) {
        console.error("Unexpected error:", error);
        toast.error("An unexpected error occurred during import.");
      }
    },
    [columnDefs, rowData]
  );
  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form
                form={form}
                onFinish={onFinish}
                className="from-quey"
                layout="vertical"
              >
                {/* Select */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "12px",
                  }}
                  gutter={12}
                >
                  <Col className="gutter-row" span={5}>
                    <Form.Item name="statusSelected" style={{ margin: 0 }}>
                      <Cselect
                        label={t("status")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: "1", label: t("all") },
                          { value: "2", label: t("inYard") },
                          { value: "3", label: t("notReturn") },
                          { value: "4", label: t("notRegister") },
                          { value: "5", label: t("exported") },
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={5}>
                    <Form.Item name="cntrNo" style={{ margin: 0 }}>
                      <CInputLabel
                        label={t("containernumber")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={5}>
                    <Form.Item name="pod" style={{ margin: 0 }}>
                      <CPodSelect
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        label={t("dischargePort")}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={4}>
                    <Form.Item name="cargoTypeCD" style={{ margin: 0 }}>
                      <CcargoTypeSelect
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        label={t("protype")}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={5}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        label={t("operator")}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                {/* Radio checkbox */}
                <Row gutter={12} style={{ marginTop: "12px" }}>
                  {[
                    {
                      span: 5,
                      title: t("size"),
                      name: "contSize",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ],
                    },
                    {
                      span: 6,
                      title: t("method"),
                      name: "cjMode",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "XTAU", label: t("exportport") },
                        {
                          value: "XGTH",
                          label: t("exportstraight"),
                        },
                      ],
                    },
                    {
                      span: 5,
                      title: t("domesticForeign"),
                      name: "isLocal",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "L", label: t("domestic") },
                        { value: "F", label: t("foreign") },
                      ],
                    },
                    {
                      span: 5,
                      title: t("full/empty"),
                      name: "status",
                      options: [
                        { defaultValue: null, label: "*" },
                        { value: "F", label: "F" },
                        { value: "E", label: "E" },
                      ],
                    },
                  ].map((item, index) => (
                    <Col key={index} className="gutter-row" span={item.span}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "95%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item name={item.name} style={{ margin: 0 }}>
                          <Radio.Group style={{ display: "flex", gap: "12px" }}>
                            {item.options.map((option, idx) => (
                              <Radio key={idx} value={option.value}>
                                {option.label}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </Form.Item>
                      </div>
                    </Col>
                  ))}
                  <Col className="gutter-row" span={3}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginBottom: "12px",
                        marginTop: "35px",
                      }}
                      className=""
                    >
                      <Button
                        htmlType="submit"
                        className="btn-query"
                        type="default"
                        style={{
                          padding: "18px",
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
                    </div>
                  </Col>
                </Row>

                {/* Query */}
              </Form>

              {/* Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-boxs"
                  onInput={onFilterTextBoxChanged}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onClick={handleExport}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#EFB008";
                    }}
                  >
                    <AiOutlineExport color="#EFB008" size={20} />{" "}
                    {t("exportExcel")}
                  </Button>

                  <Upload
                    accept=".xlsx, .xls"
                    showUploadList={false}
                    beforeUpload={(file) => {
                      handleImportToAdd(file);
                      return false;
                    }}
                  >
                    <Button
                      className="btn-add"
                      type="primary"
                      style={{
                        padding: "18px",
                        border: "1px solid #5DC9EF",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        textTransform: "uppercase",
                        backgroundColor: "white",
                        color: "#5DC9EF",
                      }}
                      onMouseEnter={(e) => {
                        const icon = e.currentTarget.querySelector("svg");
                        if (icon) icon.style.color = "white";
                      }}
                      onMouseLeave={(e) => {
                        const icon = e.currentTarget.querySelector("svg");
                        if (icon) icon.style.color = "#39BF2D";
                      }}
                    >
                      <AiOutlineImport color="#39BF2D" size={20} />{" "}
                      {t("importExcel")}
                    </Button>
                  </Upload>

                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                    rowSelected={rowSelected}
                  />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                onSelectionChanged={onSelectionChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={<TotalComponent data={contCount || {}} />}
      />
    </div>
  );
};

export default TemporaryLoadList;
