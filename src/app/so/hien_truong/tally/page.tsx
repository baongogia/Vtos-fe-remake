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
  getBay,
  getCongViec,
  getContByBay,
  getTauChuyen,
  getThietBi,
  getToDoiCongNhan,
} from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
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
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import "./index.scss";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
interface BoardCastChannelNew {
  isSubmit: boolean; // Define the type of your bookingAssignItems here
}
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

  const [jobData, setJobData] = useState<any>([]);
  const [ships, setShips] = useState<dtoShipSchedule[]>([]);
  const [workerTeams, setWorkerTeams] = useState<any[]>([]);
  const [equipments, setEquipments] = useState<any[]>([]);
  const [bays, setBays] = useState<any[]>([]);
  const [contByBay, setContByBay] = useState<any[]>([]);
  const submitSuccessfully =
    useBroadcastChannel<BoardCastChannelNew>("isSubmit");

  const lastSubmitTimeRef = useRef<number>(0);

  useEffect(() => {
    if (submitSuccessfully?.message?.isSubmit) {
      const currentTime = Date.now();
      if (currentTime - lastSubmitTimeRef.current > 1000) {
        lastSubmitTimeRef.current = currentTime;
        if (selectedBay) {
          handleBaySelection(selectedBay);
        }
      }
    }
  }, [submitSuccessfully?.message]); // Only depend on the message property

  const fetchAllData = useCallback(async () => {
    try {
      const [TauChuyen, ToDoiCongNhan, ThietBi] = await Promise.all([
        getTauChuyen(),
        getToDoiCongNhan(),
        getThietBi(),
      ]);
      setShips(TauChuyen.data.data);
      setWorkerTeams(ToDoiCongNhan.data.data);
      setEquipments(ThietBi.data.data);
    } catch (error: any) {
      toast.error(error.message);
    }
  }, []);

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
  };

  // // Function to check if all required selections are made and close modal
  // const checkAutoClose = () => {
  //   // Use setTimeout to ensure state updates have completed
  //   setTimeout(() => {
  //     if (selectedShip && selectedWorkerTeam && selectedEquipment) {

  //       // Show success notification
  //       api.success({
  //         message: "Hoàn tất chọn thông tin",
  //         description: "Đã chọn đầy đủ tàu, tổ công nhân và thiết bị.",
  //         placement: "topRight",
  //         duration: 3,
  //         className: "custom-notification",
  //       });
  //     }
  //   }, 300); //tắt trong 300ms
  // };

  // Reorganize bays by hatch (khoang)
  const getBaysByHatch = () => {
    // Group bays by hatchAmount
    const hatchGroups: Record<number, any[]> = {};

    // First, group all bays by their hatchAmount
    bays?.forEach((bay) => {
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
  const getPairedBay = useCallback(
    (bay: any): any => {
      const bayNum = parseInt(bay.bayAmount);
      // Only odd-numbered bays in second group have pairs
      if (bayNum % 2 === 1) {
        // Find the paired bay with number = current bay - 1
        return bays.find((b) => parseInt(b.bayAmount) === bayNum - 1) || null;
      }
      return null;
    },
    [bays]
  );

  // Display format for paired bays
  const formatBayWithPair = useCallback(
    (bay: any): string => {
      const pairedBay = getPairedBay(bay);
      if (pairedBay) {
        return `${bay.bayAmount}[${pairedBay.bayAmount}]`;
      }
      return bay.bayAmount;
    },
    [getPairedBay]
  );

  // Get container by bay
  const getContainerByBay = useCallback(
    async (shipKey: string, cVBay: string) => {
      if (shipKey && cVBay) {
        try {
          const res = await getContByBay(shipKey, cVBay);
          const gcWork = res.data.gcWork || [];
          const quayJob = res.data.quayJob || [];
          const allData = [...gcWork, ...quayJob];

          if (res.status === 200) {
            setContByBay(allData);
          } else {
            toast.error("Không có dữ liệu container");
          }
        } catch (error: any) {
          toast.error(error.message);
        }
      }
    },
    [] // Add selectedShip as dependency to recreate the callback when ship changes
  );

  // New useEffect to call getContainerByBay when the ship changes
  useEffect(() => {
    if (selectedShip?.shipKey && selectedBay?.bayAmount) {
      getContainerByBay(selectedShip.shipKey, selectedBay.bayAmount);
    } else {
      // Reset container data if ship changes and no bay is selected
      setContByBay([]);
    }
  }, [selectedShip]);

  // Enhanced Bay Selection handling
  const handleBaySelection = (bay: any) => {
    setSelectedBay(bay);
    form.setFieldsValue({
      bay: formatBayWithPair(bay),
    });
    getContainerByBay(selectedShip?.shipKey || "", bay.bayAmount || "");

    setIsBayModalOpen(false);
    handleGetCongViec("", bay.bayAmount, selectedEquipment?.equNo || "");
    // Show success notification for bay selection
    api.success({
      message: "Đã chọn Bay",
      description: `Đã chọn Bay ${formatBayWithPair(bay)}`,
      placement: "topRight",
      duration: 2,
      className: "custom-notification",
    });
  };

  // Enhanced save and close with animation timing
  const handleSave = async () => {
    form.setFieldsValue({
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}`
        : "",
      shipVoy: selectedShip ? selectedShip.imExVoy : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.wGroupName : "",
      equipment: selectedEquipment ? selectedEquipment.equNo : "",
    });

    // Only fetch Bay and Job when all required selections are made
    if (selectedShip && selectedWorkerTeam && selectedEquipment) {
      const shipCD = selectedShip?.shipCD;

      const searchFilterBay = shipCD
        ? [{ key: "shipCD", type: FilterOperationType.Ilike, value: shipCD }]
        : [];

      try {
        const [Bay] = await Promise.all([getBay(searchFilterBay)]);
        setBays(Bay.data.data);
        handleGetCongViec(
          "",
          selectedBay?.bayAmount,
          selectedEquipment?.equNo || ""
        );
      } catch (error: any) {
        toast.error(error.message);
      }
    }

    if (!selectedBay) {
      // Show success notification
      api.success({
        message: "Hoàn tất chọn thông tin",
        description: "Vui lòng chọn Bay để tiếp tục.",
        placement: "topRight",
        duration: 3,
        className: "custom-notification",
      });
    } else {
      // Show success notification
      api.success({
        message: "Hoàn tất chọn thông tin",
        description: "Đã chọn đầy đủ tàu, tổ công nhân và thiết bị.",
        placement: "topRight",
        duration: 3,
        className: "custom-notification",
      });
    }
    // Add a small delay for animation to complete
    setTimeout(() => {
      setIsOpenModal(false);
    }, 100);
  };

  const handleGetCongViec = async (
    value?: string,
    cBay?: string,
    equNo?: string
  ) => {
    try {
      const shipKey = selectedShip?.shipKey;
      const searchFilterJob: any = [];
      searchFilterJob.push({
        key: "shipKey",
        type: FilterOperationType.Ilike,
        value: shipKey,
      });
      if (value) {
        searchFilterJob.push({
          key: "cntrNo",
          type: FilterOperationType.IContains,
          value: value,
        });
      }
      if (!isAutoGetJob) {
        if (!cBay) {
          api.warning({
            message: "Chưa chọn Bay",
            description: "Vui lòng chọn Bay để lấy công việc.",
            placement: "topRight",
            duration: 3,
          });
          return;
        }
        searchFilterJob.push({
          key: "cMaLoaiPT1",
          type: FilterOperationType.IContains,
          value: equNo,
        });

        searchFilterJob.push({
          key: "cVBay",
          type: FilterOperationType.IContains,
          value: cBay,
        });
      }
      const res = await getCongViec(searchFilterJob);
      setJobData(res.data.data);
    } catch (error) {
      api.error({
        message: "Lỗi khi lấy công việc",
        description: error instanceof Error ? error.message : "Đã xảy ra lỗi",
        placement: "topRight",
        duration: 3,
      });
    }
  };

  // Handle container card click with loading state
  const handleContainerCardClick = (index: number) => {
    setLoadingJobIndex(index);

    // If this container was already selected, you can toggle the selection off
    if (selectedJobIndex === index) {
      setSelectedJobIndex(null);
      setSelectedJob(null);
    } else {
      const bay =
        parseInt(jobData[index].cVBay) % 2
          ? jobData[index].cVBay
          : String(parseInt(jobData[index].cVBay) + 1).padStart(2, "0");
      handleBaySelection({
        id: jobData[index].bayId,
        bayAmount: bay,
        hatchAmount: jobData[index].hatchAmount,
      });
      setSelectedJobIndex(index);
      setSelectedJob({
        id: jobData[index].id,
        shipKey: jobData[index].shipKey,
        cntrNo: jobData[index].cntrNo,
        jobTypeRF: jobData[index].jobTypeRF,
        sealNo: jobData[index].sealNo,
        sealNo1: jobData[index].sealNo1,
        sealNo2: jobData[index].sealNo2,
        isoSztp: jobData[index].isoSztp,
        remark: jobData[index].remark,
        workerCD: jobData[index].workerCD,
        cMaLoaiPT1: jobData[index].cMaLoaiPT1,
        cMaLoaiPT2: jobData[index].cMaLoaiPT2,
        contCondition: jobData[index].contCondition,
        cVBay: jobData[index].cVBay,
        cVRow: jobData[index].cVRow,
        cVTier: jobData[index].cVTier,
        cBlock: jobData[index].cBlock,
        cBay: jobData[index].cBay,
        cRow: jobData[index].cRow,
        cTier: jobData[index].cTier,
        jobStatus: jobData[index].jobStatus,
      });
    }

    // Simulate loading process
    setTimeout(() => {
      // Here you would normally do something with the selected container
      api.info({
        message: "Đã chọn container",
        description: `Container được chọn là ${jobData[index].cntrNo}`,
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
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="shipVoy" className="tally-form-item">
                        <CInputLabel
                          label="Chuyến"
                          readOnly
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="workerTeam" className="tally-form-item">
                        <CInputLabel
                          readOnly
                          label="TĐ công nhân"
                          onClick={openModal}
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="equipment" className="tally-form-item">
                        <CInputLabel
                          label="Thiết bị"
                          readOnly
                          onClick={openModal}
                          activeLabelBgColor="var(--label-color)"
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
                          activeLabelBgColor="var(--label-color)"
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
                          activeLabelBgColor="var(--label-color)"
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
                          activeLabelBgColor="var(--label-color)"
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
                          activeLabelBgColor="var(--label-color)"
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
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="port" className="tally-form-item">
                        <CPortSelect
                          label="Cảng xếp"
                          style={{ width: "100%" }}
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="pod" className="tally-form-item">
                        <CPodSelect
                          label="Cảng dỡ"
                          style={{ width: "100%" }}
                          activeLabelBgColor="var(--label-color)"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="fpod" className="tally-form-item">
                        <CportFpodSelect
                          label="Cảng đích"
                          style={{ width: "100%" }}
                          activeLabelBgColor="var(--label-color)"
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
            <Row gutter={[5, 12]}>
              <Col span={24}>
                <InputNumKeyboard
                  key={1}
                  onSearch={(value) => {
                    handleGetCongViec(
                      value,
                      selectedBay?.bayAmount,
                      selectedEquipment.equNo
                    );
                  }}
                />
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
                  <div
                    style={{ marginTop: 12, textAlign: "center" }}
                    className="tally-no-data"
                  >
                    Không có dữ liệu container
                  </div>
                )}
              </Col>
            </Row>
          </>
        }
        content3={
          <BayDetail
            jobData={selectedJob}
            selectedBayToDisplay={selectedBay?.bayAmount}
            contData={contByBay}
            equipment={selectedEquipment}
            workerCD={selectedWorkerTeam?.wGroupName}
            vesselType={selectedShip?.vesselType}
            setSelectedJob={setSelectedJob}
          />
        }
        key={1}
      />

      {/* Modal choose ship */}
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
              !(selectedShip && selectedWorkerTeam && selectedEquipment)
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
                          Mã: {equipment.equNo}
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
                    {selectedShip ? selectedShip.imExVoy : "Chưa chọn"}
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
                    {selectedEquipment ? selectedEquipment.equNo : "Chưa chọn"}
                  </span>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Modal>
      {/* Modal select bay */}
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
                    {hatchGroup.bays?.map((bay: any) => (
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
