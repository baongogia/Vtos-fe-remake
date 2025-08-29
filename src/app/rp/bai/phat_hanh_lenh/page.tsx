/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  containerOrder,
  containerOrderDetails,
  containerService,
  containerServiceDetails,
} from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Col,
  Row,
  DatePicker,
  Divider,
  Checkbox,
  Card,
  Switch,
  Tabs,
  TabsProps,
  Form,
  Button,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function OrderIssuance() {
  const [form1] = Form.useForm();
  const [form2] = Form.useForm();
  const t = useTranslations("OrderIssuance");
  const mes = useTranslations("HandleNotion");
  const [enableDay, setEnableDay] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  // Handle select order
  const [containerCheckboxes, setContainerCheckboxes] = useState({
    containerDeliveryOrder: true,
    containerServiceOrder: false,
  });
  const handleContainerCheckboxChange = (
    key: keyof typeof containerCheckboxes
  ) => {
    setContainerCheckboxes({
      containerDeliveryOrder: key === "containerDeliveryOrder",
      containerServiceOrder: key === "containerServiceOrder",
    });
  };
  // Handle filter cjModeCode
  const allName = [
    "shipImport",
    "shipExport",
    "yardDrop",
    "returnEmpty",
    "provideEmpty",
    "pickupFull",
  ];
  const allOptions = [
    "Nhập tàu",
    "Xuất tàu",
    "Hạ bãi",
    "Trả rỗng",
    "Cấp rỗng",
    "Lấy nguyên",
  ];
  const [modeCheckboxes, setModeCheckboxes] = useState({
    all: false,
    "Nhập tàu": false,
    "Xuất tàu": false,
    "Hạ bãi": false,
    "Trả rỗng": false,
    "Cấp rỗng": false,
    "Lấy nguyên": false,
  });
  const [selectedModes, setSelectedModes] = useState<string[]>([]);
  const handleCheckboxChange = (key: keyof typeof modeCheckboxes) => {
    let updatedModes = [...selectedModes];

    if (key === "all") {
      const isAllChecked = !modeCheckboxes.all;
      const allModes = [
        "Nhập tàu",
        "Xuất tàu",
        "Hạ bãi",
        "Trả rỗng",
        "Cấp rỗng",
        "Lấy nguyên",
      ];

      updatedModes = isAllChecked ? allModes : [];

      setModeCheckboxes({
        all: isAllChecked,
        "Nhập tàu": isAllChecked,
        "Xuất tàu": isAllChecked,
        "Hạ bãi": isAllChecked,
        "Trả rỗng": isAllChecked,
        "Cấp rỗng": isAllChecked,
        "Lấy nguyên": isAllChecked,
      });
    } else {
      if (updatedModes.includes(key)) {
        updatedModes = updatedModes.filter((mode) => mode !== key);
      } else {
        updatedModes.push(key);
      }

      setModeCheckboxes((prev) => ({
        ...prev,
        [key]: !prev[key],
        all: updatedModes.length === allOptions.length,
      }));
    }

    setSelectedModes(updatedModes);
  };
  // Handle select status
  const [statusCheckboxes, setStatusCheckboxes] = useState({
    all: false,
    completed: true,
    notCompleted: false,
  });
  const handleStatusCheckboxChange = (key: keyof typeof statusCheckboxes) => {
    setStatusCheckboxes((prev) => {
      let updatedStatus = { ...prev, [key]: !prev[key] };

      if (key === "all") {
        const isAllChecked = !prev.all;
        updatedStatus = {
          all: isAllChecked,
          completed: isAllChecked,
          notCompleted: isAllChecked,
        };
      } else {
        updatedStatus.all =
          updatedStatus.completed && updatedStatus.notCompleted;
      }

      return updatedStatus;
    });
  };
  // Ag-Grid data
  const [rowData, setRowdata] = useState([]);
  const [rowDataDetails, setRowdataDetails] = useState([]);
  const columnDefs = [
    { headerName: t("orderIssuer"), field: "createdBy" },
    { headerName: t("orderNumber"), field: "eirNo" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("internalSize"), field: "localSizeType" },
    { headerName: t("ISOSize"), field: "isoSizeType" },
    { headerName: t("cargoType"), field: "cargoType" },
    { headerName: t("F/E"), field: "status" },
    { headerName: t("shipCode"), field: "shipCode" },
    { headerName: t("year"), field: "shipYear" },
    { headerName: t("voyage"), field: "shipVoy" },
    { headerName: t("plan"), field: "cjModeName" },
    // { headerName: t("paymentObject"), field: "" },
    { headerName: t("paymentMethod"), field: "paymentType" },
    { headerName: t("billingTicketNumber"), field: "draftInvNo" },
  ];
  const columnDefsDetails = [
    { headerName: t("containerNumber"), field: "containerNo" },
    { headerName: t("orderNumber"), field: "eirNo" },
    { headerName: t("electricityConnectionDate"), field: "datePlugIn" },
    { headerName: t("orderDate"), field: "issueDate" },
    { headerName: t("electricityUsageLimit"), field: "expPluginDate" },
    { headerName: t("passThroughPort"), field: "bXnvc", type: "boolean" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("internalSize"), field: "kichCoNoiBo" },
    { headerName: t("ISOSize"), field: "localSizeType" },
    { headerName: t("cargoType"), field: "isoSizeType" },
    { headerName: t("F/E"), field: "status" },
    { headerName: t("shipName"), field: "shipName" },
    { headerName: t("year"), field: "shipYear" },
    { headerName: t("voyage"), field: "shipVoy" },
    { headerName: t("plan"), field: "cjModeCode" },
    { headerName: t("method"), field: "dMethodCode" },
    { headerName: t("vehicle"), field: "isTruckBarge" },
    { headerName: t("weight"), field: "cmdWeight" },
    { headerName: t("billNumber"), field: "blNo" },
    { headerName: t("bookingNumber"), field: "bookingNo" },
    { headerName: t("sealNumber"), field: "sealNo" },
    { headerName: t("sealNumber1"), field: "sealNo1" },
    { headerName: t("sealNumber2"), field: "sealNo2" },
    { headerName: t("containerReturnPlace"), field: "retLocation" },
    { headerName: t("domesticOrForeign"), field: "isLocal" },
    { headerName: t("paymentObjectType"), field: "payerType" },
    { headerName: t("paymentObject"), field: "cusName" },
    { headerName: t("paymentMethod"), field: "paymentType" },
    { headerName: t("note"), field: "note" },
    { headerName: t("orderIssuer"), field: "createdBy" },
    { headerName: t("billingTicketNumber"), field: "draftInvNo" },
    { headerName: t("invoiceNumber"), field: "invNo" },
    { headerName: t("issueDate"), field: "berthDate" },
    { headerName: t("orderHandler"), field: "nameDd" },
    { headerName: t("phoneNumber"), field: "personalCode" },
    { headerName: t("dischargePort"), field: "pod" },
    { headerName: t("destinationPort"), field: "fpol" },
  ];
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Tabs
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("details"),
      children: (
        <div
          style={{
            position: "relative",
            height: "100%",
          }}
        >
          <AgGridComponent
            rowData={rowDataDetails}
            columnDefs={columnDefsDetails}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={{
              totalContainers: 100,
              totalTeu: 100,
              totalWeight: 100,
            }}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </div>
      ),
    },
    {
      key: "2",
      label: t("statistics"),
      children: (
        <>
          {" "}
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      ),
    },
  ];
  // Handle select ship
  const handleSelectShip = (selectedShip: { shipKey: string }) => {
    form1.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  // Fetch data
  const fetchData = async (
    hoanTat: string,
    fromDate: string,
    toDate: string,
    shipKey?: string,
    cargoType?: string,
    operationCode?: string,
    transist?: string,
    bookingNo?: string,
    blNo?: string,
    isoSize?: string,
    paymentType?: string,
    terminal?: string,
    createdBy?: string,
    eirNo?: string,
    cjModeCode?: Array<string>
  ) => {
    try {
      let responseDetails;
      let responseTotal;
      if (containerCheckboxes.containerDeliveryOrder) {
        responseDetails = await containerOrderDetails(
          hoanTat,
          fromDate,
          toDate,
          shipKey,
          cargoType,
          operationCode,
          transist,
          bookingNo,
          blNo,
          isoSize,
          paymentType,
          terminal,
          createdBy,
          eirNo,
          cjModeCode
        );
        responseTotal = await containerOrder(
          hoanTat,
          fromDate,
          toDate,
          shipKey,
          cargoType,
          operationCode,
          transist,
          bookingNo,
          blNo,
          isoSize,
          paymentType,
          createdBy,
          eirNo,
          cjModeCode
        );
        const detailsData = responseDetails.data.data;
        const totalData = responseTotal.data.data;
        setRowdataDetails(detailsData);
        setRowdata(totalData);

        if (!detailsData.length || !totalData.length) {
          showInfo(mes("info.noChanges"));
        } else {
          showSuccess(t("fetchSuccess"));
        }
      } else {
        responseDetails = await containerServiceDetails(
          hoanTat,
          fromDate,
          toDate,
          shipKey,
          cargoType,
          operationCode,
          transist,
          bookingNo,
          blNo,
          isoSize,
          paymentType,
          terminal,
          createdBy,
          eirNo,
          cjModeCode
        );
        responseTotal = await containerService(
          hoanTat,
          fromDate,
          toDate,
          shipKey,
          cargoType,
          operationCode,
          transist,
          bookingNo,
          blNo,
          isoSize,
          paymentType,
          createdBy,
          eirNo,
          cjModeCode
        );
      }
      const detailsData = responseDetails.data.data;
      const totalData = responseTotal.data.data;
      setRowdataDetails(detailsData);
      setRowdata(totalData);
      if (!detailsData.length || !totalData.length) {
        showWarning(mes("nofind"));
      }
    } catch (error: any) {
      showError(error.response.data.message);
    }
  };
  // On submit
  const onFinish = () => {
    const values1 = form1.getFieldsValue();
    const values2 = form2.getFieldsValue();
    const combinedValues = { ...values1, ...values2 };

    const orderDate = combinedValues.orderDate;

    // Kiểm tra orderDate trước khi truy xuất phần tử
    if (!orderDate || !Array.isArray(orderDate) || orderDate.length < 2) {
      showWarning(mes("pleaseSelectDate"));
      return;
    }

    const fromDate = orderDate[0].toISOString();
    const toDate = orderDate[1].toISOString();

    const payload = {
      hoanTat: statusCheckboxes.all
        ? ""
        : statusCheckboxes.completed
        ? "Hoàn tất"
        : "Chưa hoàn tất",
      fromDate: fromDate,
      toDate: toDate,
      shipKey: combinedValues.shipKey,
      cargoType: combinedValues.cargoType,
      operationCode: combinedValues.operator,
      transist: combinedValues.transist,
      bookingNo: combinedValues.bookingNo,
      blNo: combinedValues.blNo,
      isoSize: combinedValues.isoSize,
      paymentType: combinedValues.paymentType,
      terminal: combinedValues.terminal,
      createdBy: combinedValues.createdBy,
      eirNo: combinedValues.eirNo,
      cjModeCode: combinedValues.cjModeCode,
    };

    console.log("Payload:", payload);

    fetchData(
      payload.hoanTat,
      payload.fromDate,
      payload.toDate,
      payload.shipKey,
      payload.cargoType,
      payload.operationCode,
      payload.transist,
      payload.bookingNo,
      payload.blNo,
      payload.isoSize,
      payload.paymentType,
      payload.terminal,
      payload.createdBy,
      payload.eirNo,
      payload.cjModeCode
    );
  };

  return (
    <LayoutContent
      layoutType={10}
      option={{
        hideContent: 4,
      }}
      content1={
        <Form form={form1} onFinish={onFinish}>
          <Row gutter={[12, 12]}>
            <Col span={11}>
              <Row gutter={[12, 12]}>
                <Col span={24}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    gutter={12}
                  >
                    <Col
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 12,
                      }}
                      span={6}
                    >
                      <div>{t("orderDate")}</div>
                      <Switch onClick={() => setEnableDay(!enableDay)} />
                    </Col>
                    <Col span={18}>
                      <Form.Item name="orderDate" style={{ margin: 0 }}>
                        <DatePicker.RangePicker
                          showTime={{ format: "HH:mm" }}
                          format="YYYY-MM-DD HH:mm"
                          placeholder={[t("startDate"), t("endDate")]}
                          style={{
                            width: "100%",
                            height: "36px",
                            backgroundColor: enableDay ? "white" : "#f0f0f0",
                          }}
                          disabled={!enableDay}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>
            <Col className="gutter-row" span={1}>
              <Divider
                type="vertical"
                style={{
                  height: 90,
                  margin: 0,
                }}
              />
            </Col>
            {/* Select order */}
            <Col span={3}>
              <Row
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  transform: "translateX(-18px)",
                }}
                gutter={[12, 12]}
              >
                <Col span={24}>
                  <Form.Item
                    name="containerDeliveryOrder"
                    style={{ margin: 0 }}
                  >
                    <Checkbox
                      className="custom-checkbox"
                      checked={containerCheckboxes.containerDeliveryOrder}
                      onChange={() =>
                        handleContainerCheckboxChange("containerDeliveryOrder")
                      }
                    >
                      {t("containerDeliveryOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="containerServiceOrder" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={containerCheckboxes.containerServiceOrder}
                      onChange={() =>
                        handleContainerCheckboxChange("containerServiceOrder")
                      }
                    >
                      {t("containerServiceOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Select status */}
            <Col span={7}>
              <Row
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
                gutter={[12, 12]}
              >
                <Col span={8}>
                  <Form.Item name="all" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.all}
                      onChange={() => handleStatusCheckboxChange("all")}
                    >
                      {t("all")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="completed" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.completed}
                      onChange={() => handleStatusCheckboxChange("completed")}
                    >
                      {t("completed")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="notCompleted" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.notCompleted}
                      onChange={() =>
                        handleStatusCheckboxChange("notCompleted")
                      }
                    >
                      {t("notCompleted")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Submit  */}
            <Col style={{ display: "flex", alignItems: "center" }} span={2}>
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  width: "100%",
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <Form form={form2} onFinish={onFinish}>
          <Row
            style={{ display: "flex", justifyContent: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item name="cargoType" style={{ margin: 0 }}>
                <Cselect className="full" label={t("cargoType")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="operator" style={{ margin: 0 }}>
                <Cselect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="portTransfer" style={{ margin: 0 }}>
                <Cselect className="full" label={t("portTransfer")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="bookingNumber" style={{ margin: 0 }}>
                <Cselect className="full" label={t("bookingNumber")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="billOfLading" style={{ margin: 0 }}>
                <Cselect className="full" label={t("billOfLading")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="size" style={{ margin: 0 }}>
                <Cselect className="full" label={t("size")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="paymentMethod" style={{ margin: 0 }}>
                <Cselect className="full" label={t("paymentMethod")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="deliveryPort" style={{ margin: 0 }}>
                <Cselect className="full" label={t("deliveryPort")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="creator" style={{ margin: 0 }}>
                <Cselect className="full" label={t("creator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="orderNumber" style={{ margin: 0 }}>
                <Cselect className="full" label={t("orderNumber")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Divider style={{ margin: 0 }} />
            </Col>
            {/* Check box */}
            <Card
              style={{
                width: "97%",
                borderColor: "#5dc9ef",
                borderWidth: 2,
                maxHeight: 200,
                overflowY: "auto",
              }}
            >
              <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                {/* Select filter */}
                <Row gutter={[12, 12]}>
                  <Col span={24}>
                    <Checkbox
                      value="all"
                      className="custom-checkbox"
                      checked={modeCheckboxes.all}
                      onChange={() => handleCheckboxChange("all")}
                    >
                      ALL
                    </Checkbox>
                  </Col>
                  {allOptions.map((option) => (
                    <Col span={12} key={option}>
                      <Checkbox
                        value={option}
                        className="custom-checkbox"
                        checked={
                          modeCheckboxes[option as keyof typeof modeCheckboxes]
                        }
                        onChange={() =>
                          handleCheckboxChange(
                            option as keyof typeof modeCheckboxes
                          )
                        }
                      >
                        {t(allName[allOptions.indexOf(option)])}
                      </Checkbox>
                    </Col>
                  ))}
                </Row>
              </Form.Item>
            </Card>
          </Row>
        </Form>
      }
      content3={<Tabs defaultActiveKey="1" items={items}></Tabs>}
      content4={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "center",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 4</p>
          </Col>
        </Row>
      }
    />
  );
}

export default OrderIssuance;
