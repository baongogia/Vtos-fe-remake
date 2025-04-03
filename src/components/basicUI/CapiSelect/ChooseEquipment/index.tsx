/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { Modal, List, Typography, Input } from "antd";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { AiOutlineEnvironment } from "react-icons/ai";
import { MdChangeCircle } from "react-icons/md";
import Cbutton from "../../Cbutton";
import "./index.scss";

interface InputEquipmentProps {
  onSelectEquip?: (selectedDevice: any) => void;
  onSelectBlock?: (selectedBlock: any) => void;
  onSelectBay?: (selectedBay: any) => void;
}

const InputEquipment: React.FC<InputEquipmentProps> = ({
  onSelectEquip,
  onSelectBlock,
  onSelectBay,
}) => {
  const t = useTranslations("InputEquipment");
  const mes = useTranslations("HandleNotion");
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [selectedBay, setSelectedBay] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      toast.info(mes("nofind"));
    } else {
      setInputValue(e.target.value);
    }
  };

  // Danh sách dữ liệu (có thể thay thế bằng API)
  const devices = ["Thiết bị A", "Thiết bị B", "Thiết bị C"];
  const blocksByDevice: Record<string, string[]> = {
    "Thiết bị A": ["Block 1", "Block 2", "APRON", "MR"],
    "Thiết bị B": ["Block 3", "Block 4"],
    "Thiết bị C": ["Block 5", "Block 6"],
  };
  const baysByBlock: Record<string, string[]> = {
    "Block 1": ["Bay A", "Bay B"],
    "Block 2": ["Bay C", "Bay D"],
    "Block 3": ["Bay E", "Bay F"],
    "Block 4": ["Bay G", "Bay H"],
    "Block 5": ["Bay I", "Bay J"],
    "Block 6": ["Bay K", "Bay L"],
  };

  const handleOk = () => {
    if (onSelectEquip && selectedDevice) {
      onSelectEquip(selectedDevice);
    }
    if (onSelectBlock && selectedBlock) {
      onSelectBlock(selectedBlock);
    }
    if (onSelectBay && selectedBay) {
      onSelectBay(selectedBay);
    }
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <Input
        placeholder={t("selectEquipment")}
        value={inputValue}
        className="input-container"
        onClick={showModal}
        onChange={handleInputChange}
        prefix={<AiOutlineEnvironment style={{ color: "#EFB008" }} />}
        suffix={
          <MdChangeCircle
            size={20}
            style={{ color: "#EFB008" }}
            onClick={showModal}
          />
        }
        // disabled={disabled}
      />
      <Modal
        //   visible={visible}
        title={t("titleModal")}
        width={800}
        onCancel={handleCancel}
        onOk={handleOk}
        open={isModalOpen}
        footer={[
          <Cbutton
            onClick={handleCancel}
            origin={{ color: "white", bgcolor: "#D83232" }}
            key="back"
          >
            {t("cancel")}
          </Cbutton>,
          <Cbutton key="submit" onClick={handleOk}>
            {t("choose")}
          </Cbutton>,
        ]}
      >
        <div style={{ display: "flex", gap: "20px" }}>
          {/* Danh sách Thiết bị */}
          <div style={{ flex: 1 }}>
            <Typography.Title level={4}>{t("device")}</Typography.Title>
            <List
              bordered
              dataSource={devices}
              renderItem={(item) => (
                <List.Item
                  onClick={() => {
                    setSelectedDevice(item);
                    setInputValue(item);
                    setSelectedBlock(null);
                    setSelectedBay(null);
                  }}
                  style={{
                    cursor: "pointer",
                    background: selectedDevice === item ? "#0056b3" : "white",
                    color: selectedDevice === item ? "white" : "black",
                  }}
                >
                  {item}
                </List.Item>
              )}
            />
          </div>

          {/* Danh sách Block (hiện khi chọn Thiết bị) */}
          {selectedDevice && (
            <div style={{ flex: 1 }}>
              <Typography.Title level={4}>Block</Typography.Title>
              <List
                bordered
                dataSource={blocksByDevice[selectedDevice] || []}
                renderItem={(item) => (
                  <List.Item
                    onClick={() => {
                      setSelectedBlock(item);
                      setSelectedBay(null);
                    }}
                    style={{
                      cursor: "pointer",
                      background: selectedBlock === item ? "#0056b3" : "white",
                      color: selectedBlock === item ? "white" : "black",
                    }}
                  >
                    {item}
                  </List.Item>
                )}
              />
            </div>
          )}

          {/* Danh sách Bay (hiện khi chọn Block) */}
          {selectedBlock && (
            <div style={{ flex: 1 }}>
              <Typography.Title level={4}>Bay</Typography.Title>
              <List
                bordered
                dataSource={baysByBlock[selectedBlock] || []}
                renderItem={(item) => (
                  <List.Item
                    onClick={() => {
                      setSelectedBay(item);
                    }}
                    style={{
                      cursor: "pointer",
                      background: selectedBay === item ? "#0056b3" : "white",
                      color: selectedBay === item ? "white" : "black",
                    }}
                  >
                    {item}
                  </List.Item>
                )}
              />
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default InputEquipment;
