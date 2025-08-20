/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { getBayChe, getBlockChe, getThietBiChe } from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Input, List, Modal, notification, Typography } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineEnvironment } from "react-icons/ai";
import { MdChangeCircle } from "react-icons/md";
import Cbutton from "../../Cbutton";
import "./index.scss";

interface InputEquipmentProps {
  onSelectEquip?: (selectedDevice: any) => void;
  onSelectBlock?: (selectedBlock: any) => void;
  onSelectBay?: (selectedBay: any) => void;
  onBayListChange?: (bayList: string[]) => void;
  initialBlock?: { location: string; type: string } | null;
  initialBay?: string;
}

const InputEquipment: React.FC<InputEquipmentProps> = ({
  onSelectEquip,
  onSelectBlock,
  onSelectBay,
  onBayListChange,
  initialBlock,
  initialBay,
}) => {
  const t = useTranslations("InputEquipment");
  const [api, contextHolder] = notification.useNotification();
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string>("");
  const [selectedBlock, setSelectedBlock] = useState<{
    location: string;
    type: string;
  } | null>(initialBlock || null);
  const [selectedBay, setSelectedBay] = useState<string>(initialBay || "");

  // Update state when props change
  useEffect(() => {
    if (initialBlock) {
      setSelectedBlock(initialBlock);
    }
  }, [initialBlock]);

  useEffect(() => {
    if (initialBay) {
      setSelectedBay(initialBay);
    }
  }, [initialBay]);

  // Update input value display when selected values change
  useEffect(() => {
    if (selectedDevice || selectedBlock || selectedBay) {
      setInputValue(
        `${selectedDevice || ""} - ${selectedBlock?.location || ""}  ${
          selectedBay ? `- ${selectedBay}` : ""
        }`
      );
    }
  }, [selectedDevice, selectedBlock, selectedBay]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      api.info({
        message: t("notify"),
        description: t("no_data"),
        placement: "topRight",
        duration: 3,
      });
    } else {
      setInputValue(e.target.value);
    }
  };

  // Danh sách dữ liệu (có thể thay thế bằng API)
  const [devices, setDevices] = useState<string[]>([]);
  const [blocksByDevice, setBlockByDevice] = useState<Record<string, string[]>>(
    {}
  );
  const [baysByBlock, setBaysByBlock] = useState<Record<string, string[]>>({});

  const fetchAllOptions = useCallback(async () => {
    try {
      // Fetch thiết bị
      const equipmentsRes = await getThietBiChe("RS");
      const deviceList =
        equipmentsRes?.data?.data?.map((item: any) => item.equNo) || [];
      setDevices(deviceList);

      if (selectedDevice) {
        const blocksRes = await getBlockChe(selectedDevice);
        const blockList =
          blocksRes?.data?.map((item: any) => ({
            location: item.iLocation,
            type: item.iType,
          })) || [];
        setBlockByDevice((prev) => ({
          ...prev,
          [selectedDevice]: blockList,
        }));

        if (selectedBlock) {
          const searchFilter: any = [
            {
              key: "block",
              type: FilterOperationType.Ilike,
              value: selectedBlock.location,
            },
          ];
          const baysRes = await getBayChe(searchFilter);
          const bayList = Array.from(
            new Set(baysRes?.data?.data?.map((item: any) => item.bay) || [])
          ) as string[];
          onBayListChange?.(bayList);
          setBaysByBlock((prev) => ({
            ...prev,
            [selectedBlock as any]: bayList,
          }));
        }
      }
    } catch (error: any) {
      api.error({
        message: "Lỗi",
        description: error.message,
        placement: "topRight",
        duration: 3,
      });
    }
  }, [selectedDevice, selectedBlock, onBayListChange, api]);

  React.useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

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
      `${selectedDevice || ""} - ${selectedBlock?.location || ""}  ${
        selectedBay ? `- ${selectedBay}` : ""
      }`
    );
    setIsModalOpen(false);
    api.success({
      message: t("success"),
      description: t("load_success"),
      placement: "topRight",
      duration: 3,
    });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showModal = (e: any) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };

  return (
    <>
      {contextHolder}
      <Input
        placeholder={t("selectEquipment")}
        value={inputValue}
        className="input-container"
        readOnly
        inputMode="none"
        onMouseDown={(e) => {
          e.preventDefault();
        }}
        onFocus={(e) => {
          e.target.blur();
        }}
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
      />
      {/* Modal */}
      <Modal
        width="min(90vw, 800px)"
        onCancel={handleCancel}
        onOk={handleOk}
        open={isModalOpen}
        centered
        footer={null}
        title={null}
        closable={false}
        maskClosable={true}
        className="equipment-modal"
        style={{
          maxHeight: "85vh",
        }}
        bodyStyle={{
          padding: 0,
          maxHeight: "80vh",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(35, 85, 173, 1)",
            color: "white",
            padding: "16px",
            borderRadius: 8,
            boxSizing: "border-box",
            maxHeight: "80vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
          }}
        >
          {/* Title */}
          <h2
            style={{
              marginBottom: 16,
              marginTop: 0,
              textTransform: "uppercase",
              color: "rgba(35, 85, 173, 1)",
              backgroundColor: "white",
              borderRadius: 4,
              textAlign: "center",
              padding: "12px",
              flexShrink: 0,
            }}
          >
            {t("titleModal")}
          </h2>
          {/* Content */}
          <div
            className="modal-content-wrapper"
            style={{
              display: "flex",
              gap: "12px",
              width: "100%",
              flexWrap: "wrap",
              minHeight: "300px",
              flex: 1,
              overflow: "auto",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <Typography.Title style={{ color: "white" }} level={4}>
                {t("device")}
              </Typography.Title>
              {/* Danh sách Thiết bị */}
              <div
                style={{
                  flex: 1,
                  maxHeight: 400,
                  overflow: "auto",
                  border: "1px solid #fff",
                  borderRadius: "4px",
                }}
                className="scroll-list hide-scrollbar"
              >
                <List
                  dataSource={devices}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => {
                        setSelectedDevice(item);
                        setInputValue(item);
                        setSelectedBlock(null);
                        setSelectedBay("");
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
            </div>

            {/* Danh sách Block (hiện khi chọn Thiết bị) */}
            {selectedDevice && (
              <div
                style={{ display: "flex", flexDirection: "column", flex: 1 }}
              >
                <Typography.Title style={{ color: "white" }} level={4}>
                  Block
                </Typography.Title>
                <div
                  style={{
                    flex: 1,
                    maxHeight: 400,
                    overflow: "auto",
                    border: "1px solid #fff",
                    borderRadius: "4px",
                  }}
                  className="scroll-list hide-scrollbar"
                >
                  <List
                    dataSource={blocksByDevice[selectedDevice] || []}
                    renderItem={(item: any) => (
                      <List.Item
                        onClick={() => {
                          setSelectedBlock(item as any);
                          setSelectedBay("");
                        }}
                        style={{
                          cursor: "pointer",
                          paddingLeft: "12px",
                          borderBottom: "1px solid #fff",
                          background:
                            selectedBlock?.location === item.location
                              ? "white"
                              : "transparent",
                          color:
                            selectedBlock?.location === item.location
                              ? "#0056b3"
                              : "white",
                        }}
                      >
                        {item.location}
                      </List.Item>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Danh sách Bay (hiện khi chọn Block) */}
            {selectedBlock?.type === "Block" && (
              <div
                style={{ display: "flex", flexDirection: "column", flex: 1 }}
              >
                <Typography.Title style={{ color: "white" }} level={4}>
                  Bay
                </Typography.Title>
                {/* Danh sách Bay */}
                <div
                  style={{
                    flex: 1,
                    maxHeight: 400,
                    overflow: "auto",
                    border: "1px solid #fff",
                    borderRadius: "4px",
                  }}
                  className="scroll-list hide-scrollbar"
                >
                  <List
                    style={{}}
                    dataSource={baysByBlock[selectedBlock as any] || []}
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
              </div>
            )}
          </div>
          {/* Button */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "16px",
              gap: "12px",
              flexShrink: 0,
              paddingTop: "12px",
              borderTop: "1px solid rgba(255, 255, 255, 0.2)",
              backgroundColor: "rgba(35, 85, 173, 1)",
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
