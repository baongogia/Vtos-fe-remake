/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CSelectShipCode from "@/components/basicUI/CapiSelect/cSelectShipCode";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined, DeleteOutlined } from "@ant-design/icons";
import { Col, Divider, Form, Input, Radio, Row, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import "./index.scss";
import {
  addShipInfor,
  getVesselInfor,
  updateShipInfor,
  deleteShipDetail,
} from "@/services/ship-planning/api";
import Cbutton from "@/components/basicUI/Cbutton";
import { getCountry, getOPRMain } from "@/services/selectTableApi";
import { useDispatch, useSelector } from "react-redux";
import {
  clearShipData,
  selectShipData,
} from "@/lib/store/slices/shipDataSlice";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface ShipData {
  shipCD: string;
  shipName: string;
  oprCD: string;
  vesselType: string;
}
export default function InformationShip() {
  const [form] = Form.useForm();
  const t = useTranslations("InformationShip");
  const [shipData, setShipData] = useState<ShipData>();
  const [newRowsCount, setNewRowsCount] = useState(0);
  const [data, setData] = useState<ShipData | any>(shipData);
  const [oprOptions, setOprOptions] = useState<
    { lable: string; value: string }[]
  >([]);
  const [nationOptions, setNationOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const keyShipDataa = useSelector(selectShipData);
  const dispatch = useDispatch();

  // const handleFormSubmit = (value: any) => {
  //   console.log(value);
  //   const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
  //   const isTouched = form.isFieldsTouched(true);
  //   setIsFormValid(!hasErrors && isTouched);
  // };

  const handleShipCodeChange = async (shipCode: string) => {
    if (!shipCode) {
      form.resetFields();
      setShipData(undefined);
      setData({});
      return;
    }

    try {
      const shipInfor = await getVesselInfor(shipCode);
      const shipDetails = shipInfor?.data;
      if (shipDetails) {
        const filteredDetails = Object.entries(shipDetails).reduce(
          (acc, [key, value]) => {
            if (value !== null && value !== undefined) {
              acc[key] = value;
            }
            return acc;
          },
          {} as Record<string, any>
        );

        setShipData(filteredDetails as ShipData);
        setData({ ...filteredDetails, shipCD: shipCode });
        form.setFieldsValue({
          shipCode,
          ...filteredDetails,
        });
      } else {
        form.resetFields();
        setShipData(undefined);
        setData({});
      }
    } catch (error) {
      console.error("Error fetching ship data:", error);
      form.resetFields();
      setShipData(undefined);
      setData({});
    }
  };
  const fetchSelectOptions = async () => {
    try {
      const oprCd = await getOPRMain("opr");
      const nation = await getCountry();
      setNationOptions(nation.data);
      setOprOptions(
        oprCd.data.data.map((item: any) => ({
          label: item.cusCD,
          value: item.cusCD,
        }))
      );
    } catch (error) {
      console.log("Error fetching OPR options:", error);
    }
  };

  useEffect(() => {
    if (shipData) {
      form.setFieldsValue({
        ...shipData,
      });
    }
    fetchSelectOptions();
  }, [shipData, form]);

  const handleValuesChange = (changedValues: any, allValues: any) => {
    setData((prevData: any) => ({
      ...prevData,
      ...shipData,
      ...allValues,
      dMaxRow: Number(allValues.dMaxRow),
      hMaxRow: Number(allValues.hMaxRow),
      iMaxTEU: Number(allValues.iMaxTEU),
      maxRow: Number(allValues.maxRow),
      shipCD: allValues.shipCode,
      oprCD: allValues.oprCD,
    }));
  };

  const onSave = async () => {
    if (shipData === undefined) {
      showWarning(t("please_select_ship_code"));
      return;
    }
    try {
      if (data?.id) {
        const response = await updateShipInfor(data.id, data);
        if (response.status === 200) {
          showSuccess(t("upate_success"));
          if (keyShipDataa?.shipData?.shipCD === response.data.shipCD) {
            dispatch(clearShipData());
          }
        }
      } else {
        const response = await addShipInfor(data);
        if (response) {
          showSuccess(t("save_success"));
          handleShipCodeChange(response.data.shipCD);
        }
      }
    } catch (error: any) {
      if (error.response?.status === 500) {
        showError(t("existedShip"));
        return;
      }

      if (data?.id) {
        showError(t("update_error"));
      } else {
        showError(t("save_error"));
      }
      throw error;
    }
  };

  const onDelete = async () => {
    if (shipData === undefined || !data?.id) {
      showWarning(t("please_select_ship_code"));
      return;
    }

    Modal.confirm({
      title: t("confirm_delete"),
      content: t("confirm_delete"),
      okText: t("delete"),
      cancelText: "Cancel",
      onOk: async () => {
        try {
          console.log("Deleting ship with ID:", data.id); // Debug log
          await deleteShipDetail(data.id);
          console.log("Delete successful, showing success message"); // Debug log

          // Nếu không có lỗi, coi như thành công
          showSuccess(t("delete_success"));
          form.resetFields();
          setShipData(undefined);
          setData({});
          if (keyShipDataa?.shipData?.shipCD === data.shipCD) {
            dispatch(clearShipData());
          }
        } catch (error: any) {
          console.error("Error deleting ship:", error);
          showError(t("delete_error"));
        }
      },
    });
  };

  return (
    <Form
      form={form}
      name="validateOnly"
      layout="vertical"
      className="antd-form"
      // onFinish={handleFormSubmit}
      onValuesChange={handleValuesChange}
    >
      <LayoutContent
        layoutType={12}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <Row gutter={12} style={{ width: "70%" }}>
                <Col span={12}>
                  <Form.Item
                    required={false}
                    id="shipCode"
                    style={{ margin: 0 }}
                    name="shipCode"
                    rules={[
                      {
                        required: true,
                        message: t("please_select_ship_code"),
                      },
                    ]}
                  >
                    <CSelectShipCode
                      placeholder=""
                      allowClear
                      label={t("ship_code")}
                      onChange={(value) => handleShipCodeChange(value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    required={false}
                    id="shipName"
                    name="shipName"
                    style={{ margin: 0, width: "100%" }}
                  >
                    <CInputLabel label={t("ship_name")} />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12}>
                <Col span={12}>
                  <Cbutton
                    onClick={onSave}
                    style={{ width: "100%", height: 36 }}
                    origin={{ hoverBgColor: "none" }}
                  >
                    <div
                      className="savebutton"
                      style={{
                        display: "flex",
                        gap: 8,
                        fontSize: 18,
                        fontWeight: 500,
                      }}
                    >
                      <SaveOutlined />
                      {t("save")}
                    </div>
                  </Cbutton>
                </Col>
                <Col span={12}>
                  <Cbutton
                    onClick={onDelete}
                    style={{ width: "100%", height: 36 }}
                    origin={{
                      hoverBgColor: "none",
                      bgcolor: "#ff4d4f",
                      color: "#fff",
                    }}
                    disabled={!data?.id}
                  >
                    <div
                      className="deletebutton"
                      style={{
                        display: "flex",
                        gap: 8,
                        fontSize: 18,
                        fontWeight: 500,
                      }}
                    >
                      <DeleteOutlined />
                      {t("delete")}
                    </div>
                  </Cbutton>
                </Col>
              </Row>
            </div>
          </>
        }
        content2={
          <Row gutter={[12, 12]}>
            <Col className="px-3" span={24}>
              <Divider
                style={{ borderColor: "#808080" }}
                orientation="left"
                orientationMargin="0"
              >
                {t("general_information")}
              </Divider>
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Form.Item
                    id="vesselType"
                    name="vesselType"
                    required={false}
                    style={{ margin: 0 }}
                  >
                    <Cselect
                      label={t("ship_type")}
                      className="antd-form__input"
                      options={[
                        { value: "V", label: t("Vessel") },
                        { value: "B", label: t("Barge") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="inmarsat"
                    name="cSoLLVT"
                  >
                    <CInputLabel
                      className="antd-form__input"
                      label={t("inmarsat")}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="shippingLine"
                    name="oprCD"
                  >
                    <Cselect
                      label={t("shipping_line")}
                      options={oprOptions}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="lloyd"
                    name="cSoDKNT"
                  >
                    <CInputLabel label={t("lloyd")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="nationCD"
                    name="nationCD"
                  >
                    <Cselect label={t("nation_cd")} options={nationOptions} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="callIMO"
                    name="imo"
                  >
                    <CInputLabel label={t("imo")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="callSign"
                    name="callSign"
                  >
                    <CInputLabel label={t("call_sign")} />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Suc chua */}
            <Col className="px-3" span={24}>
              <Divider
                style={{ borderColor: "#808080" }}
                orientation="left"
                orientationMargin="0"
              >
                {t("capacity")}
              </Divider>
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="maxTue"
                    name="iMaxTEU"
                  >
                    <CInputLabel
                      label={t("max_tue_teu")}
                      className="antd-form__input"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="maxDeck"
                    name="dMaxRow"
                  >
                    <CInputLabel label={t("max_deck_teu")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="summerDraft"
                    name="dwt"
                  >
                    <CInputLabel label={t("summer_draft")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="hMaxRow"
                    name="hMaxRow"
                  >
                    <CInputLabel label={t("max_row_hold")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="grt"
                    name="nGrt"
                  >
                    <CInputLabel label={t("grt")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="topTier"
                    name="tierHeight"
                  >
                    <CInputLabel label={t("top_tier_height")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="dwt"
                    name="nDwt"
                  >
                    <CInputLabel label={t("dwt")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    style={{ margin: 0 }}
                    required={false}
                    id="maxRow"
                    name="maxRow"
                  >
                    <input
                      type="number"
                      id="newRowsCountt"
                      value={newRowsCount}
                      onChange={(e: any) => {
                        setNewRowsCount(e.target.value);
                      }}
                      onBlur={(e) => {
                        const value = Number(e.target.value);
                        setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
                      }}
                      placeholder={t("max_row_define")}
                      style={{
                        width: "100%",
                        borderRadius: 6,
                        height: 36,
                        textIndent: 8,
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>
        }
        content3={
          <>
            <Row gutter={24}>
              <Col className="px-3" span={24}>
                <Divider
                  style={{ borderColor: "#808080" }}
                  orientation="left"
                  orientationMargin="0"
                >
                  {t("dimensions")}
                </Divider>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="loa"
                      name="nLoa"
                    >
                      <CInputLabel label={t("loa_m")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="antennaHeight"
                      name="antenHeight"
                    >
                      <CInputLabel label={t("antenna_height_m")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="lob"
                      name="nLBP"
                    >
                      <CInputLabel label={"LBP"} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="depth"
                      name="deepHeight"
                    >
                      <CInputLabel label={t("depth")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxBeam"
                      name="nMaxBeam"
                    >
                      <CInputLabel label={t("max_beam")} />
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
                  {t("rounding_service_hours")}
                </Divider>
                <Form.Item style={{ marginBottom: 12 }} required={false}>
                  <Radio.Group defaultValue={"0H"}>
                    <Radio id="0h" value="0H">
                      {"0H"}
                    </Radio>
                    <Radio id="0.5h" value="0.5H">
                      {"0.5H"}
                    </Radio>
                    <Radio id="1h" value="1H">
                      {"1H"}
                    </Radio>
                  </Radio.Group>
                </Form.Item>
                <Form.Item name={"note"} style={{ margin: 0 }} required={false}>
                  <Input.TextArea
                    placeholder={t("note")}
                    style={{ height: 200 }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </>
        }
      />
    </Form>
  );
}
