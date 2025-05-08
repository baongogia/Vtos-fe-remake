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
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import "./index.scss";
import { toast } from "react-toastify";
import {
  getTallyBay,
  getTauChuyen,
  getThietBi,
  getToDoiCongNhan,
} from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

export default function Tally() {
  // Initialize form
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();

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
  const [api, contextHolder] = notification.useNotification();

  const [jobData] = useState<any>([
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

  const [ships, setShips] = useState<dtoShipSchedule[]>([]);
  const [workerTeams, setWorkerTeams] = useState<any[]>([]);
  const [equipments, setEquipments] = useState<any[]>([]);
  const [bays, setBays] = useState<any[]>([]);

  const fetchAllData = useCallback(async () => {
    try {
      const searchFilter: any = [];
      const shipCD = selectedShip?.shipCD;

      if (shipCD) {
        searchFilter.push({
          key: "shipCD",
          type: FilterOperationType.Ilike,
          value: shipCD,
        });
      }
      const TauChuyen = await getTauChuyen();
      const ToDoiCongNhan = await getToDoiCongNhan();
      const ThietBi = await getThietBi();
      const Bay = await getTallyBay(searchFilter);

      const dataTauChuyen = TauChuyen.data.data;
      const dataToDoiCongNhan = ToDoiCongNhan.data.data;
      const dataThietBi = ThietBi.data.data;
      const dataBay = Bay.data.data;

      setShips(dataTauChuyen);
      setWorkerTeams(dataToDoiCongNhan);
      setEquipments(dataThietBi);
      setBays(dataBay);

      toast.success("Dữ liệu đã được tải thành công!");
    } catch (error: any) {
      toast.error(error.message);
    }
  }, [selectedShip]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Table columns
  const shipColumns = [
    { title: "Tên tàu", dataIndex: "shipName", key: "shipName" },
    { title: "Mã tàu", dataIndex: "shipCD", key: "shipCD" },
    { title: "Chuyến", dataIndex: "imExVoy", key: "imExVoy" },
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

  // Group bays by simulated hatch assignment, include only odd cBay, and pair with even cBay (original logic)
  const getBaysByHatch = () => {
    const hatchGroups: Record<number, any[]> = {};
    let hatchIndex = 1;

    for (let i = 0; i < bays.length; i++) {
      const bay = bays[i];
      const bayNum = parseInt(bay.cBay);
      if (isNaN(bayNum)) continue;

      // Only process odd-numbered bays
      if (bayNum % 2 === 1) {
        const pairedBay = bays.find((b) => parseInt(b.cBay) === bayNum - 1);

        if (!hatchGroups[hatchIndex]) {
          hatchGroups[hatchIndex] = [];
        }

        hatchGroups[hatchIndex].push({
          ...bay,
          _pairedBay: pairedBay || "null",
        });

        hatchIndex++;
      }
    }

    return Object.entries(hatchGroups).map(([hatch, baysInHatch]) => ({
      hatch: parseInt(hatch),
      bays: baysInHatch,
    }));
  };

  console.log(getBaysByHatch());

  // Get the paired bay for any bay (used for displaying 03[02], etc.)
  const getPairedBay = useCallback(
    (bay: any): any => {
      const bayNum = parseInt(bay.cBay);
      if (bayNum % 2 === 1) {
        return bays.find((b) => parseInt(b.cBay) === bayNum - 1) || null;
      }
      return null;
    },
    [bays]
  );

  // Display format for paired bays using getPairedBay
  const formatBayWithPair = useCallback(
    (bay: any): string => {
      const pairedBay = getPairedBay(bay);
      if (pairedBay) {
        return `${bay.cBay}[${pairedBay}]`;
      }
      return bay.cBay;
    },
    [getPairedBay]
  );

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
  console.log(getBaysByHatch());

  // Enhanced save and close with animation timing
  const handleSave = () => {
    form.setFieldsValue({
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}`
        : "",
      shipVoy: selectedShip ? selectedShip.imExVoy : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.wGroupName : "",
      equipment: selectedEquipment ? selectedEquipment.equType1 : "",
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
    formatBayWithPair,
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
                          Mã: {team.wGroupName}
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
                          Mã: {equipment.equType1}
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
                    {selectedWorkerTeam
                      ? selectedWorkerTeam.wGroupName
                      : "Chưa chọn"}
                  </span>
                </Col>
                <Col span={8}>
                  <strong className="tally-summary-label">
                    Thiết bị đã chọn:
                  </strong>{" "}
                  <span className="tally-summary-value">
                    {selectedEquipment
                      ? selectedEquipment.equType1
                      : "Chưa chọn"}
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
                    {hatchGroup.bays.map((bay: any) => (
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
                        {formatBayWithPair(bay)}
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
