/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Divider, Form, Row, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import LayoutContent from "@/components/layoutContent";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { IoPrint } from "react-icons/io5";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import { getKetToanXepDo } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function ContainerLoadingUnloadingReconciliation() {
  const t = useTranslations("ContainerLoadingUnloadingReconciliation");
    const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();

  const fetchData = useCallback(
    async (
      shipKey?: string,
      listOperationCode?: string,
      classCntr?: string,
      listTerm1?: string,
      listTerm2?: string,
      cjModeCode1?: string,
      cjModeCode2?: string,
      jobTypeRF?: string,
      fe?: string
    ) => {
      try {
        const response = await getKetToanXepDo(
          shipKey,
          listOperationCode,
          classCntr,
          listTerm1,
          listTerm2,
          cjModeCode1,
          cjModeCode2,
          jobTypeRF,
          fe
        );
        const allData = response.data;
        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        showError(error?.message);
      }
    },
    [mes]
  );

  const onFinish = async (values: any) => {
    const { shipKey, contClass, operationCode, status } = values;
    fetchData(shipKey, contClass, operationCode, status);
  };


  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      <div className="containerLoadingUnloadingReconciliation-area">
        <LayoutContent
          layoutType={3}
          content1={
            <div style={{ width: "100%" }}>
              <Form form={form} onFinish={onFinish}>
                <div style={{ marginBottom: "-1px" }} className="">
                  <div
                    style={{
                      display: "flex",
                      width: "100%",
                      justifyContent: "space-between",
                    }}
                  >
                    <Col span={6}>
                      <Form.Item name="statusSelected">
                        <InputShip onSelectShip={handleSelectedShip} />
                      </Form.Item>
                    </Col>
                    <Col>
                      <Form.Item name="">
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          style={{
                            padding: "18px",
                            border: "1px solid #EFB008",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#EFB008",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            // width: "100%"
                          }}
                        >
                          <AiOutlineLoading3Quarters size={20} /> {t("query")}
                        </Button>
                      </Form.Item>
                    </Col>
                  </div>
                </div>
              </Form>
            </div>
          }
          content2={
            <>
              {/* <Form>
                  <div style={{ marginBottom: "-1px" }} className="">
                    <Row
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        height: "auto",
                        gap: "12px"
                      }}
                      gutter={12}
                    > */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    textAlign: "center",
                  }}
                >
                  <h4>{t("printSelection")}</h4>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "18px",
                      border: "1px solid #5dc9ef",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#5dc9ef",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      // width: "100%"
                    }}
                  >
                    <IoPrint size={20} /> {t("print")}
                  </Button>
                </div>
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    height: "auto",
                    gap: "12px",
                  }}
                  gutter={12}
                >
                  <div style={{ display: "flex", width: "100%" }}>
                    <Col style={{ width: "25%" }}>
                      <Form.Item name="operator">
                        <CdatePicker
                          label={t("dischargingCommenced")}
                          disabled
                          style={{ width: "100%", height: "36px" }}
                          showTime
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "25%" }}>
                      <Form.Item name="operator">
                        <CdatePicker
                          label={t("dischargingCompleted")}
                          disabled
                          style={{ width: "100%", height: "36px" }}
                          showTime
                        />
                      </Form.Item>
                    </Col>
                    {/* <Col span={0.4}> */}
                    <Divider
                      type="vertical"
                      style={{
                        height: "36px",
                        marginTop: "1px",
                      }}
                    />
                    {/* </Col> */}
                    <Col style={{ width: "25%" }}>
                      <Form.Item name="operator">
                        <CdatePicker
                          label={t("loadingCommenced")}
                          disabled
                          style={{ width: "100%", height: "36px" }}
                          showTime
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "25%" }}>
                      <Form.Item name="operator">
                        <CdatePicker
                          label={t("loadingCompleted")}
                          disabled
                          style={{ width: "100%", height: "36px" }}
                          showTime
                        />
                      </Form.Item>
                    </Col>
                  </div>
                  <div style={{ display: "flex", width: "100%" }}>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="operator">
                        <CoperatorSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("operator")}`}
                          mode="multiple"
                          maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                          maxTagPlaceholder={(omittedValues) => (
                            <Tooltip
                              overlayStyle={{ pointerEvents: "none" }}
                              title={omittedValues
                                .map(({ label }) => label)
                                .join(", ")}
                            >
                              <span>+{omittedValues.length} more</span>
                            </Tooltip>
                          )}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="job">
                        <CjobTypeSelect
                          mode="multiple"
                          label={t("job")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                          maxTagPlaceholder={(omittedValues) => (
                            <Tooltip
                              overlayStyle={{ pointerEvents: "none" }}
                              title={omittedValues
                                .map(({ label }) => label)
                                .join(", ")}
                            >
                              <span>+{omittedValues.length} more</span>
                            </Tooltip>
                          )}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  </div>
                  <div style={{ display: "flex", width: "100%" }}>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="portcd">
                        <CPortSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("loadingPort")}`}
                          mode="multiple"
                          maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                          maxTagPlaceholder={(omittedValues) => (
                            <Tooltip
                              overlayStyle={{ pointerEvents: "none" }}
                              title={omittedValues
                                .map(({ label }) => label)
                                .join(", ")}
                            >
                              <span>+{omittedValues.length} more</span>
                            </Tooltip>
                          )}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="pod">
                        <CPodSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("dischargePort")}`}
                          mode="multiple"
                          maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                          maxTagPlaceholder={(omittedValues) => (
                            <Tooltip
                              overlayStyle={{ pointerEvents: "none" }}
                              title={omittedValues
                                .map(({ label }) => label)
                                .join(", ")}
                            >
                              <span>+{omittedValues.length} more</span>
                            </Tooltip>
                          )}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  </div>
                  <div style={{ display: "flex", width: "100%" }}>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="solutionList">
                        {/* <Cselect
                          mode="multiple"
                          label={t("solutionList")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "*", label: t("*") },
                            { value: "1", label: t("shipImport") },
                            { value: "2", label: t("ngth") },
                            { value: "3", label: t("shipExport") },
                            { value: "4", label: t("xgth") },
                          ]}
                        /> */}
                        <CSolutionSelect
                          mode="multiple"
                          style={{ width: "100%", height: "36px" }}
                          label={t("solutionList")}
                          maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                          maxTagPlaceholder={(omittedValues) => (
                            <Tooltip
                              overlayStyle={{ pointerEvents: "none" }}
                              title={omittedValues
                                .map(({ label }) => label)
                                .join(", ")}
                            >
                              <span>+{omittedValues.length} more</span>
                            </Tooltip>
                          )}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "50%" }}>
                      <Form.Item name="remark">
                        <CTextAreaLabel
                          label={t("remark")}
                          // defaultValue="Initial value"
                          rows={4}
                          onChange={(e) => console.log(e.target.value)}
                        />
                      </Form.Item>
                    </Col>
                  </div>

                  {/* </div> */}
                </Row>
              </div>
              {/* </Row>
                  </div>
                </Form> */}
            </>
          }
        />
      </div>
    </>
  );
}

export default ContainerLoadingUnloadingReconciliation;
