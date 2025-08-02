/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Form, Radio, RadioChangeEvent, Row, Space } from "antd";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./index.scss";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import Cbutton from "@/components/basicUI/Cbutton";
import { getVesselSchedule } from "@/services/om/api";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { showError } from "@/hooks/useNotification";

function ShipPlan() {
  const [value, setValue] = useState(1);
  const t = useTranslations("ShipPlan");
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const selectedShipKey = JSON.parse(
    localStorage.getItem("selectedData") || "{}"
  );

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      if (selectedShipKey?.shipCD)
        searchFilter.push({
          key: "shipCD",
          type: "ilike",
          value: selectedShipKey?.shipCD,
        });
      const res = await getVesselSchedule(searchFilter);
      const allData = res.data.data;
      setRowData(allData);
    } catch (error: any) {
      showError(error.response.data);
    }
  }, [selectedShipKey?.shipCD]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipCD"), editable: false }, // Mã tàu
      { field: "shipYear", headerName: t("shipYear"), editable: false }, // Năm
      { field: "shipVoy", headerName: t("shipVoy"), editable: false }, // Chuyến
      { field: "shipKey", headerName: t("shipKey"), editable: false }, // Key tàu
      { field: "imVoy", headerName: t("imVoy"), editable: false }, // Số chuyến vào
      { field: "exVoy", headerName: t("exVoy"), editable: false }, // Số chuyến ra
      { field: "laneCD", headerName: t("laneCD"), editable: false }, // Mã Lane
      { field: "oprCD", headerName: t("oprCD"), editable: false }, // Hãng tàu
      { field: "berthDate", headerName: "ATB", editable: false }, // ATB
      { field: "atd", headerName: "ATD", editable: false }, // ATD
      { field: "etb", headerName: "ETB", editable: false }, // ETB
    ],
    [t]
  );

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Form
            form={form}
            // onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 12,
              }}
              gutter={12}
            >
              <Col span={17}>
                <Radio.Group onChange={onChangeRadio} value={value}>
                  <Space direction="horizontal">
                    <Radio value={1}>{t("beforeShipBerth")}</Radio>
                    <Radio value={2}>{t("afterShipBerth")}</Radio>
                  </Space>
                </Radio.Group>
              </Col>

              <Col span={6}>
                <Cselect
                  showSearch
                  label={t("year")}
                  style={{ width: "100%", height: 36 }}
                  options={[
                    { value: "1", label: "2024" },
                    { value: "2", label: "2023" },
                    { value: "3", label: "2022" },
                  ]}
                />
              </Col>
              <Col span={1}>
                <Cbutton
                  style={{ width: "100%" }}
                  origin={{}}
                  // onClick={onButtonClick}
                >
                  {t("open")}
                </Cbutton>
              </Col>
            </Row>
          </Form>
          <div className="tableHT">
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
            />
          </div>
        </>
      }
    />
  );
}

export default ShipPlan;
