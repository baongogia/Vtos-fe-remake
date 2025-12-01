/* eslint-disable @typescript-eslint/no-explicit-any */
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import BayWithBlockSelect from "@/components/basicUI/CapiSelect/BayWithBlockSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import RowByBlockSelect from "@/components/basicUI/CapiSelect/RowbyBlockSelect";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import { Col, Divider, Form, Modal, Row, Typography } from "antd";
import { FormInstance } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";

export interface ModifyYardProps {
  isYardEditModalVisible: boolean;
  handleModalCancel: () => void;
  filterModalForm: FormInstance;
  handleBlockChange: (value: string) => void;
  blockSelect: any;
  selectedSztp: any;
  handleLocationFieldChange: () => void;
  handleAreaChange: () => void;
  handleSave: () => void;
}

export default function ModifyYard({
  isYardEditModalVisible,
  filterModalForm,
  blockSelect,
  selectedSztp,
  handleSave,
  handleModalCancel,
  handleBlockChange,
  handleLocationFieldChange,
  handleAreaChange,
}: ModifyYardProps) {
  const t = useTranslations("YardJob");
  const [applyToAll, setApplyToAll] = useState(false);
  const { Title } = Typography;

  const handleCheckboxChange = (e: any) => {
    setApplyToAll(e.target.checked);
  };

  return (
    <Modal
      visible={isYardEditModalVisible}
      footer={null}
      onCancel={handleModalCancel}
      width={600}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {/* Title */}
        <p style={{ textAlign: "center", fontWeight: "500", fontSize: "25px" }}>
          {t("yardedit")}
        </p>
        {/* Form */}
        <Form
          form={filterModalForm}
          layout="vertical"
          style={{ width: "100%", overflow: "" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "12px",
            }}
          >
            <Title level={4} style={{ margin: 0 }}>
              {t("containerPosition")}
            </Title>
            <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
          </div>

          <Row gutter={16}>
            <Col span={5}>
              <Form.Item name="cBlock">
                <CblockSelect
                  style={{ width: "100%", height: "36px" }}
                  label={`${t("block")}`}
                  onChange={handleBlockChange}
                />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="cBay">
                <BayWithBlockSelect
                  block={blockSelect}
                  localSztp={selectedSztp}
                  label="Bay"
                  style={{
                    width: "100%",
                    height: 36,
                    borderRadius: 12,
                  }}
                  onChange={handleLocationFieldChange}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cRow">
                <RowByBlockSelect
                  block={blockSelect}
                  label="Row"
                  style={{
                    width: "100%",
                    height: 36,
                    borderRadius: 12,
                  }}
                  onChange={handleLocationFieldChange}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cTier">
                <CBayRowTierSelect
                  blockProp={blockSelect}
                  type="tier"
                  label="Tier"
                  style={{
                    width: "100%",
                    height: 36,
                    borderRadius: 12,
                  }}
                  onChange={handleLocationFieldChange}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cArea">
                <CareaSelect
                  style={{
                    height: "36px",
                    display: "flex",
                    alignItems: "center",
                  }}
                  // label={t("region")}
                  label="Vùng"
                  onChange={handleAreaChange}
                />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "12px",
            }}
          >
            <Title level={4} style={{ margin: 0 }}>
              {/* {t("equipment")} */} Thiết bị
            </Title>
            <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
          </div>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="equPre">
                <Cselect
                  // label={t("forklift")}
                  label="Xe nâng "
                  style={{ width: "100%" }}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ctractor">
                <CEquipmentSelect
                  // label={t("tugboat")}
                  label="Xe kéo"
                  style={{ width: "100%", height: "36px" }}
                  filterType="YT" // Chỉ hiển thị thiết bị có equType1 = "YT"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="equPre">
                <CEquipmentSelect
                  // label={t("changeForklift")}
                  label="Thay đổi xe nâng"
                  style={{ width: "100%" }}
                  filterType="RS" // Chỉ hiển thị thiết bị có equType1 = "RS"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col style={{ textAlign: "right" }} span={24}>
              <Form.Item name="">
                <CcheckBox checked={applyToAll} onChange={handleCheckboxChange}>
                  <div className=""> {t("applyToAll")}</div>
                </CcheckBox>
              </Form.Item>
            </Col>
          </Row>

          <Row
            style={{
              display: "flex",
              justifyContent: "right",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <Col span={4}>
              <Cbutton
                style={{ width: "100%" }}
                origin={{
                  bgcolor: "#B9E7F8",
                  color: "white",
                  hoverBgColor: "#128DBA",
                }}
                onClick={handleSave}
              >
                {t("save")}
              </Cbutton>
            </Col>
            <Col span={4}>
              <Cbutton
                origin={{
                  bgcolor: "#D83232",
                  color: "white",
                  hoverBgColor: "#D83232",
                }}
                style={{ width: "100%" }}
                onClick={handleModalCancel}
              >
                {t("cancel")}
              </Cbutton>
            </Col>
          </Row>
        </Form>
      </div>
    </Modal>
  );
}
