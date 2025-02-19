"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { HiOutlinePencilAlt } from "react-icons/hi";
import React, { useEffect, useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
// import Draggable from "react-draggable";
// import { IoMdClose } from "react-icons/io";

import DraggableComponent from "./yardDesgin";
export interface Block {
  id: number;
  block: string;
  capacity: string; //block.MXBAY * block.MXROW * block.MXTIER
  dec: string;
  yardId: string; //mã cảng
  fac: string; //thiết bị bốc xếp
  mxBay: string;
  mxRow: string;
  mxTier: string;
  equNo: string; //thiết bị
  equipDirection: string; //Hướng thiết bị
  bayDirection: string; //Bay_Direction
  rowDirection: string; //Row_Direction
}

export default function YardDefine() {
  const t = useTranslations("YardDefine");
  const [block] = useState<Block[]>([
    {
      id: 1,
      block: "A1",
      capacity: "100",
      dec: "0",
      yardId: "HAP",
      fac: "T",
      mxBay: "5",
      mxRow: "5",
      mxTier: "5",
      equNo: "HA1",
      equipDirection: "Left",
      bayDirection: "1",
      rowDirection: "1",
    },
    {
      id: 2,
      block: "A2",
      capacity: "200",
      dec: "90",
      yardId: "HAP",
      fac: "S",
      mxBay: "15",
      mxRow: "25",
      mxTier: "6",
      equNo: "HA2",
      equipDirection: "Right",
      bayDirection: "2",
      rowDirection: "2",
    },
    {
      id: 3,
      block: "A3",
      capacity: "300",
      dec: "180",
      yardId: "HAP",
      fac: "R",
      mxBay: "12",
      mxRow: "18",
      mxTier: "4",
      equNo: "HA3",
      equipDirection: "Both",
      bayDirection: "3",
      rowDirection: "3",
    },
    {
      id: 4,
      block: "A4",
      capacity: "150",
      dec: "270",
      yardId: "HAP",
      fac: "F",
      mxBay: "8",
      mxRow: "22",
      mxTier: "5",
      equNo: "HA4",
      equipDirection: "Left",
      bayDirection: "1",
      rowDirection: "2",
    },
    {
      id: 5,
      block: "A5",
      capacity: "250",
      dec: "0",
      yardId: "HAP",
      fac: "T",
      mxBay: "18",
      mxRow: "24",
      mxTier: "7",
      equNo: "HA1",
      equipDirection: "Right",
      bayDirection: "2",
      rowDirection: "3",
    },
    {
      id: 6,
      block: "A6",
      capacity: "180",
      dec: "180",
      yardId: "HAP",
      fac: "S",
      mxBay: "14",
      mxRow: "20",
      mxTier: "6",
      equNo: "HA2",
      equipDirection: "Both",
      bayDirection: "3",
      rowDirection: "1",
    },
    {
      id: 7,
      block: "A7",
      capacity: "220",
      dec: "90",
      yardId: "HAP",
      fac: "R",
      mxBay: "16",
      mxRow: "19",
      mxTier: "5",
      equNo: "HA3",
      equipDirection: "Left",
      bayDirection: "1",
      rowDirection: "3",
    },
    {
      id: 8,
      block: "A8",
      capacity: "260",
      dec: "90",
      yardId: "HAP",
      fac: "F",
      mxBay: "20",
      mxRow: "26",
      mxTier: "8",
      equNo: "HA4",
      equipDirection: "Right",
      bayDirection: "2",
      rowDirection: "1",
    },
    {
      id: 9,
      block: "A9",
      capacity: "190",
      dec: "90",
      yardId: "HAP",
      fac: "T",
      mxBay: "12",
      mxRow: "23",
      mxTier: "6",
      equNo: "HA1",
      equipDirection: "Both",
      bayDirection: "3",
      rowDirection: "2",
    },
    {
      id: 10,
      block: "A10",
      capacity: "300",
      dec: "90",
      yardId: "HAP",
      fac: "S",
      mxBay: "15",
      mxRow: "24",
      mxTier: "7",
      equNo: "HA2",
      equipDirection: "Left",
      bayDirection: "1",
      rowDirection: "3",
    },
  ]);
  const [form] = Form.useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const toggleModal = () => {
    setIsModalOpen((prev) => !prev);
  };
  const handleBlockChange = (value: string | null) => {
    // Find the block object
    const selected = block.find((b) => b.block === value);
    // Update form values if the block is found
    if (selected) {
      form.setFieldsValue(selected);
      setSelectedBlock(selected);
    } else {
      form.resetFields(); // Reset form if no block is selected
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
  return (
    <>
      {" "}
      <LayoutContent
        layoutType={1}
        content1={
          <Form form={form} className="from-quey" layout="vertical">
            <Row gutter={[12, 12]}>
              <Col span={6}>
                <Form.Item name="block">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={"Block"}
                    onChange={handleBlockChange}
                    options={[
                      { value: null, label: "" },
                      { value: "A1", label: "A1" },
                      { value: "A2", label: "A2" },
                      { value: "A3", label: "A3" },
                      { value: "A4", label: "A4" },
                      { value: "A5", label: "A5" },
                      { value: "A6", label: "A6" },
                      { value: "A7", label: "A7" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="capacity">
                  <Cselect
                    disabled
                    style={{ width: "100%", height: 36 }}
                    label={t("capacity")}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="dec">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("rotate_angle")}
                    options={[
                      { value: null, label: "" },
                      { value: "0", label: "0" },
                      { value: "90", label: "90" },
                      { value: "180", label: "180" },
                      { value: "270", label: "270" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="yardId">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("port_code")}
                    options={[
                      { value: null, label: "" },
                      { value: "HAP", label: "HAP" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Divider style={{ margin: 0, color: "black" }} />
              </Col>
              <Col span={8}>
                <Form.Item name="mxBay">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Bay"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="mxRow">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Row"}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="mxTier">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={"Tier"}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="fac">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("handling_equipment")}
                    options={[
                      { value: null, label: "" },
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
                    className=""
                  >
                    <HiOutlinePencilAlt size={20} />
                    {t("blockDesign")}
                  </div>
                </Cbutton>
              </Col>
              <Col span={12}>
                <Form.Item name="equNo">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("device")}
                    options={[
                      { value: null, label: "" },
                      { value: "HA1", label: "HA1" },
                      { value: "HA2", label: "HA2" },
                      { value: "HA3", label: "HA3" },
                      { value: "HA4", label: "HA4" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="equipDirection">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("device_direction")}
                    options={[
                      { value: null, label: "" },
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
                      { value: null, label: "" },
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
                      { value: null, label: "" },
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
                >
                  {t("reset")}
                </Cbutton>
              </div>
            </Row>
          </Form>
        }
      />
      <DraggableComponent
        isOpen={isModalOpen}
        selectedBlock={selectedBlock}
        onClose={toggleModal}
      />
    </>
  );
}
