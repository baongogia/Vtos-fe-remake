/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import AutoCompleteWithLabel from "@/components/basicUI/CAutoCompleteLabel";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { getDistinctBlock } from "@/services/om/api";
import {
  createYardDefine,
  deleteYardDefine,
  getBayByBlockYard,
  getYardDefine,
  updateYardDefine,
} from "@/services/yard/api";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { HiOutlinePencilAlt } from "react-icons/hi";
import "./index.scss";
import DraggableComponent from "./yardDesgin";
import { useWatch } from "antd/es/form/Form";
import { getTerminalInformation } from "@/services/ca/api";
import { showError, showSuccess } from "@/hooks/useNotification";

type YardDefine = {
  id: number;
  block?: string | null;
  bay: string | null;
  row: string | null;
  tier: string | null;
  capacity: number | null;
  rotation: number | null;
  thietBiBocXep: string | null;
  equipment: string | null;
  equDirection: string | null;
  bayDirection: string | null;
  rowDirection: string | null;
};

export default function YardDefine() {
  const t = useTranslations("YardDefine");
  const mes = useTranslations("HandleNotion");

  const [form] = Form.useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [blockData, setBlockData] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState("");
  const [blockID, setBlockID] = useState(""); // Kiểu `voy` là string
  const [blockOptions, setBlockOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [terminalCode, setTerminalCode] = useState<string>("");
  const [bay20Values, setBay20Values] = useState<string[]>([]);
  const [bay40Values, setBay40Values] = useState<string[]>([]);

  const bay = useWatch("bay", form);
  const row = useWatch("row", form);
  const tier = useWatch("tier", form);

  const toggleModal = () => {
    setIsModalOpen((prev) => !prev);
  };

  const fetchBlockOptions = async () => {
    try {
      const res = await getDistinctBlock();
      const dataBlocks = res.data;
      const blockDropdownOptions = dataBlocks.map((item: any) => ({
        value: item.block || "",
        label: item.block || "",
      }));
      setBlockOptions(blockDropdownOptions);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBlock = async (value: string) => {
    try {
      const res = await getYardDefine(value);
      const resBay = await getBayByBlockYard(value);
      if (res.data) {
        setBlockData(res.data);
        setBay20Values(resBay.data?.bay20 || []);
        setBay40Values(resBay.data?.bay40 || []);
        form.setFieldsValue(res.data);
        setBlockID(res.data?.id); // vesselScheduleID
      } else {
        setBlockData([]);
        setBay20Values([]);
        setBay40Values([]);
        const currentBlock = form.getFieldValue("block"); // Lấy giá trị block hiện tại
        form.resetFields(); // Reset toàn bộ form
        form.setFieldsValue({ block: currentBlock }); // Giữ lại giá trị block
      }
    } catch (error) {
      console.error("Error fetching block:", error);
      setBlockData([]);
      const currentBlock = form.getFieldValue("block");
      form.resetFields();
      form.setFieldsValue({ block: currentBlock });
    }
  };

  const fetchTerminalInfo = useCallback(async () => {
    try {
      const response = await getTerminalInformation();
      const terminalData = response.data;
      if (terminalData && terminalData.terminalCode) {
        setTerminalCode(terminalData.terminalCode);
      }
    } catch (error) {
      console.error(t("terminal_info_error"), error);
    }
  }, []);

  useEffect(() => {
    fetchBlockOptions();
    fetchTerminalInfo();
  }, [fetchTerminalInfo]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onSave = async (values: any) => {
    try {
      if (!selectedBlock) {
        showError(t("please_select_block"));
        return;
      }

      let existingBlock = null;
      try {
        const res = await getYardDefine(selectedBlock);
        existingBlock = res.data;
      } catch (error) {
        console.log(error);
      }
      values.rotation = Number(values.rotation);
      const payload = { ...values };

      if (existingBlock) {
        await updateYardDefine(existingBlock.id, payload);
        showSuccess(`${t("update_yard_prefix")} ${values.block} ${t("update_yard_suffix")}`);
        form.resetFields();
      } else {
        await createYardDefine(payload);
        showSuccess(`${t("create_yard_prefix")} ${values.block} ${t("create_yard_suffix")}`);
        fetchBlockOptions();
        form.resetFields();
      }
    } catch (error: any) {
      showError(
        t("save_yard_error") + (error.response?.data || error.message)
      );
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedBlock) {
        await deleteYardDefine(blockID);
        showSuccess(mes("success.dataDeleted"));
        form.resetFields();
        fetchBlockOptions();
      } else {
        showError(mes("error.undefineData"));
      }
    } catch (error: any) {
      showError(error.response?.data.message || error.message);
    }
  };
  useEffect(() => {
    if (bay && row && tier) {
      const computedCapacity = Number(bay) * Number(row) * Number(tier);
      form.setFieldsValue({ capacity: computedCapacity });
    } else {
      form.setFieldsValue({ capacity: null });
    }
  }, [bay, row, tier, form]);

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <Form form={form} onFinish={onSave}>
            <Row gutter={[12, 12]}>
              <Col span={6}>
                <Form.Item
                  name="block"
                  rules={[{ required: true, message: t("please_enter_block") }]}
                >
                  <AutoCompleteWithLabel
                    label="Block"
                    value={form.getFieldValue("block")}
                    options={blockOptions}
                    onChange={(value) => {
                      setSelectedBlock(value);
                      fetchBlock(value);
                      form.setFieldsValue({ block: value });
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="capacity">
                  <CInputLabel
                    disabled
                    style={{ width: "100%", height: 36 }}
                    label={t("capacity")}
                    // value={capacity}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="rotation">
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("rotate_angle")}
                    options={[
                      { value: 0, label: "0" },
                      { value: 90, label: "90" },
                      { value: 180, label: "180" },
                      { value: 270, label: "270" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item>
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("port_code")}
                    value={terminalCode}
                    disabled
                    // options={[
                    //   { value: "1", label: "HAP" },
                    //   { value: "2", label: "HAPPP" },
                    //   { value: "3", label: "HAPAN" },
                    // ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Divider style={{ margin: 0, color: "black" }} />
              </Col>
              <Col span={8}>
                <Form.Item
                  name="bay"
                  rules={[{ required: true, message: t("please_enter_bay") }]}
                >
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Bay"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="row"
                  rules={[{ required: true, message: t("please_enter_row") }]}
                >
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Row"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="tier"
                  rules={[{ required: true, message: t("please_enter_tier") }]}
                >
                  <CInputLabel
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={"Tier"}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="thietBiBocXep"
                  rules={[
                    {
                      required: true,
                      message: t("please_enter_handling_equipment"),
                    },
                  ]}
                >
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("handling_equipment")}
                    options={[
                      { value: "T", label: "T/C" },
                      { value: "S", label: "S/C" },
                      { value: "R", label: "R/S" },
                      { value: "F", label: "F/L" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: "22px",
                  position: "relative",
                }}
                span={12}
              >
                <Divider style={{ margin: 0, color: "black" }} />
                <Cbutton
                  style={{
                    position: "absolute",
                    right: 80,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 12,
                    gap: 8,
                  }}
                  icon={<HiOutlinePencilAlt />}
                  onClick={() => setIsModalOpen(true)}
                  origin={{
                    color: "#5DC9EF",
                    border: "1px solid #5DC9EF",
                    hoverColor: "#5DC9EF",
                    hoverBgColor: "#5DC9EF",
                    bgcolor: "#fff",
                  }}
                >
                  {t("blockDesign")}
                </Cbutton>
              </Col>
              <Col span={12}>
                <Form.Item name="equipment">
                  <CEquipmentSelect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("device")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="equDirection">
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("device_direction")}
                    options={[
                      { value: "Left", label: t("direction_left_to_right") },
                      { value: "Right", label: t("direction_right_to_left") },
                      { value: "Both", label: t("both") },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="bayDirection">
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("bay_direction")}
                    options={[
                      { value: "1", label: t("begin") },
                      { value: "2", label: t("end") },
                      { value: "3", label: t("both") },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="rowDirection">
                  <Cselect
                    style={{ width: "100%", height: 36, borderRadius: 8 }}
                    label={t("row_direction")}
                    options={[
                      { value: "1", label: t("left") },
                      { value: "2", label: t("right") },
                      { value: "3", label: t("both") },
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
                    gap: 12,
                    marginRight: 6,
                  }}
                >
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 24px",
                    }}
                    onClick={() => form.resetFields()}
                  >
                    {t("reset")}
                  </Cbutton>
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 24px",
                    }}
                    origin={{ bgcolor: "#349476", hoverBgColor: "#9ddcc8" }}
                    onClick={() => form.submit()}
                  >
                    {t("save")}
                  </Cbutton>
                </div>
              </div>
            </Row>
          </Form>
        }
      />
      <DraggableComponent
        isOpen={isModalOpen}
        blockData={blockData}
        bay20Values={bay20Values}
        bay40Values={bay40Values}
        onClose={toggleModal}
      />
    </>
  );
}
