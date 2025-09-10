/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getBerthPlan } from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Form, Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { ColDef } from "@ag-grid-community/core";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import dayjs, { Dayjs } from "dayjs";
import CselectVesselType from "@/components/basicUI/CapiSelect/VesselTypeSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import "./index.scss";
import { showError, showWarning } from "@/hooks/useNotification";

interface FormValues {
  shipKeyFromForm?: string;
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  type?: string;
  oprCD?: string;
}

interface Ship {
  shipKey: string;
}

function ViewDockPlan() {
  const t = useTranslations("ViewDockPlan");
  const mes = useTranslations("HandleNotion");
  // const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = React.useState([]);
  const gridRef = useRef<AgGridReact>(null);
  const [berthPlanForm] = Form.useForm();
  const [shipCD, setShipCD] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchBPlanData = useCallback(
    async (
      shipKeyFromForm: string,
      fromDate: string,
      toDate: string,
      type?: string,
      oprCD?: string
    ) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (type)
          searchFilter.push({
            key: "type",
            type: FilterOperationType.IContains,
            value: type,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        const res = await getBerthPlan(searchFilter, fromDate, toDate);
        const fetchedData = res.data.data;
        setShipCD(fetchedData.shipCD);
        console.log(shipCD);

        setRowData(res.data.data);
      } catch (error) {
        console.log({ error });
      }
    },
    []
  );

  // const onRowSelect = async () => {
  //   // Lấy dữ liệu dòng được chọn từ gridRef
  //   const selectedRows = gridRef.current?.api.getSelectedRows(); // Lấy các dòng được chọn
  //   console.log("Selected Rows:", selectedRows);
  //   if (!selectedRows || selectedRows.length === 0) {
  //         showWarning("No row selected.");
  //         return;
  //       }
  //   // const rowData = selectedData[0]; // Chỉ lấy dòng đầu tiên (vì chỉ chọn 1 dòng)
  //   const rowData = selectedRows[0]; // Chỉ lấy dòng đầu tiên (vì chỉ chọn 1 dòng)
  //   const shipCD = rowData.shipCD; // Lấy `shipCD` từ dòng được chọn
  //   console.log("shipCD:", shipCD);

  //   if (shipCD) {
  //     // setSelectedShipKey(shipKey);
  //     try {
  //       const responseShipSchedule = await getBerthPlan(); // Gọi API để lấy dữ liệu
  //       const scheduleData = responseShipSchedule.data.data;
  //       const filteredData = scheduleData.filter(
  //         (item: any) => item.shipCD === scheduleData[0].shipCD
  //       );
  //       // Cập nhật form với dữ liệu từ API
  //       berthPlanForm.setFieldsValue({
  //         shipCD: filteredData.shipCD,
  //         shipYear: filteredData.shipYear,
  //         shipName: filteredData.shipName,
  //         imVoy: filteredData.imVoy,
  //         exVoy: filteredData.exVoy,
  //         laneCD: filteredData.laneCD,
  //         outLane: filteredData.outLane,
  //         berthNo: filteredData.berthNo,
  //         alongSide: filteredData.alongSide,
  //         yardOpen: filteredData.yardOpen,
  //         yardClose: filteredData.yardClose,
  //         btr: filteredData.btr,
  //         eta: filteredData.eta,
  //         ata: filteredData.ata,
  //         etb: filteredData.etb,
  //         berthDate: filteredData.berthDate,
  //         etw: filteredData.etw,
  //         atw: filteredData.atw,
  //         etc: filteredData.etc,
  //         atc: filteredData.atc,
  //         etd: filteredData.etd,
  //         atd: filteredData.atd,
  //         remark: filteredData.remark,
  //       });

  //     } catch (error: any) {
  //       console.error("Lỗi khi gọi API getShipSchedule:", error);
  //       showError("Không thể lấy dữ liệu lịch tàu.");
  //     }
  //   }
  // };

  const onRowSelect = async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    console.log("Selected Rows:", selectedRows);

    if (!selectedRows || selectedRows.length === 0) {
      showWarning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const shipCD = rowData.shipCD;
    console.log("shipCD:", shipCD);

    if (shipCD) {
      try {
        const responseShipSchedule = await getBerthPlan();
        const scheduleData = responseShipSchedule.data.data;

        const filteredData = scheduleData.filter(
          (item: any) => item.shipCD === shipCD
        );

        if (filteredData.length > 0) {
          const matchedData = filteredData[0];
          console.log("matchedData: ", matchedData);

          berthPlanForm.setFieldsValue({
            shipCD: shipCD,
            shipYear: matchedData.shipYear,
            shipName: matchedData.shipName,
            imVoy: matchedData.imVoy,
            exVoy: matchedData.exVoy,
            laneCD: matchedData.laneCD,
            outLane: matchedData.outLane,
            berthNo: matchedData.berthNo,
            alongSide: matchedData.alongSide,
            yardOpen: matchedData.yardOpen,
            yardClose: matchedData.yardClose,
            btr: matchedData.btr,
            eta: matchedData.eta,
            ata: matchedData.ata,
            etb: matchedData.etb,
            berthDate: matchedData.berthDate,
            etw: matchedData.etw,
            atw: matchedData.atw,
            etc: matchedData.etc,
            atc: matchedData.atc,
            etd: matchedData.etd,
            atd: matchedData.atd,
            remark: matchedData.remark,
          });
        } else {
          showWarning("No matching data found for the selected row.");
        }
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        showError(mes("error.serverInfor"));
      }
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("maTau"), field: "shipCD" },
      { headerName: t("nam"), field: "shipYear" },
      { headerName: t("chuyen"), field: "shipVoy" },
      { headerName: t("hangTau"), field: "oprCD" },
      { headerName: t("tenTau"), field: "shipName" },
      { headerName: t("imVoyNo"), field: "imVoy" },
      { headerName: t("outVoyNo"), field: "exVoy" },
      { headerName: t("maBen"), field: "berthNo" },
      { headerName: "Alongside", field: "alongside" },
      { headerName: "Service in", field: "laneCD" }, // Service in
      { headerName: "Service out", field: "outLane" }, // Service out
      { headerName: "ICD CT", field: "btr" }, // ICD CT
      { headerName: "Closing time at SP-ITC", field: "yardClose" }, // Close time at SP-ITC
      {
        headerName: "ETA",
        field: "eta",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ETB",
        field: "etb",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ETW",
        field: "etw",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ETC",
        field: "etc",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ETD",
        field: "etd",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ATA",
        field: "ata",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ATB",
        field: "berthDate",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ATW",
        field: "atw",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ATC",
        field: "atc",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        headerName: "ATD",
        field: "atd",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { headerName: t("yardOpen"), field: "yardOpen" }, // Yard open
      { headerName: t("terminalCD"), field: "terminalCD" }, // Cảng giao nhận
      { headerName: t("notes"), field: "remark" },
    ],
    [t]
  );

  const handleSelectShip = (selectedShip: Ship) => {
    if (selectedShip && selectedShip.shipKey) {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    }
  };

  const onFinish = (values: FormValues) => {
    console.log("values", values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchBPlanData(
      shipKeyFromForm,
      fromDate,
      toDate,
      values.type,
      values.oprCD
    );
  };
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  console.log("loading", loading);

  return (
    <LayoutContent
      layoutType={2}
      content1={
        <div
          className="left-side"
          style={{ display: "flex", flexDirection: "column" }}
        >
          {/* Form */}
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={12}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
                    className="input-field"
                    defaultValue={[
                      dayjs().startOf("day"),
                      dayjs().endOf("day"),
                    ]} // Giá trị mặc định
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị từ ngày và đến ngày dưới dạng ISO string
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        // Cập nhật form với ngày đã chọn
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      }
                    }}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="type" style={{ margin: 0 }}>
                  <CselectVesselType
                    style={{ width: "100%", height: 36 }}
                    label={t("type")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <CoperatorSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("shipBrand")}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* Button */}
            <div
              style={{
                float: "right",
                display: "flex",
                justifyContent: "flex-end",
                margin: "12px 0px",
              }}
            >
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  marginLeft: 25,
                  height: 36,
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </div>
          </Form>

          {/* Table */}
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={gridRef}
            loading={loading}
            rowSelection="single"
            onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </div>
      }
      content2={
        <div style={{ paddingBottom: 12 }}>
          <Form
            form={berthPlanForm}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            // onValuesChange={handleFormChange}
          >
            <div
              style={{
                position: "relative",
                height: 150,
                width: "100%",
              }}
            >
              <div
                style={{
                  height: 150,
                  width: "104%",
                  backgroundColor: "#E8F7FD",
                  position: "absolute",
                  top: -12,
                  left: -12,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  borderBottom: "2px solid #ccc",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    textAlign: "center",
                    fontWeight: 600,
                    padding: 2,
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                    backgroundColor: "#5DC9EF",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {/* HABL-2024-0004 */}
                  <div style={{}}>
                    <span>
                      {berthPlanForm.getFieldValue("shipCD") || "N/A"}
                    </span>{" "}
                    -
                    <span>
                      {berthPlanForm.getFieldValue("shipYear") || "N/A"}
                    </span>{" "}
                    -
                    <span>
                      {berthPlanForm.getFieldValue("shipName") || "N/A"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    fontWeight: 600,
                    position: "absolute",
                    bottom: 15,
                    left: 20,
                  }}
                >
                  {/* <div>E1 / E2</div> */}
                  <div style={{ display: "flex" }}>
                    <span>
                      {berthPlanForm.getFieldValue("imVoy") || "N/A"}{" "}
                    </span>{" "}
                    /
                    <span>{berthPlanForm.getFieldValue("exVoy") || "N/A"}</span>
                  </div>
                  <div>
                    <span>
                      {berthPlanForm.getFieldValue("laneCD") || "N/A"}{" "}
                    </span>{" "}
                    /
                    <span>
                      {berthPlanForm.getFieldValue("outLane") || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span>
                      {berthPlanForm.getFieldValue("berthNo") || "N/A"}{" "}
                    </span>{" "}
                    /
                    <span>
                      {berthPlanForm.getFieldValue("alongSide") || "N/A"}
                    </span>
                  </div>
                </div>
                <div style={{ position: "absolute", bottom: 10, right: 30 }}>
                  <svg
                    width="126"
                    height="44"
                    viewBox="0 0 126 44"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    xmlnsXlink="http://www.w3.org/1999/xlink"
                  >
                    <rect
                      width="125.481"
                      height="44"
                      fill="url(#pattern0_2564_93961)"
                    />
                    <defs>
                      <pattern
                        id="pattern0_2564_93961"
                        patternContentUnits="objectBoundingBox"
                        width="1"
                        height="1"
                      >
                        <use
                          xlinkHref="#image0_2564_93961"
                          transform="scale(0.012987 0.037037)"
                        />
                      </pattern>
                      <image
                        id="image0_2564_93961"
                        width="77"
                        height="27"
                        xlinkHref="data:image/png;base64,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"
                      />
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
            <Row gutter={[12, 12]}>
              <Col style={{ fontWeight: 600 }} span={24}>
                {t("Yard")}
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="yardOpen" style={{ margin: 0 }}>
                  <CInputLabel label="YOT" disabled />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="yardClose" style={{ margin: 0 }}>
                  <CInputLabel label="YCT" disabled />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="btr" style={{ margin: 0 }}>
                  <CInputLabel label="ICD CT" disabled />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={24}>
                {t("Berth")}
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="eta" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ETA"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="ata" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ATA"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="etb" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ETB"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="berthDate" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ATB"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="etw" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ETW"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="atw" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ATW"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="etc" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ETC"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="atc" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ATC"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="etd" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ETD"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Form.Item name="atd" style={{ margin: 0 }}>
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: 36 }}
                    label="ATD"
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col style={{ fontWeight: 600 }} span={24}>
                <Form.Item name="remark">
                  <CTextAreaLabel
                    label={t("notes")}
                    rows={4}
                    onChange={(e) => console.log(e.target.value)}
                    disabled
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      }
    />
  );
}

export default ViewDockPlan;
