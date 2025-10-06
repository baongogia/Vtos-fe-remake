/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "@/app/globals.css";
import { getKetToanNangHaContainer } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import "./style.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { SumCont } from "@/model/rp/dtoSumCont";
import ContReport from "@/components/report/ContReport";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import Cbutton from "@/components/basicUI/Cbutton";
import { FaCheck } from "react-icons/fa";

function HandlingReconciliation() {
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("HandlingReconciliation");
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const [rowData, setRowData] = useState<any[]>([]);

  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const fetchData = async (
    fromDate: string,
    toDate: string,
    payerType?: string,
    paymentObject?: string,
    operationCode?: string,
    cargoType?: string,
    isLocal?: string,
    containerClass?: string,
    fe?: string,
    isoSt?: string,
    cjModeCode?: string,
    gateJob?: string,
    dMethodCode?: string,
    isTruckBarge?: string
  ) => {
    try {
      const res = await getKetToanNangHaContainer(
        fromDate,
        toDate,
        payerType,
        paymentObject,
        operationCode,
        cargoType,
        isLocal,
        containerClass,
        fe,
        isoSt,
        cjModeCode,
        gateJob,
        dMethodCode,
        isTruckBarge
      );
      const data = res.data.data;
      setRowData(data);
      setFullData(res.data.sumCont);

      showSuccess(t("fetchSuccess"));
    } catch (error: any) {
      showError(error.message);
    }
  };


  const onFinish = (values: any) => {
    const dateRange = values.filterDateRange;
    if (!dateRange || dateRange.length !== 2) {
      showWarning(t("pleaseSelectDateRange"));
      return;
    } else {
      const fromDate = startDate ? dayjs(startDate).toISOString() : "";
      const toDate = endDate ? dayjs(endDate).toISOString() : "";

      fetchData(
        fromDate,
        toDate,
        values.payerType,
        values.paymentObject,
        values.operationCode,
        values.cargoType,
        values.isLocal,
        values.containerClass,
        values.fe,
        values.isoSt,
        values.cjModeCode,
        values.gateJob,
        values.dMethodCode,
        values.isTruckBarge
      );
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "billChk", headerName: t("confirm"), editable: false },
      { field: "shipperName", headerName: t("owner"), editable: false },
      { field: "payerType", headerName: t("typeObject"), editable: false },
      { field: "cusCode", headerName: t("taxCode"), editable: false },
      { field: "cusName", headerName: t("paidObject"), editable: false },
      { field: "shipName", headerName: t("shipName"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "ata", headerName: t("arrivalDate"), editable: false },
      { field: "atd", headerName: t("leaveDate"), editable: false },
      { field: "blNo", headerName: t("billNo"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: false },
      { field: "containerNo", headerName: t("cntrNo"), editable: false, cellEditorParams: { maxLength: 11 } },
      { field: "eirNo", headerName: t("commandNo"), editable: false },
      { field: "operationCode", headerName: t("oprCD"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "localSizeType", headerName: t("localSztp"), editable: false },
      { field: "isoSizeType", headerName: t("isoSztp"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "isLocal", headerName: t("isLocal"), editable: false },
      {
        field: "timeOut",
        headerName: t("gateOutVehicle"),
        editable: false,
      },
      {
        field: "timeIn",
        headerName: t("gateInVehicle"),
        editable: false,
      },
      { field: "cjModeCode", headerName: t("method"), editable: false },
      { field: "dMethodCode", headerName: t("ptgn"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
      { field: "noteEir", headerName: t("commandNote"), editable: false },
    ],
    [t]
  );

  const buttonProps = {
      return: (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Cbutton
            htmlType="submit"
            type="default"
          >
            <FaCheck size={20} /> {t("handlingSettlement")}
          </Cbutton>
        </div>
      ),
    };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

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
    return null;
  }

  return (
    <div className="handlingReconciliation_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
              layout="vertical"
              initialValues={{
                filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              }}
            >
              <Row className="gutter-row" gutter={[12, 12]}>
                <Col span={24}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker
                      label={[t("startDate"), t("endDate")]}
                      className="input-field"
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          setStartDate(dates[0]);
                          setEndDate(dates[1]);
                        } else {
                          setStartDate(null);
                          setEndDate(null);
                        }
                      }}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="payerType">
                    <Cselect
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      label={t("typeObject")}
                      options={[
                        { value: null, label: t("all") },
                        { value: "SHP", label: t("SHP") },
                        { value: "SHA", label: t("SHA") },
                        { value: "CNS", label: t("CNS") },
                        { value: "FWD", label: t("FWD") },
                        { value: "TRK", label: t("TRK") },
                        { value: "DIF", label: t("DIF") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="paymentObject"> 
                    <Cselect
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      label={t("dttt")} // chưa có
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="operationCode">
                    <CoperatorSelect
                      isOpr
                      label={t("oprCD")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="cargoType">
                    <CcargoTypeSelect
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      label={t("cargoType")}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="isLocal">
                    <CLFSelect
                      label={t("isLocal")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="fe">
                    <CFESelect
                      label={t("status")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="cjModeCode">
                    <Cselect
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      label={t("solution")}
                      options={[
                        {
                          value: null,
                          label: t("all"),
                        },
                        {
                          value: "HBAI",
                          label: t("haBai"),
                        },
                        {
                          value: "CAPR",
                          label: t("capRong"),
                        },
                        {
                          value: "TRAR",
                          label: t("traRong"),
                        },
                        {
                          value: "LAYN",
                          label: t("layNguyen"),
                        },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dMethodCode">
                    <DeliveryMethodSelect
                      label={t("method")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                
                <Col span={12}>
                  <Form.Item name="containerClass">
                    <CntrClassSelect
                      label={t("class")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="isoSt">
                    <Cselect
                      label={t("isoSztp")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      allowClear
                      options={[
                        {
                          value: "20",
                          label: "20",
                        },
                        {
                          value: "40",
                          label: "40",
                        },
                        {
                          value: "45",
                          label: "45",
                        },
                      ]}
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item name="gateJob">
                    <Cselect
                      label={t("job")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      options={[
                        { value: null, label: t("all") },
                        { value: "1", label: t("liftGateOut") },
                        { value: "2", label: t("dropGateIn") },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="isTruckBarge">
                    <Cselect
                      label={t("vehicle")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      options={[
                        {
                          value: "0",
                          label: t("all"),
                        },
                        {
                          value: "B",
                          label: t("barge"),
                        },
                        {
                          value: "T",
                          label: t("truck"),
                        },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={24} style={{ textAlign: "center" }}>
                  <Button
                    className="btn-query"
                    type="default"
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
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <div className="handlingReconciliation_area-ct2">
            <ContReport
              fullData={fullData}
              hiddenItems={["20r", "40r", "45r"]}
            />
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={8.5}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                hideSave: true,
                hideDivider: true,
                showAddRowsModal: false,
                modalInitialCount: 1,
                buttonProps: buttonProps,
                // onModalOk: handleModalOk,
              }}
            />
          </div>
        }
      />
    </div>
  );
}

export default HandlingReconciliation;
