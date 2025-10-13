/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Col, Button, Form } from "antd";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getContainerThroughputReportOwnerVessel } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { ColDef } from "@ag-grid-community/core";

function ContainerThroughputReportOwnerVessel() {
  const t = useTranslations("ContainerThroughputReportOwnerVessel");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState([]);
  const gridRef = useRef<AgGridReact>(null);
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("vslVoy"), field: "im_voy", editable: false },
      { headerName: t("vesselOpr"), field: "opr_cd", editable: false },
      { headerName: t("grt"), field: "n_grt", editable: false },
      {
        headerName: t("berthDate"), field: "berth_date",
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        editable: false,
      },
      {
        headerName: t("departDate"), field: "atd",
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        editable: false,
      },
      { headerName: t("hrs"), field: "hourss", editable: false },
      {
        headerName: t("discharge"),
        children: [
          {
            headerName: "20",
            children: [
              { headerName: "GP", field: "DS_F2_GP", editable: false },
              { headerName: "RF", field: "DS_F2_RF", editable: false },
              { headerName: "DG", field: "DS_F2_DG", editable: false },
              { headerName: "SP", field: "DS_F2_SP", editable: false },
            ],
          },
          {
            headerName: "40",
            children: [
              { headerName: "GP", field: "DS_F4_GP", editable: false },
              { headerName: "RF", field: "DS_F4_RF", editable: false },
              { headerName: "DG", field: "DS_F4_DG", editable: false },
              { headerName: "SP", field: "DS_F4_SP", editable: false },
            ],
          },
          {
            headerName: "20MT",
            children: [
              { headerName: "GP", field: "DS_E2_GP", editable: false },
              { headerName: "RF", field: "DS_E2_RF", editable: false },
              { headerName: "DG", field: "DS_E2_DG", editable: false },
              { headerName: "SP", field: "DS_E2_SP", editable: false },
            ],
          },
          {
            headerName: "40MT",
            children: [
              { headerName: "GP", field: "DS_E4_GP", editable: false },
              { headerName: "RF", field: "DS_E4_RF", editable: false },
              { headerName: "DG", field: "DS_E4_DG", editable: false },
              { headerName: "SP", field: "DS_E4_SP", editable: false },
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
              { headerName: "GP", field: "LD_F2_GP", editable: false },
              { headerName: "RF", field: "LD_F2_RF", editable: false },
              { headerName: "DG", field: "LD_F2_DG", editable: false },
              { headerName: "SP", field: "LD_F2_SP", editable: false },
            ],
          },
          {
            headerName: "40",
            children: [
              { headerName: "GP", field: "LD_F4_GP", editable: false },
              { headerName: "RF", field: "LD_F4_RF", editable: false },
              { headerName: "DG", field: "LD_F4_DG", editable: false },
              { headerName: "SP", field: "LD_F4_SP", editable: false },
            ],
          },
          {
            headerName: "20MT",
            children: [
              { headerName: "GP", field: "LD_E2_GP", editable: false },
              { headerName: "RF", field: "LD_E2_RF", editable: false },
              { headerName: "DG", field: "LD_E2_DG", editable: false },
              { headerName: "SP", field: "LD_E2_SP", editable: false },
            ],
          },
          {
            headerName: "40MT",
            children: [
              { headerName: "GP", field: "LD_E4_GP", editable: false },
              { headerName: "RF", field: "LD_E4_RF", editable: false },
              { headerName: "DG", field: "LD_E4_DG", editable: false },
              { headerName: "SP", field: "LD_E4_SP", editable: false },
            ],
          },
        ],
      },
      {
        headerName: t("restow"),
        children: [
          { headerName: "20", field: "RE20", editable: false },
          { headerName: "40", field: "RE40", editable: false },
        ],
      },
      { headerName: t("box"), field: "BOX", editable: false },
      { headerName: t("teu"), field: "TEU", editable: false },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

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
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";
    fetchData(values.selectedShip, fromDate, toDate, values.oprCD);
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
        <Form
          form={form}
          onFinish={onFinish}
          initialValues={{
            filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
          }}
        >
          <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
            <Col style={{ width: "100%" }}>
              <Form.Item style={{ margin: 0 }} name="selectedShip">
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>
            <Col style={{ width: "100%" }}>
              <Form.Item style={{ margin: 0 }} name="filterDateRange">
                <CRangePicker
                  label={[t("fromday"), t("today")]}
                  className="input-field"
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      setStartDate(dates[0]);
                      setEndDate(dates[1]);
                    } else {
                      setStartDate(null);
                      setEndDate(null);
                    }
                  }}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>
            <Col style={{ width: "100%" }}>
              <Form.Item style={{ margin: 0 }} name="oprCD">
                <CoperatorSelect
                  isOpr
                  style={{ width: "100%", height: 36 }}
                  label={t("Owner")}
                />
              </Form.Item>
            </Col>
            <Col style={{ width: "100%" }}>
              <Form.Item style={{ margin: 0 }} name="note">
                <CInputLabel
                  label={t("remark")}
                />
              </Form.Item>
            </Col>
            <Col>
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
          </div>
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
            showSearch={true}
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
