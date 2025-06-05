/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { Button, Checkbox, Col, Form, Modal, Row } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import {
  dtoCraneAssignment,
  dtoCraneAssignmentStatus,
} from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/craneAssignment";
import {
  getCraneAssignment,
  getCraneAssignmentStatus,
} from "@/services/berth/api";
import { toast } from "react-toastify";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import dayjs, { Dayjs } from "dayjs";
import "./index.scss";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import ActionButtons from "@/components/action-button";

interface CraneAssignmentProps {
  shipKey: string;
}

interface FormValues {
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  equNo: string;
}

export default function CraneAssignment({ shipKey }: CraneAssignmentProps) {
  const gridRef = useRef<AgGridReact>(null);
  const gridRef1 = useRef<AgGridReact>(null);
  const t = useTranslations("ShipArrivalInformation");
  const [rowData, setRowData] = useState<dtoCraneAssignment[]>([]);
  const [rowData1, setRowData1] = useState<dtoCraneAssignmentStatus[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();

  const fetchDataCus = useCallback(async () => {
    try {
      const res = await getCraneAssignment(shipKey);

      const data = res.data.data;
      //thêm thuộc tính chon vào từng dòng dữ liệu
      const updatedData = data.map((item: dtoCraneAssignment) => ({
        ...item,
        chon: false, // Thêm thuộc tính chon với giá trị mặc định là false
      }));

      if (Array.isArray(data)) {
        setRowData(updatedData);
      } else {
        setRowData([]);
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
      setRowData([]);
    }
  }, [shipKey]);

  const fetchCraneAssignmentStatus = useCallback(
    async (fromDate: string, toDate: string, equNo: string) => {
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
        toast.error(
          error.response?.data || "Error fetching Crane Assignment Status data"
        );
        setRowData1([]);
      }
    },
    [form]
  );

  useEffect(() => {
    if (shipKey) {
      fetchDataCus();
    }
  }, [shipKey, fetchDataCus]);
  const handleCheckboxChange = (data: dtoCraneAssignment) => {
    console.log("Checkbox changed for data:", data);
    console.log("Current row data before checkbox change:", rowData);

    setRowData((prevRowData: dtoCraneAssignment[]) => {
      return prevRowData.map((row) => {
        if (row.equNo === data.equNo) {
          return {
            ...row,
            chon: !row.chon, // Toggle the 'chon' property
          };
        } else {
          return row;
        }
      });
    });
  };
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "chon",
        headerName: t("Select"),
        editable: true,
        cellRenderer: (params: any) => {
          return (
            <Checkbox
              checked={params.data.chon || false}
              onChange={() => {
                handleCheckboxChange(params.data);
              }}
              // disabled={params.data.gfName === "SZ" ? true : false}
            />
          );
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
    fetchCraneAssignmentStatus(fromDate, toDate, values.equNo);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="shipArrivalInformation_area">
      <div
        className=""
        style={{
          display: "flex",
          width: "100%",
          height: 36,
          justifyContent: "flex-end",
          marginBottom: 12,
        }}
      >
        <Cbutton onClick={showModal}>{t("CraneAssignmentStatus")}</Cbutton>
        <ActionButtons hideAdd hideDelete onSave={() => {}} />
      </div>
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
                <Form.Item name="">
                  <CRangePicker
                    placeholder={[t("fromDate"), t("toDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị fromDate và toDate dưới dạng ISO string
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        // Cập nhật lại giá trị form với ngày đã chuyển đổi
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
      />
    </div>
  );
}
