/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  dtoAddSoDoHamHang,
  dtoCntrDetails,
} from "@/model/om/hang_nhap/cntrDetail";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addListCntrDetailsExport,
  deleteListCntrDetailsExport,
  getCntrDetails,
  getLkhh,
  updateCntrDetailsExport,
} from "@/services/om/api";
import {
  getCargoTypeTable,
  getCargoTypeTableNew,
  getContainerStatus,
  getDeliveryMethodNew,
  getDropdownShipper,
  getFPODTable,
  getLocalSZPT,
  getMethodTable,
  getModeTable,
  getOPR,
  getOPRByShipKey,
  getOPRShipKey,
  getPODTable,
  getPORTCDTable,
  getPORTTableByShipKey,
  getTransitMode,
  getTransitModeN,
} from "@/services/selectTableApi";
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
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useBroadcastChannel } from "@/hook/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hook/useInfiniteScroll";

interface FormValues {
  cargoTypeCD?: string;
  oprCD?: string;
  fPod?: string;
  dMethodCD?: string;
}
interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}
const StowageBayPlan: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("StowageBayPlan");
  // State
  const [isClient, setIsClient] = useState(false);
  const isActionRef = useRef("");
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const gridRef = useRef<AgGridReact<any>>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [form] = Form.useForm();
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const [keyCago, setKeyCago] = useState<string>("");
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
  const [stateMode, setstateMode] = useState<
    { label: string; value: string }[]
  >([]);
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
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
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

      const method = await getDeliveryMethodNew();
      setMethodOptions(method.data);

      const stateModes = await getContainerStatus();
      const stateModess = stateModes.data.data.map((item: any) => ({
        label: item.stateName, // Hiển thị tên
        value: item.stateCode, // Lưu mã
      }));
      setstateMode(stateModess);

      const transitMode = await getTransitModeN();
      setTransitModes(transitMode.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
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
    async (
      cargoTypeCD?: string,
      oprCD?: string,
      fPod?: string,
      dMethodCD?: string
    ) => {
      if (!selectedShipKey?.shipKey) {
        if (!toast.isActive("selectShipFirst")) {
          toast.warning(mes("warning.selectShipFirst"), {
            toastId: "selectShipFirst",
          });
        }
        return;
      }
      try {
        // Filter data based on search term if provided
        const searchFilter: any = [];
        if (selectedShipKey?.shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey?.shipKey,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (fPod)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        if (dMethodCD)
          searchFilter.push({
            key: "dMethodCD",
            type: FilterOperationType.IContains,
            value: dMethodCD,
          });
        const res = await getCntrDetails(searchFilter);
        const allData = res.data.data;
        const oprCd = await getOPRShipKey(selectedShipKey?.shipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(
          selectedShipKey?.shipKey,
          "POL",
          "1"
        );
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(
          selectedShipKey?.shipKey,
          "POD",
          "1"
        );
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(
          selectedShipKey?.shipKey,
          "FPOD",
          "1"
        );
        setFPodOptions(fpod.data.data);
        const blNoCounts: Record<string, number> = {};
        allData.forEach((item: dtoCntrDetails) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Map data to include quantity based on blNo counts
        const dataWithQuantity = allData.map((item: dtoCntrDetails) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));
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
        setrowDataTemp(dataWithQuantity);
        setRowData(dataWithQuantity);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [selectedShipKey?.shipKey, mes]
  );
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
  const onFinish = (values: FormValues) => {
    isActionRef.current = "";
    fetchDataCus(
      values.cargoTypeCD,
      values.oprCD,
      values.fPod,
      values.dMethodCD
    );
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip);
  };
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      if (!validateField(t("isShipside"), data.vPos, true, "vPos")) {
        newErrors.push("vPos");
        isValid = false;
      }
      if (!validateField(t("size"), data.localSztp, true, "localSztp")) {
        newErrors.push("localSztp");
        isValid = false;
      }
      if (!validateField(t("portCD"), data.cCangXD, true, "cCangXD")) {
        newErrors.push("cCangXD");
        isValid = false;
      }
      if (!validateField(t("pod"), data.pod, true, "pod")) {
        newErrors.push("pod");
        isValid = false;
      }
      if (!validateField(t("fpod"), data.fpod, true, "fpod")) {
        newErrors.push("fpod");
        isValid = false;
      }
      // Apply validation checks
      if (
        !validateField(t("cargoTypeCD"), data.cargoTypeCD, true, "cargoTypeCD")
      ) {
        newErrors.push("cargoTypeCD");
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
      // Update rowStatus with the current validation outcome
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

  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const { newValue, api, node } = event;
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng để xác định dòng update
      const regex = /^\d{2}-\d{2}-\d{2}$/;
      let checkPase = false;
      if (fieldName === "vPos") {
        const value = newValue;
        // Kiểm tra nếu giá trị không hợp lệ
        if (value && !regex.test(value)) {
          // Kiểm tra trạng thái đã hiện thông báo (gắn cờ warningShown vào node)
          if (!(event.node as any).warningShown) {
            toast.warning("Phải đúng dạng XX-XX-XX"); // Hiện thông báo
            (event.node as any).warningShown = true; // Gắn cờ để không hiện lại
          }
        } else {
          // Nếu giá trị hợp lệ, reset trạng thái cảnh báo
          (event.node as any).warningShown = false;
        }
        const isDuplicate = rowData.some(
          (row) => row.vPos === newValue && row.id !== id
        );
        if (isDuplicate) {
          toast.warning("Giá trị vPos bị trùng lặp. Vui lòng nhập lại!");
          // Reset giá trị về giá trị cũ nếu trùng
          const updatedRowData = rowData.map((row) =>
            row.id === id ? { ...row, vPos: event.oldValue } : row
          );
          setRowData(updatedRowData);
          return;
        }
      }
      if (fieldName === "cargoTypeCD" && newValue) {
        setKeyCago(newValue);
      }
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
      if (fieldName === "cntrNo") {
        try {
          if (!selectedShipKey?.shipKey) {
            if (!toast.isActive("selectShipFirst")) {
              toast.warning(mes("warning.selectShipFirst"), {
                toastId: "selectShipFirst",
              });
            }
            return;
          }
          const searchFilter: any = [];
          if (selectedShipKey?.shipKey) {
            searchFilter.push({
              key: "shipKey",
              type: "ilike",
              value: selectedShipKey?.shipKey,
            });
          }
          const res = await getLkhh(searchFilter);

          // Tìm dòng phù hợp với giá trị mới
          const matchedData = res.data.data.find(
            (item: any) => item.cntrNo === newValue
          );
          console.log("matchedData", matchedData);

          if (matchedData) {
            // Kiểm tra nếu dòng đã tồn tại với cùng cntrNo
            // Phân biệt trường hợp kiểm tra theo id hoặc unitKey
            const isDuplicate = rowData.some((row) => {
              // Nếu đang xử lý dòng có id (dòng đã được lưu trong database)
              if (id) {
                return row.cntrNo === matchedData.cntrNo && row.id !== id;
              }
              // Nếu đang xử lý dòng mới (chỉ có unitKey, chưa lưu database)
              else if (unitKey) {
                return (
                  row.cntrNo === matchedData.cntrNo && row.unitKey !== unitKey
                );
              }
              return false;
            });

            if (isDuplicate) {
              toast.warning(`Container ${newValue} already exists.`);
              // Khôi phục giá trị cũ nếu bị trùng lặp
              setRowData((prev) =>
                prev.map((row) => {
                  // Kiểm tra theo id hoặc unitKey tùy theo trường hợp
                  if (id && row.id === id) {
                    return { ...row, cntrNo: event.oldValue };
                  } else if (unitKey && row.unitKey === unitKey) {
                    return { ...row, cntrNo: event.oldValue };
                  }
                  return row;
                })
              );
              return;
            }

            // Create updated row with matched data and required fields
            const updatedRow = {
              ...matchedData,
              vPos: event.data.vPos || "", // Keep the original vPos if exists
              unitKey, // Keep the original unitKey
              id: event.data.id, // Keep the original id if exists
              shipKey: selectedShipKey?.shipKey || "",
              shipCD: selectedShipKey?.shipCD || "",
              shipYear: selectedShipKey?.shipYear || "",
              shipVoy: selectedShipKey?.shipVoy || "",
              etb: selectedShipKey?.etb || null,
              cmStatus: "B",
            };
            updateRowChanges(updatedRow);
            // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
            checkPase = validateRowData(updatedRow);

            toast.success(`Cập nhật dữ liệu thành công ${newValue}.`);
          } else {
            // toast.warning(`No information found for Container ${newValue}.`);
          }
        } catch (error) {
          console.error("Error fetching data for cntrNo:", error);
          toast.error(
            "Error occurred while searching for container in the API."
          );

          // Add validation error for cntrNo if an error occurs
          if (!validationErrors.includes("cntrNo")) {
            setValidationErrors((prev) => [...prev, "cntrNo"]);
          }
        }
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
        // Nếu không có id, trả về mảng hiện tại mà không thay đổi
        if (!id || newValue === null || newValue === "") {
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
      if (checkPase) return;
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
    [
      rowData,
      fetchFilteredLocalSZPTOptions,
      selectedShipKey?.etb,
      selectedShipKey?.shipCD,
      selectedShipKey?.shipKey,
      selectedShipKey?.shipVoy,
      selectedShipKey?.shipYear,
      validationErrors,
      validateRowData,
      mes,
    ]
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
        field: "vPos",
        headerClass: "header-with-asterisk",
        headerName:
          t("isShipside") + (validationErrors.includes("vPos") ? " ⚠️" : ""),
        cellStyle: (params) => {
          const value = params.value;
          if (value) {
            const regex = /^\d{2}-\d{2}-\d{2}$/;
            if (!regex.test(value)) {
              return { border: "1px solid orange", backgroundColor: "#ffebe8" };
            }
            return null;
          }
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cCangXD")
            ?.message || "",
        editable: true,
        filter: true,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: false,
        filter: true,
      },
      {
        field: "blNo",
        headerName: t("blNo"),
        editable: true,
        filter: true,
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("cntrNo") + (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        filter: true,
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
          return true;
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cntrNo")
            ?.message || "",
      },
      {
        field: "oprCD",
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        filter: true,
      },
      {
        field: "localSztp",
        headerName: t("size"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
          };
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
        field: "cmStatus",
        headerName: t("cmStatus"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: stateMode,
        },
        valueFormatter: (params) => {
          const found = stateMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "status",
        headerName: t("status"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "cWeight",
        headerName: t("cmdWeight"),
        editable: true,
        filter: true,
      },
      {
        field: "vgm",
        headerName: t("vgm"),
        editable: true,
        filter: true,
      },
      {
        field: "sealNo",
        headerName: t("sealNo"),
        editable: true,
        filter: true,
      },
      {
        field: "sealNo1",
        headerName: t("sealNo1"),
        editable: true,
        filter: true,
      },
      {
        field: "cCangXD",
        headerClass: "header-with-asterisk",
        headerName:
          t("portCD") + (validationErrors.includes("cCangXD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
        filter: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cCangXD")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cCangXD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "pod",
        headerClass:
          "header-with-asterisk" +
          (validationErrors.includes("pod") ? " ⚠️" : ""),
        headerName: t("pod"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
        filter: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "pod")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("pod")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName:
          t("fPod") + (validationErrors.includes("fpod") ? " ⚠️" : ""),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "fpod")
            ?.message || "",
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("fpod")
            ? { border: "1px solid orange" }
            : null,
        editable: true,
        filter: true,
      },
      {
        field: "note",
        headerName: t("note"),
        editable: true,
        filter: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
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
        filter: true,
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
      {
        field: "cusCD",
        headerName: t("cusCD"),
        editable: true,
        filter: true,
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
        field: "isLocal",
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
      },
      {
        field: "transistCD",
        headerName: t("transistCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
    ],
    [
      t,
      rowOptions,
      validationErrorsFromRedux,
      duplicateCusIDs,
      ownerOptions,
      hangNoiNgoaiOptions,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      transitMode,
      modeOptions,
      methodOptions,
      fe,
      validationErrors,
      isLoadingOwnerOptions,
      handleOwnerScroll,
      oprOptions,
      stateMode,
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
  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    console.log("editedRows", editedRows);

    // Kiểm tra trùng lặp vPos
    const duplicateVPos = rowData.reduce((acc, row, index, array) => {
      if (
        row.vPos &&
        array.filter((item) => item.vPos === row.vPos).length > 1
      ) {
        acc.add(row.vPos); // Thêm giá trị vPos trùng lặp vào tập hợp
      }
      return acc;
    }, new Set<string>());

    if (duplicateVPos.size > 0) {
      // Nếu tồn tại vPos trùng lặp, hiển thị thông báo và dừng
      toast.warning(
        `Có giá trị vPos trùng lặp: ${[...duplicateVPos].join(
          ", "
        )}. Vui lòng chỉnh sửa trước khi lưu!`
      );
      return;
    }
    if (editedRows.length > 0) {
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
        // Bước 4: Kiểm tra tính hợp lệ của tất cả các dòng trước khi lưu (cả thêm mới và cập nhật)
        let allRowsToValidate: any[] = [];
        console.log("newRows", newRows);
        console.log("updatedRows", updatedRows);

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
        console.log("invalidRows", invalidRows);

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
          return; // Dừng lại nếu có lỗi
        }
        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== null)
              ) as dtoAddSoDoHamHang;
              delete filteredRow.unitKey; // Không gửi unitKey lên server
              await addListCntrDetailsExport(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newEntries.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCntrDetailsExport(
                row.id,
                updateData as dtoCntrDetails
              );
            })
          );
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
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(errorMessage);
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowData,
    validateRowData,
    mes,
    changedValues,
    fetchDataCus,
    duplicateCusIDs,
  ]);
  const handleExport = () => {
    excelUtils.exportToExcelSimple({
      columns: columnDefs, // Pass column definitions
      data: rowData, // Pass table data
      fileName: "OOGContainerHandoverRecord.xlsx",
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

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoAddSoDoHamHang[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
          shipKey: selectedShipKey?.shipKey || "",
          shipCD: selectedShipKey?.shipCD || "",
          shipYear: selectedShipKey?.shipYear || 0,
          shipVoy: selectedShipKey?.shipVoy || "",
          etb: selectedShipKey?.etb || null,
          vPos: "",
          blNo: null,
          cntrNo: "",
          oprCD: null,
          localSztp: null,
          isoSztp: null,
          cmStatus: "B",
          status: null,
          cmdWeight: null,
          vgm: false,
          sealNo: null,
          sealNo1: null,
          cCangXD: "",
          pod: "",
          fpod: "",
          note: null,
          cjModeCD: null,
          dMethodCD: null,
          cargoTypeCD: "",
          class: null,
          unno: null,
          temperature: null,
          oogTop: "0",
          oogLeft: "0",
          oogRight: "0",
          oogBack: "0",
          oogFront: "0",
          cusCD: null,
          isLocal: null,
          terminalCD: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [
    newRowsCount,
    mes,
    selectedShipKey?.shipKey,
    selectedShipKey?.etb,
    selectedShipKey?.shipCD,
    selectedShipKey?.shipVoy,
    selectedShipKey?.shipYear,
  ]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);
  // Xóa từng hàng dựa trên id
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListCntrDetailsExport(data.id);
            // fetchDataCus();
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
        fetchDataCus();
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
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData, // Hàm lấy dữ liệu hiện tại
    (newData) => {
      setRowData(newData); // Cập nhật dữ liệu mới
      // console.log("Dữ liệu sau khi paste:", newData);
      // Kiểm tra và thêm vào `editedRows`
      setEditedRows((prevEditedRows) => {
        try {
          // Create a copy of the previous edited rows
          const updatedEditedRows = [...prevEditedRows];

          // Track any issues during processing
          const issues: string[] = [];

          newData.forEach((newItem) => {
            // Skip items without container numbers
            if (!newItem.cntrNo) {
              issues.push("Found item without container number");
              return;
            }

            // First check by unitKey if available (most reliable)
            let existingIndex = -1;
            if (newItem.unitKey) {
              existingIndex = updatedEditedRows.findIndex(
                (editedItem) => editedItem.unitKey === newItem.unitKey
              );
            }

            // If not found by unitKey, try cntrNo
            if (existingIndex === -1) {
              existingIndex = updatedEditedRows.findIndex(
                (editedItem) => editedItem.cntrNo === newItem.cntrNo
              );
            }

            if (existingIndex !== -1) {
              // If the item exists, update it while preserving existing data
              updatedEditedRows[existingIndex] = {
                ...updatedEditedRows[existingIndex],
                ...newItem,
                // Ensure these critical fields are preserved if they exist in the original
                unitKey:
                  updatedEditedRows[existingIndex].unitKey || newItem.unitKey,
                id: updatedEditedRows[existingIndex].id || newItem.id,
                shipKey:
                  updatedEditedRows[existingIndex].shipKey ||
                  newItem.shipKey ||
                  selectedShipKey?.shipKey ||
                  "",
              };
            } else {
              // Add new item with shipKey if possible
              updatedEditedRows.push({
                ...newItem,
                shipKey: newItem.shipKey || selectedShipKey?.shipKey || "",
                shipCD: newItem.shipCD || selectedShipKey?.shipCD || "",
                shipYear: newItem.shipYear || selectedShipKey?.shipYear || 0,
                shipVoy: newItem.shipVoy || selectedShipKey?.shipVoy || "",
                cmStatus: newItem.cmStatus || "B",
              });
            }
          });

          // Log any issues for debugging
          if (issues.length > 0) {
            console.warn("Issues during paste processing:", issues);
          }

          return updatedEditedRows;
        } catch (error) {
          console.error("Error processing pasted data:", error);
          // On error, return original data to prevent data loss
          return prevEditedRows;
        }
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
          <Form form={form} onFinish={onFinish}>
            <Row gutter={[12, 16]}>
              {" "}
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={5}
                style={{ marginBottom: "8px" }}
              >
                <InputShip onSelectShip={handleSelectShip} />
              </Col>
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={5}
                style={{ marginBottom: "8px" }}
              >
                <Form.Item style={{ height: 0 }} name="oprCD">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("kt")}`}
                  />
                </Form.Item>
              </Col>
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={4}
                style={{ marginBottom: "8px" }}
              >
                <Form.Item style={{ height: 0 }} name="cargoTypeCD">
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("protype")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={4}>
                <Form.Item style={{ height: 0 }} name="fPod">
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("target")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={4}>
                <Form.Item style={{ height: 0 }} name="dMethodCD">
                  <DeliveryMethodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("method")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={2}>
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
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
                className="button-container"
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
              maxRowsVisible={14}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
