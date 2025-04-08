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
    setInputValue(
      `${selectedDevice || ""} - ${selectedBlock || ""} - ${selectedBay || ""}`
    );
    setIsModalOpen(false);
    toast.success(mes("successs"));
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
      {/* Modal */}
      <Modal
        // title=
        width={800}
        height={400}
        onCancel={handleCancel}
        onOk={handleOk}
        open={isModalOpen}
        centered
        footer={null}
        title={null}
        className="equipment-modal"
        style={{ position: "relative" }}
      >
        <div
          style={{
            position: "absolute",
            width: "100%",
            backgroundColor: "rgba(35, 85, 173, 1)",
            color: "white",
            padding: 12,
            borderRadius: 8,
            boxShadow: "0 2px 4px #fff",
          }}
        >
          {/* Title */}
          <h2
            style={{
              marginBottom: 12,
              textTransform: "uppercase",
              color: "rgba(35, 85, 173, 1)",
              backgroundColor: "white",
              borderRadius: 4,
              textAlign: "center",
            }}
          >
            {t("titleModal")}
          </h2>
          {/* Content */}
          <div style={{ display: "flex", gap: "20px", width: "100%" }}>
            {/* Danh sách Thiết bị */}
            <div style={{ flex: 1 }}>
              <Typography.Title style={{ color: "white" }} level={4}>
                {t("device")}
              </Typography.Title>
              <List
                dataSource={devices}
                style={{ border: "1px solid #fff", borderRadius: "4px" }}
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
                      paddingLeft: "12px",
                      borderBottom: "1px solid #fff",
                      background:
                        selectedDevice === item ? "white" : "transparent",
                      color: selectedDevice === item ? "#0056b3" : "white",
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
                <Typography.Title style={{ color: "white" }} level={4}>
                  Block
                </Typography.Title>
                <List
                  style={{ border: "1px solid #fff", borderRadius: "4px" }}
                  dataSource={blocksByDevice[selectedDevice] || []}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => {
                        setSelectedBlock(item);
                        setSelectedBay(null);
                      }}
                      style={{
                        cursor: "pointer",
                        paddingLeft: "12px",
                        borderBottom: "1px solid #fff",
                        background:
                          selectedBlock === item ? "white" : "transparent",
                        color: selectedBlock === item ? "#0056b3" : "white",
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
                <Typography.Title style={{ color: "white" }} level={4}>
                  Bay
                </Typography.Title>
                <List
                  style={{ border: "1px solid #fff", borderRadius: "4px" }}
                  dataSource={baysByBlock[selectedBlock] || []}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => {
                        setSelectedBay(item);
                      }}
                      style={{
                        cursor: "pointer",
                        paddingLeft: "12px",
                        borderBottom: "1px solid #fff",
                        background:
                          selectedBay === item ? "white" : "transparent",
                        color: selectedBay === item ? "#0056b3" : "white",
                      }}
                    >
                      {item}
                    </List.Item>
                  )}
                />
              </div>
            )}
          </div>
          {/* Button */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "12px",
              gap: "12px",
            }}
          >
            <Cbutton
              onClick={handleCancel}
              origin={{ color: "white", bgcolor: "#D83232" }}
              style={{ padding: "0 20px" }}
              key="back"
            >
              {t("cancel")}
            </Cbutton>

            <Cbutton key="submit" onClick={handleOk}>
              {t("choose")}
            </Cbutton>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default InputEquipment;
