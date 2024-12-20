"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getBerthPlan } from "@/services/berth/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Form, Button, Col, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface FormValues {
  shipKeyFromForm?: string;
  vessel?: string;
  from?: string;
  to?: string;
  type?: string;
  oprCD?: string;
}

interface Ship {
  shipKey: string;
}

function ViewDockPlan() {
  const t = useTranslations("ViewDockPlan");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = React.useState([]);

  const fetchBPlanData = async (
    shipKeyFromForm: string,
    vessel?: string,
    from?: string,
    to?: string,
    type?: string,
    oprCD?: string
  ) => {
    if (!shipKeyFromForm) {
      return;
    }
    try {
      const searchFilter: {
        key: string;
        type: FilterOperationType;
        value: string;
      }[] = [];
      if (shipKeyFromForm)
        searchFilter.push({
          key: "shipKey",
          type: FilterOperationType.Ilike,
          value: shipKeyFromForm,
        });
      if (vessel)
        searchFilter.push({
          key: "vessel",
          type: FilterOperationType.IContains,
          value: vessel,
        });
      if (from)
        searchFilter.push({
          key: "shipKey",
          type: FilterOperationType.IContains,
          value: from,
        });
      if (to)
        searchFilter.push({
          key: "shipKey",
          type: FilterOperationType.IContains,
          value: to,
        });
      if (type)
        searchFilter.push({
          key: "type",
          type: FilterOperationType.IContains,
          value: type,
        });
      if (oprCD)
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.IContains,
          value: oprCD,
        });
      const res = await getBerthPlan(searchFilter);
      const fetchedData = res.data.data;
      console.log({ fetchedData });

      setRowData(res.data.data);
      form.setFieldsValue({
        yot: fetchedData[0]?.yot,
        yct: fetchedData[0]?.yct,
        icd_ct: fetchedData[0]?.icd_ct,
        eta: fetchedData[0]?.eta,
        ata: fetchedData[0]?.ata,
        etb: fetchedData[0]?.etb,
        atb: fetchedData[0]?.atb,
        etw: fetchedData[0]?.etw,
        atw: fetchedData[0]?.atw,
        etc: fetchedData[0]?.etc,
        atc: fetchedData[0]?.atc,
        etd: fetchedData[0]?.etd,
        atd: fetchedData[0]?.atd,
        notes: fetchedData[0]?.notes,
      });
    } catch (error) {
      console.log({ error });
    }
  };

  const columnDefs = [
    { headerName: t("maTau"), field: "shipCD", sortable: true, filter: true },
    { headerName: t("nam"), field: "shipYear", sortable: true, filter: true },
    { headerName: t("chuyen"), field: "shipVoy", sortable: true, filter: true },
    {
      headerName: t("hangTau"),
      field: "oprCD",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("tenTau"),
      field: "vessel.shipName",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("imVoyNo"),
      field: "imVoy",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("outVoyNo"),
      field: "exVoy",
      sortable: true,
      filter: true,
    },
    { headerName: t("maBen"), field: "berthNo", sortable: true, filter: true },
  ];

  const handleSelectShip = (selectedShip: Ship) => {
    if (selectedShip && selectedShip.shipKey) {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    } else {
      toast.warning(mes("warning.selectShipFirst"));
    }
  };

  const onFinish = (values: FormValues) => {
    console.log("values", values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    if (!shipKeyFromForm) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    fetchBPlanData(shipKeyFromForm);
  };

  return (
    <LayoutContent
      layoutType={2}
      content1={
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Form */}
          <Form form={form} onFinish={onFinish}>
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
              gutter={12}
            >
              <Col span={10}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="vessel">
                  <CRadio>{t("Vessel")}</CRadio>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[12, 12]}>
              <Col span={12}>
                <Form.Item name="from" style={{ margin: 0 }}>
                  <CdatePicker
                    style={{ width: "100%", height: 36 }}
                    placeholder={""}
                    label={t("fromday")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="to" style={{ margin: 0 }}>
                  <CdatePicker
                    style={{ width: "100%", height: 36 }}
                    placeholder={""}
                    label={t("today")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="type" style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("type")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("shipBrand")}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* Button */}
            <div
              style={{
                float: "right",
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 12,
                gap: 12,
              }}
            >
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  marginLeft: 25,
                  height: 36,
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
              <ActionButtons
                onAdd={() => console.log("Add")}
                onDelete={() => console.log("Delete")}
                onSave={() => console.log("Save")}
                rowSelected={0}
              />
            </div>
          </Form>

          {/* Table */}
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </div>
      }
      content2={
        <div style={{ paddingBottom: 12 }}>
          <div
            style={{
              position: "relative",
              height: 150,
              width: "100%",
            }}
          >
            <div
              style={{
                height: 150,
                width: "104%",
                backgroundColor: "#E8F7FD",
                position: "absolute",
                top: -12,
                left: -12,
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
                borderBottom: "2px solid #ccc",
              }}
            >
              <div
                style={{
                  width: "100%",
                  textAlign: "center",
                  fontWeight: 600,
                  padding: 2,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  backgroundColor: "#5DC9EF",
                }}
              >
                HABL-2024-0004
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  fontWeight: 600,
                  position: "absolute",
                  bottom: 15,
                  left: 20,
                }}
              >
                <div>E1 / E2</div>
                <div>DYS1 / DYYS1 </div>
                <div>W#1 / P</div>
              </div>
              <div style={{ position: "absolute", bottom: 10, right: 30 }}>
                <svg
                  width="126"
                  height="44"
                  viewBox="0 0 126 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  xmlnsXlink="http://www.w3.org/1999/xlink"
                >
                  <rect
                    width="125.481"
                    height="44"
                    fill="url(#pattern0_2564_93961)"
                  />
                  <defs>
                    <pattern
                      id="pattern0_2564_93961"
                      patternContentUnits="objectBoundingBox"
                      width="1"
                      height="1"
                    >
                      <use
                        xlinkHref="#image0_2564_93961"
                        transform="scale(0.012987 0.037037)"
                      />
                    </pattern>
                    <image
                      id="image0_2564_93961"
                      width="77"
                      height="27"
                      xlinkHref="data:image/png;base64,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"
                    />
                  </defs>
                </svg>
              </div>
            </div>
          </div>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Yard")}
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="yot" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="YOT" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="yct" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="YCT" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="icd_ct" style={{ margin: 0 }}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ICD CT"
                />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Berth")}
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="eta" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETA" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="ata" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATA" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="etb" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETB" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="atb" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATB" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="etw" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETW" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="atw" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATW" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="etc" style={{ margin: 0 }}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ETC"
                />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="atc" style={{ margin: 0 }}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ATC"
                />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="etd" style={{ margin: 0 }}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETD" />
              </Form.Item>
            </Col>
            <Col style={{ fontWeight: 600 }} span={12}>
              <Form.Item name="atd" style={{ margin: 0 }}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ATD"
                />
              </Form.Item>
            </Col>
          </Row>
          <TextArea
            showCount
            maxLength={200}
            placeholder={t("notes")}
            style={{ height: 235, resize: "none", marginTop: 12 }}
          />
        </div>
      }
    />
  );
}

export default ViewDockPlan;
