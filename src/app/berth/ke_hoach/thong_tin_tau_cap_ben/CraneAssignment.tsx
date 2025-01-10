/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Modal, Row } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import { dtoCraneAssignment, dtoCraneAssignmentStatus } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/craneAssignment";
import { getCraneAssignment, getCraneAssignmentStatus } from "@/services/berth/api";
import { toast } from "react-toastify";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Dayjs } from "dayjs";

interface CraneAssignmentProps {
  shipKey: string;
}

interface FormValues {
  equNo: string;
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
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

      if (Array.isArray(data)) {
        setRowData(data);
      } else {
        setRowData([]);
        console.warn("API did not return an array. Defaulting to empty array.");
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
      setRowData([]);
    }
  }, [shipKey]);

  const fetchCraneAssignmentStatus = useCallback(async (
    equNo: string,
    fromDate: string,
    toDate: string,
  ) => {
    try {

      const responseCraneAssignmentStatus = await getCraneAssignmentStatus(fromDate, toDate, equNo);
      const data = responseCraneAssignmentStatus.data?.data;

      if (Array.isArray(data)) {
        setRowData1(data);
      } else {
        setRowData1([]);
        console.warn("API did not return an array. Defaulting to empty array.");
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching Crane Assignment Status data");
      setRowData1([]);
    }
  }, [form]);

  useEffect(() => {
    if (shipKey) {
      fetchDataCus();
    }
  }, [shipKey, fetchDataCus]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("Select"), field: "chon" },
      { headerName: t("DeviceCode"), field: "equNo" },
      { headerName: t("FromDate"), field: "dStartTime" },
      { headerName: t("ToDate"), field: "dEndTime" },
      { headerName: t("IssueDate"), field: "berthDate" },
    ],
    [t]
  );

  const columnDefs1: ColDef[] = useMemo(
    () => [
      { headerName: t("EQU_NO"), field: "equNo" },
      { headerName: t("Working_Period"), field: "workingPeriod" },
      { headerName: t("Detail"), field: "detail" },
      { headerName: t("dStartTime"), field: "dStartTime" },
      { headerName: t("dEndTime"), field: "dEndTime" },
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

  // const onRowSelect = async () => {
  //   // const selectedRows = gridRef?.current?.api?.getSelectedRows();
  //   if (!gridRef?.current) {
  //     console.error("gridRef is not attached.");
  //     return;
  //   }

  //   const selectedRows = gridRef.current?.api.getSelectedRows(); // Lấy các dòng được chọn
  //   console.log("Selected Rows:", selectedRows);

  //   if (!selectedRows || selectedRows.length === 0) {
  //     toast.warning("No row selected.");
  //     return;
  //   }

  //   const rowData = selectedRows[0]; // Chỉ lấy dòng đầu tiên (vì chỉ chọn 1 dòng)
  //   const equNo = rowData.equNo;
  //   const fromDate = rowData.dStartTime;
  //   const toDate = rowData.dEndTime;
  //   if (fromDate && toDate && equNo) {
  //     try {
  //       // Gọi API với các tham số từ dòng được chọn
  //       const response = await getCraneAssignmentStatus(fromDate, toDate, equNo);
  //       const data = response.data?.data;

  //       // Cập nhật dữ liệu cho rowData1
  //       if (Array.isArray(data)) {
  //         setRowData1(data);
  //       } else {
  //         setRowData1([]);
  //         console.warn("API for rowData1 did not return an array. Defaulting to empty array.");
  //       }
  //     } catch (error: any) {
  //       toast.error(error.response?.data || "Error fetching Crane Assignment Status data");
  //       setRowData1([]);
  //     }
  //   } else {
  //     toast.warning("Missing required fields from selected row.");
  //     setRowData1([]);
  //   }
  // };

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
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
                <Form.Item name="equNo">
                  <CEquipmentSelect className="full" label={t("g/cCode")} />
                </Form.Item>
              </Col>
              <Col style={{ width: "45%" }}>
                <Form.Item name="equNo">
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
      // onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
      />
    </>
  );
}
