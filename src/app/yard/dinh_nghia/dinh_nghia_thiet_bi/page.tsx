/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import {
  createEquipment,
  getEquipment,
  updateEquipment,
} from "@/services/yard/api";
import { toast } from "react-toastify";

type Equipment = {
  id: number;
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
  const fetchDataCus = useCallback(async (group: string) => {
    try {
      const res = await getEquipment(group);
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
  }, []);

  useEffect(() => {
    if (selectedGroup) {
      fetchDataCus(selectedGroup);
    }
  }, [selectedGroup, fetchDataCus]);

  // Xử lý khi chọn một mã thiết bị
  const handleEquipmentChange = (value: string) => {
    const selectedEquipment = equipmentList.find(
      (item) => item.equNo === value
    );
    if (!selectedEquipment || !selectedGroup) {
      form.resetFields([
        "equNo",
        "maxWgt",
        "wph",
        "mkrName",
        "maxJob",
        "bayDirection",
        "rowDirection",
        "passTier",
      ]);
      return;
    }
    if (selectedEquipment) {
      form.setFieldsValue({
        maxWgt: selectedEquipment.maxWgt,
        wph: selectedEquipment.wph,
        mkrName: selectedEquipment.mkrName,
        maxJob: selectedEquipment.maxJob,
        bayDirection: selectedEquipment.bayDirection,
        rowDirection: selectedEquipment.rowDirection,
        passTier: selectedEquipment.passTier,
      });
    }
  };
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const onSave = async (data: any) => {
    try {
      if (!selectedGroup) {
        toast.error("Vui lòng chọn nhóm thiết bị!");
        return;
      }

      const res = await getEquipment(selectedGroup);
      const equipmentList: Equipment[] = res.data;

      const existingEquipment = equipmentList.find(
        (item) => item.equNo === data.equNo
      );

      const payload = {
        equNo: data.equNo,
        maxWgt: data.maxWgt,
        wph: data.wph,
        mkrName: data.mkrName,
        maxJob: data.maxJob,
        bayDirection: data.bayDirection,
        rowDirection: data.rowDirection,
        passTier: data.passTier,
      };

      if (existingEquipment) {
        await updateEquipment(existingEquipment.id, payload);
        toast.success(`Cập nhật thiết bị ${data.equNo} thành công!`);
      } else {
        await createEquipment(payload);
        toast.success(`Tạo mới thiết bị ${data.equNo} thành công!`);
      }
    } catch (error: any) {
      toast.error(
        "Lỗi khi lưu thiết bị: " + (error.response?.data || error.message)
      );
    }
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Form form={form} onFinish={onSave}>
            <Row gutter={[12, 24]}>
              <Col span={12}>
                <Form.Item name={"portCode"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("port_code")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"equipmentGroup"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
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
                      fetchDataCus(value);
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"equNo"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("equipment_code")}
                    options={equipmentOptions}
                    onChange={handleEquipmentChange}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"maxWgt"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("max_lifting_capacity")}
                  />
                </Form.Item>
              </Col>

              <Col style={{ position: "relative" }} span={12}>
                <Form.Item name={"wph"} style={{ margin: 0 }}>
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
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
                <Form.Item name={"mkrName"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("equipment_name")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"passTier"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("passtier")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"maxJob"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("max_job")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"bayDirection"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("bay_direction")}
                    options={[
                      { value: "1", label: "Begin" },
                      { value: "2", label: "End" },
                      { value: "3", label: "Both" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name={"rowDirection"} style={{ margin: 0 }}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("row_direction")}
                    options={[
                      { value: "1", label: "Left" },
                      { value: "2", label: "Right" },
                      { value: "3", label: "Both" },
                    ]}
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
                  onClick={() => form.resetFields()}
                >
                  {t("reset")}
                </Cbutton>
                <Cbutton
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    padding: "0 24px",
                    marginLeft: 12,
                  }}
                  onClick={() => form.submit()}
                >
                  {t("save")}
                </Cbutton>
              </div>
            </Row>
          </Form>
        </>
      }
    />
  );
}
