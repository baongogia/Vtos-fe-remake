/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Row, Tabs, Tooltip } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Detail from "./Detail";
import General from "./General";
import LayoutContent from "@/components/layoutContent";
import { AiOutlineExport, AiOutlineLoading3Quarters } from "react-icons/ai";
import Cselect from "@/components/basicUI/Cselect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import InputShip from "@/components/chooseShip";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { useState } from "react";

function ContainerImportExportList() {
  const [form] = Form.useForm();
  const t = useTranslations("ContainerImportExportList");
  const [count, setCount] = useState(0);
  const [allFilter, setAllFilter] = useState<any>({
    direction: "",
    shipKey: "",
    operationCode: "",
    cargoType: "",
    isLocal: "",
    cjModeCode: "",
    dMethodOutCode: "",
    cmStatus: "",
    fe: "",
    isoSt: "",
    pod: "",
    equipment: "",
  });

  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children: <Detail filter={allFilter} count={count} />,
    },
    {
      key: "2",
      label: t("general"),
      children: <General filter={allFilter} count={count} />,
    },
  ];

  const onFinish = (values: any) => {
    setAllFilter({
      direction: values.direction,
      shipKey: values.shipKey,
      operationCode: values.operationCode,
      cargoType: values.cargoType,
      isLocal: values.isLocal,
      cjModeCode: values.cjModeCode,
      dMethodOutCode: values.dMethodOutCode,
      cmStatus: values.cmStatus,
      fe: values.fe,
      isoSt: values.isoSt,
      pod: values.pod,
      equipment: values.equipment,
      startCargoDate: values.startCargoDate,
      endCargoDate: values.endCargoDate,
    });
    setCount((prev) => prev + 1);
  };
  return (
    <>
      <div className="containerImportExportList-area">
        <LayoutContent
          layoutType={3}
          content1={
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {/* Select */}
                <Form form={form} onFinish={onFinish}>
                  <div style={{ marginBottom: "-1px" }} className="">
                    {/* Select */}
                    <Row
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        height: "auto",
                        gap: "12px",
                      }}
                      gutter={12}
                    >
                      <div style={{ display: "flex", width: "100%" }}>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="direction">
                            <Cselect
                              label={t("class")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              options={[
                                { value: "Nhập", label: t("import") },
                                { value: "Xuất", label: t("export") },
                              ]}
                              onChange={(val) =>
                                console.log("Selected direction:", val)
                              }
                              maxTagCount="responsive"
                              maxTagPlaceholder={(omittedValues) => (
                                <Tooltip
                                  overlayStyle={{ pointerEvents: "none" }}
                                  title={omittedValues
                                    .map(({ label }) => label)
                                    .join(", ")}
                                >
                                  <span>+{omittedValues.length} more</span>
                                </Tooltip>
                              )}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="shipKey">
                            <InputShip onSelectShip={handleSelectedShip} />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="operationCode">
                            <CoperatorSelect
                              style={{ width: "100%", height: "36px" }}
                              label={`${t("operator")}`}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="cargoType">
                            <CcargoTypeSelect
                              label={t("cargoType")}
                              style={{ height: "36px", width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="isLocal">
                            <CLFSelect
                              style={{ width: "100%", height: "36px" }}
                              label={`${t("domesticForeign")}`}
                            />
                          </Form.Item>
                        </Col>
                      </div>
                      <div style={{ width: "100%", display: "flex" }}>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="cjModeCode">
                            <Cselect
                              label={t("solution")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              options={[
                                { value: "*", label: t("all") },
                                { value: "1", label: t("pickUpFull") },
                                { value: "2", label: t("directImport") },
                                { value: "3", label: t("dropAtYard") },
                                { value: "4", label: t("directExport") },
                                { value: "5", label: t("supplyEmpty") },
                                { value: "6", label: t("returnEmpty") },
                                { value: "7", label: t("shipTransfer") },
                                { value: "8", label: t("storeEmpty") },
                                { value: "9", label: t("shipImport") },
                                { value: "10", label: t("shipExport") },
                              ]}
                              // value={selectedValues}
                              // onChange={handleChange}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="dMethodOutCode">
                            <Cselect
                              label={t("deliveryMethod")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              options={[
                                { value: "*", label: t("all") },
                                { value: "1", label: t("pickUpFull") },
                                { value: "2", label: t("directImport") },
                                { value: "3", label: t("dropAtYard") },
                                { value: "4", label: t("directExport") },
                                { value: "5", label: t("supplyEmpty") },
                                { value: "6", label: t("returnEmpty") },
                                { value: "7", label: t("shipTransfer") },
                                { value: "8", label: t("storeEmpty") },
                                { value: "9", label: t("shipImport") },
                                { value: "10", label: t("shipExport") },
                              ]}
                              // value={selectedValues}
                              // onChange={handleChange}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="cmStatus">
                            <CStateModeSelect
                              label={t("status")}
                              style={{ height: "36px", width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="fe">
                            <CFESelect
                              style={{ width: "100%", height: "36px" }}
                              label={t("fullEmpty")}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="isoSt">
                            <Cselect
                              label={t("size")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              options={[
                                { value: "all", label: "*" },
                                { value: "20", label: "20" },
                                { value: "40", label: "40" },
                                { value: "45", label: "45" },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                      </div>
                      <div style={{ display: "flex", width: "100%" }}>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="pod">
                            <CPodSelect
                              style={{ width: "100%", height: "36px" }}
                              label={`${t("dischargePort")}`}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="equipment">
                            <Cselect
                              mode="multiple"
                              label={t("equipment")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              options={[
                                {
                                  value: "1",
                                  label: t("TO:Trans-Terminal Out"),
                                },
                                {
                                  value: "2",
                                  label: t("TI:Trans-Terminal In"),
                                },
                                { value: "3", label: t("TS:Transhipment") },
                                {
                                  value: "4",
                                  label: t("DT:Domestic Transist"),
                                },
                                { value: "5", label: t("CFS:CFS") },
                              ]}
                              // value={selectedValues}
                              // onChange={handleChange}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="startCargoDate">
                            <CdatePicker
                              label={t("startCargoDate")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "20%" }}>
                          <Form.Item name="endCargoDate">
                            <CdatePicker
                              label={t("endCargoDate")}
                              style={{
                                width: "100%",
                                height: "36px",
                              }}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "11%" }}>
                          <Form.Item name="">
                            <Button
                              className="btn-query"
                              type="default"
                              style={{
                                padding: "18px",
                                border: "1px solid #5dc9ef",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                backgroundColor: "white",
                                color: "#5dc9ef",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                                width: "100%",
                              }}
                            >
                              <AiOutlineExport size={20} /> {t("inList")}
                            </Button>
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "9%" }}>
                          <Form.Item name="">
                            <Button
                              className="btn-query"
                              htmlType="submit"
                              style={{
                                padding: "18px",
                                border: "1px solid #EFB008",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                backgroundColor: "white",
                                color: "#EFB008",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                                width: "100%",
                              }}
                            >
                              <AiOutlineLoading3Quarters size={20} />{" "}
                              {t("query")}
                            </Button>
                          </Form.Item>
                        </Col>
                      </div>
                    </Row>
                  </div>
                </Form>
              </div>
            </>
          }
          content2={<Tabs items={items} tabBarStyle={{ paddingLeft: 12 }} />}
        />

        <div
          style={{
            backgroundColor: "white",
            marginTop: "12px",
            padding: "12px",
            borderRadius: "8px",
          }}
          className=""
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: 0</b>
                </span>
                <span>
                  <b>20E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: 0</b>
                </span>
                <span>
                  <b>40E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: 0</b>
                </span>
                <span>
                  <b>45E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: 0</b>
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}: 0</b>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ContainerImportExportList;
