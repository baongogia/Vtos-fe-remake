/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Divider, Form, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoVermassInfoCommand } from "@/model/om/container/vermassInfoCommand";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import {
  getCntrDetails,
  getVermassInfo,
  updateVermassInfo,
} from "@/services/om/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import TextArea from "antd/es/input/TextArea";
import { toast } from "react-toastify";
import moment from "moment";
// import dayjs from "dayjs";
// import "./index.scss";

const UpdateVGMInfor = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UpdateVGMInfor");
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  const [container, setContainer] = useState<dtoCntrDetails[]>([]);
  const [vermass, setVermass] = useState<dtoVermassInfoCommand[]>([]);
  const [vermassID, setVermassID] = useState("");
  const [vgm, setVGM] = useState(false);

  const fetchDataCus = async (cntrNo: string) => {
    try {
      const searchFilter: any = cntrNo
        ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
        : [];

      if (!cntrNo) {
        toast.error(t("error.enterCtnNo"));
        return;
      }
      const responseContainer = await getCntrDetails(searchFilter);
      if (responseContainer.data.data.data) {
        const data = responseContainer.data.data.data;
        if (data.length > 0) {
          const formattedContainer = data
            .filter((ctn: any) => ctn.cmStatus === "S")
            .map((ctn: any) => ({
              cntrNo: ctn.cntrNo,
              localSZPT: ctn.localSZPT,
              isoSZTP: ctn.isoSZTP,
              cWeight: ctn.cWeight,
              vgm: ctn.vgm,
              sealNo: ctn.sealNo,
              sealNo1: ctn.sealNo1,
              cntrClassCD: ctn.cntrClassCD,
              cmStatus: ctn.cmStatus,
              oprCD: ctn.oprCD,
              shipKey: ctn.shipKey,
              shipCD: ctn.shipCD,
              shipYear: ctn.shipYear,
              shipVoy: ctn.shipVoy,
              imVoy: ctn.imVoy,
              exVoy: ctn.exVoy,
              etb: ctn.vesselSchedule.etb
                ? moment(ctn.vesselSchedule.etb)
                : null,
              etd: ctn.vesselSchedule.etd
                ? moment(ctn.vesselSchedule.etd)
                : null,
              atw: ctn.vesselSchedule.atw
                ? moment(ctn.vesselSchedule.atw)
                : null,
              atc: ctn.vesselSchedule.atc
                ? moment(ctn.vesselSchedule.atc)
                : null,
            }));

          const containerNumbers = formattedContainer.map(
            (ctn: any) => ctn.cntrNo
          );

          const shipKey = formattedContainer.map((ctn: any) => ctn.shipKey);

          const cntrClass = formattedContainer.map(
            (ctn: any) => ctn.cntrClassCD
          );

          const responseVermass = await getVermassInfo([
            {
              key: "cntrNo",
              type: FilterOperationType.InStrings,
              value: containerNumbers,
            },
            {
              key: "shipKey",
              type: FilterOperationType.InStrings,
              value: shipKey,
            },
            {
              key: "cntrClass",
              type: FilterOperationType.InStrings,
              value: cntrClass,
            },
          ]);

          console.log(containerNumbers);
          console.log(shipKey);
          console.log(cntrClass);

          const { data: vermassData } = responseVermass.data;

          const formattedVermass = vermassData.map((vermass: any) => ({
            ...vermass,
            weighDate: vermass.weighDate ? moment(vermass.weighDate) : null,
          }));
          const vermassID = formattedVermass.map((vermass: any) => vermass.id);

          setContainer(formattedContainer);
          form.setFieldsValue(formattedContainer[0]);
          setVermass(formattedVermass);
          setVermassID(vermassID);
          setVGM(formattedContainer[0].vgm);
        } else {
          toast.error(mes("error.undefineCtn"));
        }
      } else {
        toast.error(mes("error.serverInfor"));
      }
    } catch (error: any) {
      toast.error(error.response?.data || mes("error.uploadData"));
    }
  };

  const [containerNumber, setContainerNumber] = useState<string>("");
  // Cập nhật form với dữ liệu mới khi `container` thay đổi
  useEffect(() => {
    const setFormValues = async () => {
      const currentCntrNo = form.getFieldValue("cntrNo");
      setContainerNumber(currentCntrNo);
      console.log(currentCntrNo);

      if (container.length > 0 || vermass.length > 0) {
        form.resetFields();

        const combinedValues = {
          ...container[0],
          ...vermass[0],
        };

        await form.setFieldsValue(combinedValues);
      }
    };
    setFormValues();
  }, [container, vermass, form]);

  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(true);
    setIsFormValid(!hasErrors && isTouched);
  };

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
    setVGM(e.target.checked); // Cập nhật trạng thái vgm
  };

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      const vermassId = vermassID; // Adjust based on your ID source

      if (vermassId) {
        await updateVermassInfo(vermassId, {
          ...formData,
          cntrNo: formData.cntrNo,
          refNo: formData.refNo,
          staffCD: formData.staffCD,
          companyName: formData.companyName,
          weighDate: formData.weighDate,
          weighMethod: formData.weighMethod,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          remark: formData.remark,
        });

        await 
        toast.success(mes("success.updateInfor"));
      } else {
        toast.error(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  return (
    <>
      <Form
        form={form}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
        onValuesChange={handleFormChange}
      >
        <section className="antd-form__keyShip">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Form.Item
              className="antd-form__item"
              required={false}
              id="cntrNo"
              name="cntrNo"
              rules={[{ required: true, message: mes("error.enterCtnNo") }]}
            >
              <CInputLabel
                label={t("ctnNo")}
                value="cntrNo"
                defaultValue={containerNumber}
              />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "18px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
              }}
              onClick={() => {
                const containerNo = form.getFieldValue("cntrNo");
                if (containerNo) {
                  fetchDataCus(containerNo);
                } else {
                  toast.error(mes("error.enterCtnNo"));
                }
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
          </div>
        </section>

        {/* Fields section */}
        <section>
          {(container.length > 0 ? container.slice(0, 1) : [{}]).map(
            (item, index) => (
              <>
                <Row gutter={24} key={index}>
                  <Col className="px-3" span={24}>
                    <Divider
                      style={{ borderColor: "#808080" }}
                      orientation="left"
                      orientationMargin="0"
                    >
                      {t("ctnInfor")}
                    </Divider>
                    <Row gutter={25}>
                      {/* First row */}
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="oprCD"
                          name="oprCD"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("operator"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("operator")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="localSZPT"
                          name="localSZPT"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("internalCode"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("internalCode")} disabled />
                        </Form.Item>
                      </Col>
                      <Col
                        span={8}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "0px",
                        }}
                      >
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipCD"
                            name="shipCD"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("ship"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("ship")} disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipYear"
                            name="shipYear"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("year"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("year")} disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipVoy"
                            name="shipVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("voyage"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("voyage")} disabled />
                          </Form.Item>
                        </Col>
                      </Col>

                      {/* Second row */}
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cntrClassCD"
                          name="cntrClassCD"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("direction"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("direction")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="isoSZTP"
                          name="isoSZTP"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("size"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("size")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="imVoy"
                          name="imVoy"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("importVoyage"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("importVoyage")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="exVoy"
                          name="exVoy"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("exportVoyage"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("exportVoyage")} disabled />
                        </Form.Item>
                      </Col>

                      {/* Third row */}
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmStatus"
                          name="cmStatus"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("status"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("status")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="sealNo"
                          name="sealNo"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("sealNum"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("sealNum")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="etb"
                          name="etb"
                          rules={[
                            { required: true, message: t("fillIn") + "ETB" },
                          ]}
                        >
                          <CdatePicker
                            label="ETB"
                            // showTime
                            format="YYYY-MM-DD HH:mm:ss"
                            // defaultValue={dayjs()}
                            style={{ width: "100%", height: "36px" }}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="etd"
                          name="etd"
                          rules={[
                            { required: true, message: t("fillIn") + "ETD" },
                          ]}
                        >
                          <CdatePicker
                            label="ETD"
                            // showTime
                            format="YYYY-MM-DD HH:mm:ss"
                            // defaultValue={dayjs()}
                            style={{ width: "100%", height: "36px" }}
                            disabled
                          />
                        </Form.Item>
                      </Col>

                      {/* Four row */}
                      <Col
                        span={8}
                        style={{ display: "flex", alignItems: "center" }}
                      >
                        <Col
                          style={{
                            display: "flex",
                            alignItems: "center",
                            width: "80%",
                            padding: "0px",
                          }}
                        >
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="cWeight"
                            name="cWeight"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("weight"),
                              },
                            ]}
                            style={{ width: "100%" }}
                          >
                            <CInputLabel
                              label={t("weight")}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={2}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="vgm"
                            name="vgm"
                            rules={[
                              {
                                required: false,
                                // message: t("fillIn") + t("weight"),
                              },
                            ]}
                            style={{ width: "100%" }}
                          >
                            <CcheckBox
                              onChange={onChange}
                              checked={vgm}
                            >
                              VGM
                            </CcheckBox>
                          </Form.Item>
                          {/* </div> */}
                        </Col>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="sealNo1"
                          name="sealNo1"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("sealNum1"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("sealNum1")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="atw"
                          name="atw"
                          rules={[
                            { required: true, message: t("fillIn") + "ATW" },
                          ]}
                        >
                          <CdatePicker
                            label="ATW"
                            // showTime
                            format="YYYY-MM-DD HH:mm:ss"
                            // defaultValue={dayjs()}
                            style={{ width: "100%", height: "36px" }}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="atc"
                          name="atc"
                          rules={[
                            { required: true, message: t("fillIn") + "ATC" },
                          ]}
                        >
                          <CdatePicker
                            label="ATC"
                            // showTime
                            format="YYYY-MM-DD HH:mm:ss"
                            // defaultValue={dayjs()}
                            style={{ width: "100%", height: "36px" }}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Col>

                  <Col className="px-3" span={24}>
                    <Divider
                      style={{ borderColor: "#808080" }}
                      orientation="left"
                      orientationMargin="0"
                    >
                      {t("cargoWeightInfor")}
                    </Divider>
                    {(vermass.length > 0 ? vermass : [{}]).map(
                      (item, index) => (
                        <>
                          <Row gutter={25} key={index}>
                            {/* First row */}
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="refNo"
                                name="refNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("documentNum"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("documentNum")} />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="staffCD"
                                name="staffCD"
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("weighingOperator"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("weighingOperator")} />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="companyName"
                                name="companyName"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("company"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("company")} />
                              </Form.Item>
                            </Col>

                            {/* Second row */}
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="weighDate"
                                name="weighDate"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("documentDate"),
                                  },
                                ]}
                              >
                                <CdatePicker
                                  //  value={null}
                                  format="YYYY-MM-DD HH:mm:ss"
                                  placeholder={t("documentDate")}
                                  style={{
                                    width: "100%",
                                    height: "36px",
                                    borderRadius: 8,
                                  }}
                                />
                              </Form.Item>
                            </Col>

                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="weighMethod"
                                name="weighMethod"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("method"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("method")} />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="address"
                                name="address"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("address"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("address")} />
                              </Form.Item>
                            </Col>
                            <Col span={8}></Col>
                            <Col span={8}></Col>
                            <Col span={4}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="city"
                                name="city"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("city"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("city")} />
                              </Form.Item>
                            </Col>
                            <Col span={4}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="country"
                                name="country"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("nation"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("nation")} />
                              </Form.Item>
                            </Col>

                            {/* Third row */}
                            <Col span={24}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="remark"
                                name="remark"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("note"),
                                  },
                                ]}
                              >
                                <TextArea
                                  rows={4}
                                  placeholder={t("note")}
                                  style={{ color: "#999", fontSize: "16px" }}
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </>
                      )
                    )}
                  </Col>
                </Row>
              </>
            )
          )}
        </section>

        <div className="antd-form__save">
          <Button
            // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
            onClick={handleSave}
            htmlType="submit"
            disabled={!isFormValid}
          >
            <span>
              <SaveOutlined />
            </span>
            Lưu
          </Button>
        </div>
      </Form>
    </>
  );
};

export default UpdateVGMInfor;
