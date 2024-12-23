/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
// import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { Button, Checkbox, Col, Divider, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

import "./index.scss";
import { getCntrDetailsMain } from "@/services/om/api";
import { toast } from "react-toastify";

const ContainerInforQuery = () => {
  const t = useTranslations("ContainerInforQuery");
    const mes = useTranslations("HandleNotion");

  const [form] = Form.useForm();
  // const [isFormValid, setIsFormValid] = useState(false);
  const [container, setContainer] = useState<any[]>([]);
  const [deviceType, setDeviceType] = useState("");
  const [portTransferType, setPortTransferType] = useState("");
  const [vgm, setVGM] = useState(false);
  const [isRepair, setIsRepair] = useState(false);
  const [isCancelLKH, setIsCancelLKH] = useState(false);
  const [terHoldCHK, setTerHoldCHK] = useState(false);

  const mapDeviceType = (value: any) => {
    if (value === "T") {
      return t("truck");
    } else if (value === "B") {
      return t("barge");
    }
    return "";
  };

  const getportTransferType = (cd: any, name: any) => {
    return `${cd}-${name}`.replace(/-{2,}/g, "-");
  };

  const fetchDataCus = async (cntrNo: string) => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên số container
      const searchFilter: any = cntrNo
        ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
        : [];

      if (!cntrNo) {
        toast.error(t("errorEnterShipName"));
        return;
      }

      const res = await getCntrDetailsMain(searchFilter);
      if (res.data && res.data.data) {
        const { data } = res.data;
        if (data.length > 0) {
          const formattedContainer = data.map((ctn: any) => ({
            localSZPT: ctn.localSZPT,
            isoSZTP: ctn.isoSZTP,
            temperature: ctn.temperature,
            cWeight: ctn.cWeight,
            vgm: ctn.vgm,
            sealNo: ctn.sealNo,
            sealNo1: ctn.sealNo1,
            sealNo2: ctn.sealNo2,
            cntrClassCD: ctn.cntrClassCD,
            cmStatus: ctn.cmStatus,
            cBay: ctn.cBay,
            cRow: ctn.cRow,
            cTier: ctn.cTier,
            cargoTypeCD: ctn.cargoTypeCD,
            cmdCD: ctn.cmdCD,
            cjModeCD: ctn.cjModeCD,
            cjModeOutCD: ctn.cjModeOutCD,
            ssOderNo: ctn.ssOderNo,
            isLocal: ctn.isLocal,
            isRepair: ctn.isRepair,
            invNo: ctn.invNo,
            bookingNo: ctn.bookingNo,
            oprCD: ctn.oprCD,
            status: ctn.status,
            unno: ctn.unno,
            class: ctn.class,
            vent: ctn.vent,
            ventUnit: ctn.ventUnit,
            shipCD: ctn.shipCD,
            shipYear: ctn.shipYear,
            shipVoy: ctn.shipVoy,
            imVoy: ctn.imVoy,
            exVoy: ctn.exVoy,
            shipKey: ctn.shipKey,
            cXBay: ctn.cXBay,
            cXRow: ctn.cXRow,
            cXTier: ctn.cXTier,
            etb: ctn.vesselSchedule.etb,
            etd: ctn.vesselSchedule.etd,
            atb: ctn.vesselSchedule.berthDate,
            atd: ctn.vesselSchedule.atd,
            dateIn: ctn.dateIn,
            dateOut: ctn.dateOut,
            dMethodCD: ctn.dMethodCD,
            dMethodOutCD: ctn.dMethodOutCD,
            isTruckBarge: ctn.isTruckBarge,
            truckNo: ctn.truckNo,
            trailerNumber: ctn.trailerNumber,
            bargeCD: ctn.bargeCD,
            bargeYear: ctn.bargeYear,
            bargeCallSeq: ctn.bargeCallSeq,
            note: ctn.note,
            updatedAt: ctn.customer.updatedAt,
            cusName: ctn.customer.cusName,
            blNo: ctn.blNo,
            ageDate: ctn.ageDate,
            specialWarnMsg: ctn.specialWarnMsg,
            transistCD: ctn.transistCD,
            terHoldReason: ctn.terHoldReason,
            pod: ctn.pod,
            portCD: ctn.portCD,
            fPod: ctn.fPod,
            eirNo: ctn.eirNo,
            issueDate: ctn.issueDate,
            expDate: ctn.expDate,
            oogTop: ctn.oogTop,
            oogLeft: ctn.oogLeft,
            oogRight: ctn.oogRight,
            oogBack: ctn.oogBack,
            oogFront: ctn.oogFront,
            cusID: ctn.customer.cusID,
            transitCD: ctn.transitMode.transitCD,
            transitName: ctn.transitMode.transitName,
            isCancelLKH: ctn.isCancelLKH,
            terHoldCHK: ctn.terHoldCHK,
          }));

          setContainer(formattedContainer);
          form.setFieldsValue(formattedContainer[0]); // Chỉ set giá trị đầu tiên nếu có
          setVGM(formattedContainer[0].vgm); 
          setIsRepair(formattedContainer[0].isRepair);
          setIsCancelLKH(formattedContainer[0].isCancelLKH);
          setTerHoldCHK(formattedContainer[0].terHoldCHK);
          
        } else {
          toast.error(mes("undefineCtn"));
        }
      } else {
        toast.error(mes("serverInfor"));
      }
    } catch (error: any) {
      // console.error("Failed to fetch infor:", error);
      toast.error(error.response?.data || "Error fetching container data");
    }
  };

  const [containerNumber, setContainerNumber] = useState<string>("");
  // Cập nhật form với dữ liệu mới khi `container` thay đổi
  useEffect(() => {
    const setFormValues = async () => {
      const currentCntrNo = form.getFieldValue("cntrNo");
      setContainerNumber(currentCntrNo);
      console.log(currentCntrNo);

      if (container.length > 0) {
        form.resetFields();

        await form.setFieldsValue({ ...container[0] });
      }
    };
    setFormValues();
  }, [container]);

  useEffect(() => {
    const currentDeviceType = form.getFieldValue("isTruckBarge");
    setDeviceType(mapDeviceType(currentDeviceType));
  }, [form.getFieldValue("isTruckBarge")]);

  useEffect(() => {
    const transitCD = form.getFieldValue("transitCD");
    const transitName = form.getFieldValue("transitName");
    setPortTransferType(getportTransferType(transitCD, transitName));
  }, [form.getFieldValue("transitCD"), form.getFieldValue("transitName")]);

  // const handleFormChange = () => {
  //   const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
  //   const isTouched = form.isFieldsTouched(true);
  //   setIsFormValid(!hasErrors && isTouched);
  // };

  const onChange: CheckboxProps["onChange"] = (e) => {
    // const isChecked = e.target.checked;
    // setVGM(isChecked ? "true" : "false");
    console.log(`checked = ${e.target.checked ? true : false}`);
  };

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            // onValuesChange={handleFormChange}
          >
            <section className="antd-form__keyShip">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Form.Item
                  className="antd-form__item"
                  required={false}
                  name="cntrNo"
                  rules={[{ required: true, message: t("errorEnterShipName") }]}
                >
                  <CInputLabel
                    defaultValue={containerNumber}
                    label={t("ctnNo")}
                    value="cntrNo"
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
                    opacity: "0.3 : 1",
                  }}
                  onClick={() => {
                    const containerNo = form.getFieldValue("cntrNo");
                    if (containerNo) {
                      fetchDataCus(containerNo);
                    } else {
                      toast.error("Vui lòng nhập số container");
                    }
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} />
                  {t("query")}
                </Button>
              </div>
            </section>
            <section>
              {(container.length > 0 ? container.slice(0, 1) : [{}]).map(
                (item, index) => (
                  <>
                    <Row gutter={24} key={index}>
                      {/* section left 1 */}
                      <Col className="px-3" span={8}>
                        <Divider
                          style={{ borderColor: "#808080" }}
                          orientation="left"
                          orientationMargin="0"
                        >
                          {t("ctnInformation")}
                        </Divider>
                        <Row gutter={25}>
                          <div style={{ display: "flex" }}>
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
                                <CInputLabel
                                  label={t("internalCode")}
                                  disabled
                                />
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
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="temperature"
                                name="temperature"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("temperature"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("temperature")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                          </div>
                          <Col span={19}>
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
                            >
                              <CInputLabel label={t("weight")} disabled />
                            </Form.Item>
                          </Col>
                          <Col
                            span={3}
                            style={{
                              display: "flex",
                              justifyContent: "center",
                            }}
                          >
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="vgm"
                              name="vgm"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("weight"),
                                },
                              ]}
                            >
                              <Checkbox
                                onChange={onChange}
                                disabled
                                checked={vgm === true}
                              >
                                VGM
                              </Checkbox>
                            </Form.Item>
                          </Col>

                          <div style={{ display: "flex" }}>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="sealNo"
                                name="sealNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("seal"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("seal")} disabled />
                              </Form.Item>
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
                                    message: t("fillIn") + t("seal1"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("seal1")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="sealNo2"
                                name="sealNo2"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("seal2"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("seal2")} disabled />
                              </Form.Item>
                            </Col>
                          </div>

                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cntrClassCD"
                              name="cntrClassCD"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("ctnClass"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("ctnClass")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cmStatus"
                              name="cmStatus"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("ctnStatus"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("ctnStatus")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id={"cBay" + "-" + "cRow" + "-" + "cTier"}
                              name={"cBay" + "-" + "cRow" + "-" + "cTier"}
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("yardPosition"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("yardPosition")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cargoTypeCD"
                              name="cargoTypeCD"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("cargoType"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("cargoType")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cmdCD"
                              name="cmdCD"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("cargo"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("cargo")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cjModeCD"
                              name="cjModeCD"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("inboundPlan"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("inboundPlan")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="cjModeOutCD"
                              name="cjModeOutCD"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("outboundPlan"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("outboundPlan")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id={"ssOderNo" + ":" + "cjModeCD"}
                              name="ssOderNo"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("service"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("service")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="isLocal"
                              name="isLocal"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("domesticOrForeign"),
                                },
                              ]}
                            >
                              <CInputLabel
                                label={t("domesticOrForeign")}
                                disabled
                              />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="invNo"
                              name="invNo"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("declarationNum"),
                                },
                              ]}
                            >
                              <CInputLabel
                                label={t("declarationNum")}
                                disabled
                              />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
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
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="status"
                              name="status"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("full/empty"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("full/empty")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="unno"
                              name="unno"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("unno"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("unno")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="class"
                              name="class"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("class"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("class")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="vent"
                              name="vent"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("ventilation"),
                                },
                              ]}
                            >
                              <CInputLabel label={t("ventilation")} disabled />
                            </Form.Item>
                          </Col>
                          <Col span={24}>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="ventUnit"
                              name="ventUnit"
                              rules={[
                                {
                                  required: true,
                                  message: t("fillIn") + t("ventilationUnit"),
                                },
                              ]}
                            >
                              <CInputLabel
                                label={t("ventilationUnit")}
                                disabled
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Col>

                      {/* section right 1 */}

                      <Col className="px-3" span={16}>
                        <div>
                          <Divider
                            style={{ borderColor: "#808080" }}
                            orientation="left"
                            orientationMargin="0"
                          >
                            {t("shipInformation")}
                          </Divider>
                          <Row gutter={25}>
                            <Col span={8}>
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
                            <Col span={8}>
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
                            <Col span={8}>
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

                            <Col span={12}>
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
                                <CInputLabel
                                  label={t("importVoyage")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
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
                                <CInputLabel
                                  label={t("exportVoyage")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="shipKey"
                                name="shipKey"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("shipName"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("shipName")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id={"cXBay" + "-" + "cXRow" + "-" + "cXTier"}
                                name={"cXBay" + "-" + "cXRow" + "-" + "cXTier"}
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("shipPosition"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("shipPosition")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="etb"
                                name="etb"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + "ETB",
                                  },
                                ]}
                              >
                                <CInputLabel label="ETB" disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="etd"
                                name="etd"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + "ETD",
                                  },
                                ]}
                              >
                                <CInputLabel label="ETD" disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="atb"
                                name="atb"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + "ATB",
                                  },
                                ]}
                              >
                                <CInputLabel label="ATB" disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="atd"
                                name="atd"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + "ATD",
                                  },
                                ]}
                              >
                                <CInputLabel label="ATD" disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="dateIn"
                                name="dateIn"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("enteredYardDate"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("enteredYardDate")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="dateOut"
                                name="dateOut"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("exitedYardDate"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("exitedYardDate")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="isTruckBarge"
                                name={deviceType}
                                initialValue={deviceType}
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("receivingDevice"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("receivingDevice")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="isTruckBarge"
                                name={deviceType}
                                initialValue={deviceType}
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("deliveryDevice"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("deliveryDevice")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="truckNo"
                                name="truckNo"
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("transportVehicle"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("transportVehicle")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="trailerNumber"
                                name="trailerNumber"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("romoocNum"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("romoocNum")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={24}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="dMethodCD"
                                name="dMethodCD"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("deliveryMethod"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("deliveryMethod")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="bargeCD"
                                name="bargeCD"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("salan"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("salan")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="bargeYear"
                                name="bargeYear"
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
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="bargeCallSeq"
                                name="bargeCallSeq"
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
                            <Col span={24}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="note"
                                name="note"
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
                                  disabled
                                  style={{ color: "#999", fontSize: "16px" }}
                                />
                              </Form.Item>
                            </Col>
                          </Row>

                          <Divider
                            style={{ borderColor: "#808080" }}
                            orientation="left"
                            orientationMargin="0"
                          >
                            {t("otherRelatedInfor")}
                          </Divider>
                          <Row gutter={25}>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="updatedAt"
                                name="updatedAt"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("updateTime"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("updateTime")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="cusName"
                                name="cusName"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("updateUser"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("updateUser")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="bookingNo"
                                name="bookingNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("bookingNo"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("bookingNo")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="blNo"
                                name="blNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("billOfLading"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("billOfLading")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="cTLHQ"
                                name="cTLHQ"
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("liquidationCustomDutiy"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("liquidationCustomDutiy")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="pod"
                                name="pod"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("loadingPort"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("loadingPort")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="portCD"
                                name="portCD"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("dischargePort"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("dischargePort")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="fPod"
                                name="fPod"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("destinationPort"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("destinationPort")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="eirNo"
                                name="eirNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("receivingOrder"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("receivingOrder")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="eirNo"
                                name="eirNo"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("deliveryOrder"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("deliveryOrder")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="issueDate"
                                name="issueDate"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("orderDate"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("orderDate")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="expDate"
                                name="expDate"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("expirationOrder"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("expirationOrder")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <div
                              style={{
                                width: "100%",
                                display: "flex",
                                justifyContent: "space-bet",
                              }}
                            >
                              <Col>
                                <Form.Item
                                  className="antd-form__item"
                                  required={false}
                                  id="oogTop"
                                  name="oogTop"
                                  rules={[
                                    {
                                      required: true,
                                      message: t("fillIn") + "OOG Top",
                                    },
                                  ]}
                                >
                                  <CInputLabel label="OOG Top" disabled />
                                </Form.Item>
                              </Col>
                              <Col>
                                <Form.Item
                                  className="antd-form__item"
                                  required={false}
                                  id="oogLeft"
                                  name="oogLeft"
                                  rules={[
                                    {
                                      required: true,
                                      message: t("fillIn") + "OOG Left",
                                    },
                                  ]}
                                >
                                  <CInputLabel label="OOG Left" disabled />
                                </Form.Item>
                              </Col>
                              <Col>
                                <Form.Item
                                  className="antd-form__item"
                                  required={false}
                                  id="oogRight"
                                  name="oogRight"
                                  rules={[
                                    {
                                      required: true,
                                      message: t("fillIn") + "OOG Right",
                                    },
                                  ]}
                                >
                                  <CInputLabel label="OOG Right" disabled />
                                </Form.Item>
                              </Col>
                              <Col>
                                <Form.Item
                                  className="antd-form__item"
                                  required={false}
                                  id="oogBack"
                                  name="oogBack"
                                  rules={[
                                    {
                                      required: true,
                                      message: t("fillIn") + "OOG Back",
                                    },
                                  ]}
                                >
                                  <CInputLabel label="OOG Back" disabled />
                                </Form.Item>
                              </Col>
                              <Col>
                                <Form.Item
                                  className="antd-form__item"
                                  required={false}
                                  id="oogFront"
                                  name="oogFront"
                                  rules={[
                                    {
                                      required: true,
                                      message: t("fillIn") + "OOG Front",
                                    },
                                  ]}
                                >
                                  <CInputLabel label="OOG Front" disabled />
                                </Form.Item>
                              </Col>
                            </div>
                            <Col span={24}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="status"
                                name="status"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("status"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("orderDate")} disabled />
                              </Form.Item>
                            </Col>
                            <div
                              style={{
                                width: "100%",
                                display: "flex",
                                justifyContent: "space-around",
                                alignItems: "center",
                                marginBottom: "21px",
                              }}
                            >
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="isRepair"
                                name="isRepair"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("weight"),
                                  },
                                ]}
                              >
                                <Checkbox 
                                  onChange={onChange} 
                                  checked={isRepair === true}
                                  disabled>
                                  {t("reconcile")}
                                </Checkbox>
                              </Form.Item>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="isCancelLKH"
                                name="isCancelLKH"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("weight"),
                                  },
                                ]}
                              >
                                <Checkbox 
                                  onChange={onChange} 
                                  checked={isCancelLKH === true}
                                  disabled>
                                  {t("cancel")}
                                </Checkbox>
                              </Form.Item>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="terHoldCHK"
                                name="terHoldCHK"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("weight"),
                                  },
                                ]}
                              >
                                <Checkbox 
                                  onChange={onChange} 
                                  checked={terHoldCHK === true}
                                  disabled>
                                  {t("holdAtPort")}
                                </Checkbox>
                              </Form.Item>
                              {/* <Checkbox onChange={onChange} disabled>{t("reconcile")}</Checkbox>
                              <Checkbox onChange={onChange} disabled>{t("cancel")}</Checkbox>
                              <Checkbox onChange={onChange} disabled>{t("holdAtPort")}</Checkbox> */}
                            </div>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="cusID"
                                name="cusID"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("cargoOwner"),
                                  },
                                ]}
                              >
                                <CInputLabel label={t("cargoOwner")} disabled />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id={portTransferType}
                                name={portTransferType}
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("portTransferType"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("portTransferType")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="terHoldReason"
                                name="terHoldReason"
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("reasonHoldingCtn"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("reasonHoldingCtn")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="ssOderNo"
                                name="ssOderNo"
                                rules={[
                                  {
                                    required: true,
                                    message:
                                      t("fillIn") + t("withdrawalOrderNum"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("withdrawalOrderNum")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="ageDate"
                                name="ageDate"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("manufactureYear"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("manufactureYear")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="transistCD"
                                name="transistCD"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("transferPort"),
                                  },
                                ]}
                              >
                                <CInputLabel
                                  label={t("transferPort")}
                                  disabled
                                />
                              </Form.Item>
                            </Col>
                            <Col span={24}>
                              <Form.Item
                                className="antd-form__item"
                                required={false}
                                id="specialWarnMsg"
                                name="specialWarnMsg"
                                rules={[
                                  {
                                    required: true,
                                    message: t("fillIn") + t("internalNote"),
                                  },
                                ]}
                              >
                                <TextArea
                                  rows={4}
                                  placeholder={t("internalNote")}
                                  disabled
                                  style={{ color: "#999", fontSize: "16px" }}
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </div>
                      </Col>
                    </Row>
                  </>
                )
              )}
            </section>

            {/* <div className="antd-form__save">
              <Button
                onClick={() => {
                  form.submit();
                }}
                disabled={!isFormValid}
              >
                <span>
                  <SaveOutlined />
                </span>
                Lưu
              </Button>
            </div> */}
          </Form>
        }
      />
    </>
  );
};

export default ContainerInforQuery;
