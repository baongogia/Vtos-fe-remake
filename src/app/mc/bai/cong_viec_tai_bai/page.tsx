/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
// modal-specific components moved to `YardEditModal`
import LayoutContent from "@/components/layoutContent";
import { dtoYardJob } from "@/model/mc/bai/yardJob";
import {
  deteleYardJob,
  getSoDoBai,
  getYardJob,
  successYardJob,
  updateYardJob,
} from "@/services/mc/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import DraggableBayMap from "./components/DraggableBayMap";
import { getBayMap } from "@/services/so/api";
import YardEditModal from "./components/YardEditModal";
// Toolbar and grid extracted to separate components
import YardJobToolbar from "./components/YardJobToolbar";
import YardJobGrid from "./components/YardJobGrid";
import dayjs from "dayjs";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";
import useSocket from "@/hooks/useSocket";
import useYardJobSocket from "./hooks/useYardJobSocket";

const YardJob: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardJob");
  const [isClient, setIsClient] = useState(false);
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const [applyToAll, setApplyToAll] = useState(false);
  const [rowData, setRowData] = useState<dtoYardJob[]>([]);
  const [filterTableForm] = Form.useForm();
  const [filterModalForm] = Form.useForm();
  const [blockSelect, setBlockSelect] = useState("");
  const [yardJobID, setYardJobID] = useState("");
  const [selectedSztp, setSelectedSztp] = useState("");
  const [bayData, setBayData] = useState<any>({});
  const [containerData, setContainerData] = useState<any[]>([]);
  const [showBayMap, setShowBayMap] = useState(false);
  const [areaChanged, setAreaChanged] = useState(false);
  const [selectedCntrNo, setSelectedCntrNo] = useState("");
  const [selectedYardJob, setSelectedYardJob] = useState("");
  const cntrNo = Form.useWatch("cntrNo", filterTableForm);
  const cYardJob = Form.useWatch("cYardJob", filterTableForm);
  const socket = useSocket();

  // Extract socket subscriptions to a dedicated hook
  useYardJobSocket(socket, rowData, setRowData);

  const originalLocationRef = useRef<{
    cBlock?: string | null;
    cBay?: string | null;
    cRow?: string | null;
    cTier?: string | null;
  } | null>(null);

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        const hasErrors = errorMessages.length > 0;
        return {
          ...row,
          errorMessages: errorMessages,
          isError: hasErrors,
          isSaved: !hasErrors,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const fetchData = useCallback(async (cntrNo: string, cYardJob: string) => {
    try {
      const searchFilter: any = [];
      if (cntrNo)
        searchFilter.push({
          key: "cntrNo",
          type: FilterOperationType.IContains,
          value: cntrNo,
        });
      if (cYardJob)
        searchFilter.push({
          key: "cYardJob",
          type: FilterOperationType.IContains,
          value: cYardJob,
        });
      const res = await getYardJob(searchFilter);
      const allData = res.data?.data; // Retrieve all data

      const filteredData = allData.filter(
        (item: any) =>
          (!cntrNo || (item.cntrNo || "").includes(cntrNo)) &&
          (!cYardJob || (item.cYardJob || "").includes(cYardJob))
      );
      setRowData(filteredData);
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  useEffect(() => {
    setSelectedCntrNo(cntrNo);
    setSelectedYardJob(cYardJob);
    fetchData(cntrNo, cYardJob);
  }, [cntrNo, cYardJob, fetchData]);

  const handleCheckboxChange = (e: any) => {
    setApplyToAll(e.target.checked);
  };

  const handleYardEdit = useCallback(() => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    if (selectedRows && selectedRows.length > 0) {
      setIsYardEditModalVisible(true);
    } else {
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [mes]);

  // Khi bấm sơ đồ bãi, lấy hàng đầu tiên nếu chưa chọn hàng nào
  const handleShowBayMap = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (selectedRows && selectedRows.length > 0) {
      const cBlock = selectedRows[0].cBlock || "";
      const cBay = selectedRows[0].cBay || "";
      try {
        // BayMap
        const bayMapFilter = [
          { key: "block", type: FilterOperationType.IContains, value: cBlock },
        ];
        if (cBay) {
          bayMapFilter.push({
            key: "bay",
            type: FilterOperationType.IContains,
            value: cBay,
          });
        }
        const res = await getBayMap(bayMapFilter);
        setBayData(res.data);

        // Sơ đồ bãi
        const soDoBaiFilter = [
          {
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          },
        ];
        if (cBay) {
          soDoBaiFilter.push({
            key: "cBay",
            type: FilterOperationType.IContains,
            value: cBay,
          });
        }
        const resCont = await getSoDoBai(soDoBaiFilter);
        setContainerData(resCont.data.data);
      } catch (error: any) {
        showError(error.response.data);
      }
      setShowBayMap(true);
    } else {
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [mes]);
  const { row = "", tier = "" } = bayData || {};
  const { cBay = "" } = rowData[0] || {};

  const handleCloseBayMap = useCallback(() => {
    setShowBayMap(false);
  }, []);

  const handleLocationFieldChange = useCallback(() => {
    // nếu user chỉnh location thì xóa cArea (vì ưu tiên location) và bỏ backup
    filterModalForm.setFieldsValue({ cArea: undefined });
    originalLocationRef.current = null;
    setAreaChanged(false);
  }, [filterModalForm]);

  const handleBlockChange = useCallback(
    (value: string) => {
      setBlockSelect(value);
      filterModalForm.setFieldsValue({
        cBay: undefined,
        cRow: undefined,
        cTier: undefined,
      });
      handleLocationFieldChange();
    },
    [handleLocationFieldChange, filterModalForm]
  );

  const handleAreaChange = useCallback(
    (value?: string) => {
      const currentBlock = filterModalForm.getFieldValue("cBlock");
      const currentBay = filterModalForm.getFieldValue("cBay");
      const currentRow = filterModalForm.getFieldValue("cRow");
      const currentTier = filterModalForm.getFieldValue("cTier");

      if (value) {
        // user nhập giá trị cho cArea
        // backup nếu chưa có
        if (!originalLocationRef.current) {
          originalLocationRef.current = {
            cBlock: currentBlock ?? null,
            cBay: currentBay ?? null,
            cRow: currentRow ?? null,
            cTier: currentTier ?? null,
          };
        }

        // chỉ clear nếu trước đó có ít nhất một giá trị ở 4 field
        if (currentBlock || currentBay || currentRow || currentTier) {
          filterModalForm.setFieldsValue({
            cBlock: undefined,
            cBay: undefined,
            cRow: undefined,
            cTier: undefined,
          });
          setBlockSelect("");
          setAreaChanged(true);
        }
      } else {
        // user xóa giá trị cArea trước khi save -> restore nếu ta đã clear trước đó
        if (areaChanged && originalLocationRef.current) {
          filterModalForm.setFieldsValue({
            cBlock: originalLocationRef.current.cBlock ?? undefined,
            cBay: originalLocationRef.current.cBay ?? undefined,
            cRow: originalLocationRef.current.cRow ?? undefined,
            cTier: originalLocationRef.current.cTier ?? undefined,
          });
          setBlockSelect(originalLocationRef.current.cBlock ?? "");
        }
        // clear backup & flag
        originalLocationRef.current = null;
        setAreaChanged(false);
      }
    },
    [filterModalForm, areaChanged]
  );

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    if (isYardEditModalVisible) {
      const selectedRows = gridRef.current?.api.getSelectedRows();
      if (selectedRows && selectedRows.length > 0) {
        const rowData = selectedRows[0];
        const sztp =
          rowData.isoSztp ||
          rowData.cntrDetail?.localSztp ||
          rowData.cntrDetail?.isoSztp ||
          "";
        setSelectedSztp(sztp);
        setBlockSelect(rowData.cBlock || "");
        setYardJobID(rowData.id);

        // set form values
        filterModalForm.setFieldsValue({
          cBlock: rowData.cBlock,
          cBay: rowData.cBay,
          cRow: rowData.cRow,
          cTier: rowData.cTier,
          cArea: rowData.cArea,
          ctractor: rowData.ctractor,
          equPre: rowData.equPre,
        });

        // backup giá trị location ban đầu để restore khi cần
        originalLocationRef.current = {
          cBlock: rowData.cBlock ?? null,
          cBay: rowData.cBay ?? null,
          cRow: rowData.cRow ?? null,
          cTier: rowData.cTier ?? null,
        };
        setAreaChanged(false); // reset flag
      } else {
        // nếu ko có hàng selected thì xóa backup
        originalLocationRef.current = null;
        setAreaChanged(false);
      }
    }
  }, [isYardEditModalVisible, filterModalForm]);

  const onRowSelect = async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows || selectedRows.length === 0) {
      // showWarning(mes("warning.noRowsSelect"));
      return;
    }
    const rowData = selectedRows[0];
    setYardJobID(rowData.id);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber"), editable: false },
      { field: "cYardJob", headerName: t("jobType"), editable: false },
      { field: "vsl", headerName: t("ship"), editable: false },
      { field: "equPre", headerName: t("forklift"), editable: false },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      { field: "cArea", headerName: t("area"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cFE", headerName: t("feStatus"), editable: false },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
      { field: "cPOD", headerName: t("pod"), editable: false },
      {
        field: "createdAt",
        headerName: t("creationDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "equDriver", headerName: t("driverName"), editable: false },
      { field: "cOldBlock", headerName: t("fromBlock"), editable: false },
      { field: "cOldBay", headerName: t("fromBay"), editable: false },
      { field: "cOldRow", headerName: t("fromRow"), editable: false },
      { field: "cOldTier", headerName: t("fromTier"), editable: false },
      { field: "cOldArea", headerName: t("fromArea"), editable: false },
      { field: "equ", headerName: t("wharf"), editable: false },
      { field: "ctractor", headerName: t("tugboat"), editable: false },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      { field: "cPOL", headerName: t("pol"), editable: false },
      { field: "cFPOD", headerName: t("fpod"), editable: false },
      { field: "sealNo", headerName: t("sealNumber"), editable: false },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
      { field: "remark", headerName: t("containerStatus"), editable: false },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const handleSave = async () => {
    try {
      const formData = filterModalForm.getFieldsValue();
      if (
        (!formData.cBlock ||
          !formData.cBay ||
          !formData.cRow ||
          !formData.cTier) &&
        !formData.cArea
      ) {
        showError(t("pleaseEnterLocation"));
        return;
      }
      if (yardJobID) {
        // nếu user chọn cArea thì payload phải có cBlock/cBay/cRow/cTier = null
        const payload = {
          ...formData,
          cBlock: formData.cArea ? null : formData.cBlock ?? null,
          cBay: formData.cArea ? null : formData.cBay ?? null,
          cRow: formData.cArea ? null : formData.cRow ?? null,
          cTier: formData.cArea ? null : formData.cTier ?? null,
          cArea: formData.cArea ?? null,
          ctractor: formData.ctractor,
          equPre: formData.equPre,
        };

        await updateYardJob(yardJobID, payload);

        await showSuccess(mes("success.updateInfor"));
        // sau khi lưu thì xóa backup và flag
        originalLocationRef.current = null;
        setAreaChanged(false);
        setIsYardEditModalVisible(false);
        fetchData(selectedCntrNo, selectedYardJob);
      } else {
        showError(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      showError(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const remainingRows = [...rowData];

      try {
        if (yardJobID) {
          await deteleYardJob(yardJobID);
          fetchData(selectedCntrNo, selectedYardJob);
        }
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, yardJobID, selectedCntrNo, selectedYardJob, fetchData]);

  const handleSuccess = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows || selectedRows.length === 0) {
      showWarning(mes("warning.noRowsSelect"));
      return;
    }

    // Build payload for ALL selected rows
    const payload = selectedRows.map((row: any) => ({
      yardId: row.id,
      cYardJob: row.cYardJob ?? null,
      isoSztp:
        row.isoSztp ||
        row.cntrDetail?.localSztp ||
        row.cntrDetail?.isoSztp ||
        null,
      cArea: row.cArea ?? "",
      cBlock: row.cBlock ?? "",
      cBay: row.cBay ?? "",
      cRow: row.cRow ?? "",
      cTier: row.cTier ?? "",
      cTractor: row.ctractor ?? row.cTractor ?? null,
      equPre: row.equPre ?? null,
    }));

    try {
      // Gọi API với mảng payload
      const res = await successYardJob({ payload });

      // Normalise response (tùy backend trả về cấu trúc nào)
      const errorData = res?.data || res?.data?.data || [];

      // Nếu không có lỗi trả về -> thành công tất cả
      if (!errorData || errorData.length === 0) {
        showSuccess(
          mes("success.completeJob") ?? "Hoàn tất công việc thành công"
        );
        // refresh danh sách
        fetchData(selectedCntrNo, selectedYardJob);
        // nếu muốn bỏ chọn sau thành công:
        gridRef.current?.api.deselectAll?.();
        return;
      }

      // Nếu có phần tử lỗi -> đánh dấu các row tương ứng trong rowData
      setRowData((prevRowData) =>
        prevRowData.map((r) => {
          const errItem = errorData.find(
            (e: any) => String(e.id) === String(r.id)
          );
          return errItem
            ? {
                ...r,
                isError: true,
                isSaved: false,
                errorMessages: errItem.message ?? errItem, // tùy backend
              }
            : r;
        })
      );

      // Thông báo tổng số lỗi (bạn có thể customize message)
      showError(
        `${
          mes("error.someRowsFailed", { count: errorData.length }) ??
          "hàng gặp lỗi khi hoàn tất"
        }`
      );
    } catch (error: any) {
      showError(error.response?.data || error.message || "Lỗi khi hoàn tất");
    }
  }, [mes, fetchData, selectedCntrNo, selectedYardJob]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    // nếu đã clear location do nhập cArea và chưa save -> restore form để không mất dữ liệu gốc
    if (areaChanged && originalLocationRef.current) {
      filterModalForm.setFieldsValue({
        cBlock: originalLocationRef.current.cBlock ?? undefined,
        cBay: originalLocationRef.current.cBay ?? undefined,
        cRow: originalLocationRef.current.cRow ?? undefined,
        cTier: originalLocationRef.current.cTier ?? undefined,
        cArea: undefined,
      });
      setBlockSelect(originalLocationRef.current.cBlock ?? "");
    }
    originalLocationRef.current = null;
    setAreaChanged(false);
    setIsYardEditModalVisible(false);
  }, [areaChanged, filterModalForm]);

  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Yard edit modal */}
      <YardEditModal
        visible={isYardEditModalVisible}
        onCancel={handleModalCancel}
        filterModalForm={filterModalForm}
        blockSelect={blockSelect}
        selectedSztp={selectedSztp}
        applyToAll={applyToAll}
        onBlockChange={handleBlockChange}
        onLocationFieldChange={handleLocationFieldChange}
        onAreaChange={handleAreaChange}
        onCheckboxChange={handleCheckboxChange}
        onSave={handleSave}
      />

      <LayoutContent
        layoutType={3}
        content1={
          <YardJobToolbar
            filterTableForm={filterTableForm}
            onShowBayMap={handleShowBayMap}
            onYardEdit={handleYardEdit}
            onDeleteRow={deleteRow}
            onSuccess={handleSuccess}
            t={(k: string) => t(k)}
          />
        }
        content2={
          <YardJobGrid
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            onRowSelect={onRowSelect}
            onFilterTextBoxChanged={onFilterTextBoxChanged}
            t={(k: string) => t(k)}
          />
        }
      />

      {/* Draggable Bay Map */}
      <DraggableBayMap
        visible={showBayMap}
        onClose={handleCloseBayMap}
        containerData={containerData}
        bayData={{ tier: tier, row: row, bay: cBay ?? "" }}
      />
    </div>
  );
};

export default YardJob;
