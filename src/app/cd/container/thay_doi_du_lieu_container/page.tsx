"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
// import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Divider, Form, Row } from "antd";
import { Pagination } from 'antd';
// import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import TextArea from "antd/es/input/TextArea";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";

const ContainerDataChange = () => {
    const t = useTranslations("ContainerDataChange");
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
            <LayoutContent
                layoutType={1}
                content1={
                    <Form
                        form={form}
                        name="validateOnly"
                        layout="vertical"
                        className="antd-form"
                        onValuesChange={handleFormChange}
                    >
                        <section style={{marginBottom: "24px"}}>
                            {/* <div className="filter-container"> */}
                            <Row gutter={24}>
                                <Col span={8}>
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
                                    {/* <Pagination defaultCurrent={1} total={2} /> */}
                                    <div style={{display: "flex", justifyContent: "center"}}>
                                        <div style={{display: "flex"}}>
                                            <div className="changeBtn">
                                                <BiSkipNext size="25" style={{ transform: "rotate(180deg)"}}/>
                                            </div>
                                            <div className="changeBtn">
                                            <FaCaretRight size="20" style={{ transform: "rotate(180deg)"}}/>
                                            </div>
                                        </div>
                                        <div style={{display: "flex"}}>
                                            <div className="changeBtn">
                                            <FaCaretRight size="20"/>
                                            </div>
                                            <div className="changeBtn">
                                                <BiSkipNext size="25"/>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                                <Col span={8}>
                                <div style={{height: "36px", display: "flex", alignItems:"center", marginBottom: "12px"}}>
                                <CcheckBox>{t("changeContainerNum")}</CcheckBox>
                                </div>
                                    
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
                                </Col>
                                <Col span={8}>
                                    <div style={{height: "36px", display: "flex", alignItems:"center", width: "100%", marginBottom: "12px", justifyContent: "space-between"}}>
                                        <CcheckBox className="checkboxField">{t("contrast")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("stuff")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("unStuff")}</CcheckBox>
                                    </div>
                                    <div style={{height: "36px", display: "flex", alignItems:"center", width: "100%", justifyContent: "space-between"}}>
                                        <CcheckBox className="checkboxField">{t("back")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("cancel")}</CcheckBox>
                                        <div></div>
                                        <div></div>
                                    </div>
                                </Col>
                                </Row>
                                
                                
                            {/* </div> */}
                        </section>
                        <section
                        // style={{display: "flex", justifyContent: "space-between", width: "100%"}}
                        >
                            <Row gutter={24}>
                                <Col className="px-3" span={16}>
                                    <Row gutter={25}>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Tên tàu" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Năm" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Chuyến" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Chuyến nhận" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Chuyến xuất" disabled />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Col>
                                <Col span={8} style={{display: "flex", justifyContent: "flex-end"}}>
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
                                        </Col>
                            </Row>
                        </section>

                        <section>
                            <Row gutter={24}>
                                {/* section left 1 */}
                                <Col className="px-3" span={8}>
                                    <Row gutter={25}>

                                        {/* First row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("ctnClass") }]}
                                            >
                                                <CInputLabel label={t("ctnClass")}/>
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("status") }]}
                                            >
                                                <CInputLabel label={t("status")} />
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
                                                <CInputLabel label={t("size")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("fullEmpty") }]}
                                            >
                                                <CInputLabel label={t("fullEmpty")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label={t("operator")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("deliveryMethod") }]}
                                            >
                                                <CInputLabel label={t("deliveryMethod")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("solution") }]}
                                            >
                                                <CInputLabel label={t("solution")} />
                                            </Form.Item>
                                        </Col>

                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("loadingPort") }]}
                                            >
                                                <CInputLabel label={t("loadingPort")}/>
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("dischargePort") }]}
                                            >
                                                <CInputLabel label={t("dischargePort")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("destinationPort") }]}
                                            >
                                                <CInputLabel label={t("destinationPort")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("domesticOrForeign") }]}
                                            >
                                                <CInputLabel label={t("domesticOrForeign")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={12}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("cargo") }]}
                                            >
                                                <CInputLabel label={t("cargo")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={12}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("cargoOwner") }]}
                                            >
                                                <CInputLabel label={t("cargoOwner")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("seal") }]}
                                            >
                                                <CInputLabel label={t("seal")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("seal1") }]}
                                            >
                                                <CInputLabel label={t("seal1")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                                            >
                                                <CInputLabel label={t("seal2")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("transitMode") }]}
                                            >
                                                <CInputLabel label={t("transitMode")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("terminalCode") }]}
                                            >
                                                <CInputLabel label={t("terminalCode")} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("dangerousCode") }]}
                                            >
                                                <CInputLabel label={t("dangerousCode")} />
                                            </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("shipmentMode") }]}
                                                >
                                                    <CInputLabel label={t("shipmentMode")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("enteredYardDate") }]}
                                                >
                                                    <CInputLabel label={t("enteredYardDate")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("exitedYardDate") }]}
                                                >
                                                    <CInputLabel label={t("exitedYardDate")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("orderDate") }]}
                                                >
                                                    <CInputLabel label={t("orderDate")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("expirationDate") }]}
                                                >
                                                    <CInputLabel label={t("expirationDate")} />
                                                </Form.Item>
                                            </Col>
                                        
                                    </Row>
                                </Col>

                                <Col className="px-3" span={8}>
                                    <Row gutter={25}>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + "Bay" }]}
                                                >
                                                    <CInputLabel label="Bay" />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + "Row" }]}
                                                >
                                                    <CInputLabel label="Row" />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + "Tier" }]}
                                                >
                                                    <CInputLabel label="Tier" />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("region") }]}
                                                >
                                                    <CInputLabel label={t("region")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={4} style={{height: "36px", display: "flex", alignItems: "center"}}>
                                                <CcheckBox>VGM</CcheckBox>
                                            </Col>
                                            <Col span={20}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + "GW" }]}
                                                >
                                                    <CInputLabel label="GW" />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("class") }]}
                                                >
                                                    <CInputLabel label={t("class")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("unNo") }]}
                                                >
                                                    <CInputLabel label={t("unNo")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("oogTop") }]}
                                                >
                                                    <CInputLabel label={t("oogTop")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("oogLeft") }]}
                                                >
                                                    <CInputLabel label={t("oogLeft")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("oogRight") }]}
                                                >
                                                    <CInputLabel label={t("oogRight")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("oogBack") }]}
                                                >
                                                    <CInputLabel label={t("oogBack")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("oogFront") }]}
                                                >
                                                    <CInputLabel label={t("oogFront")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("outboundSolution") }]}
                                                >
                                                    <CInputLabel label={t("outboundSolution")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("outboundMethod") }]}
                                                >
                                                    <CInputLabel label={t("outboundMethod")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("ventilation") }]}
                                                >
                                                    <CInputLabel label={t("ventilation")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("ventilationUnit") }]}
                                                >
                                                    <CInputLabel label={t("ventilationUnit")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("ctnCargoNo") }]}
                                                >
                                                    <CInputLabel label={t("ctnCargoNo")} style={{width: "100%"}}/>
                                                </Form.Item>
                                            </Col>
                                    </Row>
                                </Col>

                                <Col className="px-3" span={8}>
                                    <Row gutter={25}>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("deliveryReceivingOrder") }]}
                                                >
                                                    <CInputLabel label={t("deliveryReceivingOrder")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("serviceOrder") }]}
                                                >
                                                    <CInputLabel label={t("serviceOrder")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("liquidationCustomDutiy") }]}
                                                >
                                                    <CInputLabel label={t("liquidationCustomDutiy")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("temperature") }]}
                                                >
                                                    <CInputLabel label={t("temperature")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("bookingNumber") }]}
                                                >
                                                    <CInputLabel label={t("bookingNumber")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("billOfLading") }]}
                                                >
                                                    <CInputLabel label={t("billOfLading")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("shipOnPosition") }]}
                                                >
                                                    <CInputLabel label={t("shipOnPosition")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("shipOnPosition") }]}
                                                >
                                                    <CInputLabel label={t("shipOnPosition")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("shipOnPosition") }]}
                                                >
                                                    <CInputLabel label={t("shipOnPosition")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("shellStatus") }]}
                                                >
                                                    <CInputLabel label={t("shellStatus")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={12}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("manufactureYear") }]}
                                                >
                                                    <CInputLabel label={t("manufactureYear")} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={24}>
                                                <Form.Item
                                                    className="antd-form__item"
                                                    required={false}
                                                    id="weight"
                                                    name="weight"
                                                    rules={[{ required: true, message: t("fillIn") + t("manufactureYear") }]}
                                                >
                                                    <TextArea placeholder={t("manufactureYear")} />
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
                }
            />
        </>
    );
}

export default ContainerDataChange;
