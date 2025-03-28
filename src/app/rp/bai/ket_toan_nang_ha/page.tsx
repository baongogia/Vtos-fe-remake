/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, DatePicker, Form, message, Modal, Row } from "antd";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GetProps } from "react-redux";
import "@/app/globals.css";
import { toast } from "react-toastify";
import { getKetToanNangHaContainer } from "@/services/rp/api";

interface Finalization {
  id?: string;
  confirm: boolean;
  owner: string;
  typeObject: string;
  taxCode: string;
  paidObject: string;
  shipName: string;
  trip: string;
  arrivalDate: Date;
  leaveDate: Date;
  billNo: string;
  bookingNo: string;
  cntrNo: string;
  commandNo: string;
  oprCD: string;
  status: string;
  localSztp: string;
  isoSztp: string;
  cargoType: string;
  isLocal: string;
  gateOutVehicle: string;
  gateInVehicle: string;
  method: string;
  ptgn: string;
  note: string;
  commandNote: string;
}

function HandlingReconciliation() {
  const [form] = Form.useForm();
  const { RangePicker } = DatePicker;
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Finalization[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  // #region Handle
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const t = useTranslations("HandlingReconciliation");
  const [rowData, setRowData] = useState<Finalization[]>([
    {
      confirm: false,
      owner: "Owner1",
      typeObject: "Type1",
      taxCode: "Tax001",
      paidObject: "Paid1",
      shipName: "Ship A",
      trip: "Trip001",
      arrivalDate: new Date("2024-11-28"),
      leaveDate: new Date("2024-12-02"),
      billNo: "Bill123",
      bookingNo: "Booking001",
      cntrNo: "CNTR001",
      commandNo: "CMD001",
      oprCD: "OPR001",
      status: "F",
      localSztp: "Local1",
      isoSztp: "20FT",
      cargoType: "General",
      isLocal: "Yes",
      gateOutVehicle: "Vehicle1",
      gateInVehicle: "Vehicle2",
      method: "Method A",
      ptgn: "PTGN123",
      note: "This is a note.",
      commandNote: "Command note details.",
    },
    {
      confirm: true,
      owner: "Owner2",
      typeObject: "Type2",
      taxCode: "Tax002",
      paidObject: "Paid2",
      shipName: "Ship B",
      trip: "Trip002",
      arrivalDate: new Date("2024-11-29"),
      leaveDate: new Date("2024-12-03"),
      billNo: "Bill456",
      bookingNo: "Booking002",
      cntrNo: "CNTR002",
      commandNo: "CMD002",
      oprCD: "OPR002",
      status: "P",
      localSztp: "Local2",
      isoSztp: "40FT",
      cargoType: "Refrigerated",
      isLocal: "No",
      gateOutVehicle: "Vehicle3",
      gateInVehicle: "Vehicle4",
      method: "Method B",
      ptgn: "PTGN456",
      note: "Priority shipment.",
      commandNote: "Handle with care.",
    },
    {
      confirm: false,
      owner: "Owner3",
      typeObject: "Type3",
      taxCode: "Tax003",
      paidObject: "Paid3",
      shipName: "Ship C",
      trip: "Trip003",
      arrivalDate: new Date("2024-11-30"),
      leaveDate: new Date("2024-12-04"),
      billNo: "Bill789",
      bookingNo: "Booking003",
      cntrNo: "CNTR003",
      commandNo: "CMD003",
      oprCD: "OPR003",
      status: "F",
      localSztp: "Local3",
      isoSztp: "20FT",
      cargoType: "Hazardous",
      isLocal: "Yes",
      gateOutVehicle: "Vehicle5",
      gateInVehicle: "Vehicle6",
      method: "Method C",
      ptgn: "PTGN789",
      note: "Requires special handling.",
      commandNote: "Use protective gear.",
    },
    {
      confirm: true,
      owner: "Owner4",
      typeObject: "Type4",
      taxCode: "Tax004",
      paidObject: "Paid4",
      shipName: "Ship D",
      trip: "Trip004",
      arrivalDate: new Date("2024-12-01"),
      leaveDate: new Date("2024-12-05"),
      billNo: "Bill012",
      bookingNo: "Booking004",
      cntrNo: "CNTR004",
      commandNo: "CMD004",
      oprCD: "OPR004",
      status: "P",
      localSztp: "Local4",
      isoSztp: "40HC",
      cargoType: "Liquid",
      isLocal: "No",
      gateOutVehicle: "Vehicle7",
      gateInVehicle: "Vehicle8",
      method: "Method D",
      ptgn: "PTGN012",
      note: "Sensitive cargo.",
      commandNote: "Monitor temperature.",
    },
    {
      confirm: false,
      owner: "Owner5",
      typeObject: "Type5",
      taxCode: "Tax005",
      paidObject: "Paid5",
      shipName: "Ship E",
      trip: "Trip005",
      arrivalDate: new Date("2024-12-02"),
      leaveDate: new Date("2024-12-06"),
      billNo: "Bill345",
      bookingNo: "Booking005",
      cntrNo: "CNTR005",
      commandNo: "CMD005",
      oprCD: "OPR005",
      status: "F",
      localSztp: "Local5",
      isoSztp: "20FT",
      cargoType: "General",
      isLocal: "Yes",
      gateOutVehicle: "Vehicle9",
      gateInVehicle: "Vehicle10",
      method: "Method E",
      ptgn: "PTGN345",
      note: "No additional notes.",
      commandNote: "Standard procedure.",
    },
    {
      confirm: true,
      owner: "Owner6",
      typeObject: "Type6",
      taxCode: "Tax006",
      paidObject: "Paid6",
      shipName: "Ship F",
      trip: "Trip006",
      arrivalDate: new Date("2024-12-03"),
      leaveDate: new Date("2024-12-07"),
      billNo: "Bill678",
      bookingNo: "Booking006",
      cntrNo: "CNTR006",
      commandNo: "CMD006",
      oprCD: "OPR006",
      status: "P",
      localSztp: "Local6",
      isoSztp: "40FT",
      cargoType: "Perishable",
      isLocal: "No",
      gateOutVehicle: "Vehicle11",
      gateInVehicle: "Vehicle12",
      method: "Method F",
      ptgn: "PTGN678",
      note: "Handle with urgency.",
      commandNote: "Inspect on arrival.",
    },
    {
      confirm: false,
      owner: "Owner7",
      typeObject: "Type7",
      taxCode: "Tax007",
      paidObject: "Paid7",
      shipName: "Ship G",
      trip: "Trip007",
      arrivalDate: new Date("2024-12-04"),
      leaveDate: new Date("2024-12-08"),
      billNo: "Bill901",
      bookingNo: "Booking007",
      cntrNo: "CNTR007",
      commandNo: "CMD007",
      oprCD: "OPR007",
      status: "F",
      localSztp: "Local7",
      isoSztp: "45HC",
      cargoType: "Electronics",
      isLocal: "Yes",
      gateOutVehicle: "Vehicle13",
      gateInVehicle: "Vehicle14",
      method: "Method G",
      ptgn: "PTGN901",
      note: "High-value cargo.",
      commandNote: "Secure at all times.",
    },
    {
      confirm: true,
      owner: "Owner8",
      typeObject: "Type8",
      taxCode: "Tax008",
      paidObject: "Paid8",
      shipName: "Ship H",
      trip: "Trip008",
      arrivalDate: new Date("2024-12-05"),
      leaveDate: new Date("2024-12-09"),
      billNo: "Bill234",
      bookingNo: "Booking008",
      cntrNo: "CNTR008",
      commandNo: "CMD008",
      oprCD: "OPR008",
      status: "P",
      localSztp: "Local8",
      isoSztp: "20FT",
      cargoType: "Machinery",
      isLocal: "No",
      gateOutVehicle: "Vehicle15",
      gateInVehicle: "Vehicle16",
      method: "Method H",
      ptgn: "PTGN234",
      note: "Ensure proper loading.",
      commandNote: "Double-check specifications.",
    },
    {
      confirm: false,
      owner: "Owner9",
      typeObject: "Type9",
      taxCode: "Tax009",
      paidObject: "Paid9",
      shipName: "Ship I",
      trip: "Trip009",
      arrivalDate: new Date("2024-12-06"),
      leaveDate: new Date("2024-12-10"),
      billNo: "Bill567",
      bookingNo: "Booking009",
      cntrNo: "CNTR009",
      commandNo: "CMD009",
      oprCD: "OPR009",
      status: "F",
      localSztp: "Local9",
      isoSztp: "40HC",
      cargoType: "Textile",
      isLocal: "Yes",
      gateOutVehicle: "Vehicle17",
      gateInVehicle: "Vehicle18",
      method: "Method I",
      ptgn: "PTGN567",
      note: "Standard processing.",
      commandNote: "No special instructions.",
    },
    {
      confirm: true,
      owner: "Owner10",
      typeObject: "Type10",
      taxCode: "Tax010",
      paidObject: "Paid10",
      shipName: "Ship J",
      trip: "Trip010",
      arrivalDate: new Date("2024-12-07"),
      leaveDate: new Date("2024-12-11"),
      billNo: "Bill890",
      bookingNo: "Booking010",
      cntrNo: "CNTR010",
      commandNo: "CMD010",
      oprCD: "OPR010",
      status: "P",
      localSztp: "Local10",
      isoSztp: "45HC",
      cargoType: "Automotive",
      isLocal: "No",
      gateOutVehicle: "Vehicle19",
      gateInVehicle: "Vehicle20",
      method: "Method J",
      ptgn: "PTGN890",
      note: "Inspect for damages.",
      commandNote: "Special lifting required.",
    },
  ]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "confirm", headerName: t("confirm"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "typeObject", headerName: t("typeObject"), editable: true },
      { field: "taxCode", headerName: t("taxCode"), editable: true },
      { field: "paidObject", headerName: t("paidObject"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "leaveDate", headerName: t("leaveDate"), editable: true },
      { field: "billNo", headerName: t("billNo"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "localSztp", headerName: t("localSztp"), editable: true },
      { field: "isoSztp", headerName: t("isoSztp"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      {
        field: "gateOutVehicle",
        headerName: t("gateOutVehicle"),
        editable: true,
      },
      {
        field: "gateInVehicle",
        headerName: t("gateInVehicle"),
        editable: true,
      },
      { field: "method", headerName: t("method"), editable: true },
      { field: "ptgn", headerName: t("ptgn"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "commandNote", headerName: t("commandNote"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);
  // #endregion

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
      console.log("Data fetched: ", data);
      toast.success("Data fetched successfully");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const onFinish = (values: any) => {
    const dateRange = values.dateRange;
    if (!dateRange || dateRange.length !== 2) {
      toast.warning("Please select a valid date range");
      return;
    } else {
      const fromDate = dateRange[0].format("YYYY-MM-DD HH:mm");
      const toDate = dateRange[1].format("YYYY-MM-DD HH:mm");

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
  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <input
          type="number"
          title="newRowsCount"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-12px",
              }}
            >
              {/* Select */}
              <Form form={form} onFinish={onFinish} layout="vertical">
                <div
                  style={{
                    marginTop: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    height: "50px",
                  }}
                >
                  <Form.Item name={"dateRange"}>
                    <RangePicker
                      showTime={{ format: "HH:mm" }}
                      format="YYYY-MM-DD HH:mm"
                      onChange={(dateString) => {
                        console.log("Formatted Selected Time: ", dateString);
                      }}
                      onOk={onOk}
                      style={{ width: 590, height: "36px" }}
                    />
                  </Form.Item>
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
                </div>
                <div>
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "65px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="payerType">
                        <Cselect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("typeObject")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="paymentObject">
                        <Cselect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("dttt")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="operationCode">
                        <CoperatorSelect
                          isOpr
                          label={t("oprCD")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="isLocal">
                        <Cselect
                          label={t("isLocal")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="fe">
                        <Cselect
                          label={t("status")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="dMethodCode">
                        <Cselect
                          label={t("method")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    marginTop: "-15px",
                  }}
                >
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "50px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="cjModeCode">
                        <Cselect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("ptgn")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="cargoType">
                        <Cselect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("cargoType")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="containerClass">
                        <Cselect
                          label={t("class")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="isoSt">
                        <Cselect
                          label={t("isoSztp")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={4}>
                      <Form.Item name="gateJob">
                        <Cselect
                          label={t("job")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="isTruckBarge">
                        <Cselect
                          label={t("vehicle")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <ActionButtons onDelete={deleteRow} onSave={onSave} />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={8.5}
              />
            </div>
          </>
        }
        // content2={<TotalComponent />}
      />
    </div>
  );
}

export default HandlingReconciliation;
