/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
// import CAccountSelect from "@/components/basicUI/CapiSelect/AccountSelect";
import BookingNoSelect from "@/components/basicUI/CapiSelect/BookingNoSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hook/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hook/useInfiniteScroll";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  createListContainerExport,
  deleteListContainerExport,
  getLkhh,
  updateListContainerExport,
} from "@/services/om/api";
import {
  getCargoTypeTableNew,
  getCMDNew,
  getDeliveryMethodNew,
  getDropdownShipper,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
  getTerminal,
  getTransitModeN,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { excelUtils } from "@/utils/client/excelUtils";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Modal, Row, Upload } from "antd";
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
import "./index.scss";

interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}

const ProductManifest: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductManifest");
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef("");
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [keyCago, setKeyCago] = useState<string>("");
  const [form] = Form.useForm();

  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp

  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [modeOptions] = useState([
    { value: "NTAU", label: "Nhập tàu" },
    { value: "NGTH", label: "Nhập giao thẳng" },
  ]);
  const [cntrClassOptions] = useState([
    { value: null, label: "" },
    { value: "1", label: "Import" },
    { value: "2", label: "Import Storage" },
  ]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());

  interface FormValues {
    blNo?: string;
    fpod?: string;
  }
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [dmgOptions, setDmgOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [commodity, setCommodity] = useState<
    { label: string; value: string }[]
  >([]);
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders

  // Get validation errors from Redux store
  const validationErrorsFromRedux = useSelector(selectAllErrors);

  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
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
      offsetRef.current = 15; // Set initial offset reference after first load

      const cargoType = await getCargoTypeTableNew();
      setCargoOptions(cargoType.data);
      console.log("cargoTypes", keyCago);

      const commodity = await getCMDNew();
      setCommodity(commodity.data);

      const method = await getDeliveryMethodNew();
      setMethodOptions(method.data);
      const transitMode = await getTransitModeN();
      setTransitModes(transitMode.data);
      const dmg = await getTerminal();
      setDmgOptions(dmg.data);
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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Fetch data
  const fetchDataCus = useCallback(
    async (blNo?: string, fpod?: string) => {
      if (!selectedShipKey) {
        if (!toast.isActive("selectShipFirst")) {
          toast.warning(mes("warning.selectShipFirst"), {
            toastId: "selectShipFirst",
          });
        }
        return;
      }
      try {
        const searchFilter: any = [];
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey,
          });
        if (blNo)
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        if (fpod)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fpod,
          });
        const res = await getLkhh(searchFilter);
        const allData = res.data.data;
        const oprCd = await getOPRShipKey(selectedShipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(selectedShipKey, "POL", "1");
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(
          selectedShipKey,
          "POD",
          "1"
        );
        setPodOptions(pod.data.data);
        const fPod = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
        setFPodOptions(fPod.data.data);

        // Tính toán quantity dựa trên blNo
        const blNoCounts: Record<string, number> = {};
        allData.forEach((item: dtoMnfLd) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Map data to include quantity based on blNo counts
        const data = allData.map((item: dtoMnfLd) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));

        setrowDataTemp(data);
        setRowData(data);
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            toast.warning(mes("nofind")); // Không tìm thấy
          } else {
            toast.success(mes("successs")); // Tải dữ liệu thành công
          }
        }
        setEditedRows([]);
        setValidationErrors([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
      } catch (error: any) {
        toast.error(error.response?.data || "Failed to fetch dataaa");
      }
    },
    [mes, selectedShipKey]
  );

  const onFinish = (values: FormValues) => {
    isActionRef.current = "";
    fetchDataCus(values.blNo, values.fpod);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      let isValid = true;
      const newErrors: string[] = [];
      // Apply validation checks
      if (!validateField(t("blNumber"), data.blNo, true, "blNo")) {
        newErrors.push("blNo");
        isValid = false;
      }

      // Apply validation checks
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("isLocal"), data.isLocal, true, "isLocal")) {
        newErrors.push("isLocal");
        isValid = false;
      }
      // Apply validation checks
      if (
        !validateField(t("cargoTypeCD"), data.cargoTypeCD, true, "cargoTypeCD")
      ) {
        newErrors.push("cargoTypeCD");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("operator"), data.oprCD, true, "oprCD")) {
        newErrors.push("oprCD");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("size"), data.localSztp, true, "localSztp")) {
        newErrors.push("localSztp");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("cargoWeight"), data.cWeight, true, "cWeight")) {
        newErrors.push("cWeight");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("dMethodCD"), data.dMethodCD, true, "dMethodCD")) {
        newErrors.push("dMethodCD");
        isValid = false;
      } // Apply validation checks
      if (
        !validateField(t("transistCD"), data.transistCD, true, "transistCD")
      ) {
        newErrors.push("transistCD");
        isValid = false;
      }
      if (!validateField(t("feType"), data.status, true, "status")) {
        newErrors.push("status");
        isValid = false;
      }
      if (!validateField(t("cjModeCD"), data.cjModeCD, true, "cjModeCD")) {
        newErrors.push("cjModeCD");
        isValid = false;
      }

      if (keyCago === "DR") {
        // Validate that CLASS, UNNO, and temperature are not empty for Dangerous cargo
        if (!validateField(t("class"), data.class, true, "class")) {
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

      // Check if keyCago contains "OD" for Out of Gauge cargo
      if (keyCago && keyCago.includes("OD")) {
        // Validate OOG fields for Out of Gauge cargo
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

      // Check if keyCago is "OG" for special Out of Gauge cargo
      if (keyCago === "OG") {
        // Validate CLASS and UNNO for OG cargo
        if (!validateField(t("class"), data.class, true, "class")) {
          newErrors.push("class");
          isValid = false;
        }
        if (!validateField(t("unno"), data.unno, true, "unno")) {
          newErrors.push("unno");
          isValid = false;
        }

        // Also validate OOG fields for OG cargo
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

      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo || "", {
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
    [t, keyCago]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng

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
  }, [rowData, fetchFilteredLocalSZPTOptions]); // Gồm cả rowData và hàm lọc trong dependencies

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: true,
      },
      {
        field: "blNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("blNumber") + (validationErrors.includes("blNo") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("blNo")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "blNo")
            ?.message || "",
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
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
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oprCD")
            ? { border: "1px solid orange" }
            : null,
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "localSztp")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("localSztp")
            ? { border: "1px solid orange" }
            : null,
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
        headerName:
          t("feType") + (validationErrors.includes("status") ? " ⚠️" : ""),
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "status")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("status")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cWeight",
        headerClass: "header-with-asterisk",
        headerName:
          t("cargoWeight") +
          (validationErrors.includes("cWeight") ? " ⚠️" : ""),
        editable: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cWeight")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cWeight")
            ? { border: "1px solid orange" }
            : null,
      },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "cmdWeight", headerName: t("category"), editable: true },
      {
        field: "sealNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("sealNumber") + (validationErrors.includes("sealNo") ? " ⚠️" : ""),
        editable: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "sealNo")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("sealNo")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      {
        field: "cCangXD",
        headerName: t("portOfLoading"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("pod"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
      },
      {
        field: "fpod",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        headerName: t("fpod"),
        editable: true,
      },
      {
        field: "cjModeCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("cjModeCD") + (validationErrors.includes("cjModeCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cjModeCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cjModeCD")
            ? { border: "1px solid orange" }
            : null,
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("dMethodCD") +
          (validationErrors.includes("dMethodCD") ? " ⚠️" : ""),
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "dMethodCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("dMethodCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cusCD",
        headerName: t("CusID"),
        editable: true,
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
        headerName:
          t("cargoTypeCD") +
          (validationErrors.includes("cargoTypeCD") ? " ⚠️" : ""),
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
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cargoTypeCD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cargoTypeCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cmdCD",
        // headerClass: "header-with-asterisk",
        headerName: t("cmdCD"),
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
        field: "class",
        headerName:
          t("class") + (validationErrors.includes("class") ? " ⚠️" : ""),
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
        field: "unno",
        headerName:
          t("unno") + (validationErrors.includes("unno") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("unno")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "unno")
            ?.message || "",
      },
      {
        field: "temperature",
        headerName:
          t("temperature") +
          (validationErrors.includes("temperature") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("temperature")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "temperature")
            ?.message || "",
      },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "cntrClass",
        // headerClass: "header-with-asterisk",
        headerName: t("cntrClass"),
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
      },
      {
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
        headerName:
          t("isLocal") + (validationErrors.includes("isLocal") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("isLocal")
            ? { border: "1px solid orange" }
            : null,
      },
      { field: "note", headerName: t("note"), editable: true },
      {
        field: "oogTop",
        headerName:
          t("oogTop") + (validationErrors.includes("oogTop") ? " ⚠️" : ""),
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
        field: "oogLeft",
        headerName:
          t("oogLeft") + (validationErrors.includes("oogLeft") ? " ⚠️" : ""),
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
        field: "oogRight",
        headerName:
          t("oogRight") + (validationErrors.includes("oogRight") ? " ⚠️" : ""),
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
        field: "oogBack",
        headerName:
          t("oogBack") + (validationErrors.includes("oogBack") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogBack")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogBack")
            ?.message || "",
      },
      {
        field: "oogFront",
        headerName:
          t("oogFront") + (validationErrors.includes("oogFront") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oogFront")
            ? { border: "1px solid orange" }
            : null,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oogFront")
            ?.message || "",
      },
      { field: "term", headerName: t("term"), editable: true },
      { field: "sttMnf", headerName: t("sttMnf"), editable: true },
      {
        field: "transistCD",
        headerClass: "header-with-asterisk",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "transistCD")
            ?.message || "",
        headerName:
          t("transistCD") +
          (validationErrors.includes("transistCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("transistCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "terminalCD",
        // headerClass: "header-with-asterisk",
        headerName: t("terminalCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: dmgOptions,
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      ownerOptions,
      hangNoiNgoaiOptions,
      podOptions,
      commodity,
      dmgOptions,
      portCDOptions,
      fPodOptions,
      validationErrors,
      duplicateCusIDs,
      cargoOptions,
      transitMode,
      modeOptions,
      methodOptions,
      fe,
      oprOptions,
      cntrClassOptions,
      rowOptions,
      handleOwnerScroll,
      isLoadingOwnerOptions,
      validationErrorsFromRedux,
    ]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      console.log("duplicateRows", duplicateCusIDs);
      if (duplicateCusIDs.length > 0) {
        setValidationErrors(
          (prev) => [...prev, "duplicateCusIDs"] // Thêm lỗi vào danh sách lỗi
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<string>();
      //newRows nếu có thuộc t unique thì sẽ là hàng mới
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);

      const updatedRows = editedRows.filter((row) => {
        if (row.id && row.unitKey === undefined) {
          updatedRowIds.add(row.id); // Thêm id vào tập hợp
          return true; // Là hàng cập nhật
        }
        return false; // Không phải hàng cập nhật
      });
      try {
        console.log("editedRows", editedRows);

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
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          // Cuộn đến dòng lỗi đầu tiên nếu có thể
          if (gridRef.current && invalidRows.length > 0) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => row.cntrNo === invalidRows[0].cntrNo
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
          // Bước 5: Thực hiện thêm các hàng mới
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== null)
              ) as dtoMnfLd;
              delete filteredRow.unitKey; // Không gửi unitKey lên server
              await createListContainerExport(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newEntries.length })
          );
        }
        // Bước 6: Thực hiện cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateListContainerExport(row.id, updateData);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        isActionRef.current = "action";
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        fetchDataCus();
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
    rowData,
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
    duplicateCusIDs,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoMnfLd[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
          shipKey: selectedShipKey,
          quantity: 0,
          blNo: null,
          cntrNo: "",
          oprCD: null,
          localSztp: null,
          isoSztp: null,
          status: null,
          cWeight: null,
          vgm: false,
          cmdWeight: null,
          sealNo: null,
          sealNo2: null,
          cCangXD: null,
          pod: null,
          fpod: null,
          cjModeCD: "",
          dMethodCD: "",
          cusCD: null,
          cargoTypeCD: "",
          cmdCD: null,
          class: null,
          unno: null,
          temperature: null,
          vent: "",
          ventUnit: null,
          cntrClass: "1",
          isLocal: "",
          note: null,
          oogTop: null,
          oogLeft: null,
          oogRight: null,
          oogBack: null,
          oogFront: null,
          term: null,
          sttMnf: null,
          transistCD: "",
          terminalCD: "",
          hInsCD: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, selectedShipKey]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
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
  }, [rowData, mes]);
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const handleExport = () => {
    excelUtils.exportToExcelSimple({
      columns: columnDefs, // Pass column definitions
      data: rowData, // Pass table data
      fileName: "Mẫu-lược-khai-hàng-hóa.xlsx",
      decorated: true, // Enable decoration (color for table)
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
            setRowData((prevData) => [
              ...prevData,
              ...newData.map((row) => ({
                ...row,
                shipKey: selectedShipKey,
              })),
            ]); // enable to add data
            // setRowData(newData); // enable to replace all data
            // Append the new data to editedRows
            setEditedRows((prevEditedRows) => [
              ...prevEditedRows,
              ...newData.map((row) => ({
                ...row,
                shipKey: selectedShipKey,
              })),
            ]);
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
  usePasteHandler(
    () => rowData, // Hàm lấy dữ liệu hiện tại
    (newData) => {
      setRowData(newData); // Cập nhật dữ liệu mới
      // console.log("Dữ liệu sau khi paste:", newData);
      // Kiểm tra và thêm vào `editedRows`
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => editedItem.cntrNo === newItem.cntrNo
          );

          if (existingIndex !== -1) {
            // Nếu mục đã tồn tại, cập nhật
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            // Nếu mục chưa tồn tại, thêm vào
            updatedEditedRows.push(newItem);
          }
        });

        // console.log("editedRows sau khi cập nhật:", updatedEditedRows);
        return updatedEditedRows;
      });
    }, // Hàm cập nhật dữ liệu
    gridRef, // Tham chiếu tới bảng
    (changes) => {
      // console.log("Danh sách các thay đổi khi paste:", changes);
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          // Bỏ qua các mục không có id
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            // Nếu id đã tồn tại, cập nhật data
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            // Nếu id chưa tồn tại, thêm vào danh sách
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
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
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="">
            <Form form={form} onFinish={onFinish}>
              <Row gutter={[12, 16]}>
                {" "}
                {/* Add vertical spacing */}
                <Col
                  className="gutter-row"
                  xs={12}
                  sm={12}
                  md={12}
                  lg={8}
                  style={{ marginBottom: "8px" }}
                >
                  <InputShip
                    style={{ width: "100%", height: 36 }}
                    onSelectShip={handleSelectShip}
                  />
                </Col>
                <Col
                  className="gutter-row"
                  xs={12}
                  sm={12}
                  md={12}
                  lg={7}
                  style={{ marginBottom: "8px" }}
                >
                  <Form.Item style={{ height: 0 }} name="blNo">
                    <BookingNoSelect
                      style={{ width: "100%", height: 36 }}
                      label={`${t("blNumber")}`}
                    />
                  </Form.Item>
                </Col>
                <Col
                  className="gutter-row"
                  xs={12}
                  sm={12}
                  md={12}
                  lg={7}
                  style={{ marginBottom: "8px" }}
                >
                  <Form.Item style={{ height: 0 }} name="fpod">
                    <CportFpodSelect
                      style={{ width: "100%", height: 36 }}
                      label={`${t("fpod")}`}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={12} md={12} lg={2}>
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      overflow: "hidden",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <div
                className="button-container"
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  flexWrap: "wrap",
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
                  onClick={handleExport}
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
                  >
                    <AiOutlineImport color="#39BF2D" size={20} />{" "}
                    {t("importExcel")}
                  </Button>
                </Upload>

                <div
                  style={{
                    height: "37px",
                  }}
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

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
            />
          </>
        }
      />
    </div>
  );
};

export default ProductManifest;
