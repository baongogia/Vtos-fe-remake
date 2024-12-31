/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Col, Row, Button, Form, Steps } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputSearch from "@/components/basicUI/InputSearch";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import { FaBackward } from "react-icons/fa";
import { CiSaveDown2 } from "react-icons/ci";
import { toast } from "react-toastify";
import {
  getConfirmInfo,
  getShipSchedule,
  updateShipSchedule,
} from "@/services/berth/api";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import dayjs from "dayjs";

// Định nghĩa interface ConfirmShipInformation
interface FormValues {
  shipCD?: string;
  shipVoy?: string;
}

type StepValues = {
  step1: string | null;
  step2: string | null;
  step3: string | null;
  step4: string | null;
  step5: string | null;
  step6: string | null;
  step7: string | null;
  step8: string | null;
  step9: string | null;
};

const ConfirmShipInformation: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ConfirmShipInformation"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  // const [shipSchedule, setShipSchedule] = useState<dtoVesselSchedule[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [filterForm] = Form.useForm();
  const [shipScheduleForm] = Form.useForm();
  const [selectedShipKey, setSelectedShipKey] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0); // Bước đang active
  // const [finishedSteps, setFinishedSteps] = useState<boolean[]>([false, false, false]); // Trạng thái hoàn thành
  const [vesselScheduleID, setVesselScheduleID] = useState("");
  const [statusHistory, setStatusHistory] = useState<(string | undefined)[]>(
    []
  );
  const [enabledReturn, setEnabledReturn] = useState(false);
  console.log(enabledReturn);

  const [values, setValues] = useState({
    step1: null,
    step2: null,
    step3: null,
    step4: null,
    step5: null,
    step6: null,
    step7: null,
    step8: null,
    step9: null,
  });

  const fetchData = useCallback(async (shipCD?: string, shipVoy?: string) => {
    try {
      const searchFilter: any = [];
      const queryParams: any[] = [searchFilter];
      if (shipCD !== undefined) {
        queryParams.push(shipCD);
      }
      if (shipVoy !== undefined) {
        queryParams.push(shipVoy);
      }
      const res = await getConfirmInfo(...queryParams);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);

  const onRowSelect = async () => {
    // Lấy dữ liệu dòng được chọn từ gridRef
    const selectedNodes = gridRef.current?.api.getSelectedNodes(); // Lấy các dòng được chọn
    const selectedData = selectedNodes?.map((node) => node.data); // Lấy dữ liệu của các dòng
    if (!selectedData || selectedData.length === 0) {
      console.error("Không có dòng nào được chọn.");
      return;
    }
    const rowData = selectedData[0]; // Chỉ lấy dòng đầu tiên (vì chỉ chọn 1 dòng)
    const shipKey = rowData.shipKey; // Lấy `shipKey` từ dòng được chọn
    if (shipKey) {
      setSelectedShipKey(shipKey);
      try {
        const responseShipSchedule = await getShipSchedule(shipKey); // Gọi API để lấy dữ liệu
        const scheduleData = responseShipSchedule.data;
        const vesselScheduleID = responseShipSchedule.data.id;
        // Cập nhật form với dữ liệu từ API
        shipScheduleForm.setFieldsValue({
          etb: scheduleData.etb,
          etd: scheduleData.etd,
          ata: scheduleData.ata,
          atb: scheduleData.atb,
          atw: scheduleData.atw,
          atwl: scheduleData.atwl,
          atc: scheduleData.atc,
          atcd: scheduleData.atcd,
          atd: scheduleData.atd,
          berthNo: scheduleData.berthNo,
          alongside: scheduleData.alongside,
          fromPos: scheduleData.fromPos,
          toPos: scheduleData.toPos,
        });

        // Cập nhật state cho các bước
        setValues({
          step1: scheduleData.etb || null,
          step2: scheduleData.etd || null,
          step3: scheduleData.ata || null,
          step4: scheduleData.atb || null,
          step5: scheduleData.atw || null,
          step6: scheduleData.atwl || null,
          step7: scheduleData.atc || null,
          step8: scheduleData.atcd || null,
          step9: scheduleData.atd || null,
        });

        // setShipSchedule([scheduleData]); // Cập nhật state `shipSchedule`
        setVesselScheduleID(vesselScheduleID);
      } catch (error: any) {
        console.error("Lỗi khi gọi API getShipSchedule:", error);
        toast.error("Không thể lấy dữ liệu lịch tàu.");
      }
    }
  };

  // Gọi fetchData ngay khi component mount để tải tất cả dữ liệu ban đầu
  useEffect(() => {
    fetchData(); // Không truyền tham số để lấy toàn bộ dữ liệu
  }, [fetchData]);

  const onFinish = (values: FormValues) => {
    const shipCD = values.shipCD;
    const shipVoy = values.shipVoy;
    fetchData(shipCD, shipVoy);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("vesselSchedule"), editable: false },
      { field: "shipVoy", headerName: t("voy"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
    ],
    [t]
  );

  const setLastCompletedStep = () => {
    const steps = Object.values(values);
    const lastCompletedIndex = steps.reduce(
      (lastIndex, value, index) => (value ? index : lastIndex),
      -1 // Bắt đầu từ -1 để xử lý trường hợp không có giá trị nào
    );

    setCurrentStep(lastCompletedIndex + 1); // Cập nhật bước tiếp theo cần hoàn thành
    if (lastCompletedIndex + 1 > 2) {
      setEnabledReturn(true);
    } else {
      setEnabledReturn(false);
    }
  };

  // Hàm xử lý thay đổi ngày, cập nhật giá trị vào state
  const handleDateChange = (step: number, date: dayjs.Dayjs | null) => {
    const stepKey = `step${step}` as keyof StepValues; // Chỉ định kiểu rõ ràng
    // Cập nhật giá trị ngày vào state
    const updatedValue = date ? date.format("YYYY-MM-DD HH:mm:ss") : null; // Chỉ cập nhật nếu có giá trị
    // Cập nhật giá trị ngày vào state (chuyển dayjs thành string nếu cần thiết)
    setValues((prev) => ({
      ...prev,
      [stepKey]: updatedValue,
    }));
    const stepFieldMappingEntry = stepFieldMapping.find(
      (item) => item.step === step - 1
    );
    setRowData((prev) =>
      prev.map((row) => {
        if (row.shipKey === selectedShipKey) {
          const newStatus = stepFieldMappingEntry?.value ?? row.status;
          setStatusHistory((prevHistory) => [
            ...prevHistory,
            row.status ?? undefined,
          ]);

          return {
            ...row,
            status: newStatus,
          };
        }
        return row;
      })
    );

    // Đồng thời cập nhật giá trị này vào form
    const stepFieldMappingKey = stepFieldMapping.find(
      (item) => item.step === step
    )?.field;
    if (stepFieldMappingKey) {
      shipScheduleForm.setFieldsValue({
        [stepFieldMappingKey]: updatedValue,
      });
    }

    // Cập nhật bước cuối cùng đã hoàn thành
    setLastCompletedStep();
  };

  const handleBackInput = () => {
    // setValues((prev) => ({ ...prev, [stepKey]: null }));
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }

    const currentFieldStep = stepFieldMapping.find(
      (item) => item.step === currentStep
    );
    if (currentFieldStep) {
      const stepKey = `step${currentFieldStep.step}` as keyof StepValues;
      setValues((prev) => ({ ...prev, [stepKey]: null }));
    }
    setRowData((prev) =>
      prev.map((row) => {
        if (row.shipKey === selectedShipKey && statusHistory.length > 0) {
          const lastStatus = statusHistory[statusHistory.length - 1];
          // Xóa trạng thái cuối cùng khỏi lịch sử
          setStatusHistory((prevHistory) => prevHistory.slice(0, -1));
          return {
            ...row,
            status: lastStatus,
          };
        }
        return row;
      })
    );
  };

  useEffect(() => {
    if (selectedShipKey) {
      shipScheduleForm.resetFields();
      setValues({
        step1: null,
        step2: null,
        step3: null,
        step4: null,
        step5: null,
        step6: null,
        step7: null,
        step8: null,
        step9: null,
      });
      setCurrentStep(0);
      setStatusHistory([]);
    }
  }, [selectedShipKey]);

  const handleSave = async () => {
    try {
      const formData = shipScheduleForm.getFieldsValue(); // Lấy dữ liệu form
      delete formData.alongside;
      delete formData.berthNo;
      delete formData.fromPos;
      delete formData.toPos;
      const stepsData = Object.entries(values).reduce((acc, [key, value]) => {
        const fieldMapping = stepFieldMapping.find(
          (item) => `step${item.step + 1}` === key
        );
        if (fieldMapping) {
          acc[fieldMapping.field] = value;
        }
        return acc;
      }, {} as Record<string, string | null>);

      // Gộp dữ liệu form và steps
      const updatedData = {
        ...formData,
        ...stepsData,
        shipKey: selectedShipKey, // Bắt buộc giữ nguyên shipKey
      };

      // Chỉ lấy các trường thay đổi
      const originalData = rowData.find(
        (row) => row.shipKey === selectedShipKey
      );
      const changedFields = Object.entries(updatedData).reduce<
        Record<string, any>
      >((acc, [key, value]) => {
        if (value !== (originalData as Record<string, any>)?.[key]) {
          acc[key] = value;
        }
        return acc;
      }, {} as Record<string, any>);

      // Convert các trường ngày thành ISO string
      const payload = Object.entries(changedFields).reduce(
        (acc, [key, value]) => {
          acc[key] =
            value && dayjs(value).isValid()
              ? dayjs(value).toISOString()
              : value;
          return acc;
        },
        {} as Record<string, any>
      );
      if (selectedShipKey) {
        payload.shipKey = selectedShipKey;
      }

      // Gửi dữ liệu cập nhật
      const response = await updateShipSchedule(vesselScheduleID, payload);

      if (response && response.status === 200) {
        toast.success(mes("success.updateInfor"));
      } else {
        throw new Error(response?.data?.message || "Không rõ lỗi");
      }
    } catch (error: any) {
      console.error("Lỗi khi cập nhật lịch tàu:", error);
      toast.error(
        mes("error.updateInfor") +
          (error.response?.data?.message || error.message || "Không rõ lỗi")
      );
    }
  };

  const renderDescription = (step: number) => {
    const stepKey = `step${step + 1}` as keyof StepValues; // Chỉ định kiểu rõ ràng cho stepKey
    const currentValue = values[stepKey]; // Lấy giá trị tương ứng của step từ values
    
    const isEditable = currentStep === step; // Kiểm tra xem step hiện tại có thể chỉnh sửa không

    return isEditable ? (
      <CdatePicker
        value={currentValue ? dayjs(currentValue) : null} // Đảm bảo chuyển đổi về `dayjs` nếu có giá trị
        // value={currentValue || null} // Sử dụng dayjs để đảm bảo giá trị hợp lệ
        label="Chọn ngày"
        showTime
        format="YYYY-MM-DD HH:mm:ss"
        placeholder="Chọn ngày..."
        style={{ width: "100%", height: "36px", border: "none" }}
        onChange={(date: any) => handleDateChange(step + 1, date)} // Truyền số bước (step + 1)
      />
    ) : (
      <span>
        {currentValue
          ? dayjs(currentValue).format("YYYY/MM/DD hh:mm:ss A")
          : "Chưa có giá trị"}
      </span> // Chuyển đổi ngày thành string khi hiển thị
    );
  };

  const stepFieldMapping = [
    { step: 0, field: "etb" },
    { step: 1, field: "etd" },
    { step: 2, field: "ata", value: "A" },
    { step: 3, field: "atb", value: "B" },
    { step: 4, field: "atw", value: "W" },
    { step: 5, field: "atwl" },
    { step: 6, field: "atc" },
    { step: 7, field: "atcd", value: "C" },
    { step: 8, field: "atd", value: "D" },
  ];

  // const getFieldForStep = (step: number) => {
  //   const mapping = stepFieldMapping.find((item) => item.step === step);
  //   return mapping ? mapping.field : null;
  // };

  //   // Ví dụ: Lấy giá trị từ form cho step hiện tại
  // const currentField = getFieldForStep(currentStep);
  // const currentFieldValue = shipScheduleForm.getFieldValue(currentField);

  // const handleStepChange = (value: any) => {
  //   const field = getFieldForStep(currentStep);
  //   if (field) {
  //     shipScheduleForm.setFieldsValue({ [field]: value });
  //   }
  // };

  useEffect(() => {
    setLastCompletedStep();
  }, [values]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="confirmShipInfor-area">
      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "60%" }}>
          <LayoutContent
            layoutType={3}
            content1={
              <>
                <div className="">
                  <Form
                    form={filterForm}
                    onFinish={onFinish}
                    style={{
                      display: "flex",
                      width: "100%",
                    }}
                    layout="inline"
                  >
                    <Col className="gutter-row" style={{ width: "43%" }}>
                      <Form.Item name="shipCD">
                        <CInputLabel label={t("shipID")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" style={{ width: "43%" }}>
                      <Form.Item name="shipVoy">
                        <CInputLabel label={t("shipVoy")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" style={{ width: "14%" }}>
                      <Button
                        className="btn-query"
                        htmlType="submit"
                        style={{
                          width: "100%",
                          padding: "17px",
                          border: "1px solid #EFB008",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          backgroundColor: "white",
                          color: "#EFB008",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        <AiOutlineLoading3Quarters size={20} /> {t("query")}
                      </Button>
                    </Col>
                  </Form>
                </div>
              </>
            }
            content2={
              <>
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "12px",
                    }}
                  >
                    <InputSearch
                      placeholder={t("search")}
                      id="filter-text-box"
                      onInput={onFilterTextBoxChanged}
                    />
                  </div>
                  <AgGridComponent
                    rowData={rowData}
                    columnDefs={columnDefs}
                    rowSelection="single"
                    // onCellValueChanged={onCellValueChanged}
                    gridRef={gridRef}
                    maxRowsVisible={11}
                    columnFlex={1}
                    onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
                  />
                </div>
              </>
            }
          />
        </div>
        <div className="right-form" style={{ width: "40%" }}>
          <Form
            form={shipScheduleForm}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            // onValuesChange={handleFormChange}
          >
            <Row gutter={[12, 12]}>
              <div className="titleForm">
                <span>{t("shipSchedule")}</span>
              </div>
              <Col className="gutter-row" span={12}>
                <Form.Item name="">
                  <Steps
                    direction="vertical"
                    current={currentStep}
                    items={stepFieldMapping.map((item, index) => ({
                      title: item.field.toUpperCase(), // Hiển thị tên trường (ETB, ETD, ...)
                      description: renderDescription(index),
                    }))}
                  />
                </Form.Item>
              </Col>
              <Col
                className="gutter-row"
                span={12}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <Col className="gutter-row">
                  <Form.Item name="berthNo">
                    <CInputLabel label={t("berthNo")} disabled />
                  </Form.Item>
                </Col>
                <Col className="gutter-row">
                  <Form.Item name="alongside">
                    <Cselect
                      style={{ width: "100%" }}
                      options={[
                        {
                          value: "p",
                          label: "P",
                        },
                        {
                          value: "s",
                          label: "S",
                        },
                      ]}
                    />
                  </Form.Item>
                </Col>
                {/* <div> */}
                <div className="titleForm">
                  <span>{t("alongSide")}</span>
                </div>
                <Col className="gutter-row">
                  <Form.Item name="fromPos">
                    <CInputLabel label={t("fromPos")} disabled />
                  </Form.Item>
                </Col>
                <Col className="gutter-row">
                  <Form.Item name="toPos">
                    <CInputLabel label={t("toPos")} disabled />
                  </Form.Item>
                </Col>
                {/* </div> */}
              </Col>

              <Col className="gutter-row" span={14}></Col>
              <Col className="gutter-row" span={6}>
                <Form.Item name="backInput">
                  <Button
                    className="btn-query"
                    type="default"
                    disabled={!enabledReturn}
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #FF0000",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#FF0000",
                      color: "#FFFFFF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      opacity: enabledReturn ? 1 : 0.5,
                    }}
                    onClick={handleBackInput} // Gọi hàm xử lý
                  >
                    <FaBackward size={20} />
                    {t("backInput")}
                  </Button>
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="save">
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #12825F",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#12825F",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleSave}
                  >
                    <CiSaveDown2 size={20} />
                    {t("save")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default ConfirmShipInformation;
