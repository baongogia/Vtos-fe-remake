/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { getEquipment } from "@/services/yard/api";
import { toast } from "react-toastify";

type Equipment = {
  equNo: string;
  maxWgt: number;
  wph: number;
  bayDirection: string;
  rowDirection: string;
  passTier: number;
  mkrName: string;
  maxJob: number;
};

export default function EquipmetDefine() {
  const t = useTranslations("EquipmetDefine");
  const [form] = Form.useForm();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [equipmentOptions, setEquipmentOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const fetchDataCus = useCallback(async () => {
    try {
      const res = await getEquipment(selectedGroup);
      const allData: Equipment[] = res.data;

      setEquipmentList(allData);
      setEquipmentOptions(
        allData.map((item) => ({
          value: item.equNo,
          label: item.equNo,
        }))
      );
    } catch (error: any) {
      toast.error(error.response?.data);
    }
  }, [selectedGroup]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  // Xử lý khi chọn một mã thiết bị
  const handleEquipmentChange = (value: string) => {
    const selectedEquipment = equipmentList.find(
      (item) => item.equNo === value
    );
    if (!selectedEquipment) {
      form.resetFields([
        "equipmentCode",
        "maxLiftingCapacity",
        "productivity",
        "equipmentName",
        "maxJob",
        "bayDirection",
        "rowDirection",
        "passtier",
      ]);
      return;
    }
    if (selectedEquipment) {
      form.setFieldsValue({
        maxLiftingCapacity: selectedEquipment.maxWgt,
        productivity: selectedEquipment.wph,
        equipmentName: selectedEquipment.mkrName,
        maxJob: selectedEquipment.maxJob,
        bayDirection: selectedEquipment.bayDirection,
        rowDirection: selectedEquipment.rowDirection,
        passtier: selectedEquipment.passTier,
      });
    }
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Form form={form}>
            <Row gutter={[12, 24]}>
              <Col span={12}>
                <Form.Item name={"portCode"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("port_code")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"equipmentGroup"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("equipment_group")}
                    options={[
                      { value: "GC", label: "GC" },
                      { value: "TC", label: "TC" },
                      { value: "SC", label: "SC" },
                      { value: "VC", label: "VC" },
                      { value: "RS", label: "RS" },
                      { value: "FL", label: "FL" },
                      { value: "YT", label: "YT" },
                    ]}
                    onChange={(value) => {
                      setSelectedGroup(value);
                      fetchDataCus();
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"equipmentCode"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("equipment_code")}
                    options={equipmentOptions}
                    onChange={handleEquipmentChange}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"maxLiftingCapacity"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("max_lifting_capacity")}
                  />
                </Form.Item>
              </Col>

              <Col style={{ position: "relative" }} span={12}>
                <Form.Item name={"productivity"} style={{ margin: 0 }}>
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={t("productivity")}
                  />
                </Form.Item>
                <div
                  className=""
                  style={{
                    position: "absolute",
                    width: 100,
                    height: 35,
                    borderTopRightRadius: 8,
                    borderBottomRightRadius: 8,
                    right: 5,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    top: 0,
                    backgroundColor: "#E2E8F0",
                    color: "#999999",
                  }}
                >
                  {t("ctn")}
                </div>
              </Col>

              <Col span={12}>
                <Form.Item name={"equipmentName"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("equipment_name")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"passtier"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("passtier")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"maxJob"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("max_job")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"bayDirection"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("bay_direction")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"rowDirection"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("row_direction")}
                  />
                </Form.Item>
              </Col>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  width: "100%",
                  marginRight: 6,
                }}
                className=""
              >
                <Cbutton
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    padding: "0 24px",
                  }}
                  origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
                >
                  {t("reset")}
                </Cbutton>
              </div>
            </Row>
          </Form>
        </>
      }
    />
  );
}
