/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoOperatorOperation } from "@/model/cd/thay_doi/operatorOperation";
import {
  getOperatorOperation,
  updateOperatorOperation,
} from "@/services/cd/api";
import { getOPR } from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  oprCD?: string;
  cntrClassCD?: string;
  isoSztp?: string;
  status?: string;
  cntrNo?: string;
}

function OperatorChange() {
  const t = useTranslations("OperatorChange");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoOperatorOperation[]>([]);
  const [rowData, setRowData] = useState<dtoOperatorOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [form] = Form.useForm();
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const fetchOperator = useCallback(async () => {
    const oprCd = await getOPR();
    const options = oprCd.data.data
      .filter((item: any) => item.isOpr === true)
      .map((item: any) => item.cusCD);
    // Ensure the special item is always included
    const enhancedOptions = ["", ...options];
    setOprOptions(enhancedOptions);
  }, []);

  const fetchOperatorOperation = useCallback(
    async (
      oprCD?: string,
      cntrClassCD?: string,
      isoSztp?: string,
      status?: string,
      cntrNo?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cntrClassCD)
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClassCD,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (isoSztp)
          searchFilter.push({
            key: "isoSztp",
            type: FilterOperationType.IContains,
            value: isoSztp,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        const res = await getOperatorOperation(searchFilter);
        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  useEffect(() => {
    fetchOperatorOperation();
    fetchOperator();
  }, []);

  const onFinish = (values: FormValues) => {
    fetchOperatorOperation(
      values.oprCD,
      values.cntrClassCD,
      values.isoSztp,
      values.status,
      values.cntrNo
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipNo"), editable: false },
      {
        field: "shipYear",
        headerName: t("year"),
        editable: false,
      },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "cntrNo", headerName: t("containerNo"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("fe"), editable: false },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier, cArea } = params.data;
          if (![cBlock, cBay, cRow, cTier].some(Boolean)) {
            return cArea || "";
          }
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      {
        field: "oprCD1",
        headerName: t("newOperator"),
        editable: true,
        width: 210,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: oprOptions,
        },
      },
      {
        field: "changeDate",
        headerName: t("tripDate"),
        width: 210,
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
    ],
    [t, oprOptions]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      const updatedFields: Partial<dtoOperatorOperation> = {};
      (Object.keys(event.data) as Array<keyof dtoOperatorOperation>).forEach(
        (key) => {
          // chuyển đổi changeDate thành ISOString
          if (
            key === "changeDate" &&
            event.data[key] !== event.oldValue?.[key]
          ) {
            updatedFields[key] = event.data[key]
              ? new Date(event.data[key]).toISOString()
              : null;
          } else if (event.data[key] !== event.oldValue?.[key]) {
            updatedFields[key] = event.data[key];
          }
        }
      );
      if (Object.keys(updatedFields).length > 0) {
        if (existingRow) {
          return prev.map((row) =>
            row.id === event.data.id ? { ...row, ...updatedFields } : row
          );
        } else {
          return [...prev, { id: event.data.id, ...updatedFields }];
        }
      }
      return prev;
    });
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(t("noChangesToSave"));
      return;
    }
    try {
      for (const row of editedRows) {
        const { id, ...data } = row; // Tách id truyền API
        if (!id) {
          console.error("Row ID is missing or invalid:", row);
          continue;
        }
        await updateOperatorOperation(id, data);
      }
      showSuccess(t("datasave"));
      fetchOperatorOperation();
      setEditedRows([]);
    } catch (error) {
      console.error("Error updating rows: ", error);
      showError(t("errorUpdate"));
    }
  }, [editedRows, t]);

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
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <Row gutter={12}>
              <Col className="gutter-row" span={4}>
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <CoperatorSelect
                    isOpr
                    label={t("operator")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrClassCD" style={{ margin: 0 }}>
                  <CntrClassSelect
                    label={t("direction")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrNo" style={{ margin: 0 }}>
                  <CInputLabel label={t("inputContainer")} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="isoSztp" style={{ margin: 0 }}>
                  <Cselect
                    label={t("size")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { label: "*", value: "" },
                      { label: "20", value: "20" },
                      { label: "40", value: "40" },
                      { label: "45", value: "45" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="status" style={{ margin: 0 }}>
                  <Cselect
                    label="F/E"
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { label: "*", value: "" },
                      { label: "F", value: "F" },
                      { label: "E", value: "E" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    htmlType="submit"
                    className="query-button"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                    }}
                  >
                    {t("query")}
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                hideAdd: true,
                hideDelete: true,
                hideDivider: true,
                // onDelete: deleteRow,
                // onModalOk: handleModalOk,
                // rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default OperatorChange;
