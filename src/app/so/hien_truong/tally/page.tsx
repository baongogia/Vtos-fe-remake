/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  notification,
  Row,
  Table,
  Tooltip,
} from "antd";
import { useEffect, useState } from "react";
import "./index.scss";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/lib/store";
import {
  clearShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import BayDetail from "@/components/BayDetail";
import { stubString } from "lodash";

export default function Tally() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isBayModalOpen, setIsBayModalOpen] = useState(false);
  const [selectedBay, setSelectedBay] = useState<any>(null);

  // State for selected items
  const [selectedShip, setSelectedShip] = useState<dtoShipSchedule>();
  const [selectedWorkerTeam, setSelectedWorkerTeam] = useState<any>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);

  // Initialize form
  const [form] = Form.useForm();

  const dispatch = useDispatch<AppDispatch>();

  const [api, contextHolder] = notification.useNotification();

  const [jobData, setJobData] = useState<any>([
    {
      rowguid: "09E4A096-8279-4934-81D1-3FF2248C636A",
      ID: "10435",
      ShipKey: "BDNA20250305163526",
      CntrClass: "1",
      CntrNo: "GMDU7563654",
      CNTR_JOB_SEQ: "0",
      ShipID: "BDNA",
      ShipYear: "2025",
      ShipVoy: "0009",
      Status: "F",
      POLoading: "VNTTS",
      PODischarge: "VNTTS",
      FPODischarge: "HKHKG",
      ISO_SZTP: "22G0",
      OprID: "OCL",
      Job_Type_RF: "DS",
      Job_Status: "A",
      CreateDate: "2025-03-05 16:45:48.507",
      StartDate: null,
      Fdate: null,
      cVBay: "01",
      cVRow: "00",
      cVTier: "04",
      cBlock: null,
      cBay: null,
      cRow: null,
      cTier: null,
      BAY_IDX: null,
      ROW_IDX: null,
      cArea: null,
      cMaLoaiPT1: "GW03",
      cMaLoaiPT2: null,
      PAYMENT_TYPE: "C",
      INV_NO: null,
      GROUP_ID: null,
      WORKER_ID: null,
      REMARK: null,
      GROUP_BX_ID: null,
      BARGE_CODE: null,
      BARGE_YEAR: null,
      BARGE_CALL_SEQ: null,
      BERTH_NO: null,
      OOG_TOP: ".00",
      OOG_LEFT: ".00",
      OOG_RIGHT: ".00",
      OOG_BACK: ".00",
      OOG_FRONT: ".00",
      OLD_VSL_CODE: null,
      OLD_YEAR: null,
      OLD_CALL_SEQ: null,
      TIME_TYPE_ID: null,
      ASSIGNMENT_ID: null,
      PRE_VOTES_NO: null,
      OnYard: null,
      HatchSeq: "1",
      BAY_SEQ: null,
      EquSeq: "1",
      CntrSeq: "1",
      RS: null,
      CJMODE_CD: "Đảo chuyển",
      CJMODE_OUT_CD: null,
      SealNo: "1",
      SealNo1: null,
      SealNo2: null,
      BILL_CHK: "0",
      MASTER_ROWGUID: "DF12CD15-3196-489E-B5E3-C9F57CE760FF",
      Transist: null,
      TERMINAL_CD: null,
      ExVoy: "0009N",
      ImVoy: "0009N",
      CreatedBy: "NGOCNTK",
      ModifiedBy: null,
      insert_time: "2025-03-05 16:45:48.507",
      update_time: "2025-03-05 16:45:48.507",
      YARD_ID: "TTS",
      cVBay_Old: null,
      cVRow_Old: null,
      cVTier_Old: null,
      ContCondition: null,
      CMDWeight: "20.00",
      DRAFT_INV_NO: null,
    },
  ]);

  const [ships, setShips] = useState<dtoShipSchedule[]>([
    {
      id: "1",
      shipKey: "CONC20250102145118",
      laneCD: "JSCL", //JSCL
      shipName: "Tàu COSCO",
      shipCD: "CONC",
      shipVoy: "1",
      shipYear: "2025",
    },
    {
      id: "2",
      shipKey: "2",
      laneCD: "MSC",
      shipName: "Tàu MSC ANNA",
      shipCD: "MSC002",
      shipVoy: "V002",
      shipYear: "2023",
    },
    {
      id: "3",
      shipKey: "3",
      laneCD: "MAE",
      shipName: "Tàu MAERSK",
      shipCD: "MAE003",
      shipVoy: "V003",
      shipYear: "2023",
    },
    {
      id: " 4",
      shipKey: "4",
      laneCD: "CSC",
      shipName: "Tàu CSCL GLOBE",
      shipCD: "CSC004",
      shipVoy: "V004",
      shipYear: "2023",
    },
    {
      id: "5",
      shipKey: "5",
      laneCD: "EVE",
      shipName: "Tàu EVERGREEN",
      shipCD: "EVE005",
      shipVoy: "V005",
      shipYear: "2023",
    },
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
    { title: "Tên tàu", dataIndex: "shipName", key: "shipName" },
    { title: "Mã tàu", dataIndex: "shipCD", key: "shipCD" },
    { title: "Chuyến", dataIndex: "shipVoy", key: "shipVoy" },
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
    dispatch(updateShipData(record));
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
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}`
        : "",
      shipVoy: selectedShip ? selectedShip.shipVoy : "",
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
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}`
        : "",
      shipVoy: selectedShip ? selectedShip.shipVoy : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.name : "",
      equipment: selectedEquipment ? selectedEquipment.name : "",
      bay: selectedBay ? formatBayWithPair(selectedBay) : "",
      operator: null,
      workType: null,
      containerSize: null,
      containerStatus: null,
    });
    if (!selectedShip) {
      dispatch(clearShipData());
    }
  }, [
    form,
    selectedShip,
    selectedWorkerTeam,
    dispatch,
    selectedEquipment,
    selectedBay,
  ]);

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
                      <Form.Item name="shipVoy" className="tally-form-item">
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
        content2={
          <div className="tally-container-list">
            {jobData.length > 0 ? (
              jobData.map((job: any, index: any) => (
                <Card
                  key={index}
                  className="tally-container-card"
                  bordered={true}
                  hoverable
                >
                  {/* All badges are positioned as stickers with animation class */}
                  <Tooltip
                    title="Job Status"
                    placement="top"
                    overlayClassName="container-tooltip"
                  >
                    <div className="status-badge badge">{job.Job_Status}</div>
                  </Tooltip>

                  <Tooltip
                    title="Job Type"
                    placement="bottom"
                    overlayClassName="container-tooltip"
                  >
                    <div className="job-type-badge badge">
                      {job.Job_Type_RF}
                    </div>
                  </Tooltip>

                  {/* Sequence badge in top-right corner */}
                  <Tooltip
                    title="Container and Hatch Sequence"
                    placement="left"
                    overlayClassName="container-tooltip"
                  >
                    <div className="sequence-badges">
                      <div className="sequence-badge badge">
                        <div className="seq-item cntr">
                          {job.CntrSeq || "..."}
                        </div>
                        <div className="seq-item hatch">
                          {job.HatchSeq || "..."}
                        </div>
                      </div>
                    </div>
                  </Tooltip>

                  <div className="container-card-content">
                    {/* Container number (split display) */}
                    <div className="container-number">
                      {job.CntrNo ? (
                        <>
                          <span className="prefix">
                            {job.CntrNo.substring(0, 4)}
                          </span>
                          <span className="suffix">
                            {job.CntrNo.substring(4)}
                          </span>
                        </>
                      ) : (
                        "N/A"
                      )}
                    </div>

                    {/* Condensed details in just 2 rows */}
                    <div className="container-details">
                      {/* Row 1: Size, Type, Operator, Weight */}
                      <div className="detail-row">
                        <div className="detail-item">
                          <Tooltip
                            title="Hãng khai thác"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.OprID || "N/A"}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="Kích cở ISO"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.ISO_SZTP || "N/A"}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="Full/Empty"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.Status || "N/A"}
                            </span>
                          </Tooltip>
                          <Tooltip
                            title="Phương án"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.CJMODE_CD || "N/A"}
                            </span>
                          </Tooltip>
                        </div>
                      </div>

                      {/* Row 2: PODs, Position, Seal, etc. */}
                      <div className="detail-row">
                        <div className="detail-item">
                          <Tooltip
                            title="Cảng xếp (POL)"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.POLoading.substring(2, 5) || "N/A"}
                            </span>
                          </Tooltip>
                          <Tooltip
                            title="Cảng dỡ (POD)"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.PODischarge.substring(2, 5) || "N/A"}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="Trọng lượng"
                            placement="top"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.CMDWeight || "N/A"}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="Mã loại"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.cMaLoaiPT2 || "..."}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="Vị trí tàu"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value emphasized">
                              {job.cVBay && job.cVRow && job.cVTier
                                ? `${job.cVBay}-${job.cVRow}-${job.cVTier}`
                                : "..."}
                            </span>
                          </Tooltip>
                          <Tooltip
                            title="Vị trí bãi"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value emphasized">
                              {job.cBlock && job.cBay && job.cRow && job.cTier
                                ? `${job.cBlock}-${job.cBay}-${job.cRow}-${job.cTier}`
                                : "..."}
                            </span>
                          </Tooltip>

                          <Tooltip
                            title="REMARK"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <span className="detail-value">
                              {job.REMARK || "..."}
                            </span>
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="tally-no-data">Không có dữ liệu container</div>
            )}
          </div>
        }
        content3={
          <div>
            <BayDetail selectedBayToDisplay={selectedBay?.bayAmount} />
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
          <Button
            key="save"
            type="primary"
            onClick={handleSave}
            className="tally-save-btn"
            disabled={
              !selectedShip && !selectedWorkerTeam && !selectedEquipment
            }
          >
            Lưu
          </Button>,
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
                      ? `${selectedShip.shipName} - ${selectedShip.shipCD}`
                      : "Chưa chọn"}
                  </span>
                </Col>
                <Col span={8}>
                  <strong className="tally-summary-label">Chuyến:</strong>{" "}
                  <span className="tally-summary-value">
                    {selectedShip ? selectedShip.shipVoy : "Chưa chọn"}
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
