/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
// import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Divider, Form, Row } from "antd";
// import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
// import "./index.scss";
import TextArea from "antd/es/input/TextArea";
import { toast } from "react-toastify";
import { getCntrDetails } from "@/services/om/api";

const UpdateVGMInfor = () => {
    const t = useTranslations("UpdateVGMInfor");
    const [form] = Form.useForm();
    const [isFormValid, setIsFormValid] = useState(false);
    const [container, setContainer] = useState<any[]>([]);

    const fetchDataCus = async (cntrNo: string) => {
        try {
          // Tạo bộ lọc tìm kiếm dựa trên số container
          const searchFilter: any = cntrNo
            ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
            : [];
    
          if (!cntrNo) {
            toast.error("Vui lòng nhập số container");
            return;
          }
    
          const responseContainer = await getCntrDetails(searchFilter);
          if (responseContainer.data && responseContainer.data.data) {
            const { data } = responseContainer.data;
            if (data.length > 0) {
              const formattedContainer = data.map((ctn: any) => ({
                localSZPT: ctn.localSZPT, 
                isoSZTP: ctn.isoSZTP, 
                cWeight: ctn.cWeight, 
                vgm: ctn.vgm,
                sealNo: ctn.sealNo, 
                sealNo1: ctn.sealNo1, 
                cntrClassCD: ctn.cntrClassCD, 
                cmStatus: ctn.cmStatus, 
                oprCD: ctn.oprCD,  
                shipCD: ctn.shipCD, 
                shipYear: ctn.shipYear, 
                shipVoy: ctn.shipVoy, 
                imVoy: ctn.imVoy, 
                exVoy: ctn.exVoy, 
                etb: ctn.vesselSchedule.etb, 
                etd: ctn.vesselSchedule.etd, 
                atw: ctn.vesselSchedule.atw, 
                atc: ctn.vesselSchedule.atc, 
              }));
    
              setContainer(formattedContainer);
              form.setFieldsValue(formattedContainer[0]); // Chỉ set giá trị đầu tiên nếu có
            } else {
              toast.error("Không tìm thấy thông tin container");
            }
          } else {
            toast.error("Lỗi khi lấy dữ liệu từ server");
          }
    
        } catch (error: any) {
          // console.error("Failed to fetch infor:", error);
          toast.error(error.response?.data || "Error fetching container data");
        }
      };

    const handleFormChange = () => {
        const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
        const isTouched = form.isFieldsTouched(true);
        setIsFormValid(!hasErrors && isTouched);
    };

    const onChange: CheckboxProps['onChange'] = (e) => {
        console.log(`checked = ${e.target.checked}`);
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
                            rules={[{ required: true, message: t("errorEnterCtnNo") }]}
                        >
                            <CInputLabel label="Số Container" value="cntrNo" />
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
                            <AiOutlineLoading3Quarters size={20} /> {t("query")}
                        </Button>
                    </div>
                </section>
                <section>
                {container
                .slice(0, 4)
                .map(() => (
                  <>
                    <Row gutter={24}>
                        {/* section left 1 */}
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
                                        id="container.oprCD"
                                        name="container.oprCD"
                                        rules={[{ required: true, message: t("fillIn") + t("operator") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("internalCode") }]}
                                    >
                                        <CInputLabel label={t("internalCode")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={8} style={{ display: "flex", justifyContent: "space-between", padding: "0px" }}>
                                    <Col>
                                        <Form.Item
                                            className="antd-form__item"
                                            required={false}
                                            id="shipCD"
                                            name="shipCD"
                                            rules={[{ required: true, message: t("fillIn") + t("ship") }]}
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
                                            rules={[{ required: true, message: t("fillIn") + t("year") }]}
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
                                            rules={[{ required: true, message: t("fillIn") + t("voyage") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("direction") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("size") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("importVoyage") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("exportVoyage") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("status") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("sealNum") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + "ETB" }]}
                                    >
                                        <CInputLabel label="ETB" disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="etd"
                                        name="etd"
                                        rules={[{ required: true, message: t("fillIn") + "ETD" }]}
                                    >
                                        <CInputLabel label="ETD" disabled />
                                    </Form.Item>
                                </Col>


                                {/* Four row */}
                                <Col span={8} style={{ display: "flex", alignItems: "center" }}>
                                    <Col style={{ display: "flex", alignItems: "center", width: "80%", padding: "0px" }}>
                                        <Form.Item
                                            className="antd-form__item"
                                            required={false}
                                            id="vgm"
                                            name="vgm"
                                            rules={[{ required: true, message: t("fillIn") + t("weight") }]}
                                            style={{ width: "100%" }}
                                        >
                                            <CInputLabel label={t("weight")} style={{ width: "100%" }} />
                                        </Form.Item>
                                    </Col>
                                    <Col span={2}>
                                        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", width: "10%" }}>
                                            <CcheckBox onChange={onChange}>VGM</CcheckBox>
                                        </div>
                                    </Col>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="sealNo1"
                                        name="sealNo1"
                                        rules={[{ required: true, message: t("fillIn") + t("sealNum1") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + "ATW" }]}
                                    >
                                        <CInputLabel label="ATW" disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="atc"
                                        name="atc"
                                        rules={[{ required: true, message: t("fillIn") + "ATC" }]}
                                    >
                                        <CInputLabel label="ATC" disabled />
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
                            <Row gutter={25}>

                                {/* First row */}
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="documentNum"
                                        name="documentNum"
                                        rules={[{ required: true, message: t("fillIn") + t("documentNum") }]}
                                    >
                                        <CInputLabel label={t("documentNum")} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="weighingOperator"
                                        name="weighingOperator"
                                        rules={[{ required: true, message: t("fillIn") + t("weighingOperator") }]}
                                    >
                                        <CInputLabel label={t("weighingOperator")} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="company"
                                        name="company"
                                        rules={[{ required: true, message: t("fillIn") + t("company") }]}
                                    >
                                        <CInputLabel label={t("company")} />
                                    </Form.Item>
                                </Col>

                                {/* Second row */}
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="documentDate"
                                        name="documentDate"
                                        rules={[{ required: true, message: t("fillIn") + t("documentDate") }]}
                                    >
                                        <CdatePicker placeholder={t("documentDate")} style={{ width: '100%', height: "36px", borderRadius: 8 }} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="method"
                                        name="method"
                                        rules={[{ required: true, message: t("fillIn") + t("method") }]}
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
                                        rules={[{ required: true, message: t("fillIn") + t("address") }]}
                                    >
                                        <CInputLabel label={t("address")} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>

                                </Col>
                                <Col span={8}>

                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="cWeight"
                                        name="cWeight"
                                        rules={[{ required: true, message: t("fillIn") + t("city") }]}
                                    >
                                        <CInputLabel label={t("city")} />
                                    </Form.Item>
                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="weight"
                                        name="weight"
                                        rules={[{ required: true, message: t("fillIn") + t("nation") }]}
                                    >
                                        <CInputLabel label={t("nation")} />
                                    </Form.Item>
                                </Col>


                                {/* Third row */}
                                <Col span={24}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="weight"
                                        name="weight"
                                        rules={[{ required: true, message: t("fillIn") + t("note") }]}
                                    >
                                        <TextArea rows={4} placeholder={t("note")} style={{ color: "#999", fontSize: "16px" }} />
                                    </Form.Item>
                                </Col>


                            </Row>
                        </Col>
                    </Row>
                    </>
                ))}
                </section>

                <div className="antd-form__save">
                    <Button
                        // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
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
                </div>
            </Form>
        </>
    );
}

export default UpdateVGMInfor;
