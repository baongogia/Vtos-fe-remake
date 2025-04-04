/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import InputNumKeyboard from "@/components/basicUI/CapiSelect/SiteSearchCont";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import BayDetail from "@/components/BayDetail";
import ContainerCard from "@/components/ContainerCard";
import LayoutContent from "@/components/layoutContent";
import { AppDispatch } from "@/lib/store";
import {
  clearShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  notification,
  Radio,
  Row,
  Table,
} from "antd";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import "./index.scss";

export default function Tally() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isBayModalOpen, setIsBayModalOpen] = useState(false);
  const [selectedBay, setSelectedBay] = useState<any>(null);
  const [loadingJobIndex, setLoadingJobIndex] = useState<number | null>(null);
  const [selectedJobIndex, setSelectedJobIndex] = useState<number | null>(null);
  const [selectedJob, setSelectedJob] = useState<any>();

  // State for selected items
  const [selectedShip, setSelectedShip] = useState<dtoShipSchedule>();
  const [selectedWorkerTeam, setSelectedWorkerTeam] = useState<any>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);
  // Add this near your other state declarations
  const [isAutoGetJob, setAutoGetJob] = useState<boolean>(false);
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
      CntrNo: "AVIU2210377",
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
      Job_Type_RF: "AA",
      Job_Status: "A",
      CreateDate: "2025-03-05 16:45:48.507",
      StartDate: null,
      Fdate: null,
      cVBay: "03",
      cVRow: "04",
      cVTier: "84",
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
    {
      rowguid: "09E4A096-8279-4934-81D1-3FF2248C636A",
      ID: "10435",
      ShipKey: "BDNA20250305163526",
      CntrClass: "1",
      CntrNo: "AVIU2210396",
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
      Job_Type_RF: "aa",
      Job_Status: "A",
      CreateDate: "2025-03-05 16:45:48.507",
      StartDate: null,
      Fdate: null,
      cVBay: "03",
      cVRow: "04",
      cVTier: "82",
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
    {
      rowguid: "09E4A096-8279-4934-81D1-3FF2248C636A",
      ID: "10435",
      ShipKey: "BDNA20250305163526",
      CntrClass: "1",
      CntrNo: "AVIU2210397",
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
      Job_Type_RF: "AA",
      Job_Status: "A",
      CreateDate: "2025-03-05 16:45:48.507",
      StartDate: null,
      Fdate: null,
      cVBay: "03",
      cVRow: "02",
      cVTier: "86",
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
    ,
    {
      rowguid: "09E4A096-8279-4934-81D1-3FF2248C636A",
      ID: "10435",
      ShipKey: "BDNA20250305163526",
      CntrClass: "1",
      CntrNo: "AVIU2210393",
      CNTR_JOB_SEQ: "0",
      ShipID: "BDNA",
      ShipYear: "2025",
      ShipVoy: "0009",
      Status: "F",
      POLoading: "VNTTS",
      PODischarge: "VNTTS",
      FPODischarge: "HKHKG",
      ISO_SZTP: "40G0",
      OprID: "OCL",
      Job_Type_RF: "AA",
      Job_Status: "A",
      CreateDate: "2025-03-05 16:45:48.507",
      StartDate: null,
      Fdate: null,
      cVBay: "02",
      cVRow: "02",
      cVTier: "82",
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

  // Handle container card click with loading state
  const handleContainerCardClick = (index: number) => {
    setLoadingJobIndex(index);

    // If this container was already selected, you can toggle the selection off
    if (selectedJobIndex === index) {
      setSelectedJobIndex(null);
      setSelectedJob(null);
    } else {
      setSelectedJobIndex(index);
      setSelectedJob({
        cntrNo: jobData[index].CntrNo,
        cVBay: jobData[index].cVBay,
        cVRow: jobData[index].cVRow,
        cVTier: jobData[index].cVTier,
        Job_Type_RF: jobData[index].Job_Type_RF,
        isoSztp: jobData[index].ISO_SZTP,
      });
    }

    // Simulate loading process
    setTimeout(() => {
      // Here you would normally do something with the selected container
      api.info({
        message: "Container Selected",
        description: `Selected container ${jobData[index].CntrNo}`,
        placement: "topRight",
        duration: 2,
      });

      setLoadingJobIndex(null);
    }, 2000);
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
          <>
            <Row gutter={[5, 5]}>
              <Col span={24}>
                <InputNumKeyboard key={1} />
              </Col>
              <Col span={24}>
                <div className="job-toggle-section">
                  <div className="title-main">Lấy công việc</div>
                  <div className="radio-container">
                    <Radio
                      checked={isAutoGetJob}
                      onClick={() => setAutoGetJob(!isAutoGetJob)}
                      className="job-toggle-radio"
                    ></Radio>
                  </div>
                </div>
              </Col>
              <Col span={24} className="tally-container-list">
                {jobData.length > 0 ? (
                  jobData.map((job: any, index: any) => (
                    <ContainerCard
                      key={index}
                      job={job}
                      onClick={() => handleContainerCardClick(index)}
                      loading={loadingJobIndex === index}
                      selected={selectedJobIndex === index}
                    />
                  ))
                ) : (
                  <div className="tally-no-data">
                    Không có dữ liệu container
                  </div>
                )}
              </Col>
            </Row>
          </>
        }
        content3={
          <div>
            <BayDetail
              jobData={selectedJob}
              selectedBayToDisplay={selectedBay?.bayAmount}
            />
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
