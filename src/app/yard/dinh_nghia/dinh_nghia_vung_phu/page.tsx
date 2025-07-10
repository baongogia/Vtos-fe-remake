/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import Cbutton from "@/components/basicUI/Cbutton";
import {
  createAreaYard,
  deleteAreaYard,
  getAreaYard,
  updateAreaYard,
} from "@/services/yard/api";
import { getEquipment, getTerminalInformation } from "@/services/ca/api";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { toast } from "react-toastify";
import CSelectSAreaEdit from "@/components/basicUI/CapiSelect/CSelectSAreaEdit";
import { getAreaInfor } from "@/services/selectTableApi";
import useDebounce from "@/hooks/useDebounce";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { showInfo, showSuccess } from "@/hooks/useNotification";

export default function SubAreaDefine() {
  const t = useTranslations("SubAreaDefine");
  const mes = useTranslations("HandleNotion");

  const [form] = Form.useForm();
  const [area, setArea] = useState<string | null>(null);
  const [areaID, setAreaID] = useState(""); // Kiểu `voy` là string
  const [equipOptions, setEquipOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [initialValues, setInitialValues] = useState<any>(null);
  const [terminalCode, setTerminalCode] = useState<string>("");
  const fetchEqOptions = useCallback(async () => {
    const getEq = await getEquipment();
    const EqData = getEq.data.data.map((item: any) => ({
      label: item.equNo,
      value: item.equNo,
    }));
    setEquipOptions(EqData);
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
    fetchEqOptions();
    fetchTerminalInfo();
  }, [fetchEqOptions, fetchTerminalInfo]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const debouncedValue = useDebounce(area, 500);
  const [existingArea, setExistingArea] = useState<boolean>(true);
  useEffect(() => {
    const loadAreaData = async () => {
      try {
        if (debouncedValue === "" || debouncedValue === null) {
          form.resetFields(["equNo", "capacity", "areaUse", "deg"]);
          setInitialValues(null);
          return;
        }
        const resCheck = await getAreaInfor();
        const existingAreass: any[] = resCheck.data;
        const checkArea = existingAreass.some(
          (item) => item.area === debouncedValue
        );
        setExistingArea(
          existingAreass.some((item) => item.area === debouncedValue)
        );
        if (checkArea === false) {
          form.resetFields(["equNo", "capacity", "areaUse", "deg"]);
          setInitialValues(null);
          return;
        }
        const res = await getAreaYard(debouncedValue);
        const areaList = res.data;
        form.setFieldsValue(areaList);
        setAreaID(res.data.id);
        setInitialValues(areaList); // Store initial values
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu khu vực:", error);
      }
    };

    loadAreaData();
  }, [debouncedValue]);

  const onSave = async (values: any) => {
    try {
      store.dispatch(clearAllItemErrors());
      await form.validateFields(); // Validate lại form

      if (!area) {
        toast.error(t("please_enter_area"));
        return;
      }
      const payload = {
        area: values.area || area,
        equNo: values.equNo || null,
        capacity: values.capacity || null,
        areaUse: values.areaUse || null,
        deg: values.deg ? parseFloat(values.deg) : null,
      };

      if (existingArea) {
        // Check if values have changed
        const hasChanges = (
          Object.keys(payload) as (keyof typeof payload)[]
        ).some((key) => payload[key] !== initialValues?.[key]);
        if (!hasChanges) {
          showInfo(t("no_changes_to_update"));
          return;
        }
        await updateAreaYard(values.id, payload);
        showSuccess(`${t("update_sub_area_prefix")} ${values.area} ${t("sub_area_suffix")}`);
        setInitialValues(payload); // Update initial values after successful update
      } else {
        await createAreaYard(payload);
        showSuccess(`${t("create_sub_area_prefix")} ${values.area} ${t("sub_area_suffix")}`);
        setInitialValues(payload); // Set initial values after creation
      }
    } catch (error: any) {
      toast.error(
        t("save_sub_area_error") + (error.response?.data || error.message)
      );
    }
  };

  const handleDelete = async () => {
    try {
      if (area) {
        await deleteAreaYard(areaID);
        showSuccess(mes("success.dataDeleted"));
        form.resetFields();
        setArea(null);
        setAreaID("");
        setExistingArea(false);
        setInitialValues(null);
        store.dispatch(clearAllItemErrors());
      } else {
        toast.error(mes("error.undefineData"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.deletingDatas") + (error.response?.data || error.message)
      );
    }
  };

  const resetClick = async () => {
    try {
      form.resetFields();
      setArea(null);
      setAreaID("");
      setExistingArea(false);
      setInitialValues(null);
      store.dispatch(clearAllItemErrors());
    } catch (error: any) {
      console.log(error);
    }
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Form
            form={form}
            layout="vertical"
            onFinish={(values) => {
              store.dispatch(clearAllItemErrors());
              onSave(values);
            }}
          >
            <Row gutter={[12, 12]}>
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
                  style={{ margin: 0 }}
                  name={"area"}
                  rules={[{ required: true, message: t("please_enter_area") }]}
                >
                  <CSelectSAreaEdit
                    style={{ width: "100%", height: 36 }}
                    label={t("area")}
                    allowClear
                    value={area || ""}
                    onChange={(value) => setArea(value)}
                  />
                </Form.Item>
              </Col>

              <Col
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  position: "relative",
                }}
                span={24}
              >
                <Divider style={{ margin: "12px 0", color: "black" }} />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 12,
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      backgroundColor: "",
                      fontWeight: 600,
                      paddingRight: 8,
                    }}
                  >
                    {t("sub_area_info")}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <Form.Item
                  style={{ margin: 0 }}
                  name={"areaUse"}
                  rules={[
                    {
                      required: true,
                      message: t("please_enter_purpose_of_use"),
                    },
                  ]}
                >
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("purpose_of_use")}
                    options={[
                      { label: t("close_pull"), value: "S" },
                      { label: t("transshipment"), value: "M" },
                      { label: t("device_door"), value: "E" },
                      { label: t("clean"), value: "W" },
                      { label: t("empty_cont"), value: "P" },
                      { label: t("empty_cont"), value: "A" },
                      { label: t("dangerous_cont"), value: "I" },
                      { label: t("damaged_cont"), value: "R" },
                      { label: t("storage_cont"), value: "V" },
                      { label: t("over_cont"), value: "O" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col style={{ position: "relative" }} span={12}>
                <Form.Item style={{ margin: 0 }} name={"capacity"}>
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("capacity")}
                  />
                </Form.Item>

                <div
                  style={{
                    position: "absolute",
                    top: 7,
                    right: 20,
                    fontWeight: 600,
                  }}
                >
                  Teu
                </div>
              </Col>
              <Col span={12}>
                <Form.Item
                  style={{ margin: 0 }}
                  name={"equNo"}
                  rules={[
                    { required: true, message: t("please_equipment_code") },
                  ]}
                >
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("equipment_code")}
                    options={equipOptions}
                  />
                </Form.Item>
                <Form.Item style={{ margin: 0, display: "none" }} name={"id"}>
                  <Cselect label="id" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item style={{ margin: 0 }} name={"deg"}>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("rotate_angle")}
                    options={[
                      { label: "0", value: "0" },
                      { label: "90", value: "90" },
                      { label: "180", value: "180" },
                      { label: "270", value: "270" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "100%",
                  paddingLeft: "6px",
                }}
              >
                <Cbutton
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    padding: "0 24px",
                    // backgroundColor: "#FC9595"
                  }}
                  origin={{ bgcolor: "#d83232", hoverBgColor: "#FC9595" }}
                  onClick={handleDelete} // Gọi hàm update
                >
                  {t("delete")}
                </Cbutton>
                <div
                  style={{
                    display: "flex",
                    marginRight: 6,
                    gap: 10,
                  }}
                >
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 24px",
                    }}
                    onClick={resetClick}
                    origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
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
              </div>
            </Row>
          </Form>
        </>
      }
    />
  );
}
