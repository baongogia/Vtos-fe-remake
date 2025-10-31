/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./custom.scss";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  getEdiSystemConfig,
  createEDI,
  getEDIContainer,
} from "@/services/edi/api";
import { Button, Col, Row } from "antd";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { FileHandler } from "../../../../utils/client/printFile/fileHandler";
import { getFile } from "@/services/ca/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import dayjs from "dayjs";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { cntrJobTypeOptions, isInOutOptions } from "@/model/enumDropdown";
import ComboButton from "@/components/comboButton";

function ExportEDIByContainer() {
  const t = useTranslations("ExportEDIByContainer");
  const [selectedMessageId, setSelectedMessageId] = useState<string>("");
  const [templateOptions, setTemplateOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [operationCode, setOperationCode] = useState<string>("");
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>("");
  const [selectedInOut, setSelectedInOut] = useState<string>("");
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf("day"));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs().endOf("day"));
  const gridRef = React.useRef<AgGridReact>(null);

  const options = [
    { value: "BAPLIE", label: "BAPLIE" },
    { value: "CODECO", label: "CODECO" },
    { value: "COARRI", label: "COARRI" },
    { value: "DYNAMY", label: "DYNAMY" },
    { value: "STIFF", label: "STIFF" },
    { value: "DESTIM", label: "DESTIM" },
    { value: "BOOKING", label: "BOOKING" },
  ];

  const [rowData, setRowData] = useState<any[]>([]);

  const handleReset = () => {
    setSelectedMessageId("");
    setTemplateOptions([]);
    setSelectedTemplateName("");
    setSelectedInOut("");
    setOperationCode("");
    setFromDate(dayjs().startOf("day"));
    setToDate(dayjs().endOf("day"));
    setRowData([]);

    // Clear grid filters if gridRef exists
    if (gridRef.current?.api) {
      gridRef.current.api.setFilterModel(null);
    }

    // Force re-render of components by using setTimeout
    setTimeout(() => {
      // Additional reset for components that might not respond to state changes
      if (gridRef.current?.api) {
        gridRef.current.api.refreshCells();
      }
    }, 100);
  };

  const fetchContainers = async () => {
    if (!selectedMessageId) {
      showWarning("Vui lòng chọn mã thông điệp");
      return;
    }
    if (!selectedTemplateName) {
      showWarning("Vui lòng chọn template");
      return;
    }
    if (!fromDate || !toDate) {
      showWarning("Vui lòng chọn khoảng thời gian");
      return;
    }
    if (!operationCode) {
      showWarning("Vui lòng chọn operator");
      return;
    }
    try {
      const res = await getEDIContainer(
        selectedMessageId,
        selectedTemplateName,
        fromDate.toISOString(),
        toDate.toISOString(),
        operationCode
      );
      const data = res.data.map((item: any) => ({
        ...item,
        select: false,
      }));
      setRowData(data);
      if (data.length > 0) {
        showSuccess("Lấy dữ liệu thành công");
      } else {
        setRowData([]);
        showWarning("Không tìm thấy dữ liệu");
      }
    } catch (error: any) {
      console.error("Error fetching containers:", error);
      showError(
        error.response?.data?.message || error.message || "Lấy dữ liệu thất bại"
      );
      setRowData([]);
    }
  };

  const fetchTemplates = useCallback(
    async (selectedMessageId: string, inOutFilter?: string) => {
      try {
        const res = await getEdiSystemConfig(
          ["messageType"],
          [selectedMessageId]
        );
        const list = res.data.data;

        // Filter templates based on isInOut field if filter is selected
        let filteredList = list;
        if (inOutFilter && inOutFilter !== "IO") {
          filteredList = list.filter(
            (item: {
              isInOut?: string;
              ediTemplate?: { templateName?: string };
              templateName?: string;
            }) => {
              const templateInOut = item?.isInOut;
              return templateInOut === inOutFilter;
            }
          );
        }

        const mapped = filteredList
          .map(
            (item: {
              ediTemplate?: { templateName?: string };
              templateName?: string;
            }) => item?.ediTemplate?.templateName || item?.templateName
          )
          .filter((name: string | undefined) => !!name)
          .filter(
            (name: string, index: number, arr: string[]) =>
              arr.indexOf(name) === index
          )
          .map((name: string) => ({ value: name, label: name }));
        setTemplateOptions(mapped);
        const newTemplateName = mapped[0]?.value || "";
        if (newTemplateName !== selectedTemplateName) {
          setSelectedTemplateName(newTemplateName);
        }
      } catch {
        setTemplateOptions([]);
        setSelectedTemplateName("");
      }
    },
    [selectedTemplateName]
  );

  useEffect(() => {
    if (selectedMessageId) fetchTemplates(selectedMessageId, selectedInOut);
  }, [selectedMessageId, selectedInOut, fetchTemplates]);

  const columnDefs = [
    {
      headerName: t("select"),
      field: "select",
      width: 120,
      cellStyle: { display: "flex", justifyContent: "center" },
      cellRenderer: (params: any) => {
        return (
          <input
            type="checkbox"
            style={{
              height: 16,
              width: 16,
            }}
            checked={params.data?.select || false}
            onChange={(e) => {
              params.data.select = e.target.checked;
              console.log(
                "Row data after checkbox change:",
                params.data.select
              );
              setRowData(
                rowData.map((row, idx) =>
                  idx === params.node.rowIndex
                    ? { ...row, select: e.target.checked }
                    : row
                )
              );
              params.api.refreshCells({ rowNodes: [params.node] });
            }}
          />
        );
      },
    },
    {
      headerName: t("containerNo"),
      field: "cntr_no",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("portOfDischarge"),
      field: "pod",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("weight"),
      field: "wgt",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("truckNo"),
      field: "truck_no",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("vesselName"),
      field: "vsl_name",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("cjModeCode"),
      field: "cj_mode_cd",
      sortable: true,
      filter: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: cntrJobTypeOptions,
      },
      valueFormatter: (params: any) => {
        const found = cntrJobTypeOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      headerName: t("isInOut"),
      field: "is_in_out",
      sortable: true,
      filter: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: isInOutOptions,
      },
      valueFormatter: (params: any) => {
        const found = isInOutOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      headerName: t("gateJob"),
      field: "c_gate_job",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("status"),
      field: "cont_condition",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("vgm"),
      field: "vgm",
      sortable: true,
      filter: true,
    },
  ];

  const handleCreateEDI = async () => {
    try {
      console.log("Row data when creating EDI:", rowData);

      const containers: string[] = rowData
        .map((item) => (item.select ? item.cntr_no : null))
        .filter((cntrNo) => cntrNo !== null) as string[];

      // console.log("Selected containers:", containers);

      if (!selectedMessageId) {
        showWarning("Vui lòng chọn Message ID");
        return;
      }
      if (!selectedTemplateName) {
        showWarning("Vui lòng chọn Template");
        return;
      }
      if (!fromDate || !toDate) {
        showWarning("Vui lòng chọn khoảng thời gian");
        return;
      }

      const payload = {
        messageType: selectedMessageId,
        templateName: selectedTemplateName,
        fromDate,
        toDate,
        operationCode,
        containers,
      } as const;

      const res = await createEDI(payload);
      showSuccess("Tạo EDI thành công");

      const pathName: string | undefined = res?.data?.pathName;
      if (pathName) {
        const fileName = pathName.split("/").pop() || "edi.edi";
        const handler = new FileHandler({
          downloadService: async (path: string) => {
            const resp = await getFile(path);
            return resp.data;
          },
          pathTemplate: "{pathFile}",
        });
        await handler.handleFileView({
          tenFile: fileName,
          pathFile: pathName,
        });
      }
    } catch (e) {
      const err = e as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      showError(err?.response?.data?.message || err?.message || "Error");
    }
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
          <Col span={3}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={
                <>
                  {t("messageId")}
                  <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                </>
              }
              allowClear
              options={options}
              value={selectedMessageId || undefined}
              onChange={(value) => setSelectedMessageId(value)}
            />
          </Col>
          <Col span={3}>
            <CoperatorSelect
              isOpr
              style={{ width: "100%", height: "36px" }}
              label={
                <>
                  {t("carrier")}
                  <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                </>
              }
              value={operationCode || undefined}
              onChange={(value) => setOperationCode(value)}
            />
          </Col>
          <Col span={2}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("in/out")}
              allowClear
              options={[
                { value: "I", label: "VÀO" },
                { value: "O", label: "RA" },
                { value: "IO", label: "ALL" },
              ]}
              value={selectedInOut || undefined}
              onChange={(value) => setSelectedInOut(value || "")}
            />
          </Col>
          <Col span={4}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={
                <>
                  {t("template")}
                  <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                </>
              }
              allowClear
              options={templateOptions}
              value={selectedTemplateName || undefined}
              onChange={(value) => setSelectedTemplateName(value)}
            />
          </Col>
          <Col span={5}>
            <CRangePicker
              label={[t("fromDate"), t("toDate")]}
              placeholder={["", ""]}
              className="input-field"
              style={{ width: "100%", height: "36px" }}
              value={
                fromDate && toDate
                  ? [dayjs(fromDate), dayjs(toDate)]
                  : undefined
              }
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setFromDate(dates[0]);
                  setToDate(dates[1]);
                } else {
                  setFromDate(dayjs().startOf("day"));
                  setToDate(dayjs().endOf("day"));
                }
              }}
            />
          </Col>
          <Col span={7}>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                gap: 12,
              }}
            >
              <ComboButton
                handleResetForm={handleReset}
                handleCreateEDI={handleCreateEDI}
                hideSave={true}
              />
              <Button
                className="btn-query"
                type="default"
                style={{
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  padding: 12,
                  height: 38,
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
                onClick={fetchContainers}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </div>
          </Col>
        </Row>
      }
      content2={
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          showSearch={true}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: t("search"),
            onInput: onFilterTextBoxChanged,
          }}
        />
      }
    />
  );
}

export default ExportEDIByContainer;
