/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { getConfirmInfo, getShipSchedule, updateShipSchedule } from "@/services/berth/api";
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
  const t = useTranslations("ConfirmShipInformation"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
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

  const fetchData = useCallback(
    async (
      shipCD?: string,
      shipVoy?: string
    ) => {
      try {
        const searchFilter: any = [];
        const queryParams: any[] = [searchFilter];
        if (shipCD !== undefined) {
          queryParams.push(shipCD);
        }
        if (shipVoy !== undefined) {
          queryParams.push(shipVoy);
        }
        const res = await getConfirmInfo(
          ...queryParams
        );
        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    }, []
  );

  const onRowSelect = async () => {
    // Lấy dữ liệu dòng được chọn từ gridRef
    const selectedNodes = gridRef.current?.api.getSelectedNodes(); // Lấy các dòng được chọn
    const selectedData = selectedNodes?.map(node => node.data); // Lấy dữ liệu của các dòng

    if (!selectedData || selectedData.length === 0) {
      console.error("Không có dòng nào được chọn.");
      return;
    }

    const rowData = selectedData[0]; // Chỉ lấy dòng đầu tiên (vì chỉ chọn 1 dòng)
    // console.log("Dòng được chọn:", rowData);

    const shipKey = rowData.shipKey; // Lấy `shipKey` từ dòng được chọn
    // console.log("ShipKey:", shipKey);

    if (shipKey) {
      setSelectedShipKey(shipKey);
      try {
        const responseShipSchedule = await getShipSchedule(shipKey); // Gọi API để lấy dữ liệu
        const scheduleData = responseShipSchedule.data;
        const vesselScheduleID = responseShipSchedule.data.id;
        // console.log("Dữ liệu lịch tàu:", scheduleData);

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
          step4: scheduleData.ata || null,
          step5: scheduleData.ata || null,
          step6: scheduleData.ata || null,
          step7: scheduleData.ata || null,
          step8: scheduleData.ata || null,
          step9: scheduleData.ata || null,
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
      { field: "shipCD", headerName: t("vesselSchedule"), editable: false, },
      { field: "shipVoy", headerName: t("voy"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
    ],
    [t]
  );

  const setLastCompletedStep = () => {
    const steps = Object.values(values);
    const lastCompleted = steps.findIndex((value) => value === null);
    setCurrentStep(lastCompleted !== -1 ? lastCompleted : steps.length - 1);
  };

  // Hàm xử lý thay đổi ngày, cập nhật giá trị vào state
  const handleDateChange = (step: number, date: dayjs.Dayjs | null) => {
    const stepKey = `step${step}`;

    // Cập nhật giá trị ngày vào state (chuyển dayjs thành string nếu cần thiết)
    setValues((prev) => ({
      ...prev,
      [stepKey]: date ? date.format("YYYY-MM-DD HH:mm:ss") : null,
    }));

    // Cập nhật trạng thái đã hoàn thành bước
    // setFinishedSteps((prev) => {
    //   const updatedSteps = [...prev];
    //   updatedSteps[step - 1] = !!date;
    //   return updatedSteps;
    // });

    // Cập nhật bước cuối cùng đã hoàn thành
    setLastCompletedStep();
  };

  const handleBackInput = () => {
    const stepKey = `step${currentStep}`;
    setValues((prev) => ({ ...prev, [stepKey]: null }));
    // setFinishedSteps((prev) => {
    //   const updatedSteps = [...prev];
    //   updatedSteps[currentStep - 1] = false;
    //   return updatedSteps;
    // });
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  useEffect(() => {
    if (selectedShipKey) {
      shipScheduleForm.resetFields();
    }
  }, [selectedShipKey]);

  // const handleFormChange = () => {
  //   const hasErrors = shipScheduleForm.getFieldsError().some(({ errors }) => errors.length);
  //   const isTouched = shipScheduleForm.isFieldsTouched(true);
  //   setIsFormValid(!hasErrors && isTouched);
  // };

  const handleSave = async () => {
    try {
      // Lấy dữ liệu từ form
      const formData = shipScheduleForm.getFieldsValue();

      // Kiểm tra xem vesselScheduleID có hợp lệ không
      if (!vesselScheduleID) {
        toast.error(mes("error.undefineUpdateID"));
        return;
      }

      // Đảm bảo shipKey và status không thay đổi
      const updatedData = {
        ...formData, // Dữ liệu form
        ata: formData.ata || null,
        atb: formData.atb || null,
        atw: formData.atw || null,
        atcd: formData.atcd || null,
        atwl: formData.atwl || null,
        atd: formData.atd || null,
        shipKey: selectedShipKey, // Giữ nguyên giá trị shipKey
        // status: shipSchedule[0]?.status || "D", 
      };

      // Gửi yêu cầu cập nhật đến API
      const response = await updateShipSchedule(vesselScheduleID, updatedData);

      // Kiểm tra phản hồi từ API
      if (response && response.status === 200) {
        toast.success(mes("success.updateInfor"));
      } else {
        throw new Error(response?.data?.message || "Không rõ lỗi");
      }
    } catch (error: any) {
      // Log lỗi và hiển thị thông báo
      console.error("Lỗi khi cập nhật lịch tàu:", error);
      toast.error(
        mes("error.updateInfor") +
        (error.response?.data?.message || error.message || "Không rõ lỗi")
      );
    }
  };

  const renderDescription = (step: number) => {
    const stepKey = `step${step}` as keyof StepValues; // Chỉ định kiểu rõ ràng cho stepKey

    // Lấy giá trị ngày từ dữ liệu ban đầu (ví dụ: từ shipSchedule hoặc rowData)
    const currentValue = values[stepKey];

    // Kiểm tra nếu bước hiện tại là active thì cho phép chỉnh sửa ngày
    const isEditable = currentStep === step;

    return isEditable ? (
      <CdatePicker
        value={currentValue || null} // Sử dụng dayjs để đảm bảo giá trị hợp lệ
        label="Chọn ngày"
        showTime
        format="YYYY-MM-DD HH:mm:ss"
        placeholder="Chọn ngày..."
        style={{ width: "100%", height: "36px", border: "none" }}
        onChange={(date: any) => handleDateChange(step, date)} // Gọi hàm xử lý thay đổi ngày
      />
    ) : (
      <span>{currentValue || "Chưa có giá trị"}</span> // Chuyển đổi ngày thành string khi hiển thị
    );
  };

  const stepFieldMapping = [
    { step: 0, field: "etb" },
    { step: 1, field: "etd" },
    { step: 2, field: "ata" },
    { step: 3, field: "atb" },
    { step: 4, field: "atsd" },
    { step: 5, field: "atfd" },
    { step: 6, field: "atsl" },
    { step: 7, field: "atfl" },
    { step: 8, field: "atd" },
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
                      // justifyContent: "space-between",
                      // gap: "12px",
                    }}
                    layout="inline"
                  >
                    {/* <Row gutter={12} style={{  }}> */}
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
                    {/* </Row> */}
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
                    onRowClicked={onRowSelect} // Gọi hàm khi dòng được chọn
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
              <Col className="gutter-row" span={12} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <Col className="gutter-row">
                  <Form.Item name="berthNo">
                    <CInputLabel label={t("berthNo")} disabled />
                  </Form.Item>
                </Col>
                <Col className="gutter-row">
                  <Form.Item name="alongside">
                    <Cselect
                      // placeholder={t("selectBlock")}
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
                  // disabled={!isFormValid}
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
