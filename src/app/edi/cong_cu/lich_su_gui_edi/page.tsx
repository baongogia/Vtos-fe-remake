/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getApiLog } from "@/services/his/api";
import { Button, Modal, Tooltip } from "antd";
import { IoMenu } from "react-icons/io5";
//

// Component để hiển thị button và modal cho container info
const ContainerInfoRenderer = (props: {
  value: string;
  data: Record<string, unknown>;
  node: { data: Record<string, unknown> };
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [containerDetails, setContainerDetails] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [currentContainerNo, setCurrentContainerNo] = useState<string>("");
  const containerGridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EDISubmissionHistory");

  const containerColumns: ColDef[] = [
    {
      headerName: t("cntrNo"),
      field: "cntrNo",
      editable: false,
      pinned: "left",
    },
    {
      headerName: t("isoSize"),
      field: "isoSztp",
      editable: false,
    },
    {
      headerName: t("status"),
      field: "status",
      editable: false,
    },
    {
      headerName: t("carrier"),
      field: "oprCd",
      editable: false,
    },
    {
      headerName: t("isTruckBarge"),
      field: "isTruckBarge",
      editable: false,
    },
    {
      headerName: t("containerClass"),
      field: "cntrClass",
      editable: false,
    },
    {
      headerName: t("portCode"),
      field: "portCd",
      editable: false,
    },
    {
      headerName: t("pod"),
      field: "pod",
      editable: false,
    },
    {
      headerName: `${t("weight")} (kg)`,
      field: "wgt",
      editable: false,
    },
    {
      headerName: t("sealNo"),
      field: "sealNo1",
      editable: false,
    },
    {
      headerName: t("shipCode"),
      field: "shipCd",
      editable: false,
    },
    {
      headerName: t("exportVoyage"),
      field: "exVoy",
      editable: false,
    },
    {
      headerName: t("truckNo"),
      field: "truckNo",
      editable: false,
    },
    {
      headerName: t("cjMode"),
      field: "cjModeCd",
      editable: false,
    },
    {
      headerName: t("inOut"),
      field: "isInOut",
      editable: false,
    },
    {
      headerName: t("gateJob"),
      field: "cGateJob",
      editable: false,
    },
    {
      headerName: t("customer"),
      field: "cusCd",
      editable: false,
    },
    {
      headerName: t("blNo"),
      field: "blNo",
      editable: false,
    },
    {
      headerName: t("condition"),
      field: "contCondition",
      editable: false,
    },
    {
      headerName: t("vgm"),
      field: "vgm",
      editable: false,
      valueFormatter: (p) => String(p.value ?? ""),
    },
    {
      headerName: t("vesselKey"),
      field: "vslkey",
      editable: false,
    },
    {
      headerValueGetter: (p) => {
        try {
          const firstRow = p.api.getDisplayedRowAtIndex(0);
          const isInOut = (firstRow?.data?.isInOut as string) || "";
          if (isInOut === "I") return t("inDatecontainer");
          if (isInOut === "O") return t("outDatecontainer");
        } catch {}
        return t("gateTime");
      },
      field: "gateTime",
      editable: false,
      valueFormatter: (p) => {
        if (!p.value || typeof p.value === "object") return "";
        return p.value;
      },
    },
    {
      headerName: t("inDate"),
      field: "inDateE",
      editable: false,
      valueFormatter: (p) => {
        if (!p.value || typeof p.value === "object") return "";
        return p.value;
      },
    },
    {
      headerName: t("outDate"),
      field: "outDateA",
      editable: false,
      valueFormatter: (p) => {
        if (!p.value || typeof p.value === "object") return "";
        return p.value;
      },
    },
    {
      headerName: t("note"),
      field: "masternote",
      editable: false,
      wrapText: true,
      autoHeight: true,
    },
  ];

  const handleClick = () => {
    // Parse requestBody để lấy thông tin chi tiết container
    const rowData = props.data;
    const requestBodyRaw = (props.node?.data?.requestBodyRaw as string) || "";

    try {
      if (requestBodyRaw) {
        const parsed = JSON.parse(requestBodyRaw);
        const containers = parsed.containers || [];

        // Parse container details từ cấu trúc thực tế: containers là array chứa object với key là container number
        const containerList: Record<string, unknown>[] = [];

        containers.forEach((containerObj: Record<string, unknown>) => {
          // Mỗi item trong array là object với key là container number
          Object.keys(containerObj).forEach((cntrNo) => {
            const container = containerObj[cntrNo] as Record<string, unknown>;
            // Lưu container number đầu tiên để hiển thị trong title
            if (!currentContainerNo) {
              setCurrentContainerNo(cntrNo);
            }
            containerList.push({
              cntrNo: cntrNo, // Key chính là container number
              id: container.id || "",
              isoSztp: container.isoSztp || "",
              status: container.status || "",
              oprCd: container.oprCd || "",
              isTruckBarge: container.isTruckBarge || "",
              cntrClass: container.cntrClass || "",
              portCd:
                container.portCd === null ||
                typeof container.portCd === "object"
                  ? ""
                  : container.portCd || "",
              pod:
                container.pod === null || typeof container.pod === "object"
                  ? ""
                  : container.pod || "",
              wgt: container.wgt || "",
              sealNo: container.sealNo || "",
              sealNo1: container.sealNo1 || container.sealNo || "",
              shipCd:
                container.shipCd === null ||
                typeof container.shipCd === "object"
                  ? ""
                  : container.shipCd || "",
              exVoy: container.exVoy || "",
              truckNo: container.truckNo || "",
              cjModeCd: container.cjModeCd || "",
              isInOut: container.isInOut || "",
              cGateJob: container.cGateJob || "",
              cusCd: container.cusCd || "",
              blNo: container.blNo || "",
              contCondition: container.contCondition || "",
              vgm:
                typeof container.vgm === "boolean"
                  ? String(container.vgm)
                  : container.vgm || "",
              vslkey: container.vslkey || "",
              gateTime:
                typeof container.gateTime === "object"
                  ? ""
                  : container.gateTime || "",
              inDateE:
                typeof container.inDateE === "object"
                  ? ""
                  : container.inDateE || "",
              outDateE:
                typeof container.outDateE === "object"
                  ? ""
                  : container.outDateE || "",
              outDateA:
                typeof container.outDateA === "object"
                  ? ""
                  : container.outDateA || "",
              masternote: container.masternote || "",
            });
          });
        });

        setContainerDetails({
          containers: containerList,
        });
      } else {
        setContainerDetails({
          containerInfo:
            (rowData.containerStatus as string) ||
            "No container info available",
        });
      }
    } catch {
      setContainerDetails({
        containerInfo:
          (rowData.containerStatus as string) || "No container info available",
      });
    }

    setIsModalVisible(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setContainerDetails(null);
    setCurrentContainerNo("");
  };

  const onContainerSearchChange = useCallback(() => {
    if (containerGridRef.current) {
      containerGridRef.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("container-search-box") as HTMLInputElement)
          .value
      );
    }
  }, []);

  if (!props.value) {
    return <span>-</span>;
  }

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          width: "100%",
        }}
      >
        <span
          style={{
            flex: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            minWidth: 0,
          }}
          title={props.value}
        >
          {props.value}
        </span>
        <Tooltip title={t("containerStatusDetail")}>
          <Button
            type="link"
            size="small"
            onClick={handleClick}
            style={{ padding: 3, backgroundColor: "#0F75E0", flexShrink: 0 }}
          >
            <IoMenu size={14} color="white" />
          </Button>
        </Tooltip>
      </div>
      <Modal
        title={t("containerStatusDetail")}
        open={isModalVisible}
        centered
        onOk={handleClose}
        onCancel={handleClose}
        width={1200}
        footer={null}
        styles={{
          body: {
            maxHeight: "70vh",
            overflow: "auto",
            padding: "16px",
          },
        }}
      >
        {containerDetails && (
          <div style={{ height: "100%" }}>
            {containerDetails.containers ? (
              <AgGridComponent
                rowData={(
                  (containerDetails.containers as Record<string, unknown>[]) ||
                  []
                ).map((c) => c as Record<string, unknown>)}
                columnDefs={containerColumns}
                gridRef={containerGridRef}
                maxRowsVisible={12}
                columnFlex={0}
                showSearch={true}
                inputSearchProps={{
                  id: "container-search-box",
                  placeholder: t("search"),
                  onInput: onContainerSearchChange,
                }}
                rowSelection="multiple"
              />
            ) : (
              <p>{String(containerDetails.containerInfo || "")}</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

function EDISubmissionHistory() {
  const t = useTranslations("EDISubmissionHistory");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Array<Record<string, string>>>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [total, setTotal] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState("");

  const formatVN = (ts: string) => {
    if (!ts) return "";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    const parts = new Intl.DateTimeFormat("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const v = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return `${v("day")}/${v("month")}/${v("year")} ${v("hour")}:${v(
      "minute"
    )}:${v("second")}`;
  };

  const fetchLogs = useCallback(
    async (page: number, size: number, keyword?: string) => {
      setLoading(true);
      try {
        const from = page <= 1 ? 0 : (page - 1) * size;
        const finalKeyword = keyword !== undefined ? keyword : searchKeyword;
        const res = await getApiLog(
          from,
          size,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          "send-file-edi",
          undefined,
          finalKeyword || undefined // Nếu rỗng thì gửi undefined để lấy tất cả
        );
        setTotal(res?.data?.total || 0);
        const logs: Array<Record<string, unknown>> = res?.data?.logs || [];
        const mapped = logs.map((log) => {
          const anyLog = log as Record<string, unknown>;
          const fields = (anyLog["fields"] as Record<string, unknown>) || {};
          const metadata =
            (fields["metadata"] as Record<string, unknown>) || {};

          // Lấy timestamp từ @timestamp hoặc fields.timestamp
          const timestamp =
            (anyLog["@timestamp"] as string) ||
            (fields["timestamp"] as string) ||
            "";

          // Lấy sendType từ message hoặc từ metadata
          const message = (anyLog["message"] as string) || "";
          const sendType = message.includes("FTP")
            ? "FTP"
            : (metadata["sendType"] as string) || "";

          // Lấy status từ metadata.status
          const status = (metadata["status"] as number) || 0;

          // Parse requestBody để lấy filenames, container info và operatorCode
          const requestBody = (metadata["requestBody"] as string) || "";
          let filenames = "";
          let containerInfo = "";
          let operatorCode = "";

          try {
            if (requestBody) {
              // Tìm filenames trong requestBody
              const filenamesMatch = requestBody.match(
                /"filenames":\s*\[([^\]]+)\]/
              );
              if (filenamesMatch) {
                filenames = filenamesMatch[1]
                  .replace(/"/g, "")
                  .replace(/,/g, ", ");
              }

              // Tìm container info
              const containerMatch = requestBody.match(
                /"containers":\s*\[[^\]]*"cntrNo":\s*"([^"]+)"/
              );
              if (containerMatch) {
                containerInfo = containerMatch[1];
              }

              // Tìm operatorCode trong requestBody
              const operatorMatch = requestBody.match(
                /"operatorCode":\s*"([^"]+)"/
              );
              if (operatorMatch) {
                operatorCode = operatorMatch[1];
              }
            }
          } catch {
            // Ignore parsing errors
          }

          return {
            sendDate: formatVN(timestamp),
            ediFileName: filenames,
            carrier: operatorCode,
            containerStatus: containerInfo,
            sendStatus:
              status === 200
                ? "Success"
                : status === 400
                ? "Failed"
                : String(status),
            sendMethod: sendType,
            requestBodyRaw: requestBody, // Lưu raw requestBody để dùng trong modal
          };
        });
        setRowData(mapped);
      } catch {
        setRowData([]);
      } finally {
        setLoading(false);
      }
    },
    [searchKeyword]
  );

  useEffect(() => {
    fetchLogs(currentPage, pageSize, searchKeyword);
  }, [currentPage, pageSize, fetchLogs, searchKeyword]);

  const columnDefs = [
    {
      headerName: t("sendDate"),
      field: "sendDate",
      sortable: true,
      filter: true,
      width: 160,
      editable: false,
    },
    {
      headerName: t("ediFileName"),
      field: "ediFileName",
      sortable: true,
      filter: true,
      flex: 1,
      editable: false,
    },
    {
      headerName: t("carrier"),
      field: "carrier",
      sortable: true,
      filter: true,
      width: 180,
      editable: false,
    },
    {
      headerName: t("containerStatus"),
      field: "containerStatus",
      sortable: true,
      filter: true,
      width: 460,
      editable: false,
      cellRenderer: ContainerInfoRenderer,
    },
    {
      headerName: t("sendStatus"),
      field: "sendStatus",
      sortable: true,
      filter: true,
      width: 170,
      editable: false,
    },
    {
      headerName: t("sendMethod"),
      field: "sendMethod",
      sortable: true,
      filter: true,
      width: 190,
      editable: false,
    },
  ];

  const onFilterTextBoxChanged = useCallback(() => {
    const keyword = (
      document.getElementById("filter-text-box") as HTMLInputElement
    ).value.trim();
    setSearchKeyword(keyword);
    setCurrentPage(1); // Reset về trang đầu khi search
    fetchLogs(1, pageSize, keyword);
  }, [pageSize, fetchLogs]);

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <AgGridComponent
            rowData={rowData}
            loading={loading}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
            columnDefs={columnDefs}
            maxRowsVisible={15}
            gridRef={gridRef}
            pagination={true}
            total={total}
            paginationPageSize={pageSize}
            onChangePage={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
          />
        </div>
      }
    />
  );
}

export default EDISubmissionHistory;
