/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { FaRegPenToSquare } from "react-icons/fa6";
import { GrUpdate } from "react-icons/gr";
import { TiCancel } from "react-icons/ti";
import "./index.scss";
import { getBerthVessel, getVoys } from "@/services/berth/api";
import { toast } from "react-toastify";
import CSelectShipName from "@/components/basicUI/CapiSelect/ShipNameSelect";
import { dtoVessel } from "@/model/om/chon_tau/vessel";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import dayjs from "dayjs";

const DeclareShipAnotherPort: React.FC = () => {
  const t = useTranslations("DeclareShipAnotherPort"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [otherPort] = useState(false);
  const [vessel, setVessel] = useState<dtoVessel | undefined>();
  // const [shipCD, setShipCD] = useState("");
  // const [shipYear, setShipYear] = useState("");
  // const [shipName, setShipName] = useState("");
  const [voy, setVoy] = useState<dtoVessel | undefined>();

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipCD: selectedShip.shipCD,
    });
    // setShipCD(selectedShip.shipCD)
    setVessel(selectedShip);
  };

  const fetchDataCus = useCallback(async () => {
    try {
      const shipName = form.getFieldValue("shipName");
      const shipYear = form.getFieldValue("shipYear");
  
      if (!shipName) return;
  
      const searchFilter: any = [];
      if (shipName) {
        searchFilter.push({
          key: "shipName",
          type: FilterOperationType.IContains,
          value: shipName,
        });
      }
  
      const responseVessel = await getBerthVessel(searchFilter);
      if (responseVessel.data) {
        const dataVessel = responseVessel.data.data;
  
        if (dataVessel.length > 0) {
          setVessel(dataVessel); // Lưu toàn bộ thông tin tàu
          // setShipCD(dataVessel[0].shipCD); // Cập nhật shipCD từ tàu đầu tiên
          toast.success(mes("successs"));
  
          if (shipYear) {
            const responseVoys = await getVoys(dataVessel[0].shipCD, shipYear);
            if (responseVoys.data) {
              const dataVoys = responseVoys.data;
              if (dataVoys.length > 0) {
                setVoy(dataVoys[0]);
              } else {
                toast.error(mes("error.undefineData"));
              }
            } else {
              toast.error(mes("error.serverInfor"));
            }
          }
        } else {
          toast.warning(mes("nofind"));
        }
      } else {
        toast.error(mes("error.serverInfor"));
      }
    } catch (error: any) {
      toast.error(error.response?.data || mes("error.uploadData"));
    }
  }, [mes, form]);

  useEffect(() => {
    fetchDataCus();
  }, [form.getFieldValue("shipName"), form.getFieldValue("shipYear"), fetchDataCus]);

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
  };

  return (
    <div className="declareShipAnotherPort-area">
      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "100%" }}>
          <LayoutContent
            layoutType={1}
            content1={
              <>
                <Form
                  form={form}
                  name="validateOnly"
                  layout="vertical"
                  className="antd-form"
                >
                  {(vessel ? [vessel] : [{}]).slice(0, 1).map((item, index) => (
                    <>
                      <Row gutter={[12, 12]} key={index}>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="shipName">
                            <CSelectShipName
                              onSelectShip={handleSelectShip}
                              label={t("shipName")}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="shipCD" >
                            <CInputLabel label={t("shipCode")} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </>
                  ))}
                  {(voy ? [voy] : [{}]).slice(0, 1).map((item, index) => (
                    <>
                      <Row gutter={[12, 12]} key={index}>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="shipYear"
                            initialValue={dayjs().year()} // Set giá trị mặc định là năm hiện tại
                          >
                            <CInputLabel label={t("shipYear")} type="number" />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="shipVoy">
                            <CInputLabel label={t("shipVoy")} />
                          </Form.Item>
                        </Col>


                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="imVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("imVoy"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("imVoy")} />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={9}>
                          <Form.Item
                            name="exVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("exVoy"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("exVoy")} />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={3}>
                          <Form.Item name="otherPort">
                            <CcheckBox
                              onChange={onChange}
                              checked={otherPort === true}
                            >
                              {t("otherPort")}
                            </CcheckBox>
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="oprCD">
                            <CInputLabel label={t("operator")} />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="laneCD">
                            <Cselect
                              label={t("lane")}
                              style={{ width: "100%" }}
                              options={[
                                {
                                  value: "1 ",
                                  label: "HPCL",
                                },
                                {
                                  value: "2",
                                  label: "JSCL",
                                },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <div>
                            <Form.Item name="update">
                              <Button
                                className="btn-query"
                                htmlType="submit"
                                style={{
                                  width: "100%",
                                  padding: "17px",
                                  border: "1px solid #5DC9EF",
                                  borderRadius: "4px",
                                  fontWeight: "bold",
                                  backgroundColor: "white",
                                  color: "#5DC9EF",
                                  whiteSpace: "nowrap",
                                  flexShrink: 0,
                                }}
                                disabled
                              >
                                <GrUpdate size={20} />
                                {t("update")}
                              </Button>
                            </Form.Item>
                          </div>

                          <div style={{ display: "flex", gap: "12px" }}>
                            <div>
                              <Form.Item name="save">
                                <Button
                                  className="btn-query"
                                  htmlType="submit"
                                  style={{
                                    width: "100%",
                                    padding: "17px",
                                    border: "1px solid #D83232",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "white",
                                    color: "#D83232",
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                  }}
                                  disabled
                                >
                                  <TiCancel size={20} />
                                  {t("cancelVoy")}
                                </Button>
                              </Form.Item>
                            </div>
                            <div>
                              <Form.Item name="save">
                                <Button
                                  className="btn-register"
                                  htmlType="submit"
                                  style={{
                                    width: "100%",
                                    padding: "17px",
                                    border: "1px solid #5DC9EF",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "#5DC9EF",
                                    color: "white",
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                  }}
                                >
                                  <FaRegPenToSquare size={20} />
                                  {t("RegisterVoy")}
                                </Button>
                              </Form.Item>
                            </div>
                          </div>
                        </div>
                      </Row>
                    </>
                  ))}
                </Form>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default DeclareShipAnotherPort;
