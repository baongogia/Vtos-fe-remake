/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { Col, DatePicker, Modal, Row } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import Cselect from "@/components/basicUI/Cselect";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
import { dtoCraneAssignment } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/craneAssignment";
import { getCraneAssignment } from "@/services/berth/api";
import { toast } from "react-toastify";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";

interface CraneAssignmentProps {
  shipKey: string;
}

export default function CraneAssignment({ shipKey }: CraneAssignmentProps) {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ShipArrivalInformation");
  const [rowData, setRowData] = useState<dtoCraneAssignment[]>([]);
  const [isClient, setIsClient] = useState(false);

  const fetchDataCus = useCallback(
    async (shipKey: string) => {
      try {
        const res = await getCraneAssignment(shipKey);
        const data = res.data.data;
  
        // Đảm bảo dữ liệu là một mảng
        if (Array.isArray(data)) {
          setRowData(data);
        } else {
          setRowData([]); // Nếu không phải mảng, đặt thành mảng rỗng
          console.warn("API did not return an array. Defaulting to empty array.");
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
        setRowData([]); // Đảm bảo `rowData` luôn là một mảng
      }
    },
    []
  );
  
  useEffect(() => {
    if (shipKey) {
      fetchDataCus(shipKey); // Trigger data fetch when shipKey changes
    }
  }, [shipKey, fetchDataCus]);

  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("Select"), field: "chon" },
      { headerName: t("DeviceCode"), field: "equNo" },
      { headerName: t("FromDate"), field: "dStartTime" },
      { headerName: t("ToDate"), field: "dEndTime" },
      { headerName: t("IssueDate"), field: "berthDate" },
    ], [t]);

  const columnDefs1 = [
    { headerName: "EQU_NO", field: "equNo" },
    { headerName: "Working_Period", field: "workingPeriod" },
    { headerName: "Detail", field: "detail" },
    { headerName: "dStartTime", field: "dStartTime" },
    { headerName: "dEndTime", field: "dEndTime" },
  ];

  const rowData1 = [
    {
      equNo: "EQ1",
      workingPeriod: "8h",
      detail: "Maintenance",
      dStartTime: "08:00",
      dEndTime: "16:00",
    },
    {
      equNo: "EQ2",
      workingPeriod: "6h",
      detail: "Operation",
      dStartTime: "09:00",
      dEndTime: "15:00",
    },
    {
      equNo: "EQ3",
      workingPeriod: "5h",
      detail: "Inspection",
      dStartTime: "10:00",
      dEndTime: "15:00",
    },
    {
      equNo: "EQ4",
      workingPeriod: "7h",
      detail: "Testing",
      dStartTime: "07:00",
      dEndTime: "14:00",
    },
    {
      equNo: "EQ5",
      workingPeriod: "8h",
      detail: "Repair",
      dStartTime: "08:00",
      dEndTime: "16:00",
    },
    {
      equNo: "EQ6",
      workingPeriod: "9h",
      detail: "Operation",
      dStartTime: "06:00",
      dEndTime: "15:00",
    },
    {
      equNo: "EQ7",
      workingPeriod: "4h",
      detail: "Calibration",
      dStartTime: "13:00",
      dEndTime: "17:00",
    },
    {
      equNo: "EQ8",
      workingPeriod: "6h",
      detail: "Operation",
      dStartTime: "11:00",
      dEndTime: "17:00",
    },
    {
      equNo: "EQ9",
      workingPeriod: "5h",
      detail: "Testing",
      dStartTime: "12:00",
      dEndTime: "17:00",
    },
    {
      equNo: "EQ10",
      workingPeriod: "7h",
      detail: "Inspection",
      dStartTime: "08:00",
      dEndTime: "15:00",
    },
  ];

  const [isModalVisible, setIsModalVisible] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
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
          <Row style={{ marginBottom: 12 }} gutter={12}>
            <Col span={12}>
              <Cselect className="full" label={t("g/cCode")} />
            </Col>
            <Col span={12}>
              <DatePicker.RangePicker
                showTime={{ format: "HH:mm" }}
                format="YYYY-MM-DD HH:mm"
                onChange={(dateString) => {
                  console.log("Formatted Selected Time: ", dateString);
                }}
                onOk={onOk}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
          </Row>
          <AgGridComponent
            gridRef={gridRef}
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
      />
    </>
  );
}
