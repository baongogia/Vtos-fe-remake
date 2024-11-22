/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCargoType, getStateMode, getTransit } from "@/services/ca/api";
import {
  addListCntrDetailsExport,
  deleteListCntrDetailsExport,
  getCntrDetails,
  updateCntrDetailsExport,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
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
import { toast } from "react-toastify";

interface FinalLoadListProps {
  shipKey: string;
  activeTabKey: string;
}

const FinalLoadList: React.FC<FinalLoadListProps> = ({
  shipKey,
  activeTabKey,
}) => {
  console.log(activeTabKey);
  const t = useTranslations("FinalLoadList");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [data] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [totalContainers, setTotalContainers] = useState(0);
  const [totalWeight, setTotalWeight] = useState(0);
  const [contCount, setContCount] = useState({
    "20E": 0,
    "20F": 0,
    "40E": 0,
    "40F": 0,
    "45E": 0,
    "45F": 0,
  });
  const [cargoType, setCargoType] = useState<string[]>([]);
  const [transitOptions, setTransitOptions] = useState<string[]>([]);
  const [stateMode, setStateMode] = useState<string[]>([]);
  // const [cntrNo, setCntrNo] = useState<string[]>([]);
  // const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  // const toggleModal = () => {
  //   if (isSearchContainerOpen) {
  //     setIsSearchContainerOpen(true);
  //     setTimeout(() => {
  //       setIsSearchContainerOpen(false);
  //     }, 500);
  //   } else {
  //     setIsSearchContainerOpen(true);
  //   }
  // };

  const fetchAllOptions = useCallback(async () => {
    try {
      const cargoRes = await getCargoType();
      setCargoType(cargoRes.data.data.map((item: any) => item.code));
      const transitRes = await getTransit();
      setTransitOptions(
        transitRes.data.data.map((item: any) => item.transitCD)
      );
      const stateModes = await getStateMode();
      setStateMode(stateModes.data.data.map((item: any) => item.stateCode));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // Search function
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getCntrDetails();
      const allData = res.data.data; // Retrieve all data
      const filteredByShipKey = shipKey
        ? allData.filter((item: dtoCntrDetails) => item.shipKey === shipKey)
        : [];
      const filteredData = searchText
        ? filteredByShipKey.filter(
            (item: dtoCntrDetails) =>
              item?.cntrNo &&
              item.cntrNo.toLowerCase().includes(searchText.toLowerCase())
          )
        : filteredByShipKey;
      setrowDataTemp(allData);
      setRowData(filteredData);
      fetchAllOptions();
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const handleQuery = async () => {
    try {
      const values = await form.validateFields();
      const contSize = values.contSize;
      const cjMode = values.cjMode;
      const searchFilter = Object.keys(values)
        .filter(
          (key) =>
            values[key] !== undefined &&
            values[key] !== null &&
            values[key] !== "" &&
            key !== "contSize" &&
            key !== "cjMode"
        )
        .map((key) => ({
          key,
          type: FilterOperationType.IContains,
          value: values[key],
        }));

      const res = await getCntrDetails(searchFilter, contSize, cjMode);
      const fetchedData = res.data.data;
      setTotalContainers(fetchedData.length);
      const totalWeightSum = fetchedData.reduce(
        (sum: number, item: any) => sum + (parseFloat(item.cmdWeight) || 0),
        0
      );
      setTotalWeight(totalWeightSum);
      if (
        fetchedData.some((item: dtoCntrDetails) => item.shipKey === shipKey)
      ) {
        const filteredData = fetchedData.filter(
          (item: dtoCntrDetails) => item.shipKey === shipKey
        );
        setrowDataTemp(filteredData);
        setRowData(filteredData);
        const newCount = {
          "20E": 0,
          "20F": 0,
          "40E": 0,
          "40F": 0,
          "45E": 0,
          "45F": 0,
        };

        filteredData.forEach((item: any) => {
          const isoSizeType = item.isoSZTP;
          const status = item.status;
          if (isoSizeType.startsWith("2") && status === "F") {
            newCount["20F"] += 1;
          } else if (isoSizeType.startsWith("2") && status === "E") {
            newCount["20E"] += 1;
          } else if (isoSizeType.startsWith("40") && status === "F") {
            newCount["40F"] += 1;
          } else if (isoSizeType.startsWith("40") && status === "E") {
            newCount["40E"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "F") {
            newCount["45F"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "E") {
            newCount["45E"] += 1;
          }
        });
        setContCount(newCount);
      } else {
        console.log("No data matches the current shipKey in localStorage.");
        setRowData([]);
      }
    } catch (error) {
      console.log(error);
    }
  };
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  //Tách ra từng phần của cPosition
  // function parseYardPosition(yardPosition: string): {
  //   cBlock: string | null;
  //   cBay: string | null;
  //   cRow: string | null;
  //   cTier: string | null;
  // } {
  //   const parts = yardPosition.split("-");
  //   return {
  //     cBlock: parts[0] || null,
  //     cBay: parts[1] || null,
  //     cRow: parts[2] || null,
  //     cTier: parts[3] || null,
  //   };
  // }

  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo || "") || {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true)) {
        newErrors.push("cntrNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo ?? "", {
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
    [t, rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.cntrNo !== event.data.cntrNo
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(
          Array.from(
            new Set(
              duplicates.filter(
                (id): id is string => id !== null && id !== undefined
              )
            )
          )
        );

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("cancel"), field: "isCancelLKH", editable: true },
      // { headerName: t("stt"), field: "code", editable: true },
      {
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "cntrNo",
      },
      {
        headerName: t("containerStatus"),
        field: "cmStatus",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: stateMode,
        },
      },
      { headerName: t("operator"), field: "oprCD", editable: true },
      { headerName: t("size"), field: "localSZPT", editable: true },
      { headerName: t("isoSize"), field: "isoSZTP", editable: true },
      {
        headerName: t("feType"),
        field: "status",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
        editable: true,
      },
      { headerName: t("returnStatus"), field: "bTraLai", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookingNo",
        editable: true,
      },
      { headerName: t("orderNumber"), field: "cjModeOutCD", editable: true },
      {
        headerName: t("portOfLoading"),
        field: "portCD",
        editable: true,
      },
      {
        headerName: t("dischargePort"),
        field: "pod",
        editable: true,
      },
      {
        headerName: t("destinationPort"),
        field: "fPod",
        editable: true,
      },
      { headerName: t("cargoWeight"), field: "cWeight", editable: true },
      { headerName: t("vgm"), field: "vgm", editable: true },
      { headerName: t("direction"), field: "cntrClassCD", editable: true },
      { headerName: t("unno"), field: "unno", editable: true },
      {
        headerName: t("temperature"),
        field: "currentTemperature",
        editable: true,
      },
      { headerName: t("sealNumber"), field: "sealNo", editable: true },
      {
        headerName: t("secondarySealNumber"),
        field: "sealNo2",
        editable: true,
      },
      { headerName: t("owner"), field: "cusCD", editable: true },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoType,
        },
      },
      {
        headerName: t("direction"),
        field: "cntrClassCD",
        editable: true,
      },
      {
        headerName: t("domesticOrForeign"),
        field: "isLocal",
        editable: true,
      },
      { headerName: t("notes"), field: "note", editable: true },
      {
        headerName: t("customsDeclaration"),
        field: "cTLHQ",
        editable: true,
      },
      {
        headerName: t("transitPort"),
        field: "transistCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitOptions,
        },
      },
      { headerName: t("deliveryPort"), field: "terminalCD", editable: true },
    ],
    [t, cargoType, transitOptions]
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
    if (editedRows.length > 0) {
      // Remove duplicates by cusID within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.cntrNo === row.cntrNo);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrDetails[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cntrNo === row.cntrNo
        );
        if (isUpdated && !updatedRowIds.has(row.cntrNo ?? "")) {
          updatedRowIds.add(row.cntrNo ?? "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));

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
              console.log(row);
              await addListCntrDetailsExport(row);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow: dtoCntrDetails = {
                ...row,
                code: row.code,
                cntrNo: row.cntrNo,
                status: row.status,
                blNo: row.blNo,
                sealNo: row.sealNo,
                sealNo1: row.sealNo1,
                sealNo2: row.sealNo2,
                portCD: row.portCD,
                oprCD1: row.oprCD1,
                oprCD: row.oprCD,
                cmdCD: row.cmdCD,
                cBlock: row.cBlock,
                cBay: row.cBay,
                cRow: row.cRow,
                cTier: row.cTier,
                bayIdx: row.bayIdx,
                rowIdx: row.rowIdx,
                cArea: row.cArea,
                invNo: row.invNo,
                note: row.note,
                oldShipKey: row.oldShipKey,
                imVoy: row.imVoy,
                exVoy: row.exVoy,
                pod: row.pod,
                fPod: row.fPod,
                isImLocal: row.isImLocal,
                isExLocal: row.isExLocal,
                cmStatus: row.cmStatus,
                cXBay: row.cXBay,
                cXRow: row.cXRow,
                cXTier: row.cXTier,
                shipCD: row.shipCD,
                shipYear: row.shipYear,
                shipVoy: row.shipVoy,
                isOnBoard: row.isOnBoard,
                localSZPT: row.localSZPT,
                isoSZTP: row.isoSZTP,
                temperature: row.temperature,
                dgCD: row.dgCD,
                cWeight: row.cWeight,
                cmdWeight: row.cmdWeight,
                source: row.source,
                eirNo: row.eirNo,
                isIE: row.isIE,
                bTLHQHN: row.bTLHQHN,
                tkhnNo: row.tkhnNo,
                bTLHQHX: row.bTLHQHX,
                tkhxNo: row.tkhxNo,
                hInCD: row.hInCD,
                bookingNo: row.bookingNo,
                retLocation: row.retLocation,
                truckNo: row.truckNo,
                isCompXT: row.isCompXT,
                lEquipment: row.lEquipment,
                dEquipment: row.dEquipment,
                tractor: row.tractor,
                cKhungXe: row.cKhungXe,
                wgtGrp: row.wgtGrp,
                fireCD: row.fireCD,
                shiftTime: row.shiftTime,
                shiftType: row.shiftType,
                isTruckBarge: row.isTruckBarge,
                equNo: row.equNo,
                cTLHQ: row.cTLHQ,
                ssOderNo: row.ssOderNo,
                stuffCHK: row.stuffCHK,
                unStuffCHK: row.unStuffCHK,
                unno: row.unno,
                class: row.class,
                dgCHK: row.dgCHK,
                cmplCHK: row.cmplCHK,
                bargeCD: row.bargeCD,
                bargeYear: row.bargeYear,
                bargeCallSeq: row.bargeCallSeq,
                oogTop: row.oogTop,
                oogLeft: row.oogLeft,
                oogRight: row.oogRight,
                oogBack: row.oogBack,
                oogFront: row.oogFront,
                ssrMORE: row.ssrMORE,
                eirSeq: row.eirSeq,
                fl1: row.fl1,
                fl2: row.fl2,
                fl3: row.fl3,
                workerCD: row.workerCD,
                term: row.term,
                gatePlate: row.gatePlate,
                batch: row.batch,
                emptyOrder: row.emptyOrder,
                sttMNF: row.sttMNF,
                terminalCD: row.terminalCD,
                specialWarnMsg: row.specialWarnMsg,
                truckGW: row.truckGW,
                trailerNumber: row.trailerNumber,
                repaireStatus: row.repaireStatus,
                contCondition: row.contCondition,
                vent: row.vent,
                ventUnit: row.ventUnit,
                terHoldReason: row.terHoldReason,
                engineStatus: row.engineStatus,
                cableStatus: row.cableStatus,
                currentTemperature: row.currentTemperature,
                vgm: row.vgm,
                shipmentMode: row.shipmentMode,
                cntrSeq: row.cntrSeq,
                billCHK: row.billCHK,
                isXuatTau: row.isXuatTau,
                sessionOcrIn: row.sessionOcrIn,
                sessionOcrOut: row.sessionOcrOut,
                sessionOcr: row.sessionOcr,
                gnrlCD: row.gnrlCD,
                ageDate: row.ageDate,
                contClassifyCD: row.contClassifyCD,
                specialWarnCHK: row.specialWarnCHK,
                hasCompared: row.hasCompared,
                isCancelLKH: row.isCancelLKH,
                bTraLai: row.bTraLai,
                terHoldCHK: row.terHoldCHK,
                isRepair: row.isRepair,
                isScreening: row.isScreening,
                isClean: row.isClean,
                dateIn: row.dateIn,
                dateOut: row.dateOut,
                dNgMienLuu: row.dNgMienLuu,
                berthDate: row.berthDate,
                atd: row.atd,
                issueDate: row.issueDate,
                expDate: row.expDate,
                dateOnBoard: row.dateOnBoard,
                weightDate: row.weightDate,
                tkhnDate: row.tkhnDate,
                tkhxDate: row.tkhxDate,
                terHoldDate: row.terHoldDate,
                shipKey: row.shipKey,
                cargoTypeCD: row.cargoTypeCD,
                dMethodCD: row.dMethodCD,
                dMethodOutCD: row.dMethodOutCD,
                cjModeCD: row.cjModeCD,
                cjModeOutCD: row.cjModeOutCD,
                cusCD: row.cusCD,
                cntrClassCD: row.cntrClassCD,
                transistCD: row.transistCD,
                isLocal: row.isLocal,
                createdBy: row.createdBy,
              };
              await updateCntrDetailsExport(
                row.id,
                updatedRow as dtoCntrDetails
              );
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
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
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, mes]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const currentRowCount = rowData.length;
      const newRows: dtoCntrDetails[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        // if (rowData.yardPosition) {
        //   const parsedFields = parseYardPosition(yardPosition);
        // }
        newRows.push({
          code: currentRowCount + i + 1,
          cntrNo: null,
          status: null,
          blNo: null,
          sealNo: null,
          portCD: null,
          oprCD1: null,
          oprCD: null,
          cmdCD: null,
          cBlock: null,
          cBay: null,
          cRow: null,
          cTier: null,
          bayIdx: null,
          rowIdx: null,
          cArea: null,
          invNo: null,
          note: null,
          oldShipKey: null,
          imVoy: null,
          exVoy: null,
          pod: null,
          fPod: null,
          isImLocal: null,
          isExLocal: null,
          cmStatus: null,
          cXBay: null,
          cXRow: null,
          cXTier: null,
          shipCD: null,
          shipYear: null,
          shipVoy: null,
          isOnBoard: null,
          localSZPT: null,
          isoSZTP: null,
          temperature: null,
          dgCD: null,
          cWeight: null,
          cmdWeight: null,
          source: null,
          eirNo: null,
          isIE: null,
          bTLHQHN: null,
          tkhnNo: null,
          bTLHQHX: null,
          tkhxNo: null,
          hInCD: null,
          bookingNo: null,
          retLocation: null,
          truckNo: null,
          isCompXT: null,
          lEquipment: null,
          dEquipment: null,
          tractor: null,
          cKhungXe: null,
          wgtGrp: null,
          fireCD: null,
          shiftTime: null,
          shiftType: null,
          isTruckBarge: null,
          equNo: null,
          cTLHQ: null,
          ssOderNo: null,
          stuffCHK: null,
          unStuffCHK: null,
          unno: null,
          class: null,
          dgCHK: null,
          cmplCHK: null,
          bargeCD: null,
          bargeYear: null,
          bargeCallSeq: null,
          oogTop: null,
          oogLeft: null,
          oogRight: null,
          oogBack: null,
          oogFront: null,
          ssrMORE: null,
          eirSeq: null,
          fl1: null,
          fl2: null,
          fl3: null,
          workerCD: null,
          term: null,
          gatePlate: null,
          batch: null,
          emptyOrder: null,
          sttMNF: null,
          terminalCD: "",
          specialWarnMsg: null,
          truckGW: null,
          trailerNumber: null,
          repaireStatus: null,
          contCondition: null,
          vent: null,
          ventUnit: null,
          terHoldReason: null,
          engineStatus: null,
          cableStatus: null,
          currentTemperature: null,
          vgm: false,
          shipKey: shipKey,
          shipmentMode: null,
          cntrSeq: null,
          billCHK: null,
          isXuatTau: null,
          sessionOcrIn: null,
          sessionOcrOut: null,
          sessionOcr: null,
          gnrlCD: null,
          ageDate: null,
          contClassifyCD: null,
          specialWarnCHK: false,
          hasCompared: false,
          isCancelLKH: false,
          bTraLai: false,
          terHoldCHK: false,
          isRepair: false,
          isScreening: false,
          isClean: false,
          dateIn: null,
          dateOut: null,
          dNgMienLuu: null,
          berthDate: null,
          atd: null,
          issueDate: null,
          expDate: null,
          dateOnBoard: null,
          weightDate: null,
          tkhnDate: null,
          tkhxDate: null,
          terHoldDate: null,
          cargoTypeCD: null,
          cusCD: null,
          cntrClassCD: "",
          transistCD: null,
          isLocal: null,
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, rowData]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteListCntrDetailsExport(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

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
              <Form style={{ marginTop: "16px" }} form={form}>
                <div style={{ marginBottom: "-12px" }} className="">
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "37px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="status">
                        <Cselect
                          label={t("status")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "F", label: "Full" },
                            { value: "E", label: "Empty" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="cntrNo">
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
                      <Form.Item name="pod">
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
                      <Form.Item name="cargoTypeCD">
                        <CcargoTypeSelect
                          label={t("protype")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="oprCD">
                        <CoperatorSelect
                          isOpr
                          label={t("operator")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  {/* Radio checkbox */}
                  <Row
                    style={{
                      marginTop: "12px",
                    }}
                    gutter={12}
                  >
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
                          { value: "XGTH", label: t("exportstraight") },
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
                          { defaultValue: "all", label: "*" },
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
                            height: "70%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Radio.Group
                              style={{ display: "flex", gap: "12px" }}
                            >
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
                    {/* <Col
                      className="gutter-row"
                      span={3}
                      style={{
                        paddingTop: "34px",
                      }}
                    >
                      <Cbutton
                        origin={{
                          bgcolor: "#FFF",
                          color: "#5DC9EF",
                          hoverBgColor: "#5DC9EF",
                          hoverColor: "#fff",
                          border: "1px solid #5DC9EF",
                        }}
                        onClick={toggleModal}
                      >
                        {t("searchCont")}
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
                          paddingLeft: "4px",
                          paddingRight: "12px",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          backgroundColor: "white",
                          color: "black",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          marginLeft: "3px",
                        }}
                      >
                        ({cntrNo.length} cont)
                      </span>
                    </Col> */}
                  </Row>
                </div>
                {/* Query */}
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} onSearch={onSearch} />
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

                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

                  <Button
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
                    onClick={handleQuery}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>

                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                  />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={8}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: </b>
                  {contCount["20F"]}
                </span>
                <span>
                  <b>20E: </b>
                  {contCount["20E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: </b>
                  {contCount["40F"]}
                </span>
                <span>
                  <b>40E: </b>
                  {contCount["40E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: </b>
                  {contCount["45F"]}
                </span>
                <span>
                  <b>45E: </b>
                  {contCount["45E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: </b>
                  {totalContainers}
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}: </b>
              {totalWeight}
            </div>
          </div>
        }
      />
    </div>
  );
};

export default FinalLoadList;
