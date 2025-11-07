/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { getTerminalInformation } from "@/services/ca/api";
import CSelectEquipmentNo from "@/components/basicUI/CapiSelect/cSelectEquipmentNo";
import { showError, showSuccess } from "@/hooks/useNotification";

type Equipment = {
  id: number;
  equNo: string;
  maxWgt: number;
  wph: number;
  bayDirection: string;
  rowDirection: string;
  passTier: number;
  mkrName: string;
  maxJob: string;
};

export default function EquipmetDefine() {
  const t = useTranslations("EquipmetDefine");
  const [form] = Form.useForm();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [selectedEquipNo, setSelectedEquipNo] = useState<string>("");
  const [selectedEquipId, setSelectedEquipId] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [refetchEquipTrigger, setRefetchEquipTrigger] = useState(0);
  const [terminalCode, setTerminalCode] = useState<string>("");
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const fetchDataCus = useCallback(async (group: string) => {
    try {
      const res = await getEquipment(group);
      const allData: Equipment[] = res.data;
      setEquipmentList(allData);
    } catch (error: any) {
      showError(error.response?.data);
    }
  }, []);

  const fetchTerminalInfo = useCallback(async () => {
    try {
      const response = await getTerminalInformation();
      const terminalData = response.data;
      if (terminalData && terminalData.terminalCode) {
        setTerminalCode(terminalData.terminalCode);
      }
    } catch (error) {
      console.error("Lỗi khi lấy thông tin cảng:", error);
    }
  }, []);

  useEffect(() => {
    fetchTerminalInfo();
  }, [fetchTerminalInfo]);

  // useEffect(() => {
  //   if (selectedGroup) {
  //     fetchDataCus(selectedGroup);
  //   }
  // }, [selectedGroup, fetchDataCus]);

  // Xử lý khi chọn một mã thiết bị
  const handleEquipmentChange = (value: string) => {
    setSelectedEquipNo(value);

    // Kiểm tra xem giá trị có trong danh sách không
    const selectedEquipment = equipmentList.find(
      (item) => item.equNo === value
    );

    // Reset form khi không có giá trị hoặc không có nhóm thiết bị
    if (!value || !selectedGroup) {
      form.resetFields([
        "maxWgt",
        "wph",
        "mkrName",
        "maxJob",
        "bayDirection",
        "rowDirection",
        "passTier",
      ]);
      setSelectedEquipId("");
      setIsUpdateMode(false);
      return;
    }

    // Nếu tìm thấy thiết bị trong danh sách -> Update mode
    if (selectedEquipment) {
      setSelectedEquipId(selectedEquipment.id.toString());
      setIsUpdateMode(true);
      form.setFieldsValue({
        maxWgt: selectedEquipment.maxWgt,
        wph: selectedEquipment.wph,
        mkrName: selectedEquipment.mkrName,
        maxJob: selectedEquipment.maxJob,
        bayDirection: selectedEquipment.bayDirection,
        rowDirection: selectedEquipment.rowDirection,
        passTier: selectedEquipment.passTier,
      });
    } else {
      // Nếu không tìm thấy -> Create mode
      setSelectedEquipId("");
      setIsUpdateMode(false);
      form.resetFields([
        "maxWgt",
        "wph",
        "mkrName",
        "maxJob",
        "bayDirection",
        "rowDirection",
        "passTier",
      ]);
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
        showError(t("pleaseSelectEquipmentGroup"));
        return;
      }

      if (!data.equNo) {
        showError(t("pleaseEnterEquipmentCode"));
        return;
      }
      const res = await getEquipment(selectedGroup);
      const equipmentList: Equipment[] = res.data;

      // Kiểm tra trùng lặp equNo, loại trừ thiết bị đang được update
      const isDuplicate = equipmentList.some(
        (item) =>
          item.equNo === data.equNo && item.id !== Number(selectedEquipId)
      );

      if (isDuplicate) {
        showError(t("equipmentCodeExists", { equNo: data.equNo }));
        return;
      }

      const payload = {
        equNo: data.equNo,
        maxWgt: Number(data.maxWgt),
        wph: Number(data.wph),
        mkrName: data.mkrName,
        maxJob: data.maxJob,
        bayDirection: data.bayDirection,
        rowDirection: data.rowDirection,
        passTier: Number(data.passTier),
        equType1: data.equipmentGroup,
      };

      if (selectedEquipId) {
        await updateEquipment(Number(selectedEquipId), payload);
        showSuccess(
          `${t("update_equipment_prefix")} ${data.equNo} ${t(
            "equipment_suffix"
          )}`
        );
      } else {
        await createEquipment(payload);
        showSuccess(
          `${t("create_equipment_prefix")} ${data.equNo} ${t(
            "equipment_suffix"
          )}`
        );
      }
      setRefetchEquipTrigger((prev) => prev + 1);
    } catch (error: any) {
      showError(error.response?.message || "Có lỗi xảy ra khi lưu thiết bị!");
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
                <Cselect
                  style={{ width: "100%", height: 36, borderRadius: 8 }}
                  label={t("port_code")}
                  value={terminalCode}
                  disabled
                />
              </Col>
              <Col span={12}>
                <Form.Item
                  name={"equipmentGroup"}
                  style={{ margin: 0 }}
                  rules={[
                    {
                      required: true,
                      message: t("please_enter_equipment_group"),
                    },
                  ]}
                >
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
                    onChange={async (value) => {
                      setSelectedGroup(value);
                      await fetchDataCus(value);
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name={"equNo"}
                  style={{ margin: 0 }}
                  rules={[
                    {
                      required: true,
                      message: t("please_enter_equipment_code"),
                    },
                  ]}
                >
                  <CSelectEquipmentNo
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("equipment_code")}
                    value={selectedEquipNo}
                    onChange={(val) => {
                      setSelectedEquipNo(val);
                      handleEquipmentChange(val);
                    }}
                    onSelectEquipment={(equipment) => {
                      if (equipment) {
                        setSelectedEquipId(equipment.id);
                        setIsUpdateMode(true);
                      }
                    }}
                    selectedGroup={selectedGroup}
                    refetchTrigger={refetchEquipTrigger}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name={"maxWgt"}
                  style={{ margin: 0 }}
                  rules={[
                    {
                      required: true,
                      message: t("please_enter_max_lifting_capacity"),
                    },
                  ]}
                >
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("max_lifting_capacity")}
                    type="number"
                  />
                </Form.Item>
              </Col>

              <Col style={{ position: "relative" }} span={12}>
                <Form.Item
                  name={"wph"}
                  style={{ margin: 0 }}
                  rules={[
                    { required: true, message: t("please_enter_productivity") },
                  ]}
                >
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("productivity")}
                    type="number"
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
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("equipment_name")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"passTier"} style={{ margin: 0 }}>
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("passtier")}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name={"maxJob"} style={{ margin: 0 }}>
                  <CInputLabel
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
                  gap: 10,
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
