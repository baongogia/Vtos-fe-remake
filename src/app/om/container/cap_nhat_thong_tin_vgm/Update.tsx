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

const UpdateVGMInfor = () => {
    const t = useTranslations("UpdateVGMInfor");
    const [form] = Form.useForm();
    const [isFormValid, setIsFormValid] = useState(false);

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
                            id="containerNo"
                            // label="Tên tàu"
                            name="containerNo"
                            rules={[{ required: true, message: t("errorEnterCtnNo") }]}
                        >
                            <CInputLabel label="Số Container" />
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
                        >
                            <AiOutlineLoading3Quarters size={20} /> Truy vấn
                        </Button>
                    </div>
                </section>
                <section>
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
                                        id="operator"
                                        name="operator"
                                        rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                    >
                                        <CInputLabel label={t("operator")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="internalCode"
                                        name="internalCode"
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
                                            id="ship"
                                            name="ship"
                                            rules={[{ required: true, message: t("fillIn") + t("ship") }]}
                                        >
                                            <CInputLabel label={t("ship")} disabled />
                                        </Form.Item>
                                    </Col>
                                    <Col>
                                        <Form.Item
                                            className="antd-form__item"
                                            required={false}
                                            id="year"
                                            name="year"
                                            rules={[{ required: true, message: t("fillIn") + t("year") }]}
                                        >
                                            <CInputLabel label={t("year")} disabled />
                                        </Form.Item>
                                    </Col>
                                    <Col>
                                        <Form.Item
                                            className="antd-form__item"
                                            required={false}
                                            id="voyage"
                                            name="voyage"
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
                                        id="direction"
                                        name="direction"
                                        rules={[{ required: true, message: t("fillIn") + t("direction") }]}
                                    >
                                        <CInputLabel label={t("direction")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="size"
                                        name="size"
                                        rules={[{ required: true, message: t("fillIn") + t("size") }]}
                                    >
                                        <CInputLabel label={t("size")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="importVoyage"
                                        name="importVoyage"
                                        rules={[{ required: true, message: t("fillIn") + t("importVoyage") }]}
                                    >
                                        <CInputLabel label={t("importVoyage")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={4}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="exportVoyage"
                                        name="exportVoyage"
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
                                        id="status"
                                        name="status"
                                        rules={[{ required: true, message: t("fillIn") + t("status") }]}
                                    >
                                        <CInputLabel label={t("status")} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item
                                        className="antd-form__item"
                                        required={false}
                                        id="sealNum"
                                        name="sealNum"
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
                                            id="weight"
                                            name="weight"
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
                                        id="sealNum1"
                                        name="sealNum1"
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
                                        id="weight"
                                        name="weight"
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
