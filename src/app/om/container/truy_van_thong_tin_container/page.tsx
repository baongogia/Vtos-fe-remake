"use client";
// import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Checkbox, Col, Divider, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

import "./index.scss";

const ContainerInforQuery = () => {
  const t = useTranslations("ContainerInforQuery");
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

  // const moreInforOptions = [
  //   { label: 'Đối chiếu', value: 'Đối chiếu' },
  //   { label: 'Hủy', value: 'Hủy' },
  //   { label: 'Giữ tại cảng', value: 'Giữ tại cảng' },
  // ];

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
            <section className="antd-form__keyShip">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Form.Item
                  className="antd-form__item"
                  required={false}
                  id="containerNo"
                  // label="Tên tàu"
                  name="containerNo"
                  rules={[{ required: true, message: "Vui lòng nhập tên tàu" }]}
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
                <Col className="px-3" span={8}>
                  <Divider
                    style={{ borderColor: "#808080" }}
                    orientation="left"
                    orientationMargin="0"
                  >
                    Thông tin Container
                  </Divider>
                  <Row gutter={25}>
                    <div style={{ display: "flex" }}>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="internalCode"
                          name="internalCode"
                          rules={[{ required: true, message: t("fillIn") + t("internalCode") }]}
                        >
                          <CInputLabel label="Mã nội bộ" disabled />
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
                          <CInputLabel label="Kích cỡ" disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="temperature"
                          name="temperature"
                          rules={[{ required: true, message: t("fillIn") + t("temperature") }]}
                        >
                          <CInputLabel label="Nhiệt độ" disabled />
                        </Form.Item>
                      </Col>
                    </div>
                    {/* <div style={{ display: "flex" }}> */}
                    <Col span={18}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                        rules={[{ required: true, message: t("fillIn") + t("weight") }]}
                      >
                        <CInputLabel label="Trọng lượng" disabled />
                      </Form.Item>
                    </Col>
                    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", width: "10%" }}>
                    <Checkbox onChange={onChange}>VGM</Checkbox>
                    </div>
                    {/* </div> */}

                    <div style={{ display: "flex" }}>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="seal"
                          name="seal"
                          rules={[{ required: true, message: t("fillIn") + t("seal") }]}
                        >
                          <CInputLabel label="Niêm chì" disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="seal1"
                          name="seal1"
                          rules={[{ required: true, message: t("fillIn") + t("seal1") }]}
                        >
                          <CInputLabel label="Niêm chì 1" disabled />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="seal2"
                          name="seal2"
                          rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                        >
                          <CInputLabel label="Niêm chì 2" disabled />
                        </Form.Item>
                      </Col>
                    </div>

                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnClass"
                        name="ctnClass"
                        rules={[{ required: true, message: t("fillIn") + t("ctnClass") }]}
                      >
                        <CInputLabel label="Hướng Container" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Trạng thái Container" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Ví trí bãi" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Loại hàng" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Hàng hóa" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Phương án vào" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Phương án ra" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Dịch vụ" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Hàng Nội/Ngoại" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Số tờ khai" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Hãng khai thác" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Full/Empty" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="UNNO" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Hướng" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Hệ thống thông khí" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ctnStatus"
                        name="ctnStatus"
                        rules={[{ required: true, message: t("fillIn") + t("ctnStatus") }]}
                      >
                        <CInputLabel label="Bộ phận hệ thống thông khí" disabled />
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
                      Thông tin tàu
                    </Divider>
                    <Row gutter={25}>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal"
                            name="seal"
                            rules={[{ required: true, message: t("fillIn") + t("seal") }]}
                          >
                            <CInputLabel label="Tàu" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal1"
                            name="seal1"
                            rules={[{ required: true, message: t("fillIn") + t("seal1") }]}
                          >
                            <CInputLabel label="Năm" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Chuyến" disabled />
                          </Form.Item>
                        </Col>

                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Chuyến nhập" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Chuyến xuất" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Tên tàu" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Vị trí tàu" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="ETB" disabled />
                          </Form.Item>
                        </Col><Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="ETD" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="ATB" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="ATD" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Ngày vào bãi" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Ngày ra bãi" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Phương tiện nhận" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Phupwng tiện giao" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Số phương tiện vận chuyển" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Số Romooc" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Phương thức giao nhận" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Sà lan" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Năm" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Chuyến" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <TextArea rows={4} placeholder="Ghi chú" disabled style={{color: "#999", fontSize: "16px"}}/>
                          </Form.Item>
                        </Col>
                        {/* <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Ghi chú" disabled style={{height: "70px", alignContent: "start"}}/>
                          </Form.Item>
                        </Col> */}
                    </Row>

                    <Divider
                      style={{ borderColor: "#808080" }}
                      orientation="left"
                      orientationMargin="0"
                    >
                      Các thông tin liên quan khác
                    </Divider>
                    <Row gutter={25}>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Thời gian cập nhật" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Người dùng cập nhật" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Số booking" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Số vận đơn" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Thanh lý HQ" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Cảng xếp" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Cảng dỡ" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Cảng đích" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Lệnh nhận" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Lệnh giao" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Ngày lệnh" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Lệnh hết hạn" disabled />
                          </Form.Item>
                        </Col>
                        <div style={{ width: "100%", display: "flex", justifyContent: "space-bet" }}>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="OOG Top" disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="OOG Left" disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="OOG Right" disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="OOG Back" disabled />
                          </Form.Item>
                        </Col>
                        <Col>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="OOG Front" disabled />
                          </Form.Item>
                        </Col>
                        </div>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Tình trạng" disabled />
                          </Form.Item>
                        </Col>
                        <div style={{width: "100%", display: "flex", justifyContent: "space-around", alignItems: "center", marginBottom: "21px" }}>
                        {/* <CcheckBoxGroup
                          options={moreInforOptions}
                          disabled
                          defaultValue={['Apple']}
                        /> */}
                        <Checkbox onChange={onChange}>Đối chiếu</Checkbox>
                        <Checkbox onChange={onChange}>Hủy</Checkbox>
                        <Checkbox onChange={onChange}>Giữ tại cảng</Checkbox>
                        </div>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Chủ hàng" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Loại chuyển cảng" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Lý do giữ container" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Số lệnh đóng rút" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Năm sản xuất" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <CInputLabel label="Cảng chuyển" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="seal2"
                            name="seal2"
                            rules={[{ required: true, message: t("fillIn") + t("seal2") }]}
                          >
                            <TextArea rows={4} placeholder="Ghi chú" disabled style={{color: "#999", fontSize: "16px"}}/>
                          </Form.Item>
                        </Col>
                    </Row>
                  </div>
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

export default ContainerInforQuery;