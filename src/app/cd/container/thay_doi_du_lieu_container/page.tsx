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
                        <section>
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
                                    <Pagination defaultCurrent={1} total={2} />
                                </Col>
                                <Col span={8}>
                                    <CcheckBox>{t("changeContainerNum")}</CcheckBox>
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
                                    <div style={{display: "flex", width: "100%"}}>
                                        <CcheckBox className="checkboxField">{t("contrast")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("stuff")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("unStuff")}</CcheckBox>
                                    </div>
                                    <div style={{display: "flex", width: "100%"}}>
                                        <CcheckBox className="checkboxField">{t("back")}</CcheckBox>
                                        <CcheckBox className="checkboxField">{t("cancel")}</CcheckBox>
                                    </div>
                                </Col>
                                </Row>
                                
                                
                            {/* </div> */}
                        </section>
                        <section
                        style={{display: "flex", justifyContent: "space-between", width: "100%"}}
                        >
                            <Row gutter={24}>
                                {/* section left 1 */}
                                <Col className="px-3" span={16}>
                                    <Row gutter={25}>
                                        <Col span={5}>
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
                                        <Col span={5}>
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
                                        <Col span={5}>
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
                                        <Col span={5}>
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
                                        <Col span={5}>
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
                                        
                                        <Col span={8}>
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
                                                rules={[{ required: true, message: t("fillIn") + t("operator") }]}
                                            >
                                                <CInputLabel label="Hướng Container" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("internalCode") }]}
                                            >
                                                <CInputLabel label="Trạng thái" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("internalCode") }]}
                                            >
                                                <CInputLabel label="Kích cỡ" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={24}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("class") }]}
                                            >
                                                <CInputLabel label="Full/Empty" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("size") }]}
                                            >
                                                <CInputLabel label="Hãng khai thác" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("importVoyage") }]}
                                            >
                                                <CInputLabel label="PT giao nhận" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("exportVoyage") }]}
                                            >
                                                <CInputLabel label="Phương án" />
                                            </Form.Item>
                                        </Col>


                                        {/* Third row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("status") }]}
                                            >
                                                <CInputLabel label="Trạng thái" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("sealNum") }]}
                                            >
                                                <CInputLabel label="Số chì" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("etb") }]}
                                            >
                                                <CInputLabel label="ETB" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("etd") }]}
                                            >
                                                <CInputLabel label="ETD" disabled />
                                            </Form.Item>
                                        </Col>


                                        {/* Four row */}
                                        <Col span={8} style={{ display: "flex", alignItems: "center"}}>
                                        <Col style={{ display: "flex", alignItems: "center", width: "80%", padding: "0px"}}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("weight") }]}
                                                style={{width: "100%"}}
                                            >
                                                <CInputLabel label="Trọng lượng" style={{width: "100%"}}/>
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
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("sealNum1") }]}
                                            >
                                                <CInputLabel label="Số chì 1" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + "ATW" }]}
                                            >
                                                <CInputLabel label="ATW" disabled />
                                            </Form.Item>
                                        </Col>
                                        <Col span={4}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + "ATC" }]}
                                            >
                                                <CInputLabel label="ATC" disabled />
                                            </Form.Item>
                                        </Col>


                                    </Row>
                                </Col>

                                <Col className="px-3" span={8}>
                                    <Divider
                                        style={{ borderColor: "#808080" }}
                                        orientation="left"
                                        orientationMargin="0"
                                    >
                                        Thông tin cân hàng
                                    </Divider>
                                    <Row gutter={25}>

                                        {/* First row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("documentNum") }]}
                                            >
                                                <CInputLabel label="Số chứng từ" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("weighingOperator") }]}
                                            >
                                                <CInputLabel label="Người cân" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="internalCode"
                                                name="internalCode"
                                                rules={[{ required: true, message: t("fillIn") + t("company") }]}
                                            >
                                                <CInputLabel label="Công ty" />
                                            </Form.Item>
                                        </Col>

                                        {/* Second row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("documentDate") }]}
                                            >
                                                <CdatePicker placeholder="Ngày chứng từ" style={{ width: '100%', height: "48px", borderRadius: 10 }} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="temperature"
                                                name="temperature"
                                                rules={[{ required: true, message: t("fillIn") + t("method") }]}
                                            >
                                                <CInputLabel label="Phương thức" className="datePickerField" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("address") }]}
                                            >
                                                <CInputLabel label="Địa chỉ" />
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
                                                <CInputLabel label="Thành phố" />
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
                                                <CInputLabel label="Quốc gia" />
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
                                                <TextArea rows={4} placeholder="Ghi chú" style={{ color: "#999", fontSize: "16px" }} />
                                            </Form.Item>
                                        </Col>


                                    </Row>
                                </Col>

                                <Col className="px-3" span={8}>
                                    <Divider
                                        style={{ borderColor: "#808080" }}
                                        orientation="left"
                                        orientationMargin="0"
                                    >
                                        Thông tin cân hàng
                                    </Divider>
                                    <Row gutter={25}>

                                        {/* First row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("documentNum") }]}
                                            >
                                                <CInputLabel label="Số chứng từ" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("weighingOperator") }]}
                                            >
                                                <CInputLabel label="Người cân" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="internalCode"
                                                name="internalCode"
                                                rules={[{ required: true, message: t("fillIn") + t("company") }]}
                                            >
                                                <CInputLabel label="Công ty" />
                                            </Form.Item>
                                        </Col>

                                        {/* Second row */}
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="size"
                                                name="size"
                                                rules={[{ required: true, message: t("fillIn") + t("documentDate") }]}
                                            >
                                                <CdatePicker placeholder="Ngày chứng từ" style={{ width: '100%', height: "48px", borderRadius: 10 }} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="temperature"
                                                name="temperature"
                                                rules={[{ required: true, message: t("fillIn") + t("method") }]}
                                            >
                                                <CInputLabel label="Phương thức" className="datePickerField" />
                                            </Form.Item>
                                        </Col>
                                        <Col span={8}>
                                            <Form.Item
                                                className="antd-form__item"
                                                required={false}
                                                id="weight"
                                                name="weight"
                                                rules={[{ required: true, message: t("fillIn") + t("address") }]}
                                            >
                                                <CInputLabel label="Địa chỉ" />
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
                                                <CInputLabel label="Thành phố" />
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
                                                <CInputLabel label="Quốc gia" />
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
                                                <TextArea rows={4} placeholder="Ghi chú" style={{ color: "#999", fontSize: "16px" }} />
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
