/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Modal, Row, Col, Divider, Form, Typography } from "antd";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import BayWithBlockSelect from "@/components/basicUI/CapiSelect/BayWithBlockSelect";
import RowByBlockSelect from "@/components/basicUI/CapiSelect/RowbyBlockSelect";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import Cselect from "@/components/basicUI/Cselect";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cbutton from "@/components/basicUI/Cbutton";

type Props = {
  visible: boolean;
  onCancel: () => void;
  filterModalForm: any;
  blockSelect: string;
  selectedSztp: string;
  applyToAll: boolean;
  onBlockChange: (value: string) => void;
  onLocationFieldChange: () => void;
  onAreaChange: (value?: string) => void;
  onCheckboxChange: (e: any) => void;
  onSave: () => void;
};

const { Title } = Typography;

export default function YardEditModal({
  visible,
  onCancel,
  filterModalForm,
  blockSelect,
  selectedSztp,
  applyToAll,
  onBlockChange,
  onLocationFieldChange,
  onAreaChange,
  onCheckboxChange,
  onSave,
}: Props) {
  return (
    <Modal visible={visible} footer={null} onCancel={onCancel} width={600}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <p style={{ textAlign: "center", fontWeight: "500", fontSize: "25px" }}>
          Sửa công việc bãi
        </p>
        <Form
          form={filterModalForm}
          layout="vertical"
          style={{ width: "100%" }}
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
              Vị trí container
            </Title>
            <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
          </div>

          <Row gutter={16}>
            <Col span={5}>
              <Form.Item name="cBlock">
                <CblockSelect
                  style={{ width: "100%", height: "36px" }}
                  label={`Block`}
                  onChange={onBlockChange}
                />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="cBay">
                <BayWithBlockSelect
                  block={blockSelect}
                  localSztp={selectedSztp}
                  label="Bay"
                  style={{ width: "100%", height: 36, borderRadius: 12 }}
                  onChange={onLocationFieldChange}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cRow">
                <RowByBlockSelect
                  block={blockSelect}
                  label="Row"
                  style={{ width: "100%", height: 36, borderRadius: 12 }}
                  onChange={onLocationFieldChange}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cTier">
                <CBayRowTierSelect
                  blockProp={blockSelect}
                  type="tier"
                  label="Tier"
                  style={{ width: "100%", height: 36, borderRadius: 12 }}
                  onChange={onLocationFieldChange}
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
                  label={`Region`}
                  onChange={onAreaChange}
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
              Thiết bị
            </Title>
            <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
          </div>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="equPre">
                <Cselect
                  label={`Forklift`}
                  style={{ width: "100%" }}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ctractor">
                <CEquipmentSelect
                  label={`Tugboat`}
                  style={{ width: "100%", height: "36px" }}
                  filterType="YT"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="equPre">
                <CEquipmentSelect
                  label={`Change forklift`}
                  style={{ width: "100%" }}
                  filterType="RS"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col style={{ textAlign: "right" }} span={24}>
              <Form.Item name="">
                <CcheckBox checked={applyToAll} onChange={onCheckboxChange}>
                  <div className=""> Áp dụng cho tất cả</div>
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
                origin={{
                  bgcolor: "#128DBA",
                  color: "white",
                  hoverBgColor: "#B9E7F8",
                  width: "100%",
                }}
                onClick={onSave}
              >
                Lưu
              </Cbutton>
            </Col>
            <Col span={4}>
              <Cbutton
                origin={{
                  bgcolor: "#D83232",
                  color: "white",
                  hoverBgColor: "#D83232",
                  width: "100%",
                }}
                onClick={onCancel}
              >
                Hủy
              </Cbutton>
            </Col>
          </Row>
        </Form>
      </div>
    </Modal>
  );
}
