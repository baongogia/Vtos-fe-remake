/* eslint-disable @typescript-eslint/no-explicit-any */
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AutoCompleteWithLabel from "@/components/basicUI/CAutoCompleteLabel";
import Cselect from "@/components/basicUI/Cselect";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getVesselNameBerth } from "@/services/selectTableApi";
import { createSetting } from "@/services/yard/api";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { FaRegSave } from "react-icons/fa";

interface ShipData {
  shipCD: string;
  shipYear: string;
  shipVoy: string;
  cntrClass: string;
  oprCD: string;
  fe: string;
  sz: string;
  pod: string;
  fpol: string;
  typeCD: string;
  cargoType: string;
  dmgCond: string;
}

interface ShipDataProps {
  shipData: ShipData;
}

const SettingForm: React.FC<ShipDataProps> = ({ shipData }) => {
  const t = useTranslations("RegionalPlan");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [voyOptions, setVoyOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [valueSelect, setValueSelect] = useState("");

  const fetchVesselOptions = async () => {
    try {
      const res = await getVesselNameBerth();
      const allData = res.data;
      const blockDropdownOptions = allData.map((item: any) => ({
        value: item.shipCD || "",
        label: item.shipName || "",
      }));
      setVoyOptions(blockDropdownOptions);
      console.log("vessel", blockDropdownOptions);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  const onSave = async (values: any) => {
    try {
      if (!valueSelect) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }

      const payload = {
        shipCD: values.shipCD,
        shipYear: values.shipYear,
        shipVoy: values.shipVoy,
        cntrClass: values.cntrClass,
        oprCD: values.oprCD,
        fe: values.fe,
        sz: values.sz,
        pod: values.pod,
        fpol: values.fpol,
        typeCD: values.typeCD,
        cargoType: values.cargoType,
        dmgCond: shipData.dmgCond,
        hcChk: values.hcChk || "HC",
        equSeq: values.equSeq || "*",
        // ...values
      };

      console.log(payload);

      await createSetting(payload);
      showSuccess(t("createSubAreaSuccess", { block: values.block }));

      form.resetFields();
      await fetchVesselOptions(); // Cập nhật danh sách tàu
    } catch (error: any) {
      console.error("Chi tiết lỗi:", error);
      console.log(
        "Lỗi chi tiết:",
        error.response?.status,
        error.response?.data
      );

      let errorMessage = t("unknownError");
      if (error.response?.data) {
        errorMessage =
          typeof error.response.data === "string"
            ? error.response.data
            : JSON.stringify(error.response.data, null, 2); // Chuyển object thành JSON để dễ đọc
      } else if (error.message) {
        errorMessage = error.message;
      }

      showError(t("saveError") + errorMessage);
    }
  };

  useEffect(() => {
    fetchVesselOptions();
  }, []);

  useEffect(() => {
    if (shipData && shipData.shipCD) {
      form.setFieldsValue({ ...shipData, shipCD: shipData.shipCD || "" });
    } else {
      form.resetFields();
    }
  }, [shipData, form]);

  return (
    <>
      <Form form={form} onFinish={onSave}>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h4 className="title-t">{t("setting")}</h4>
          <div className="vessel-schedule">
            <Row gutter={[12, 12]} className="filter-area">
              <Col span={8}>
                <Form.Item name="shipCD">
                  <AutoCompleteWithLabel
                    label={t("shipCode")}
                    value={form.getFieldValue("shipCD") || ""}
                    // defaultValue={form.getFieldValue("shipCD")}

                    options={voyOptions} // Dữ liệu dropdown
                    onChange={(value) => {
                      setValueSelect(value);
                      form.setFieldsValue({ shipCD: value }); // Cập nhật form khi thay đổi
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="shipYear">
                  <Cselect
                    label={t("shipYear")}
                    style={{ width: "100%", height: "36px", borderRadius: 8 }}
                    showSearch
                    options={[
                      { value: "*", label: "*" },
                      {
                        value: (new Date().getFullYear() - 1).toString(),
                        label: (new Date().getFullYear() - 1).toString(),
                      },
                      {
                        value: new Date().getFullYear().toString(),
                        label: new Date().getFullYear().toString(),
                      },
                      {
                        value: (new Date().getFullYear() + 1).toString(),
                        label: (new Date().getFullYear() + 1).toString(),
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="shipVoy">
                  <Cselect
                    label={t("shipVoy")}
                    style={{ width: "100%", height: "36px", borderRadius: 8 }}
                    showSearch
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cntrClass">
                  <CntrClassSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("enterdirection")}`}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("operator")}`}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="fe">
                  <CFESelect
                    style={{ width: "100%", height: "36px", borderRadius: 8 }}
                    label={`${t("feType")}`}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="sz">
                  <Cselect
                    label={t("size")}
                    style={{ width: "100%", height: "36px", borderRadius: 8 }}
                    showSearch
                    options={[
                      { value: "*", label: "*" },
                      { value: "20", label: "20" },
                      { value: "20HC", label: "20HC" },
                      { value: "40", label: "40" },
                      { value: "40HC", label: "40HC" },
                      { value: "45", label: "45" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="pod">
                  <CPodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("pod")}`}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="fpol">
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("fpod")}`}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="typeCD">
                  <Cselect
                    label={t("type")}
                    style={{ height: "36px", width: "100%", borderRadius: 8 }}
                    showSearch
                    options={[
                      { value: "*", label: "*" },
                      { value: "G0", label: t("dry") },
                      { value: "R0", label: t("reefer") },
                      { value: "U0", label: t("openTop") },
                      { value: "T0", label: t("tank") },
                      { value: "P0", label: t("flatRack") },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cargoType">
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("cargoType")}`}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </div>
        <div
          className="btnContainer"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            marginTop: "12px",
          }}
        >
          <Col>
            <Form.Item name="block">
              <Button
                className="btn-save"
                htmlType="submit"
                type="default"
                style={{
                  // padding: "12px",
                  border: "1px solid #12825F",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#12825F",
                  width: "100%",
                  height: "36px",
                  margin: "0px",
                }}
              >
                <FaRegSave size={20} />
                {t("save")}
              </Button>
            </Form.Item>
          </Col>
        </div>
      </Form>
    </>
  );
};
export default SettingForm;
