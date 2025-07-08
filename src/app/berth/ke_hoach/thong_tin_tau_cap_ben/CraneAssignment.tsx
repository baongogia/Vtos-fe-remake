/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Modal, Row } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import {
  dtoCraneAssignment,
  dtoCraneAssignmentStatus,
} from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/craneAssignment";
import {
  getCraneAssignment,
  getCraneAssignmentStatus,
  getVesselPlan,
  updateCraneAssignment,
  updateShipPlan,
} from "@/services/berth/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import dayjs, { Dayjs } from "dayjs";
import "./index.scss";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { getItemId } from "@/utils/client/validationHelpers";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";

export function getItemIdGanCau(row: any): string | undefined {
  return row.id != null ? row.id : row._id;
}

interface CraneAssignmentProps {
  shipKey: string;
  shipCD: string;
  operator: string;
}

interface FormValues {
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  equNo: string;
}

export default function CraneAssignment({
  shipKey,
  shipCD,
  operator,
}: CraneAssignmentProps) {
  const gridRef = useRef<AgGridReact>(null);
  const gridRef1 = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShipArrivalInformation");
  const [rowData, setRowData] = useState<dtoCraneAssignment[]>([]);
  const [rowData1, setRowData1] = useState<dtoCraneAssignmentStatus[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [vesselScheduleID, setVesselScheduleID] = useState("");
  const [vesselPlanData, setVesselPlanData] = useState<any>(null);
  const [form] = Form.useForm();
  const [editedRows, setEditedRows] = useState<dtoCraneAssignment[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const res = await getVesselPlan(shipKey);
      const data = res.data;
      setVesselScheduleID(data.id);
      setVesselPlanData(data);
      form.setFieldsValue(data);
      // if (data <= 0) {
      //   showWarning(mes("nofind"));
      // } else {
      //   showSuccess(mes("successs"));
      // }
    } catch (error) {
      console.log(error);
    }
  }, [shipKey, form]);

  const fetchDataCus = useCallback(async () => {
    try {
      const res = await getCraneAssignment(shipKey);
      const data = res.data.data;
      if (Array.isArray(data)) {
        setRowData(data);
      } else {
        setRowData([]);
      }
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
      setRowData([]);
    }
  }, [shipKey]);

  const fetchCraneAssignmentStatus = useCallback(
    async (fromDate: string, toDate: string, equNo: string) => {
      if (!fromDate || !toDate) {
        showWarning("Vui lòng nhập từ ngày đến ngày");
        return;
      } else if (!equNo) {
        showWarning("Vui lòng chọn thiết bị");
        return;
      }
      try {
        const responseCraneAssignmentStatus = await getCraneAssignmentStatus(
          fromDate,
          toDate,
          equNo
        );
        const data = responseCraneAssignmentStatus.data?.data;
        if (Array.isArray(data)) {
          setRowData1(data);
        } else {
          setRowData1([]);
          console.warn(
            "API did not return an array. Defaulting to empty array."
          );
        }
      } catch (error: any) {
        showError(
          error.response?.data || "Error fetching Crane Assignment Status data"
        );
        setRowData1([]);
      }
    },
    []
  );

  useEffect(() => {
    if (shipKey) {
      fetchDataCus();
      fetchData();
    }
  }, [shipKey, fetchData, fetchDataCus]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        headerName: t("Select"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        valueGetter: (params) => !!params.data.check,
        valueSetter: (params) => {
          params.data.check = params.newValue;
          return true;
        },
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
      },
      { field: "equNo", headerName: t("DeviceCode"), editable: true },
      {
        field: "dStartTime",
        headerName: t("FromDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "dEndTime",
        headerName: t("ToDate"),
        editable: true,
        // cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellEditor: DatepickerCellEditor,
  // cellEditorPopup: true,
      },
      {
        field: "berthDate",
        headerName: t("IssueDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "note",
        headerName: t("note"),
        editable: true,
      },
    ],
    [t]
  );

  const columnDefs1: ColDef[] = useMemo(
    () => [
      { field: "equNo", headerName: t("EQU_NO") },
      { field: "workingPeriod", headerName: t("Working_Period") },
      { field: "detail", headerName: t("Detail") },
      {
        field: "dStartTime",
        headerName: t("dStartTime"),
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "dEndTime",
        headerName: t("dEndTime"),
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
    ],
    [t]
  );

  const [isModalVisible, setIsModalVisible] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

    if (dayjs(fromDate).isAfter(dayjs(toDate))) {
      showError("Ngày bắt đầu không được lớn hơn ngày kết thúc");
      return;
    }

    fetchCraneAssignmentStatus(fromDate, toDate, values.equNo);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleCellValueChange = useCallback((params: any) => {
    const updatedRow = { ...params.data };
    setEditedRows((prev) => {
      const existingIndex = prev.findIndex((r) => r.equNo === updatedRow.equNo);
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = updatedRow;
        return updated;
      } else {
        return [...prev, updatedRow];
      }
    });
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const updatedRowIds = new Set<string>();
      const updatedRows = editedRows.filter((row) => {
        if (row.id != null) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });

      for (const row of updatedRows) {
        // ✅ Kiểm tra thiếu thời gian
        if (!row.dStartTime || !row.dEndTime) {
          showError("Vui lòng nhập từ ngày đến ngày");
          return;
        }
      
        // ✅ Kiểm tra thứ tự thời gian
        if (dayjs(row.dStartTime).isAfter(dayjs(row.dEndTime))) {
          showError(t("notValid"));
          return;
        }
      }
      
      try {
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row) => {
              const id = getItemIdGanCau(row);
              const updateData: any = {
                shipKey: shipKey,
                shipCD: shipCD || shipKey.slice(0, 4),
                equNo: row.equNo,
                dStartTime: row.dStartTime
                  ? dayjs(row.dStartTime).toISOString()
                  : null,
                dEndTime: row.dEndTime
                  ? dayjs(row.dEndTime).toISOString()
                  : null,
                berthDate: row.berthDate
                  ? dayjs(row.berthDate).toISOString()
                  : null,
                note: row.note ?? "",
                check: row.check,
              };

              await updateCraneAssignment(id!, updateData);
            })
          );
          showSuccess(t("updatedSuccess"));
        }

        if (vesselScheduleID) {
          try {
            await updateShipPlan(vesselScheduleID, {
              imVoy: vesselPlanData.imVoy,
              exVoy: vesselPlanData.exVoy,
              oprCD: operator,
            });
          } catch (err) {
            console.error("Failed to update ship plan", err);
          }
        }

        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row }
              : row
          )
        );
        setEditedRows([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    mes,
    fetchDataCus,
    operator,
    shipCD,
    shipKey,
    t,
    vesselPlanData,
    vesselScheduleID,
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const buttonProps = {
    return: (
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          gap: "6px",
          alignItems: "center",
          flexGrow: 1,
        }}
      >
        {/* Ví dụ: filter hoặc nút custom */}
        <Cbutton onClick={showModal}>{t("CraneAssignmentStatus")}</Cbutton>
        {/* Thêm filter, checkbox, ... nếu muốn */}
      </div>
    ),
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="shipArrivalInformation_area">
      <Modal
        visible={isModalVisible}
        onCancel={handleCancel}
        centered
        style={{ minWidth: "80vw" }}
        footer={null}
      >
        <div style={{ marginTop: 24 }} className="">
          <Form
            form={form}
            className="from-quey"
            layout="vertical"
            onFinish={onFinish}
          >
            <Row style={{ marginBottom: 12, width: "100%" }} gutter={12}>
              <Col style={{ width: "45%" }}>
                <Form.Item name="fromDate" hidden>
                  <input />
                </Form.Item>
                <Form.Item name="toDate" hidden>
                  <input />
                </Form.Item>
                <Form.Item name="">
                  <CRangePicker
                    placeholder={[t("fromDate"), t("toDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        const fromDate = dayjs(dates[0]).format(
                          "YYYY-MM-DDTHH:mm:ss"
                        );
                        const toDate = dayjs(dates[1]).format(
                          "YYYY-MM-DDTHH:mm:ss"
                        );
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "45%" }}>
                <Form.Item name="equNo">
                  <CEquipmentSelect className="full" label={t("g/cCode")} />
                </Form.Item>
              </Col>
              <div style={{ width: "10%" }}>
                <Button
                  className="btn-query"
                  htmlType="submit"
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
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>
            </Row>
          </Form>
          <AgGridComponent
            gridRef={gridRef1}
            columnDefs={columnDefs1}
            rowData={rowData1}
            maxRowsVisible={12}
            columnFlex={1}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </div>
      </Modal>
      <AgGridComponent
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={12}
        columnFlex={1}
        rowSelection="single"
        onCellValueChanged={handleCellValueChange}
        showSearch={false}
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
          showAddRowsModal: true,
          modalInitialCount: 1,
          buttonProps: buttonProps,
        }}
      />
    </div>
  );
}
