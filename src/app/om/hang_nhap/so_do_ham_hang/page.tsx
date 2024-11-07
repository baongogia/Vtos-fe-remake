/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, Button, Col, Row } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import {
  addListCntrDetailsExport,
  deleteListContainerExport,
  getCntrDetails,
  updateCntrDetailsExport,
} from "@/services/om/api";
import { toast } from "react-toastify";
import { validateField } from "@/utils/client/validateTable/validateField ";

const StowageBayPlan: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("StowageBayPlan");
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]); // Dữ liệu hiển thị trên bảng
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);

  // Fetch data
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getCntrDetails();
      const allData = res.data.data;

      // Filter data based on search term if provided
      const filteredData = searchText
        ? allData.filter(
            (item: dtoCntrDetails) =>
              item.blNo && item.blNo.toString().includes(searchText)
          )
        : allData.filter((item: dtoCntrDetails) => Number(item.blNo) === 1);

      // Calculate occurrences of each blNo and set quantity accordingly
      const blNoCounts: Record<string, number> = {};
      filteredData.forEach((item: dtoCntrDetails) => {
        if (item.blNo) {
          blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
        }
      });

      // Map data to include quantity based on blNo counts
      const dataWithQuantity = filteredData.map((item: dtoCntrDetails) => ({
        ...item,
        quantity: item.blNo ? blNoCounts[item.blNo] : 0, // Set quantity based on blNo count
      }));

      setrowDataTemp(dataWithQuantity);
      setRowData(dataWithQuantity);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    fetchDataCus();
  }, []); // Mảng dependency rỗng để đảm bảo hàm chạy một lần khi component được mount

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Validate row data
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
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

  // Track value changes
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
      { field: "code", headerName: t("code"), editable: true },
      {
        field: "cntrNo",
        headerName: t("cntrNo"),
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        editable: true,
      },
      { field: "status", headerName: t("status"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "portCD", headerName: t("portCD"), editable: true },
      { field: "oprCD1", headerName: t("oprCD1"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "cmdCD", headerName: t("cmdCD"), editable: true },
      { field: "cBlock", headerName: t("cBlock"), editable: true },
      { field: "cBay", headerName: t("cBay"), editable: true },
      { field: "cRow", headerName: t("cRow"), editable: true },
      { field: "cTier", headerName: t("cTier"), editable: true },
      { field: "bayIdx", headerName: t("bayIdx"), editable: true },
      { field: "rowIdx", headerName: t("rowIdx"), editable: true },
      { field: "cArea", headerName: t("cArea"), editable: true },
      { field: "invNo", headerName: t("invNo"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "oldShipKey", headerName: t("oldShipKey"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fPod", headerName: t("fPod"), editable: true },
      { field: "isImLocal", headerName: t("isImLocal"), editable: true },
      { field: "isExLocal", headerName: t("isExLocal"), editable: true },
      { field: "cmStatus", headerName: t("cmStatus"), editable: true },
      { field: "cXBay", headerName: t("cXBay"), editable: true },
      { field: "cXRow", headerName: t("cXRow"), editable: true },
      { field: "cXTier", headerName: t("cXTier"), editable: true },
      { field: "shipCD", headerName: t("shipCD"), editable: true },
      { field: "shipYear", headerName: t("shipYear"), editable: true },
      { field: "shipVoy", headerName: t("shipVoy"), editable: true },
      { field: "isOnBoard", headerName: t("isOnBoard"), editable: true },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "dgCD", headerName: t("dgCD"), editable: true },
      { field: "cWeight", headerName: t("cWeight"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "source", headerName: t("source"), editable: true },
      { field: "eirNo", headerName: t("eirNo"), editable: true },
      { field: "isIE", headerName: t("isIE"), editable: true },
      { field: "bTLHQHN", headerName: t("bTLHQHN"), editable: true },
      { field: "tkhnNo", headerName: t("tkhnNo"), editable: true },
      { field: "bTLHQHX", headerName: t("bTLHQHX"), editable: true },
      { field: "tkhxNo", headerName: t("tkhxNo"), editable: true },
      { field: "hInCD", headerName: t("hInCD"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "retLocation", headerName: t("retLocation"), editable: true },
      { field: "truckNo", headerName: t("truckNo"), editable: true },
      { field: "isCompXT", headerName: t("isCompXT"), editable: true },
      { field: "lEquipment", headerName: t("lEquipment"), editable: true },
      { field: "dEquipment", headerName: t("dEquipment"), editable: true },
      { field: "tractor", headerName: t("tractor"), editable: true },
      { field: "cKhungXe", headerName: t("cKhungXe"), editable: true },
      { field: "wgtGrp", headerName: t("wgtGrp"), editable: true },
      { field: "fireCD", headerName: t("fireCD"), editable: true },
      { field: "shiftTime", headerName: t("shiftTime"), editable: true },
      { field: "shiftType", headerName: t("shiftType"), editable: true },
      { field: "isTruckBarge", headerName: t("isTruckBarge"), editable: true },
      { field: "equNo", headerName: t("equNo"), editable: true },
      { field: "cTLHQ", headerName: t("cTLHQ"), editable: true },
      { field: "ssOderNo", headerName: t("ssOderNo"), editable: true },
      { field: "stuffCHK", headerName: t("stuffCHK"), editable: true },
      { field: "unStuffCHK", headerName: t("unStuffCHK"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "dgCHK", headerName: t("dgCHK"), editable: true },
      { field: "cmplCHK", headerName: t("cmplCHK"), editable: true },
      { field: "bargeCD", headerName: t("bargeCD"), editable: true },
      { field: "bargeYear", headerName: t("bargeYear"), editable: true },
      { field: "bargeCallSeq", headerName: t("bargeCallSeq"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "ssrMORE", headerName: t("ssrMORE"), editable: true },
      { field: "eirSeq", headerName: t("eirSeq"), editable: true },
      { field: "fl1", headerName: t("fl1"), editable: true },
      { field: "fl2", headerName: t("fl2"), editable: true },
      { field: "fl3", headerName: t("fl3"), editable: true },
      { field: "workerCD", headerName: t("workerCD"), editable: true },
      { field: "term", headerName: t("term"), editable: true },
      { field: "gatePlate", headerName: t("gatePlate"), editable: true },
      { field: "batch", headerName: t("batch"), editable: true },
      { field: "emptyOrder", headerName: t("emptyOrder"), editable: true },
      { field: "sttMNF", headerName: t("sttMNF"), editable: true },
      { field: "terminalCD", headerName: t("terminalCD"), editable: true },
      {
        field: "specialWarnMsg",
        headerName: t("specialWarnMsg"),
        editable: true,
      },
      { field: "truckGW", headerName: t("truckGW"), editable: true },
      {
        field: "trailerNumber",
        headerName: t("trailerNumber"),
        editable: true,
      },
      {
        field: "repaireStatus",
        headerName: t("repaireStatus"),
        editable: true,
      },
      {
        field: "contCondition",
        headerName: t("contCondition"),
        editable: true,
      },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "terHoldReason",
        headerName: t("terHoldReason"),
        editable: true,
      },
      { field: "engineStatus", headerName: t("engineStatus"), editable: true },
      { field: "cableStatus", headerName: t("cableStatus"), editable: true },
      {
        field: "currentTemperature",
        headerName: t("currentTemperature"),
        editable: true,
      },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "shipmentMode", headerName: t("shipmentMode"), editable: true },
      { field: "cntrSeq", headerName: t("cntrSeq"), editable: true },
      { field: "billCHK", headerName: t("billCHK"), editable: true },
      { field: "isXuatTau", headerName: t("isXuatTau"), editable: true },
      { field: "sessionOcrIn", headerName: t("sessionOcrIn"), editable: true },
      {
        field: "sessionOcrOut",
        headerName: t("sessionOcrOut"),
        editable: true,
      },
      { field: "sessionOcr", headerName: t("sessionOcr"), editable: true },
      { field: "gnrlCD", headerName: t("gnrlCD"), editable: true },
      { field: "ageDate", headerName: t("ageDate"), editable: true },
      {
        field: "contClassifyCD",
        headerName: t("contClassifyCD"),
        editable: true,
      },
      {
        field: "specialWarnCHK",
        headerName: t("specialWarnCHK"),
        editable: true,
      },
      { field: "hasCompared", headerName: t("hasCompared"), editable: true },
      { field: "isCancelLKH", headerName: t("isCancelLKH"), editable: true },
      { field: "bTraLai", headerName: t("bTraLai"), editable: true },
      { field: "terHoldCHK", headerName: t("terHoldCHK"), editable: true },
      { field: "isRepair", headerName: t("isRepair"), editable: true },
      { field: "isScreening", headerName: t("isScreening"), editable: true },
      { field: "isClean", headerName: t("isClean"), editable: true },
      { field: "dateIn", headerName: t("dateIn"), editable: true },
      { field: "dateOut", headerName: t("dateOut"), editable: true },
      { field: "dNgMienLuu", headerName: t("dNgMienLuu"), editable: true },
      { field: "berthDate", headerName: t("berthDate"), editable: true },
      { field: "atd", headerName: t("atd"), editable: true },
      { field: "issueDate", headerName: t("issueDate"), editable: true },
      { field: "expDate", headerName: t("expDate"), editable: true },
      { field: "dateOnBoard", headerName: t("dateOnBoard"), editable: true },
      { field: "weightDate", headerName: t("weightDate"), editable: true },
      { field: "tkhnDate", headerName: t("tkhnDate"), editable: true },
      { field: "tkhxDate", headerName: t("tkhxDate"), editable: true },
      { field: "terHoldDate", headerName: t("terHoldDate"), editable: true },
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoTypeCD"), editable: true },
      { field: "dMethodCD", headerName: t("dMethodCD"), editable: true },
      { field: "dMethodOutCD", headerName: t("dMethodOutCD"), editable: true },
      { field: "cjModeCD", headerName: t("cjModeCD"), editable: true },
      { field: "cjModeOutCD", headerName: t("cjModeOutCD"), editable: true },
      { field: "cusCD", headerName: t("cusCD"), editable: true },
      { field: "cntrClassCD", headerName: t("cntrClassCD"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "createdBy", headerName: t("createdBy"), editable: true },
    ],
    [t, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }

      setEditedRows([]);
      setDuplicateCusIDs([]);
      fetchDataCus();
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
      const existingCodes = new Set(rowData.map((row) => row.code));
      const newRows: dtoCntrDetails[] = [];
      let currentCode = 9;
      for (let i = 0; i < newRowsCount; i++) {
        while (existingCodes.has(currentCode)) {
          currentCode++;
        }
        newRows.push({
          code: currentCode,
          cntrNo: null,
          status: null,
          blNo: null,
          sealNo: null,
          sealNo1: null,
          sealNo2: null,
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
          vgm: null,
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
          shipKey: "",
          cargoTypeCD: null,
          dMethodCD: null,
          dMethodOutCD: null,
          cjModeCD: null,
          cjModeOutCD: null,
          cusCD: null,
          cntrClassCD: "",
          transistCD: null,
          isLocal: null,
          createdBy: "",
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
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteListContainerExport(data.id); // Xóa từng khách hàng dựa trên cusID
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
    return null; // Tránh render trên server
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
        layoutType={3}
        content1={
          <div className="">
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("kt")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("protype")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("target")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("method")}`}
                />
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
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
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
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

                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
