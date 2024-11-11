/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
// import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Checkbox, Col, Divider, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

import "./index.scss";
import { getCntrDetails } from "@/services/om/api";
import { toast } from "react-toastify";
import InputSearch from "@/components/basicUI/InputSearch";

const ContainerInforQuery = () => {
  const t = useTranslations("ContainerInforQuery");
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  const [container, setContainer] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchDataCus = async (cntrNo: string) => {
    // try {
    //   const searchFilter: any = cntrNo
    //     ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
    //     : [];
    //   const res = await getOneCntrDetails(searchFilter);
    //   const { data } = res.data;
    //   const formattedContainer = data
    //   .map((ctn: any) => ({
    //     localSZPT: ctn.localSZPT,
    //     isoSZTP: ctn.isoSZTP,
    //     temperature: ctn.temperature,
    //     cWeight: ctn.cWeight,
    //     vgm: ctn.vgm,
    //     sealNo: ctn.sealNo,
    //     sealNo1: ctn.sealNo1,
    //     sealNo2: ctn.sealNo2,
    //     class: ctn.class,
    //     cmStatus: ctn.cmStatus,
    //     cBay: ctn.cBay,
    //     cRow: ctn.cRow,
    //     cTier: ctn.cTier,
    //     cargoTypeCD: ctn.cargoTypeCD,
    //     cmdCD: ctn.cmdCD,
    //     cjModeCD: ctn.cjModeCD,
    //     cjModeOutCD: ctn.cjModeOutCD,
    //     isLocal: ctn.isLocal,
    //   }));

    //   setContainer(formattedContainer);
    //   form.setFieldsValue(formattedContainer);

    try {
      // Tạo bộ lọc tìm kiếm dựa trên số container
      const searchFilter: any = cntrNo
        ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
        : [];
      
      if (!cntrNo) {
        toast.error("Vui lòng nhập số container");
        return; // Dừng thực hiện nếu không có số container
      }
  
      const res = await getCntrDetails(searchFilter);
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
            class: ctn.class,
            cmStatus: ctn.cmStatus,
            cBay: ctn.cBay,
            cRow: ctn.cRow,
            cTier: ctn.cTier,
            cargoTypeCD: ctn.cargoTypeCD,
            cmdCD: ctn.cmdCD,
            cjModeCD: ctn.cjModeCD,
            cjModeOutCD: ctn.cjModeOutCD,
            isLocal: ctn.isLocal,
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
  
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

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
                  id="cntrNo"
                  // label="Tên tàu"
                  name="cntrNo"
                  rules={[{ required: true, message: t("errorEnterShipName") }]}
                >
                  {/* <CInputLabel label="Số Container" value="cntrNo"/> */}
                  <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
                  <AiOutlineLoading3Quarters size={20} /> Truy vấn
                </Button>
              </div>
            </section>
            <section>
            {container && (
                      // .slice(0, 4)
                      // .map((ctn: any) => (

                        <>
              <Row gutter={24}>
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
                          rules={[{ required: true, message: t("fillIn") + t("internalCode") }]}
                        >
                          <CInputLabel label={t("internalCode")} disabled />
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
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="temperature"
                          name="temperature"
                          rules={[{ required: true, message: t("fillIn") + t("temperature") }]}
                        >
                          <CInputLabel label={t("temperature")} disabled />
                        </Form.Item>
                      </Col>
                    </div>
                    <Col span={19}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                        rules={[{ required: true, message: t("fillIn") + t("weight") }]}
                      >
                        <CInputLabel label={t("weight")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={3} style={{ display: "flex", justifyContent: "center"}}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                        rules={[{ required: true, message: t("fillIn") + t("weight") }]}
                      >
                        <Checkbox onChange={onChange} disabled>VGM</Checkbox>
                      </Form.Item>
                    </Col>
                    {/* <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", width: "10%" }}>
                    <Checkbox onChange={onChange}>VGM</Checkbox>
                    </div> */}

                    <div style={{ display: "flex" }}>
                      <Col span={8}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="seal"
                          name="seal"
                          rules={[{ required: true, message: t("fillIn") + t("seal") }]}
                        >
                          <CInputLabel label={t("seal")} disabled />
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
                          <CInputLabel label={t("seal1")} disabled />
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
                          <CInputLabel label={t("seal2")} disabled />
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
                        <CInputLabel label={t("ctnClass")} disabled />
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
                        <CInputLabel label={t("ctnStatus")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="yardPosition"
                        name="yardPosition"
                        rules={[{ required: true, message: t("fillIn") + t("yardPosition") }]}
                      >
                        <CInputLabel label={t("yardPosition")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="cargoType"
                        name="cargoType"
                        rules={[{ required: true, message: t("fillIn") + t("cargoType") }]}
                      >
                        <CInputLabel label={t("cargoType")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="cargo"
                        name="cargo"
                        rules={[{ required: true, message: t("fillIn") + t("cargo") }]}
                      >
                        <CInputLabel label={t("cargo")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="inboundPlan"
                        name="inboundPlan"
                        rules={[{ required: true, message: t("fillIn") + t("inboundPlan") }]}
                      >
                        <CInputLabel label={t("inboundPlan")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="outboundPlan"
                        name="outboundPlan"
                        rules={[{ required: true, message: t("fillIn") + t("outboundPlan") }]}
                      >
                        <CInputLabel label={t("outboundPlan")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="service"
                        name="service"
                        rules={[{ required: true, message: t("fillIn") + t("service") }]}
                      >
                        <CInputLabel label={t("service")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="domesticOrForeign"
                        name="domesticOrForeign"
                        rules={[{ required: true, message: t("fillIn") + t("domesticOrForeign") }]}
                      >
                        <CInputLabel label={t("domesticOrForeign")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="declarationNum"
                        name="declarationNum"
                        rules={[{ required: true, message: t("fillIn") + t("declarationNum") }]}
                      >
                        <CInputLabel label={t("declarationNum")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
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
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="full/empty"
                        name="full/empty"
                        rules={[{ required: true, message: t("fillIn") + t("full/empty") }]}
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
                        rules={[{ required: true, message: t("fillIn") + t("unno") }]}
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
                        rules={[{ required: true, message: t("fillIn") + t("class") }]}
                      >
                        <CInputLabel label={t("class")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ventilation"
                        name="ventilation"
                        rules={[{ required: true, message: t("fillIn") + t("ventilation") }]}
                      >
                        <CInputLabel label={t("ventilation")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="ventilationUnit"
                        name="ventilationUnit"
                        rules={[{ required: true, message: t("fillIn") + t("ventilationUnit") }]}
                      >
                        <CInputLabel label={t("ventilationUnit")} disabled />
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
                            id="ship"
                            name="ship"
                            rules={[{ required: true, message: t("fillIn") + t("ship") }]}
                          >
                            <CInputLabel label={t("ship")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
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
                        <Col span={8}>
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

                        <Col span={12}>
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
                        <Col span={12}>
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
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipName"
                            name="shipName"
                            rules={[{ required: true, message: t("fillIn") + t("shipName") }]}
                          >
                            <CInputLabel label={t("shipName")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipPosition"
                            name="shipPosition"
                            rules={[{ required: true, message: t("fillIn") + t("shipPosition") }]}
                          >
                            <CInputLabel label={t("shipPosition")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="etb"
                            name="etb"
                            rules={[{ required: true, message: t("fillIn") + "ETB" }]}
                          >
                            <CInputLabel label="ETB" disabled />
                          </Form.Item>
                        </Col><Col span={12}>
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
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="atb"
                            name="atb"
                            rules={[{ required: true, message: t("fillIn") + "ATB" }]}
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
                            rules={[{ required: true, message: t("fillIn") + "ATD" }]}
                          >
                            <CInputLabel label="ATD" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="enteredYardDate"
                            name="enteredYardDate"
                            rules={[{ required: true, message: t("fillIn") + t("enteredYardDate") }]}
                          >
                            <CInputLabel label={t("enteredYardDate")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="exitedYardDate"
                            name="exitedYardDate"
                            rules={[{ required: true, message: t("fillIn") + t("exitedYardDate") }]}
                          >
                            <CInputLabel label={t("exitedYardDate")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="receivingDevice"
                            name="receivingDevice"
                            rules={[{ required: true, message: t("fillIn") + t("receivingDevice") }]}
                          >
                            <CInputLabel label={t("receivingDevice")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="deliveryDevice"
                            name="deliveryDevice"
                            rules={[{ required: true, message: t("fillIn") + t("deliveryDevice") }]}
                          >
                            <CInputLabel label={t("deliveryDevice")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="transportVehicle"
                            name="transportVehicle"
                            rules={[{ required: true, message: t("fillIn") + t("transportVehicle") }]}
                          >
                            <CInputLabel label={t("transportVehicle")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="romoocNum"
                            name="romoocNum"
                            rules={[{ required: true, message: t("fillIn") + t("romoocNum") }]}
                          >
                            <CInputLabel label={t("romoocNum")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="deliveryMethod"
                            name="deliveryMethod"
                            rules={[{ required: true, message: t("fillIn") + t("deliveryMethod") }]}
                          >
                            <CInputLabel label={t("deliveryMethod")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="salan"
                            name="salan"
                            rules={[{ required: true, message: t("fillIn") + t("salan") }]}
                          >
                            <CInputLabel label={t("salan")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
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
                        <Col span={8}>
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
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="note"
                            name="note"
                            rules={[{ required: true, message: t("fillIn") + t("note") }]}
                          >
                            <TextArea rows={4} placeholder={t("note")} disabled style={{color: "#999", fontSize: "16px"}}/>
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
                      {t("otherRelatedInfor")}
                    </Divider>
                    <Row gutter={25}>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="updateTime"
                            name="updateTime"
                            rules={[{ required: true, message: t("fillIn") + t("updateTime") }]}
                          >
                            <CInputLabel label={t("updateTime")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="updateUser"
                            name="updateUser"
                            rules={[{ required: true, message: t("fillIn") + t("updateUser") }]}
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
                            rules={[{ required: true, message: t("fillIn") + t("bookingNo") }]}
                          >
                            <CInputLabel label={t("bookingNo")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="billOfLading"
                            name="billOfLading"
                            rules={[{ required: true, message: t("fillIn") + t("billOfLading") }]}
                          >
                            <CInputLabel label={t("billOfLading")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="liquidationCustomDutiy"
                            name="liquidationCustomDutiy"
                            rules={[{ required: true, message: t("fillIn") + t("liquidationCustomDutiy") }]}
                          >
                            <CInputLabel label={t("liquidationCustomDutiy")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="loadingPort"
                            name="loadingPort"
                            rules={[{ required: true, message: t("fillIn") + t("loadingPort") }]}
                          >
                            <CInputLabel label={t("loadingPort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="dischargePort"
                            name="dischargePort"
                            rules={[{ required: true, message: t("fillIn") + t("dischargePort") }]}
                          >
                            <CInputLabel label={t("dischargePort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="destinationPort"
                            name="destinationPort"
                            rules={[{ required: true, message: t("fillIn") + t("destinationPort") }]}
                          >
                            <CInputLabel label={t("destinationPort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="receivingOrder"
                            name="receivingOrder"
                            rules={[{ required: true, message: t("fillIn") + t("receivingOrder") }]}
                          >
                            <CInputLabel label={t("receivingOrder")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="deliveryOrder"
                            name="deliveryOrder"
                            rules={[{ required: true, message: t("fillIn") + t("deliveryOrder") }]}
                          >
                            <CInputLabel label={t("deliveryOrder")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="orderDate"
                            name="orderDate"
                            rules={[{ required: true, message: t("fillIn") + t("orderDate") }]}
                          >
                            <CInputLabel label={t("orderDate")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="expirationOrder"
                            name="expirationOrder"
                            rules={[{ required: true, message: t("fillIn") + t("expirationOrder") }]}
                          >
                            <CInputLabel label={t("expirationOrder")} disabled />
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
                            id="status"
                            name="status"
                            rules={[{ required: true, message: t("fillIn") + t("status") }]}
                          >
                            <CInputLabel label={t("orderDate")} disabled />
                          </Form.Item>
                        </Col>
                        <div style={{width: "100%", display: "flex", justifyContent: "space-around", alignItems: "center", marginBottom: "21px" }}>
                        {/* <CcheckBoxGroup
                          options={moreInforOptions}
                          disabled
                          defaultValue={['Apple']}
                        /> */}
                        <Checkbox onChange={onChange} disabled>{t("reconcile")}</Checkbox>
                        <Checkbox onChange={onChange} disabled>{t("cancel")}</Checkbox>
                        <Checkbox onChange={onChange} disabled>{t("holdAtPort")}</Checkbox>
                        </div>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="cargoOwner"
                            name="cargoOwner"
                            rules={[{ required: true, message: t("fillIn") + t("cargoOwner") }]}
                          >
                            <CInputLabel label={t("cargoOwner")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="portTransferType"
                            name="portTransferType"
                            rules={[{ required: true, message: t("fillIn") + t("portTransferType") }]}
                          >
                            <CInputLabel label={t("portTransferType")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="reasonHoldingCtn"
                            name="reasonHoldingCtn"
                            rules={[{ required: true, message: t("fillIn") + t("reasonHoldingCtn") }]}
                          >
                            <CInputLabel label={t("reasonHoldingCtn")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="withdrawalOrderNum"
                            name="withdrawalOrderNum"
                            rules={[{ required: true, message: t("fillIn") + t("withdrawalOrderNum") }]}
                          >
                            <CInputLabel label={t("withdrawalOrderNum")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="manufactureYear"
                            name="manufactureYear"
                            rules={[{ required: true, message: t("fillIn") + t("manufactureYear") }]}
                          >
                            <CInputLabel label={t("manufactureYear")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="transferPort"
                            name="transferPort"
                            rules={[{ required: true, message: t("fillIn") + t("transferPort") }]}
                          >
                            <CInputLabel label={t("transferPort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="internalNote"
                            name="internalNote"
                            rules={[{ required: true, message: t("fillIn") + t("internalNote") }]}
                          >
                            <TextArea rows={4} placeholder={t("internalNote")} disabled style={{color: "#999", fontSize: "16px"}}/>
                          </Form.Item>
                        </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
              </>
          )}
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