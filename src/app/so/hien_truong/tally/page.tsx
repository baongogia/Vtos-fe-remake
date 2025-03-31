/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Button, Card, Col, Form, Modal, notification, Row, Table } from "antd";
import { useEffect, useState } from "react";
import "./index.scss";
import BayDetail from "@/app/ship/ke_hoach/ke_hoach_xep_container/BayDetail";

export default function Tally() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isBayModalOpen, setIsBayModalOpen] = useState(false);
  const [selectedBay, setSelectedBay] = useState<any>(null);

  // State for selected items
  const [selectedShip, setSelectedShip] = useState<any>(null);
  const [selectedWorkerTeam, setSelectedWorkerTeam] = useState<any>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);

  // Initialize form
  const [form] = Form.useForm();

  const [api, contextHolder] = notification.useNotification();

  const [ships, setShips] = useState([
    { id: 1, name: "Tàu COSCO", code: "COS001", voyage: "V001" },
    { id: 2, name: "Tàu MSC ANNA", code: "MSC002", voyage: "V002" },
    { id: 3, name: "Tàu MAERSK", code: "MAE003", voyage: "V003" },
    { id: 4, name: "Tàu CSCL GLOBE", code: "CSC004", voyage: "V004" },
    { id: 5, name: "Tàu EVERGREEN", code: "EVE005", voyage: "V005" },
  ]);

  const [workerTeams, setWorkerTeams] = useState([
    { id: 1, name: "Tổ Bốc xếp A", code: "TBX001" },
    { id: 2, name: "Tổ Bốc xếp B", code: "TBX002" },
  ]);

  const [equipments, setEquipments] = useState([
    { id: 1, name: "Cẩu RTG 01", code: "RTG001" },
    { id: 2, name: "Cẩu RTG 02", code: "RTG002" },
    { id: 3, name: "Cẩu QC 01", code: "QC001" },
    { id: 4, name: "Cẩu QC 02", code: "QC002" },
    { id: 5, name: "Xe nâng 01", code: "XN001" },
    { id: 6, name: "Xe nâng 02", code: "XN002" },
    { id: 7, name: "Xe đầu kéo 01", code: "XDK001" },
    { id: 8, name: "Xe đầu kéo 02", code: "XDK002" },
    { id: 9, name: "Cẩu khung 01", code: "CK001" },
    { id: 10, name: "Cẩu khung 02", code: "CK002" },
  ]);

  const [bays, setBays] = useState([
    { id: "1", bayAmount: "01", hatchAmount: 1, maxHoldTier: 5 },
    { id: "2", bayAmount: "02", hatchAmount: 1, maxHoldTier: 5 },
    { id: "3", bayAmount: "03", hatchAmount: 1, maxHoldTier: 5 },
    { id: "4", bayAmount: "05", hatchAmount: 2, maxHoldTier: 5 },
    { id: "5", bayAmount: "06", hatchAmount: 2, maxHoldTier: 5 },
    { id: "6", bayAmount: "07", hatchAmount: 2, maxHoldTier: 5 },
    { id: "7", bayAmount: "09", hatchAmount: 3, maxHoldTier: 5 },
    { id: "8", bayAmount: "10", hatchAmount: 3, maxHoldTier: 5 },
    { id: "9", bayAmount: "11", hatchAmount: 3, maxHoldTier: 5 },
    { id: "10", bayAmount: "13", hatchAmount: 4, maxHoldTier: 5 },
    { id: "11", bayAmount: "14", hatchAmount: 4, maxHoldTier: 5 },
    { id: "12", bayAmount: "15", hatchAmount: 4, maxHoldTier: 5 },
  ]);

  // Table columns
  const shipColumns = [
    { title: "Tên tàu", dataIndex: "name", key: "name" },
    { title: "Mã tàu", dataIndex: "code", key: "code" },
    { title: "Chuyến", dataIndex: "voyage", key: "voyage" },
  ];

  // Open modal to show all lists
  const openModal = () => {
    setIsOpenModal(true);
  };

  // Open Bay modal
  const openBayModal = () => {
    setIsBayModalOpen(true);
  };

  // Enhanced handleShipSelection to check for auto-close
  const handleShipSelection = (record: any) => {
    setSelectedShip(record);
    // checkAutoClose();
  };

  // Enhanced handleWorkerTeamSelection to check for auto-close
  const handleWorkerTeamSelection = (record: any) => {
    setSelectedWorkerTeam(record);
    // checkAutoClose();
  };

  // Enhanced handleEquipmentSelection to check for auto-close
  const handleEquipmentSelection = (record: any) => {
    setSelectedEquipment(record);
    checkAutoClose();
  };

  // Function to check if all required selections are made and close modal
  const checkAutoClose = () => {
    // Use setTimeout to ensure state updates have completed
    setTimeout(() => {
      if (selectedShip && selectedWorkerTeam && selectedEquipment) {
        handleSave();

        // Show success notification
        api.success({
          message: "Hoàn tất chọn thông tin",
          description: "Đã chọn đầy đủ tàu, tổ công nhân và thiết bị.",
          placement: "topRight",
          duration: 3,
        });
      }
    }, 300); //tắt trong 300ms
  };

  // Reorganize bays by hatch (khoang)
  const getBaysByHatch = () => {
    // Group bays by hatchAmount
    const hatchGroups: Record<number, any[]> = {};

    // First, group all bays by their hatchAmount
    bays.forEach((bay) => {
      const hatchAmount = bay.hatchAmount;
      if (!hatchGroups[hatchAmount]) {
        hatchGroups[hatchAmount] = [];
      }

      // Only add odd-numbered bays to the display
      const bayNum = parseInt(bay.bayAmount);
      if (bayNum % 2 === 1) {
        hatchGroups[hatchAmount].push(bay);
      }
    });

    // Convert to array of objects sorted by hatch number
    return Object.entries(hatchGroups)
      .map(([hatch, baysInHatch]) => {
        // Sort bays by bayAmount within each hatch
        const sortedBays = [...(baysInHatch as any[])].sort(
          (a, b) => parseInt(a.bayAmount) - parseInt(b.bayAmount)
        );

        return {
          hatch: parseInt(hatch),
          bays: sortedBays,
        };
      })
      .sort((a, b) => a.hatch - b.hatch);
  };

  // Get the paired bay for any bay (used for displaying 03[02], etc.)
  const getPairedBay = (bay: any): any => {
    const bayNum = parseInt(bay.bayAmount);
    // Only odd-numbered bays in second group have pairs
    if (bayNum % 2 === 1) {
      // Find the paired bay with number = current bay - 1
      return bays.find((b) => parseInt(b.bayAmount) === bayNum - 1) || null;
    }
    return null;
  };

  // Display format for paired bays
  const formatBayWithPair = (bay: any): string => {
    const pairedBay = getPairedBay(bay);
    if (pairedBay) {
      return `${bay.bayAmount}[${pairedBay.bayAmount}]`;
    }
    return bay.bayAmount;
  };

  // Enhanced Bay Selection handling
  const handleBaySelection = (bay: any) => {
    setSelectedBay(bay);
    form.setFieldsValue({
      bay: formatBayWithPair(bay),
    });

    // Add a small delay before closing for better visual feedback
    setTimeout(() => {
      setIsBayModalOpen(false);

      // Show success notification for bay selection
      api.success({
        message: "Đã chọn Bay",
        description: `Đã chọn Bay ${formatBayWithPair(bay)}`,
        placement: "topRight",
        duration: 2,
      });
    }, 300);
  };

  // Enhanced save and close with animation timing
  const handleSave = () => {
    form.setFieldsValue({
      ship: selectedShip ? `${selectedShip.name} - ${selectedShip.code}` : "",
      voyage: selectedShip ? selectedShip.voyage : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.name : "",
      equipment: selectedEquipment ? selectedEquipment.name : "",
    });

    // Add a small delay for animation to complete
    setTimeout(() => {
      setIsOpenModal(false);
    }, 100);
  };

  // Set initial form values
  useEffect(() => {
    form.setFieldsValue({
      ship: selectedShip ? `${selectedShip.name} - ${selectedShip.code}` : "",
      voyage: selectedShip ? selectedShip.voyage : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.name : "",
      equipment: selectedEquipment ? selectedEquipment.name : "",
      bay: selectedBay ? formatBayWithPair(selectedBay) : "",
      operator: null,
      workType: null,
      containerSize: null,
      containerStatus: null,
    });
  }, [form, selectedShip, selectedWorkerTeam, selectedEquipment, selectedBay]);

  return (
    <>
      {contextHolder}

      <LayoutContent
        layoutType={13}
        content1={
          <div className="tally-content">
            <Form form={form} layout="vertical" className="tally-form">
              <Row gutter={[10, 10]}>
                <Col span={8}>
                  <Row gutter={[10, 10]}>
                    <Col span={24}>
                      <Form.Item name="ship" className="tally-form-item">
                        <CInputLabel
                          label="Tên tàu"
                          readOnly
                          onClick={openModal}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="voyage" className="tally-form-item">
                        <CInputLabel label="Chuyến" readOnly />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="workerTeam" className="tally-form-item">
                        <CInputLabel
                          readOnly
                          label="TĐ công nhân"
                          onClick={openModal}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="equipment" className="tally-form-item">
                        <CInputLabel
                          label="Thiết bị"
                          readOnly
                          onClick={openModal}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
                <Col span={8}>
                  <Row gutter={[10, 10]}>
                    <Col span={24}>
                      <Form.Item name="operator" className="tally-form-item">
                        <CoperatorSelect
                          label="Hãng khai thác"
                          isOpr
                          style={{ width: "100%", height: 36 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="workType" className="tally-form-item">
                        <Cselect
                          label="Loại công việc"
                          style={{ width: "100%" }}
                          options={[
                            { value: null, label: "Tất cả" },
                            { value: "L", label: "Nhập" },
                            { value: "F", label: "Xuất" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        name="containerSize"
                        className="tally-form-item"
                      >
                        <Cselect
                          label="Kích cỡ"
                          style={{ width: "100%" }}
                          options={[
                            { value: null, label: "Tất cả" },
                            { value: "20", label: "20" },
                            { value: "40", label: "40" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        name="containerStatus"
                        className="tally-form-item"
                      >
                        <Cselect
                          label="Hàng/Vỏ"
                          style={{ width: "100%" }}
                          options={[
                            { value: null, label: "Tất cả" },
                            { value: "L", label: "Hàng " },
                            { value: "F", label: "Rỗng" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
                <Col span={8}>
                  <Row gutter={[10, 10]}>
                    <Col span={24}>
                      <Form.Item name="bay" className="tally-form-item">
                        <CInputLabel
                          label="Bay"
                          readOnly
                          onClick={openBayModal}
                          style={{ width: "100%", height: 36 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="port" className="tally-form-item">
                        <CPortSelect
                          label="Cảng xếp"
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="pod" className="tally-form-item">
                        <CPodSelect label="Cảng dỡ" style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="fpod" className="tally-form-item">
                        <CportFpodSelect
                          label="Cảng đích"
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={<div>b</div>}
        content3={
          <div>
            <BayDetail selectedBay="03" />
          </div>
        }
        key={1}
      />

      <Modal
        title={
          <div className="tally-modal-title">
            Chọn Tàu/Chuyến - Tổ đội công nhân - Thiết bị
          </div>
        }
        open={isOpenModal}
        onCancel={() => setIsOpenModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsOpenModal(false)}>
            Hủy
          </Button>,
          // <Button
          //   key="save"
          //   type="primary"
          //   onClick={handleSave}
          //   className="tally-save-btn"
          //   disabled={
          //     !selectedShip && !selectedWorkerTeam && !selectedEquipment
          //   }
          // >
          //   Lưu
          // </Button>,
        ]}
        width={1000}
        className="tally-modal fade-in-modal"
        destroyOnClose={true}
        maskClosable={false}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <div className="tally-table-section">
              <Table
                dataSource={ships}
                columns={shipColumns}
                rowKey="id"
                pagination={false}
                size="small"
                scroll={{ y: 200 }}
                className="tally-table"
                rowClassName={(record) =>
                  selectedShip && record.id === selectedShip.id
                    ? "tally-row-selected"
                    : ""
                }
                onRow={(record) => ({
                  onClick: () => handleShipSelection(record),
                })}
              />
            </div>
          </Col>

          <Col span={8}>
            <div className="tally-worker-section">
              <h3 className="tally-section-title">Chọn tổ đội công nhân</h3>
              <div className="tally-card-container">
                <Row gutter={[8, 8]}>
                  {workerTeams.map((team) => (
                    <Col span={24} key={team.id}>
                      <Card
                        hoverable
                        size="small"
                        onClick={() => handleWorkerTeamSelection(team)}
                        className={`tally-card ${
                          selectedWorkerTeam &&
                          selectedWorkerTeam.id === team.id
                            ? "tally-card-selected"
                            : ""
                        }`}
                      >
                        <div className="tally-card-title">{team.name}</div>
                        <div className="tally-card-subtitle">
                          Mã: {team.code}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Col>

          <Col span={16}>
            <div className="tally-equipment-section">
              <h3 className="tally-section-title">Chọn thiết bị</h3>
              <div className="tally-card-container">
                <Row gutter={[8, 8]}>
                  {equipments.map((equipment) => (
                    <Col span={8} key={equipment.id}>
                      <Card
                        hoverable
                        size="small"
                        onClick={() => handleEquipmentSelection(equipment)}
                        className={`tally-card ${
                          selectedEquipment &&
                          selectedEquipment.id === equipment.id
                            ? "tally-card-selected"
                            : ""
                        }`}
                      >
                        <div className="tally-card-title">{equipment.name}</div>
                        <div className="tally-card-subtitle">
                          Mã: {equipment.code}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Col>

          <Col span={24}>
            <div className="tally-summary">
              <Row gutter={[16, 8]}>
                <Col span={8}>
                  <strong className="tally-summary-label">Tàu đã chọn:</strong>{" "}
                  <span className="tally-summary-value">
                    {selectedShip
                      ? `${selectedShip.name} - ${selectedShip.code}`
                      : "Chưa chọn"}
                  </span>
                </Col>
                <Col span={8}>
                  <strong className="tally-summary-label">Chuyến:</strong>{" "}
                  <span className="tally-summary-value">
                    {selectedShip ? selectedShip.voyage : "Chưa chọn"}
                  </span>
                </Col>
                <Col span={8}>
                  <strong className="tally-summary-label">Tổ đã chọn:</strong>{" "}
                  <span className="tally-summary-value">
                    {selectedWorkerTeam ? selectedWorkerTeam.name : "Chưa chọn"}
                  </span>
                </Col>
                <Col span={8}>
                  <strong className="tally-summary-label">
                    Thiết bị đã chọn:
                  </strong>{" "}
                  <span className="tally-summary-value">
                    {selectedEquipment ? selectedEquipment.name : "Chưa chọn"}
                  </span>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Modal>

      <Modal
        title={<div className="tally-modal-title">Chọn Bay</div>}
        open={isBayModalOpen}
        onCancel={() => setIsBayModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsBayModalOpen(false)}>
            Hủy
          </Button>,
        ]}
        width={450}
        className="tally-modal bay-select-modal slide-up-modal"
        destroyOnClose={true}
        maskClosable={false}
      >
        <div className="tally-bay-container">
          <Row gutter={[16, 16]}>
            {getBaysByHatch().map((hatchGroup) => (
              <Col span={24} key={hatchGroup.hatch}>
                <div className="tally-hatch-row">
                  <div className="tally-hatch-label">
                    Khoang {hatchGroup.hatch}
                  </div>
                  <div className="tally-hatch-bays">
                    {hatchGroup.bays.map((bay) => (
                      <Card
                        key={bay.id}
                        hoverable
                        size="small"
                        onClick={() => handleBaySelection(bay)}
                        className={`tally-bay-card ${
                          selectedBay && selectedBay.id === bay.id
                            ? "tally-bay-card-selected"
                            : ""
                        }`}
                      >
                        {parseInt(bay.bayAmount) % 4 === 3 ||
                        parseInt(bay.bayAmount) % 10 === 7
                          ? formatBayWithPair(bay)
                          : bay.bayAmount}
                      </Card>
                    ))}
                  </div>
                </div>
              </Col>
            ))}

            <Col span={24}>
              <div className="tally-summary">
                <strong className="tally-summary-label">Bay đã chọn:</strong>{" "}
                <span className="tally-summary-value">
                  {selectedBay ? formatBayWithPair(selectedBay) : "Chưa chọn"}
                </span>
              </div>
            </Col>
          </Row>
        </div>
      </Modal>
    </>
  );
}
