/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  checkArrivedStatus,
  getConfirmInfo,
  getShipSchedule,
  updateShipSchedule,
  backStatusShipSchedule,
} from "@/services/berth/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row, Steps } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { CiSaveDown2 } from "react-icons/ci";
import { FaBackward } from "react-icons/fa";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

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
  const [backedFieldsMap, setBackedFieldsMap] = useState<Record<string, any>>(
    {}
  );
  const [isBacking, setIsBacking] = useState(false);
  const [enabledReturn, setEnabledReturn] = useState(false);
  const [shipArrivedStatus, setShipArrivedStatus] = useState<boolean>(false);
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
      showError(error.response?.data || "Error fetching data");
    }
  }, []);

  const checkShipArrivedStatus = useCallback(
    async (shipCD: string, status: string) => {
      try {
        const trimmedShipCD = shipCD.split("/")[0];

        const res = await checkArrivedStatus(trimmedShipCD, status);
        return res.data;
      } catch (error: any) {
        showError(error.response?.data || "Error checking arrived status");
      }
    },
    []
  );

  const onRowSelect = async () => {
    // Lấy dữ liệu dòng được chọn từ gridRef
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    const selectedData = selectedNodes?.map((node) => node.data);
    if (!selectedData || selectedData.length === 0) {
      console.error("Không có dòng nào được chọn.");
      return;
    }

    const rowData = selectedData[0];
    const shipKey = rowData.shipKey;
    const status = rowData.status;

    if (shipKey) {
      setSelectedShipKey(shipKey);
      let shipArrivedStatus = false;
      try {
        if (rowData.shipCD) {
          const arrivedStatus = await checkShipArrivedStatus(
            rowData.shipCD,
            status
          );
          shipArrivedStatus = !arrivedStatus;
          if (!shipArrivedStatus) {
            showWarning("Tàu chưa cập bến");
          }
        }
      } catch (error) {
        console.error("Error checking ship arrived status:", error);
        showError("Không thể kiểm tra trạng thái cập bến!");
        shipArrivedStatus = false;
      }

      // Set state để disable/enable các step
      setShipArrivedStatus(shipArrivedStatus);

      try {
        const responseShipSchedule = await getShipSchedule(shipKey);
        const scheduleData = responseShipSchedule.data;
        const vesselScheduleID = responseShipSchedule.data.id;

        // Cập nhật form với dữ liệu từ API
        shipScheduleForm.setFieldsValue({
          etb: scheduleData.etb,
          etd: scheduleData.etd,
          ata: scheduleData.ata,
          atb: scheduleData.atb,
          atw: scheduleData.atw,
          atcd: scheduleData.atcd,
          atwl: scheduleData.atwl,
          atc: scheduleData.atc,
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
          step5: scheduleData.atw || null, //atsd
          step6: scheduleData.atcd || null, //atfd
          step7: scheduleData.atwl || null, //atsl
          step8: scheduleData.atc || null, //atfl
          step9: scheduleData.atd || null,
        });

        setVesselScheduleID(vesselScheduleID);
      } catch (error: any) {
        console.error("Lỗi khi gọi API getShipSchedule:", error);
        showError("Không thể lấy dữ liệu lịch tàu.");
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

  const setLastCompletedStep = useCallback(() => {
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
  }, [values]);

  // Hàm xử lý thay đổi ngày, cập nhật giá trị vào state
  const handleDateChange = async (step: number, date: dayjs.Dayjs | null) => {
    const stepKey = `step${step}` as keyof StepValues;
    const updatedValue = date ? date.format("YYYY-MM-DD HH:mm:ss") : null;

    // Lấy giá trị hiện tại của các bước
    const updatedValues = {
      ...values,
      [stepKey]: updatedValue,
    };

    // Kiểm tra ràng buộc thứ tự
    const steps = [
      updatedValues.step3, // ATA
      updatedValues.step4, // ATB
      updatedValues.step5, // ATSD
      updatedValues.step6, // ATFD
      updatedValues.step7, // ATSL
      updatedValues.step8, // ATFL
      updatedValues.step9, // ATD
    ];

    // Kiểm tra từng cặp ngày
    for (let i = 0; i < steps.length - 1; i++) {
      if (
        steps[i] &&
        steps[i + 1] &&
        dayjs(steps[i]).isAfter(dayjs(steps[i + 1]))
      ) {
        showError(t("stepConstraint"));
        return;
      }
    }

    setValues((prev) => ({
      ...prev,
      [stepKey]: updatedValue,
    }));

    const stepFieldMappingEntry = stepFieldMapping.find(
      (item) => item.step === step - 1
    );

    // Update the selected row directly using AgGrid API
    const api = gridRef.current?.api;
    if (api && selectedShipKey) {
      api.forEachNode((node) => {
        if (node.data?.shipKey === selectedShipKey) {
          const newStatus = stepFieldMappingEntry?.value ?? node.data.status;
          node.setDataValue("status", newStatus);
        }
      });
    }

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
    // Kiểm tra nếu bước hiện tại là etb hoặc etd thì không cho quay lại
    if (currentStep === 1 || currentStep === 2) {
      showWarning("Không thể quay lại bước ETB hoặc ETD.");
      return;
    }
    if (currentStep > 0) {
      const newCurrentStep = currentStep - 1;
      setCurrentStep(newCurrentStep);
      setIsBacking(true);

      const currentFieldStep = stepFieldMapping.find(
        (item) => item.step === currentStep
      );
      if (currentFieldStep) {
        const fieldName = currentFieldStep.field;
        const stepKey = `step${currentFieldStep.step}` as keyof StepValues;

        const oldValue = values[stepKey];
        if (oldValue) {
          setBackedFieldsMap((prev) => ({
            ...prev,
            [fieldName]: oldValue,
          }));
        }

        setValues((prev) => ({
          ...prev,
          [stepKey]: null,
        }));

        // Update form field
        shipScheduleForm.setFieldsValue({
          [currentFieldStep.field]: null,
        });
      }

      // Update row status mà không làm mất selection
      const api = gridRef.current?.api;
      if (api && selectedShipKey && statusHistory.length > 0) {
        const lastStatus = statusHistory[statusHistory.length - 1];

        // Update row data
        api.forEachNode((node) => {
          if (node.data?.shipKey === selectedShipKey) {
            node.setDataValue("status", lastStatus);
          }
        });

        // Update status history
        setStatusHistory((prevHistory) => prevHistory.slice(0, -1));
      }
    }
  };

  useEffect(() => {
    if (!selectedShipKey) {
      setShipArrivedStatus(false);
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
  }, [selectedShipKey, shipScheduleForm]);

  const handleSave = async () => {
    try {
      const formData = shipScheduleForm.getFieldsValue();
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

      const updatedData = {
        ...formData,
        ...stepsData,
      };

      // Danh sách các trường được phép cập nhật
      const allowedFields = ["ata", "atb", "atw", "atcd", "atwl", "atc", "atd"];

      let payload: Record<string, any> = {};
      // Lọc các trường thay đổi và chỉ giữ lại trường cho phép
      // const changedFields = Object.entries(updatedData).reduce<
      //   Record<string, any>
      // >((acc, [key, value]) => {
      //   if (allowedFields.includes(key)) {
      //     acc[key] = value;
      //   }
      //   return acc;
      // }, {});

      // Convert ngày sang ISO nếu hợp lệ
      // payload = Object.entries(changedFields).reduce((acc, [key, value]) => {
      //   acc[key] =
      //     value && dayjs(value).isValid() ? dayjs(value).toISOString() : value;
      //   return acc;
      // }, {} as Record<string, any>);

      if (isBacking) {
        payload = Object.entries(backedFieldsMap).reduce(
          (acc, [key, value]) => {
            if (allowedFields.includes(key)) {
              acc[key] =
                value && dayjs(value).isValid()
                  ? dayjs(value).toISOString()
                  : value;
            }
            return acc;
          },
          {} as Record<string, any>
        );
      } else {
        const changedFields = Object.entries(updatedData).reduce<
          Record<string, any>
        >((acc, [key, value]) => {
          if (allowedFields.includes(key)) {
            acc[key] = value;
          }
          return acc;
        }, {});

        payload = Object.entries(changedFields).reduce((acc, [key, value]) => {
          acc[key] =
            value && dayjs(value).isValid()
              ? dayjs(value).toISOString()
              : value;
          return acc;
        }, {} as Record<string, any>);
      }

      const response = isBacking
        ? await backStatusShipSchedule(vesselScheduleID, payload)
        : await updateShipSchedule(vesselScheduleID, payload);

      setIsBacking(false);
      if (response && response.status === 200) {
        showSuccess(mes("success.updateInfor"));
      } else {
        throw new Error(response?.data?.message || t("unknownError"));
      }
    } catch (error: any) {
      console.error("Lỗi khi cập nhật lịch tàu:", error);
      showError(
        mes("error.updateInfor") +
          (error.response?.data?.message || error.message || t("unknownError"))
      );
    }
  };

  const renderDescription = (step: number) => {
    const stepKey = `step${step + 1}` as keyof StepValues;
    const currentValue = values[stepKey];
    const isEditable = currentStep === step;

    const isATAOrLater = step >= 2;
    const isDisabledDueToArrival = isATAOrLater && !shipArrivedStatus;

    return isEditable && !isDisabledDueToArrival ? (
      <CdatePicker
        value={currentValue ? dayjs(currentValue) : null}
        label={t("chooseDate")}
        showTime
        format="DD-MM-YYYY HH:mm:ss"
        placeholder={t("chooseDatePlaceholder")}
        style={{ width: "100%", height: "36px" }}
        onChange={(date: any) => handleDateChange(step + 1, date)}
      />
    ) : (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        <span
          style={{
            color: isDisabledDueToArrival ? "#ccc" : "inherit",
            fontStyle: isDisabledDueToArrival ? "italic" : "normal",
          }}
        >
          {currentValue
            ? dayjs(currentValue).format("DD/MM/YYYY hh:mm:ss A")
            : t("noValue")}
        </span>
      </div>
    );
  };

  const stepFieldMapping = [
    { step: 0, field: "etb", title: "ETB" },
    { step: 1, field: "etd", title: "ETD" },
    { step: 2, field: "ata", title: "ATA (Arrive)", value: "A" },
    { step: 3, field: "atb", title: "ATB (Berth)", value: "B" },
    { step: 4, field: "atw", title: "ATSD (Start Discharging)", value: "W" },
    { step: 5, field: "atcd", title: "ATFD (Finish Discharging)" },
    { step: 6, field: "atwl", title: "ATSL (Start Loading)" },
    { step: 7, field: "atc", title: "ATFL (Finish Loading)", value: "C" },
    { step: 8, field: "atd", title: "ATD (Depart)", value: "D" },
  ];

  useEffect(() => {
    setLastCompletedStep();
  }, [values, setLastCompletedStep]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="confirmShipInfor-area">
      <div className="shiparea" style={{ display: "flex", gap: "12px" }}>
        <div className="left-form" style={{ width: "60%" }}>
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
                  ></div>
                  <AgGridComponent
                    rowData={rowData}
                    columnDefs={columnDefs}
                    rowSelection="single"
                    // onCellValueChanged={onCellValueChanged}
                    gridRef={gridRef}
                    maxRowsVisible={11}
                    columnFlex={1}
                    onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
                    showSearch={false}
                    inputSearchProps={{
                      id: "filter-text-box",
                      placeholder: t("search"),
                      onInput: onFilterTextBoxChanged,
                    }}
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
                      title: item.title,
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
                    {t("save")}
                    <CiSaveDown2 size={20} />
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
