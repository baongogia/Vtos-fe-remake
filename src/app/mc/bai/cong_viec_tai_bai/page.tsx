/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import BayWithBlockSelect from "@/components/basicUI/CapiSelect/BayWithBlockSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import RowByBlockSelect from "@/components/basicUI/CapiSelect/RowbyBlockSelect";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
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
import { Button, Col, Divider, Form, Modal, Row, Typography } from "antd";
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
import dayjs from "dayjs";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";
import useSocket from "@/hooks/useSocket";

const YardJob: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardJob");
  const [isClient, setIsClient] = useState(false);
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const { Title } = Typography;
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

  useEffect(() => {
    if (!socket) return;

    // Accept payload as single object or array
    const handleYardJobUpdate = (data: any) => {
      console.log("INSERT_YARDJOB", data);
      const items = Array.isArray(data) ? data : [data];
      setRowData((prevRowData) => {
        const incoming = items.filter(Boolean) as dtoYardJob[];

        if (incoming.length === 0) return prevRowData;

        const incomingIds = new Set(incoming.map((i) => i.id));
        const filteredPrev = prevRowData.filter((r) => !incomingIds.has(r.id));

        return [...incoming, ...filteredPrev];
      });
      try {
        const incoming = Array.isArray(data) ? data : [data];
        if (incoming.length === 1) {
          const first = incoming[0];
          showSuccess(
            `New yard job: ${first.cntrNo ?? first.id ?? "(unknown)"}`
          );
        } else {
          showSuccess(`Added ${incoming.length} yard jobs`);
        }
      } catch (err) {
        // swallow notification errors
        console.error("Notification error for INSERT_YARDJOB", err);
      }
    };

    const handleYardJobComleteUpdate = (data: any) => {
      console.log("COMPLETE_YARDJOB", data);
      const items = Array.isArray(data) ? data : [data];
      const idsToRemove = new Set(
        items.map((d) => (d && d.id !== undefined ? d.id : d))
      );
      setRowData((prevRowData) =>
        prevRowData.filter((row) => !idsToRemove.has(row.id))
      );
      try {
        const removedCount = idsToRemove.size;
        if (removedCount === 1) {
          const first = Array.from(idsToRemove)[0];
          showSuccess(`Completed yard job removed: ${first}`);
        } else {
          showSuccess(`Completed ${removedCount} yard jobs`);
        }
      } catch (err) {
        console.error("Notification error for COMPLETE_YARDJOB", err);
      }
    };

    socket.on("INSERT_YARDJOB", handleYardJobUpdate);
    socket.on("COMPLETE_YARDJOB", handleYardJobComleteUpdate);
    return () => {
      socket.off("INSERT_YARDJOB", handleYardJobUpdate);
      socket.off("COMPLETE_YARDJOB", handleYardJobComleteUpdate);
    };
  }, [socket.connected, socket]);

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
  }, [cntrNo, cYardJob]);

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
          { key: "block", type: FilterOperationType.EqString, value: cBlock },
        ];
        if (cBay) {
          bayMapFilter.push({
            key: "bay",
            type: FilterOperationType.EqString,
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
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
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
  }, [rowData, mes, yardJobID, selectedCntrNo, selectedYardJob]);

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
      <Modal
        visible={isYardEditModalVisible}
        footer={null}
        onCancel={handleModalCancel}
        width={600}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Title */}
          <p
            style={{ textAlign: "center", fontWeight: "500", fontSize: "25px" }}
          >
            {t("yardedit")}
          </p>
          {/* Form */}
          <Form
            form={filterModalForm}
            layout="vertical"
            style={{ width: "100%", overflow: "" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("containerPosition")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>

            <Row gutter={16}>
              <Col span={5}>
                <Form.Item name="cBlock">
                  <CblockSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("block")}`}
                    onChange={handleBlockChange}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="cBay">
                  <BayWithBlockSelect
                    block={blockSelect}
                    localSztp={selectedSztp}
                    label="Bay"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                    onChange={handleLocationFieldChange}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cRow">
                  <RowByBlockSelect
                    block={blockSelect}
                    label="Row"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                    onChange={handleLocationFieldChange}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cTier">
                  <CBayRowTierSelect
                    blockProp={blockSelect}
                    type="tier"
                    label="Tier"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                    onChange={handleLocationFieldChange}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cArea">
                  <CareaSelect
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                    }}
                    label={t("region")}
                    onChange={handleAreaChange}
                  />
                </Form.Item>
              </Col>
            </Row>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("equipment")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="equPre">
                  <Cselect
                    label={t("forklift")}
                    style={{ width: "100%" }}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="ctractor">
                  <CEquipmentSelect
                    label={t("tugboat")}
                    style={{ width: "100%", height: "36px" }}
                    filterType="YT" // Chỉ hiển thị thiết bị có equType1 = "YT"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="equPre">
                  <CEquipmentSelect
                    label={t("changeForklift")}
                    style={{ width: "100%" }}
                    filterType="RS" // Chỉ hiển thị thiết bị có equType1 = "RS"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row>
              <Col style={{ textAlign: "right" }} span={24}>
                <Form.Item name="">
                  <CcheckBox
                    checked={applyToAll}
                    onChange={handleCheckboxChange}
                  >
                    <div className=""> {t("applyToAll")}</div>
                  </CcheckBox>
                </Form.Item>
              </Col>
            </Row>

            <Row
              style={{
                display: "flex",
                justifyContent: "right",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <Col span={4}>
                <Cbutton
                  origin={{
                    bgcolor: "#128DBA",
                    color: "white",
                    hoverBgColor: "#B9E7F8",
                    width: "100%",
                  }}
                  onClick={handleSave}
                >
                  {t("save")}
                </Cbutton>
              </Col>
              <Col span={4}>
                <Cbutton
                  origin={{
                    bgcolor: "#D83232",
                    color: "white",
                    hoverBgColor: "#D83232",
                    width: "100%",
                  }}
                  onClick={handleModalCancel}
                >
                  {t("cancel")}
                </Cbutton>
              </Col>
            </Row>
          </Form>
        </div>
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <div className="yardJob-area">
            <Form
              form={filterTableForm}
              // style={{
              //   display: "flex",
              //   width: "100%",
              //   justifyContent: "space-between",
              // }}
              name="validateOnly"
              layout="vertical"
            >
              <div className="filter-area">
                <div style={{ display: "flex", width: "50%", gap: "12px" }}>
                  <Col className="gutter-row filter-field">
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={`${t("contnumber")}`}
                        style={{ height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row filter-field">
                    <Form.Item name="cYardJob">
                      <CjobTypeSelect
                        label={`${t("jobType")}`}
                        style={{ height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                </div>
                <div className="btns-area">
                  <Col className="gutter-row">
                    <Button
                      className="btn-add"
                      type="default"
                      style={{
                        width: "100%",
                        border: "1px solid #5DC9EF",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "#E8F7FD",
                        color: "#5DC9EF",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleShowBayMap}
                    >
                      {t("yardmap")}
                    </Button>
                  </Col>

                  <Col className="gutter-row">
                    <Button
                      className="btn-add"
                      type="default"
                      style={{
                        width: "100%",
                        border: "1px solid #5DC9EF",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "#E8F7FD",
                        color: "#5DC9EF",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleYardEdit}
                    >
                      {t("yardedit")}
                    </Button>
                  </Col>
                  <Col className="gutter-row">
                    <Button
                      className="btn-delete"
                      type="default"
                      style={{
                        width: "100%",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#D83232",
                        border: "1px solid #D83232",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={deleteRow}
                    >
                      {t("canceljob")}
                    </Button>
                  </Col>
                  <Col className="gutter-row">
                    <Button
                      className="btn-save"
                      type="default"
                      style={{
                        width: "100%",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        textAlign: "center",
                        backgroundColor: "white",
                        border: "1px solid #12825F",
                        color: "#12825F",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleSuccess}
                    >
                      {t("success")}
                    </Button>
                  </Col>
                </div>
              </div>
            </Form>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={14}
              columnFlex={0}
              rowSelection="multiple"
              onSelectionChanged={onRowSelect}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={false}
            />
          </>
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
