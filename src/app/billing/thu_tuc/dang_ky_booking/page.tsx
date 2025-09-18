/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import ChooseShip from "@/components/modalChooseShip";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { store } from "@/lib/store";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ContainerItem } from "@/model/billing/booking";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  deleteBooking,
  getBooking,
  updateBooking,
} from "@/services/billing/api";
import {
  getCargoTypeTableNew,
  getLocalSZPT,
  getOperatorDropdown,
  getSizeDropdown,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Card, Modal, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BiDetail, BiPlus } from "react-icons/bi";
import { GoPlusCircle } from "react-icons/go";
import { useSelector } from "react-redux";
import AssignBooking from "./assign";
import ModalContPicker from "./chooseContModal";
import FilterBooking from "./filter";
import "./index.scss";

export default function BookingRegistration() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("BookingRegistration");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedFromDate, setSelectedFromDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [selectedBookingNo, setSelectedBookingNo] = useState("");
  const [selectedOprCd, setSelectedOprCd] = useState("");
  const [selectedLocalSztp, setSelectedLocalSztp] = useState("");
  const [selectedShipKey, setSelectedShipKey] = useState("");
  const [selectedPol, setSelectedPol] = useState("");
  const [selectedPod, setSelectedPod] = useState("");
  const [selectedFpod, setSelectedFpod] = useState("");
  const [selectedBookingType, setSelectedBookingType] = useState<
    boolean | undefined
  >(undefined);
  const isActionRef = useRef("");
  const [selectedCusName, setSelectedCusName] = useState("");
  const [selectedCargoType, setSelectedCargoType] = useState("");
  const [params, setParams] = useState<any | undefined>(undefined);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [filterAction, setFilterAction] = useState<boolean>(false);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [isModalPickerOpen, setIsModalPickerOpen] = useState(false);
  const [modalRow, setModalRow] = useState<any | null>(null);
  const [modalInitialCsv, setModalInitialCsv] = useState<string | null>(null);
  const sizeOptionsMapRef = useRef<
    Record<string, { label: string; value: string }[]>
  >({});
  const [shipModalRow, setShipModalRow] = useState<any>(null); // lưu row node + data khi mở modal
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const [isAssignBookingModalOpen, setIsAssignBookingModalOpen] =
    useState(false);
  const { shipData } = useSelector(selectShipData);
  const [selectedShip, setSelectedShip] = useState<any>({
    shipCD: "",
    shipVoy: "",
    shipYear: 0,
    createdBy: "",
    shipKey: "",
    oprCD: "",
    shipArrStatus: 0,
    imVoy: "",
    exVoy: "",
    vessel: { shipName: "" },
  });
  const [selectOperatorOptions, setSelectOperatorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectCargoTypeOptions, setSelectCargoTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);

  console.log("selectedBookingType", selectedBookingType);

  const fetchOperatorFilter = async () => {
    try {
      const searchFilterOperator: any = [];
      const resOpr = await getOperatorDropdown(searchFilterOperator);
      setSelectOperatorOptions(resOpr.data.data || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  const getSizeOptionsForOpr = useCallback(
    async (oprCD: string | undefined) => {
      if (!oprCD) return [];
      // trả ngay nếu cache đã có
      if (sizeOptionsMapRef.current[oprCD])
        return sizeOptionsMapRef.current[oprCD];

      try {
        const searchFilter: any[] = [
          { key: "oprCD", type: FilterOperationType.Eq, value: oprCD },
        ];
        const resSize = await getSizeDropdown(searchFilter);
        const sorted = (resSize?.data?.data || [])
          .slice()
          .sort((a: { label: string }, b: { label: string }) =>
            a.label.localeCompare(b.label, "vi")
          );
        sizeOptionsMapRef.current = {
          ...sizeOptionsMapRef.current,
          [oprCD]: sorted,
        };
        return sorted;
      } catch (err) {
        console.error("fetch size for opr error", oprCD, err);
        return [];
      }
    },
    []
  );

  const getSizeValsForOpr = (opr?: string) => {
    if (!opr) return [];
    const cached = sizeOptionsMapRef.current[opr];
    return Array.isArray(cached) ? cached : [];
  };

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

  const fetchCargoTypeFilter = async () => {
    try {
      const searchFilter: any = [];
      const resOpr = await getCargoTypeTableNew(searchFilter);
      setSelectCargoTypeOptions(resOpr.data || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  useEffect(() => {
    fetchOperatorFilter();
    fetchCargoTypeFilter();
  }, []);

  const fetchData = useCallback(
    async (
      fromDate: string,
      toDate: string,
      params?: any,
      bookingNo?: string,
      oprCD?: string,
      shipKey?: string,
      localSztp?: string,
      pol?: string,
      pod?: string,
      fpod?: string,
      bookingType?: boolean,
      cusName?: string,
      cargoType?: string
    ) => {
      console.log("fetchData called with:", bookingType);

      try {
        const searchFilter: any = [];
        if (bookingNo)
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.IContains,
            value: bookingNo,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (shipKey)
          searchFilter.push({
            key: "shipName",
            type: FilterOperationType.IContains,
            value: shipKey,
          });
        if (localSztp)
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: localSztp,
          });
        if (pol)
          searchFilter.push({
            key: "pol",
            type: FilterOperationType.IContains,
            value: pol,
          });
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (fpod)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fpod,
          });
        if (bookingType !== undefined) {
          searchFilter.push({
            key: "isAssignCntr",
            type: FilterOperationType.Eq,
            value: bookingType,
          });
        }
        if (cusName)
          searchFilter.push({
            key: "shipName",
            type: FilterOperationType.IContains,
            value: cusName,
          });
        if (cargoType)
          searchFilter.push({
            key: "cargoType",
            type: FilterOperationType.IContains,
            value: cargoType,
          });

        const res = await getBooking(searchFilter, fromDate, toDate, params);
        const allData = res.data.data;
        setRowData(allData);
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        showError(error?.message || String(error));
      }
    },
    [mes]
  );

  const handleOpenShipModal = useCallback((node: any, data: any) => {
    setShipModalRow({ node, data });
    setIsShipModalOpen(true);
  }, []);

  const handleSelectShip = useCallback(
    (ship: any) => {
      // cập nhật selectedShip state nếu bạn cần lưu global
      setSelectedShip(ship);
      setIsShipModalOpen(false);

      if (!shipModalRow) return;

      // rowNode có thể là shipModalRow.node hoặc shipModalRow (tùy cách bạn lưu)
      const rowNode = shipModalRow.node ?? shipModalRow;
      const rowData = shipModalRow.data ?? (rowNode && rowNode.data);

      if (!rowNode || !rowData) return;

      const itemId = getItemId(rowData); // hàm bạn dùng để lấy itemId
      const id = rowData.id;

      const newValues = {
        shipName: ship.vessel?.shipName ?? "",
        shipVoy: ship.shipVoy ?? "",
        shipCD: ship.shipCD ?? "",
        // nếu cần thêm trường khác hãy thêm vào đây
      };

      // Cập nhật cell trực tiếp trên row node (hiển thị ngay)
      // setDataValue chỉ cập nhật 1 field; nếu nhiều field dùng setData hoặc setDataValue nhiều lần
      rowNode.setDataValue("shipName", newValues.shipName);
      // nếu muốn cập nhật shipVoy field hiển thị cùng lúc:
      if (newValues.shipVoy !== undefined)
        rowNode.setDataValue("shipVoy", newValues.shipVoy);
      if (newValues.shipName !== undefined)
        rowNode.setDataValue("shipName", newValues.shipName);

      // Gọi hàm track thay đổi của bạn để lưu changedValues / editedRows
      // updateRowDataAndTrackChanges(itemId, id, changes)
      updateRowDataAndTrackChanges(itemId, id, newValues);

      // nếu bạn cần refresh row:
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.refreshCells({ rowNodes: [rowNode], force: true });
      }

      // clear modalRow
      setShipModalRow(null);
    },
    [shipModalRow, updateRowDataAndTrackChanges]
  );

  // NEW: open modal for specific row
  const openAddContModalForRow = (row: any) => {
    setModalRow(row);
    // construct initial CSV from existing bookingContainers if any
    const csv = (row?.bookingContainers ?? [])
      .map((c: any) => c.assignedCont)
      .filter(Boolean)
      .join(",");
    setModalInitialCsv(csv || null);
    setIsModalPickerOpen(true);
  };

  // handleModalSelect: nhận từ ModalContPicker và cập nhật rowData / changedValues / editedRows
  const handleModalSelect = useCallback(
    (changedConts: ContainerItem[]) => {
      if (!modalRow) return;
      const rowId = modalRow.id;

      const origBooking: any[] = Array.isArray(modalRow.bookingContainers)
        ? [...modalRow.bookingContainers]
        : [];

      // build map by assignedCont (or prefer cntrDetailId if bạn muốn)
      const map = new Map<string, any>();
      origBooking.forEach((b) => {
        const key = String(b.assignedCont ?? b.cntrNo ?? "");
        if (key) {
          map.set(key, {
            ...b,
            isAddCont: typeof b.isAddCont === "boolean" ? b.isAddCont : true,
          });
        }
      });

      (changedConts || []).forEach((ch) => {
        const key = String(ch.assignedCont ?? "");
        if (!key) return;

        if (map.has(key)) {
          const existing = map.get(key);
          map.set(key, {
            ...existing,
            isAddCont: !!ch.isAddCont,
            cntrDetailId: ch.cntrDetailId ?? existing.cntrDetailId,
          });
        } else {
          map.set(key, {
            cntrDetailId: ch.cntrDetailId ?? null,
            assignedCont: ch.assignedCont,
            isAddCont: !!ch.isAddCont,
          });
        }
      });

      // Rebuild arrays preserving original order, then append new ones
      const mergedAll: any[] = []; // all entries (not used for save anymore)
      const mergedUI: any[] = []; // entries to show on UI (only isAddCont=true)
      const seen = new Set<string>();

      origBooking.forEach((b) => {
        const k = String(b.assignedCont ?? b.cntrNo ?? "");
        if (k && map.has(k)) {
          const item = map.get(k);
          mergedAll.push(item);
          if (item.isAddCont) mergedUI.push(item);
          seen.add(k);
          map.delete(k);
        }
      });

      Array.from(map.values()).forEach((v) => {
        const k = String(v.assignedCont ?? "");
        if (!seen.has(k)) {
          mergedAll.push(v);
          if (v.isAddCont) mergedUI.push(v);
          seen.add(k);
        }
      });

      // update UI state: bookingContainers trên UI => chỉ những cont đang được chọn (isAddCont = true)
      setRowData((prev) =>
        prev.map((r) =>
          r.id !== rowId ? r : { ...r, bookingContainers: mergedUI }
        )
      );

      // --- NEW: chỉ lưu những container thực sự thay đổi (được trả về từ ModalContPicker) ---
      // chuẩn hoá changedConts => unique theo assignedCont
      const changedMap = new Map<string, ContainerItem>();
      (changedConts || []).forEach((c) => {
        const key = String(c.assignedCont ?? "");
        if (!key) return;
        changedMap.set(key, {
          cntrDetailId: String(c.cntrDetailId ?? ""),
          assignedCont: String(c.assignedCont ?? ""),
          isAddCont: !!c.isAddCont,
        });
      });
      const changedList = Array.from(changedMap.values());

      if (changedList.length > 0) {
        // mark changedValues for save => **chỉ** lưu changedList
        setChangedValues((prev: any[]) => {
          const idx = prev.findIndex((p) => p.id === rowId);
          const entry = { id: rowId, data: { bookingContainers: changedList } };
          if (idx > -1) {
            const copy = [...prev];
            copy[idx] = {
              ...copy[idx],
              data: { ...copy[idx].data, bookingContainers: changedList },
            };
            return copy;
          }
          return [...prev, entry];
        });

        // update editedRows => lưu changedList để phần save gửi đúng payload
        setEditedRows((prev) => {
          const filtered = prev.filter(
            (r) => getItemId(r) !== getItemId(modalRow)
          );
          return [...filtered, { ...modalRow, bookingContainers: changedList }];
        });
      } else {
        // nếu không có thay đổi (changedList rỗng), đảm bảo xóa entry cũ nếu có
        setChangedValues((prev: any[]) => prev.filter((p) => p.id !== rowId));
        setEditedRows((prev) =>
          prev.filter((r) => getItemId(r) !== getItemId(modalRow))
        );
      }
      // -------------------------------------------------------------------------

      // update localStorage/modalInitialCsv: chỉ lưu những cont đang hiển thị (isAddCont = true)
      const assignedCsv = mergedUI
        .map((b: any) => String(b.assignedCont ?? b.cntrNo ?? ""))
        .filter(Boolean)
        .join(",");
      if (assignedCsv) {
        localStorage.setItem("assignedCont", assignedCsv);
      } else {
        localStorage.removeItem("assignedCont");
      }

      closeModalPicker();
    },
    [modalRow, setRowData, setChangedValues, setEditedRows]
  );

  const closeModalPicker = () => {
    setIsModalPickerOpen(false);
    setModalRow(null);
    setModalInitialCsv(null);
  };

  const handleOpenAssignBookingModal = () => {
    setIsAssignBookingModalOpen(true);
  };

  const handleCloseAssignBookingModal = () => {
    setIsAssignBookingModalOpen(false);
  };

  const handleAssignBookingSuccess = () => {
    setIsAssignBookingModalOpen(false);
    isActionRef.current = "";
    // Refresh data after successful booking creation
    fetchData(
      selectedFromDate,
      selectedToDate,
      params,
      selectedBookingNo,
      selectedOprCd,
      selectedShipKey,
      selectedLocalSztp,
      selectedPol,
      selectedPod,
      selectedFpod,
      selectedBookingType,
      selectedCusName,
      selectedCargoType
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "bookStatus",
        headerName: t("status"),
        editable: false,
        width: 150,
      },
      {
        field: "congcu",
        width: 120,
        filter: false,
        headerName: t("congCu"),
        editable: false,
        pinned: "left",
        cellRenderer: (params: any) => {
          const containers = params.data?.bookingContainers || [];
          const assignedList = (containers || [])
            .map((c: any) => c.assignedCont)
            .filter(Boolean);

          const assignedTextWithBreaks = assignedList.length
            ? assignedList.join("\n")
            : "Chưa có container";

          // Use a button / anchor that triggers modal open
          return (
            <div
              style={{
                display: "flex",
                gap: 18,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <Tooltip
                title={
                  <div style={{ whiteSpace: "pre-line", fontSize: "12px" }}>
                    {assignedTextWithBreaks}
                  </div>
                }
                placement="top"
                overlayStyle={{ maxWidth: "300px" }}
              >
                <BiDetail size={20} style={{ cursor: "pointer" }} />
              </Tooltip>
              {params.data.isAssignCntr && (
                <>
                  <Tooltip title={"THÊM CONTAINER"}>
                    <GoPlusCircle
                      size={20}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        // pass row's oprCD, localSztp, bookAmount to modal via modalRow state
                        openAddContModalForRow(params.data);
                      }}
                    />
                  </Tooltip>
                </>
              )}
            </div>
          );
        },
      },
      {
        field: "isAssignCntr",
        headerName: t("type"),
        width: 170,
        editable: false,
        valueFormatter: (params) => {
          const value = params.data.isAssignCntr;
          return value === true ? "Chỉ định" : "Không chỉ định";
        },
        valueParser: (params) => {
          const val = params.newValue;
          if (val === "Chỉ định") return true;
          if (val === "Không chỉ định") return false;
          return val;
        },
      },
      {
        field: "bookingNo",
        width: 170,
        headerName: t("bookingNo"),
        editable: true,
        headerClass: "header-with-asterisk",
      },
      {
        field: "expDate",
        width: 170,
        headerName: t("expDate"),
        editable: true,
        typeColumn: "Date", // Sử dụng typeColumn: "Date"
      },
      {
        field: "oprCD",
        width: 200,
        headerName: t("oprCD"),
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: { values: selectOperatorOptions },
        valueFormatter: (params: any) => {
          const found = selectOperatorOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      {
        field: "localSztp",
        width: 200,
        headerName: t("localSztp"),
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const opr = params.data?.oprCD;
          const values = getSizeValsForOpr(opr);

          if (opr && !sizeOptionsMapRef.current[opr]) {
            // kick off fetch async and refresh when ready
            getSizeOptionsForOpr(opr)
              .then(() => {
                params.api.refreshCells({
                  rowNodes: [params.node],
                  columns: ["localSztp"],
                  force: true,
                });
              })
              .catch(console.error);
          }

          return { values };
        },
        valueFormatter: (params: any) => {
          const opr = params.data?.oprCD;
          const vals = getSizeValsForOpr(opr);
          const found = vals.find(
            (v: any) => v.value === params.value || v.label === params.value
          );
          return found ? found.label : params.value ?? "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
      },
      {
        field: "isoSztp",
        width: 200,
        headerName: t("isoSztp"),
        editable: false,
        cellStyle: (params: any) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isoSztp", params);
        },
      },
      {
        field: "bookAmount",
        width: 200,
        headerName: t("quantityRegis"),
        editable: true,
        headerClass: "header-with-asterisk",
      },
      {
        field: "stackingAmount",
        width: 200,
        headerName: t("quantityIssued"),
        editable: false,
      },
      {
        field: "bookingContainers",
        width: 200,
        headerName: t("registedCont"),
        editable: false,
        valueGetter: (params: any) => {
          const containers = params.data?.bookingContainers;
          if (
            !containers ||
            !Array.isArray(containers) ||
            containers.length === 0
          )
            return "";
          return containers
            .map((c: any) => c.assignedCont)
            .filter(Boolean)
            .join(", ");
        },
        cellRenderer: (params: any) => {
          const containers = params.data?.bookingContainers || [];
          const assignedList = (containers || [])
            .map((c: any) => c.assignedCont)
            .filter(Boolean);
          const assignedText = assignedList.length
            ? assignedList.join(", ")
            : "";

          return <span>{assignedText}</span>;
        },
      },
      {
        field: "cargoType",
        width: 200,
        headerName: t("cargoType"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: selectCargoTypeOptions,
        },
        valueFormatter: (params: any) => {
          const found = selectCargoTypeOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoType", params);
        },
      },
      { field: "cusName", headerName: t("owner"), width: 200, editable: false },
      { field: "note", headerName: t("note"), editable: true, width: 170 },
      {
        field: "shipName",
        width: 200,
        headerName: t("shipName"),
        editable: false,
        cellRenderer: (params: any) => {
          const value = params.value || "";
          return (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                cursor: "pointer", // con trỏ pointer toàn ô
                paddingLeft: 6,
              }}
            >
              {value}
            </div>
          );
        },
        onCellClicked: (params: any) => {
          // ngăn event lan thêm (tùy bạn có cần hay không)
          params.event?.stopPropagation?.();
          // mở modal, truyền node + data như bạn đã làm
          handleOpenShipModal(params.node, params.data);
        },
        cellStyle: (params: any) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "shipName", params);
        },
      },
      {
        field: "shipVoy",
        width: 200,
        headerName: t("shipVoy"),
        editable: false,
      },
      { field: "pol", width: 200, headerName: t("pol"), editable: true },
      { field: "pod", width: 200, headerName: t("pod"), editable: true },
      { field: "fpod", width: 200, headerName: t("fpod"), editable: true },
      { field: "cmdCode", width: 200, headerName: t("cargo"), editable: false },
      {
        field: "temperature",
        width: 200,
        headerName: t("temperature"),
        editable: true,
      },
      { field: "dgCd", width: 200, headerName: t("dgCD"), editable: true },
      {
        field: "createdBy",
        width: 200,
        headerName: t("createdBy"),
        editable: false,
      },
      // { field: "isAssignCntr", headerName: "isAssignCntr", hide: true },
    ],
    [
      t,
      itemErrorCellStyle,
      selectOperatorOptions,
      selectCargoTypeOptions,
      getSizeOptionsForOpr,
      handleOpenShipModal,
    ]
  );

  useEffect(() => {
    if (filterAction) {
      fetchData(
        selectedFromDate,
        selectedToDate,
        params,
        selectedBookingNo,
        selectedOprCd,
        selectedShipKey,
        selectedLocalSztp,
        selectedPol,
        selectedPod,
        selectedFpod,
        selectedBookingType,
        selectedCusName,
        selectedCargoType
      );

      setFilterAction(false);
    }
  }, [
    filterAction,
    selectedFromDate,
    selectedToDate,
    selectedBookingNo,
    selectedOprCd,
    selectedPol,
    selectedPod,
    selectedFpod,
    selectedBookingType,
    selectedCusName,
    selectedCargoType,
    fetchData,
    params,
    selectedLocalSztp,
    selectedShipKey,
  ]);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues: any) => {
        if (!id) return prevChangedValues;

        const existingItemIndex = prevChangedValues.findIndex(
          (item: any) => item.id === id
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
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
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
          const res = await getLocalSZPT(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            // setValidationErrors((prev) => [...prev, "localSztp"]);
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          // const cargoTypeCD = "MT";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
          // setValidationErrors((prev) =>
          //   prev.filter((error) => error !== "localSztp")
          // );
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }
    },
    [mes, updateRowDataAndTrackChanges]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      try {
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              // Lấy dữ liệu gốc hiện tại từ rowData (nếu có) và merge với phần changed
              const original = rowData.find((r) => r.id === row.id) || {};
              const merged = { ...original, ...(row.data || {}) };

              // Chuẩn hóa bookingContainers từ merged
              const bookingContainers = (merged.bookingContainers || []).map(
                (b: any) => ({
                  // cntrDetailId: typeof b.cntrDetailId === "number" ? b.cntrDetailId : Number(b.cntrDetailId) || b.cntrDetailId,
                  cntrDetailId: String(b.cntrDetailId) ?? "",
                  assignedCont: b.assignedCont ?? b.cntrNo ?? "",
                  isAddCont: b.isAddCont,
                })
              );

              // chuẩn hóa expDate -> ISO nếu có
              let expDateIso: string | null = null;
              if (merged.expDate) {
                const d = new Date(merged.expDate);
                if (!Number.isNaN(d.getTime())) expDateIso = d.toISOString();
              }

              // Build payload theo yêu cầu
              const payload: any = {
                bookingNo: merged.bookingNo ?? "",
                bookingContainers,
                expDate: expDateIso,
                oprCD: merged.oprCD ?? "",
                localSztp: merged.localSztp ?? "",
                isoSztp: merged.isoSztp ?? "",
                bookAmount: Number(merged.bookAmount) || 0,
                cargoType: merged.cargoType ?? "",
                shipName: selectedShip.vessel.shipName ?? "",
                note: merged.note ?? "",
                shipCode: selectedShip.shipCD ?? "",
                shipYear: selectedShip.shipYear ?? "",
                shipVoy: selectedShip.shipVoy ?? "",
                pol: merged.pol ?? "",
                pod: merged.pod ?? "",
                fpod: merged.fpod ?? "",
                cmdCD: merged.cmdCode ?? merged.cmdCD ?? "",
                temperature: merged.temperature ?? "",
                dgCD: merged.dgCd ?? merged.dgCD ?? "",
              };

              // Gọi API update với payload đã format
              await updateBooking(row.id, payload);
            })
          );

          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi save: cập nhật trạng thái UI giống trước
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setChangedValues([]);
        isActionRef.current = "action";
        await fetchData(
          selectedFromDate,
          selectedToDate,
          params,
          selectedBookingNo,
          selectedOprCd,
          selectedShipKey,
          selectedLocalSztp,
          selectedPol,
          selectedPod,
          selectedFpod,
          selectedBookingType,
          selectedCusName,
          selectedCargoType
        );
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("save.error", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    mes,
    changedValues,
    fetchData,
    params,
    selectedBookingNo,
    selectedBookingType,
    selectedCargoType,
    selectedCusName,
    selectedFpod,
    selectedFromDate,
    selectedLocalSztp,
    selectedOprCd,
    selectedPod,
    selectedPol,
    selectedShipKey,
    selectedToDate,
    rowData,
    selectedShip,
  ]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteBooking(data.id);
            fetchData(
              selectedFromDate,
              selectedToDate,
              undefined,
              selectedBookingNo,
              selectedOprCd,
              selectedShipKey,
              selectedLocalSztp,
              selectedPol,
              selectedPod,
              selectedFpod,
              selectedBookingType,
              selectedCusName,
              selectedCargoType
            );
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.localSztp === data.localSztp
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
          )
        );
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.dataDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [
    rowData,
    mes,
    fetchData,
    selectedBookingNo,
    selectedBookingType,
    selectedCargoType,
    selectedCusName,
    selectedFpod,
    selectedFromDate,
    selectedLocalSztp,
    selectedOprCd,
    selectedPod,
    selectedPol,
    selectedShipKey,
    selectedToDate,
  ]);

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | ""
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchData(
          selectedFromDate,
          selectedToDate,
          undefined,
          selectedBookingNo || undefined,
          selectedOprCd || undefined,
          selectedShipKey || undefined,
          selectedLocalSztp || undefined,
          selectedPol || undefined,
          selectedPod || undefined,
          selectedFpod || undefined,
          selectedBookingType || undefined,
          selectedCusName || undefined,
          selectedCargoType || undefined,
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
      fetchData(
        selectedFromDate,
        selectedToDate,
        params,
        selectedBookingNo || undefined,
        selectedOprCd || undefined,
        selectedShipKey || undefined,
        selectedLocalSztp || undefined,
        selectedPol || undefined,
        selectedPod || undefined,
        selectedFpod || undefined,
        selectedBookingType || undefined,
        selectedCusName || undefined,
        selectedCargoType || undefined,
      );
    },
    [
      selectedFromDate,
      selectedToDate,
      selectedBookingNo,
      selectedOprCd,
      selectedShipKey,
      selectedLocalSztp,
      selectedPol,
      selectedPod,
      selectedFpod,
      selectedBookingType,
      selectedCusName,
      selectedCargoType,
      columnDefs,
      fetchData
    ]
  );

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const buttonProps = {
    return: (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Cbutton
          origin={{
            bgcolor: "white",
            color: "rgb(13, 71, 161)",
            hoverBgColor: "rgb(13, 71, 161)",
            hoverColor: "#fff",
            border: "1px solid rgb(13, 71, 161)",
          }}
          type="default"
          onClick={handleOpenAssignBookingModal}
        >
          <BiPlus size={20} /> Tạo Booking
        </Cbutton>
      </div>
    ),
  };

  return (
    <div className="booking-registration-page">
      <LayoutContent
        layoutType={5}
        option={{
          floatButton: true,
          sizeAdjust: [3, 7],
        }}
        content1={
          <Card
            className="order-info-card"
            title="Quản lý booking"
            headStyle={{
              background:
                "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
              textAlign: "center",
              textTransform: "uppercase",
              fontSize: "16px",
              fontWeight: "bold",
              color: "white", // White text for better contrast
              padding: "12px",
            }}
            bodyStyle={{
              padding: "24px 5px !important",
              overflowY: "auto",
            }}
          >
            <FilterBooking
              setSelectedFromDate={setSelectedFromDate}
              setSelectedToDate={setSelectedToDate}
              setSelectedBookingNo={setSelectedBookingNo}
              setSelectedOprCd={setSelectedOprCd}
              setSelectedShipKey={setSelectedShipKey}
              setSelectedLocalSztp={setSelectedLocalSztp}
              setSelectedPol={setSelectedPol}
              setSelectedPod={setSelectedPod}
              setSelectedFpod={setSelectedFpod}
              setSelectedBookingType={setSelectedBookingType}
              setSelectedCusName={setSelectedCusName}
              setSelectedCargoType={setSelectedCargoType}
              setFilterAction={setFilterAction}
            />
          </Card>
        }
        content2={
          <div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onQuicksearch={handleQuicksearch}
              gridRef={gridRef}
              maxRowsVisible={16}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                hideAdd: true,
                buttonProps: buttonProps,
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
              columnFlex={0}
            />

            {modalRow && (
              <ModalContPicker
                open={isModalPickerOpen}
                onClose={closeModalPicker}
                selectedQty={Number(modalRow?.bookAmount ?? 1)}
                selectedOpr={modalRow?.oprCD ?? ""}
                selectedSizeFindCont={modalRow?.localSztp ?? ""}
                selectedBookingNoRow={modalRow?.bookingNo ?? ""}
                initialAssignedCsv={modalInitialCsv}
                onSelectCont={handleModalSelect}
              />
            )}

            {isShipModalOpen && (
              <ChooseShip
                hasSelected={!!shipData?.shipCD}
                onClose={() => {
                  setIsShipModalOpen(false);
                  setShipModalRow(null);
                }}
                onSelectShip={(ship: any) => handleSelectShip(ship)}
              />
            )}

            <Modal
              title="Tạo Booking"
              open={isAssignBookingModalOpen}
              onCancel={handleCloseAssignBookingModal}
              footer={null}
              width={900}
              style={{ top: 20 }}
              bodyStyle={{ padding: "20px" }}
            >
              <AssignBooking onSuccess={handleAssignBookingSuccess} />
            </Modal>
          </div>
        }
      />
    </div>
  );
}
