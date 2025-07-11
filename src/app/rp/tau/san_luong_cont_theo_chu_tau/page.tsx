/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import { DatePickerProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, DatePicker, Button, Form } from "antd";
import React, { useCallback, useRef, useState } from "react";
import { GetProps } from "react-redux";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getContainerThroughputReportOwnerVessel } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function ContainerThroughputReportOwnerVessel() {
  const t = useTranslations("ContainerThroughputReportOwnerVessel");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState([]);
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const gridRef = useRef<AgGridReact>(null);
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const columnDefs = [
    { headerName: t("vslVoy"), field: "im_voy" },
    { headerName: t("vesselOpr"), field: "opr_cd" },
    { headerName: t("grt"), field: "grt" },
    { headerName: t("berthDate"), field: "berth_date" },
    { headerName: t("departDate"), field: "departDate" },
    { headerName: t("hrs"), field: "hourss" },
    {
      headerName: t("discharge"),
      children: [
        {
          headerName: "20",
          children: [
            { headerName: "GP", field: "DS_F2_GP" },
            { headerName: "RF", field: "DS_F2_RF" },
            { headerName: "DG", field: "DS_F2_DG" },
            { headerName: "SP", field: "DS_F2_SP" },
          ],
        },
        {
          headerName: "40",
          children: [
            { headerName: "GP", field: "DS_F4_GP" },
            { headerName: "RF", field: "DS_F4_RF" },
            { headerName: "DG", field: "DS_F4_DG" },
            { headerName: "SP", field: "DS_F4_SP" },
          ],
        },
        {
          headerName: "20MT",
          children: [
            { headerName: "GP", field: "DS_E2_GP" },
            { headerName: "RF", field: "DS_E2_RF" },
            { headerName: "DG", field: "DS_E2_DG" },
            { headerName: "SP", field: "DS_E2_SP" },
          ],
        },
        {
          headerName: "40MT",
          children: [
            { headerName: "GP", field: "DS_E4_GP" },
            { headerName: "RF", field: "DS_E4_RF" },
            { headerName: "DG", field: "DS_E4_DG" },
            { headerName: "SP", field: "DS_E4_SP" },
          ],
        },
      ],
    },
    {
      headerName: t("loading"),
      children: [
        {
          headerName: "20",
          children: [
            { headerName: "GP", field: "LD_F2_GP" },
            { headerName: "RF", field: "LD_F2_RF" },
            { headerName: "DG", field: "LD_F2_DG" },
            { headerName: "SP", field: "LD_F2_SP" },
          ],
        },
        {
          headerName: "40",
          children: [
            { headerName: "GP", field: "LD_F4_GP" },
            { headerName: "RF", field: "LD_F4_RF" },
            { headerName: "DG", field: "LD_F4_DG" },
            { headerName: "SP", field: "LD_F4_SP" },
          ],
        },
        {
          headerName: "20MT",
          children: [
            { headerName: "GP", field: "LD_E2_GP" },
            { headerName: "RF", field: "LD_E2_RF" },
            { headerName: "DG", field: "LD_E2_DG" },
            { headerName: "SP", field: "LD_E2_SP" },
          ],
        },
        {
          headerName: "40MT",
          children: [
            { headerName: "GP", field: "LD_E4_GP" },
            { headerName: "RF", field: "LD_E4_RF" },
            { headerName: "DG", field: "LD_E4_DG" },
            { headerName: "SP", field: "LD_E4_SP" },
          ],
        },
      ],
    },
    {
      headerName: t("restow"),
      children: [
        { headerName: "20", field: "RE20" },
        { headerName: "40", field: "RE40" },
      ],
    },
    { headerName: t("box"), field: "BOX" },
    { headerName: t("teu"), field: "TEU" },
  ];
  const handleSelectedShip = (values: any) => {
    form.setFieldsValue({ selectedShip: values.shipKey });
  };
  const fetchData = async (
    shipKey?: string,
    fromDay?: string,
    toDay?: string,
    oprCD?: string
  ) => {
    if (!shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const res = await getContainerThroughputReportOwnerVessel(
        shipKey,
        fromDay,
        toDay,
        oprCD
      );
      const allData = res.data.data;
      if (allData.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
      setRowData(allData);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching worker data");
    }
  };
  const onFinish = (values: any) => {
    if (!values?.dateRange || values.dateRange.length < 2) {
      showWarning(mes("warning.selectDate"));
      return;
    }
    const fromDay = values.dateRange[0]?.toISOString();
    const toDay = values.dateRange[1]?.toISOString();
    fetchData(values.selectedShip, fromDay, toDay, values.oprCD);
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
        <Form form={form} onFinish={onFinish}>
          <Row gutter={12}>
            <Col span={5}>
              <Form.Item style={{ margin: 0 }} name="selectedShip">
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item style={{ margin: 0 }} name="dateRange">
                <RangePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  onChange={(dateString) => {
                    console.log("Formatted Selected Time: ", dateString);
                  }}
                  onOk={onOk}
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="oprCD">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("Owner")}
                />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={6}>
              <Form.Item style={{ margin: 0 }} name="note">
                <textarea
                  style={{
                    position: "absolute",
                    width: "98%",
                    top: 0,
                    padding: 1,
                    textIndent: 4,
                    fontWeight: 600,
                    minHeight: 30,
                    zIndex: 1,
                  }}
                  placeholder={t("remark")}
                />
              </Form.Item>
            </Col>
            <Col span={2}>
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  width: "100%",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
    />
  );
}

export default ContainerThroughputReportOwnerVessel;
