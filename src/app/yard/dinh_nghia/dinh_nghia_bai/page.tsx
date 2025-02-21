/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { HiOutlinePencilAlt } from "react-icons/hi";
import React, { useEffect, useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import DraggableComponent from "./yardDesgin";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import { getYardDefine } from "@/services/yard/api";
import { toast } from "react-toastify";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";

export default function YardDefine() {
  const t = useTranslations("YardDefine");
  const [form] = Form.useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [blockData, setBlockData] = useState([]);
  const toggleModal = () => {
    setIsModalOpen((prev) => !prev);
  };

  const fetchBlock = async (value: string) => {
    try {
      const res = await getYardDefine(value);
      setBlockData(res.data);
      form.setFieldsValue({
        capacity: res.data.capacity,
        rotation: res.data.rotation,
        bay: res.data.bay,
        row: res.data.row,
        tier: res.data.tier,
        thietBiBocXep: res.data.thietBiBocXep,
        equipment: res.data.equipment,
        equDirection: res.data.equDirection,
        bayDirection: res.data.bayDirection,
        rowDirection: res.data.rowDirection,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleBlockChange = (value: string) => {
    fetchBlock(value);
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onSave = (values: any) => {
    try {
      if (!values.block) {
        toast.error("Vui lòng chọn block!");
        return;
      }
      // const res = await getAreaYard();
      // const existingBlocks: any[] = res.data;
      // const existingBlock = existingBlocks.find(
      //   (item) => item.equNo === values.equNo
      // );
      const payload = {
        capacity: values.capacity,
        rotation: values.rotation,
        bay: values.bay,
        row: values.row,
        tier: values.tier,
        thietBiBocXep: values.thietBiBocXep,
        equipment: values.equipment,
        equDirection: values.equDirection,
        bayDirection: values.bayDirection,
        rowDirection: values.rowDirection,
      };
      console.log(payload);
      // if (existingArea) {
      //   await updateYardDefine(existingArea.id, payload);
      //   toast.success(`Cập nhật vùng phụ ${values.area} thành công!`);
      // } else {
      //   await createYardDefine(payload);
      //   toast.success(`Tạo mới vùng phụ ${values.area} thành công!`);
      // }
    } catch (error: any) {
      toast.error(
        "Lỗi khi lưu vùng phụ: " + (error.response?.data || error.message)
      );
    }
  };

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            className="from-quey"
            layout="vertical"
            onFinish={onSave}
          >
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <Form.Item name="block">
                  <CblockSelect
                    style={{ width: "100%", height: 36 }}
                    label={"Block"}
                    onChange={handleBlockChange}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="capacity">
                  <Cselect
                    disabled
                    style={{ width: "100%", height: 36 }}
                    label={t("capacity")}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="rotation">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("rotate_angle")}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Divider style={{ margin: 0, color: "black" }} />
              </Col>
              <Col span={8}>
                <Form.Item name="bay">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Bay"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="row">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Row"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="tier">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Tier"}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="thietBiBocXep">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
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
                  onClick={() => setIsModalOpen(true)}
                  origin={{
                    bgcolor: "white",
                    color: "#5DC9EF",
                    border: "1px solid #5DC9EF",
                    hoverColor: "#5DC9EF",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      backgroundColor: "white",
                    }}
                  >
                    <HiOutlinePencilAlt size={20} />
                    {t("blockDesign")}
                  </div>
                </Cbutton>
              </Col>
              <Col span={12}>
                <Form.Item name="equipment">
                  <CEquipmentSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("device")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="equDirection">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("device_direction")}
                    options={[
                      { value: "Left", label: "Từ Trái Sang" },
                      { value: "Right", label: "Từ Phải Sang" },
                      { value: "Both", label: "Cả Hai" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="bayDirection">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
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
                <Form.Item name="rowDirection">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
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
        }
      />
      <DraggableComponent
        isOpen={isModalOpen}
        blockData={blockData}
        onClose={toggleModal}
      />
    </>
  );
}
