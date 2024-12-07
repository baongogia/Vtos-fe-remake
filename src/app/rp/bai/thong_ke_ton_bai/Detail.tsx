/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Checkbox,
  Col,
  Form,
  Radio,
  Row,
  Tooltip
} from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CYardSelect from "@/components/basicUI/CapiSelect/YardSelect";

export interface Detail {
  oprCD: string; // Hãng khai thác
  cntrNo: string; // Số ctn
  size: string; // Kích cỡ
  sizeIso: string; // Kích cỡ ISO
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  cntrClass: string; // Hướng
  cntrStatus: string; // Trạng thái
  fullEmpty: string; // F/E
  solution: string; // Phương án
  yardPosition: string; // Vị trí bãi
  loadingPort: string; // Cảng xếp 
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích 
  imYardDate: Date; // Ngày nhập bãi
  exYardDate: Date; // Ngày ra bãi
  inGateDate: Date; // Ngày vào cổng
  outGateDate: Date; // Ngày ra cổng 
  YardStorageDate: number; // Số ngày lưu bãi 
  cargoType: string; // Loại hàng 
  cargo: string; // Hàng hóa 
  weight: number; // Trọng lượng 
  vgm: boolean; // VGM
  temperature: string; // Nhiệt độ
  class: string; // Class
  owner: string; // Chủ hàng 
  bookingNo: string; // Số booking
  blNo: string; // Số vận đơn
  sealNumber: string; // Số niêm chì 
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  shellStatus: string; // Tình trạng vỏ 
  liquidationCustomDutiy: string; // Thanh lý hải quan 
  domesticOrForeign: string; // Hàng nội/ngoại 
  note: string // Ghi chú
  transferPort: string; // Cảng chuyển 
  deliveryPort: string; // Cảng giao nhận 
  commandNo: string; // Số lệnh
  ventilation: string; // Thông gió
  dvtVentilation: string; // ĐVT Thông gió
  internalNote: string; // Ghi chú nội bộ 
  manufactureYear: string; // Năm sản xuất 
  unNo: string; // UNNO
  declarationNum: string; // Số tờ khai 
}

function Detail() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const t = useTranslations("YardInventoryStatistics_Detail");
  const [rowData] = useState<Detail[]>(
    Array.from({ length: 10 }, (_, index) => ({
      oprCD: `OPR${String(index + 1).padStart(3, "0")}`, // Hãng khai thác
      cntrNo: `CNTR${String(index + 1).padStart(3, "0")}`, // Số container
      size: index % 2 === 0 ? "20FT" : "40FT", // Kích cỡ
      sizeIso: index % 2 === 0 ? "22G1" : "45G1", // Kích cỡ ISO
      imVoy: `IM${index + 1}`, // Chuyến nhập
      exVoy: `EX${index + 1}`, // Chuyến xuất
      cntrClass: "3", // Hướng
      cntrStatus: "Active", // Trạng thái
      fullEmpty: index % 2 === 0 ? "F" : "E", // F/E
      solution: `Solution ${index + 1}`, // Phương án
      yardPosition: `Yard A${index}`, // Vị trí bãi
      loadingPort: `Port ${index + 1}`, // Cảng xếp
      dischargePort: `Port ${index + 2}`, // Cảng dỡ
      destinationPort: `Port ${index + 3}`, // Cảng đích
      imYardDate: new Date(`2024-11-${30 - index}`), // Ngày nhập bãi
      exYardDate: new Date(`2024-12-${index + 1}`), // Ngày ra bãi
      inGateDate: new Date(`2024-11-${29 - index}`), // Ngày vào cổng
      outGateDate: new Date(`2024-12-${index + 2}`), // Ngày ra cổng
      YardStorageDate: 10 + index, // Số ngày lưu bãi
      cargoType: "Dry", // Loại hàng
      cargo: `Cargo ${index + 1}`, // Hàng hóa
      weight: 1000 + index * 10, // Trọng lượng
      vgm: index % 2 === 0, // VGM
      temperature: "25°C", // Nhiệt độ
      class: "A", // Class
      owner: `Owner ${index + 1}`, // Chủ hàng
      bookingNo: `BOOK${index + 1}`, // Số booking
      blNo: `BL${index + 1}`, // Số vận đơn
      sealNumber: `SEAL${index + 1}`, // Số niêm chì
      sealNumber1: `SEAL1${index + 1}`, // Số niêm chì 1
      sealNumber2: `SEAL2${index + 1}`, // Số niêm chì 2
      shellStatus: "Good", // Tình trạng vỏ
      liquidationCustomDutiy: "Yes", // Thanh lý hải quan
      domesticOrForeign: index % 2 === 0 ? "Domestic" : "Foreign", // Hàng nội/ngoại
      note: `Note ${index + 1}`, // Ghi chú
      transferPort: `TransferPort ${index + 1}`, // Cảng chuyển
      deliveryPort: `DeliveryPort ${index + 1}`, // Cảng giao nhận
      commandNo: `CMD${index + 1}`, // Số lệnh
      ventilation: "Open", // Thông gió
      dvtVentilation: "Automatic", // ĐVT Thông gió
      internalNote: `Internal Note ${index + 1}`, // Ghi chú nội bộ
      manufactureYear: `20${10 + index}`, // Năm sản xuất
      unNo: `UN${index + 1}`, // UNNO
      declarationNum: `DECL${index + 1}`, // Số tờ khai
    }))
  );
  
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "sizeIso", headerName: t("sizeIso"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "cntrStatus", headerName: t("cntrStatus"), editable: true },
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "solution", headerName: t("solution"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      { field: "dischargePort", headerName: t("dischargePort"), editable: true },
      { field: "destinationPort", headerName: t("destinationPort"), editable: true },
      { field: "imYardDate", headerName: t("imYardDate"), editable: true },
      { field: "exYardDate", headerName: t("exYardDate"), editable: true },
      { field: "inGateDate", headerName: t("inGateDate"), editable: true },
      { field: "outGateDate", headerName: t("outGateDate"), editable: true },
      { field: "YardStorageDate", headerName: t("YardStorageDate"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargo", headerName: t("cargo"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "shellStatus", headerName: t("shellStatus"), editable: true },
      { field: "liquidationCustomDutiy", headerName: t("liquidationCustomDutiy"), editable: true },
      { field: "domesticOrForeign", headerName: t("domesticOrForeign"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "transferPort", headerName: t("transferPort"), editable: true },
      { field: "deliveryPort", headerName: t("deliveryPort"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "ventilation", headerName: t("ventilation"), editable: true },
      { field: "dvtVentilation", headerName: t("dvtVentilation"), editable: true },
      { field: "internalNote", headerName: t("internalNote"), editable: true },
      { field: "manufactureYear", headerName: t("manufactureYear"), editable: true },
      { field: "unNo", headerName: t("unNo"), editable: true },
      { field: "declarationNum", headerName: t("declarationNum"), editable: true },
    ],
    [t]
  );
  

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  const allOptions = ["20", "20HC", "40", "40HC", "45", "48"];

  const handleChange = (values: string[]) => {
    if (values.includes("all")) {
      // Nếu chọn "All", chọn tất cả các option còn lại
      setSelectedValues(["all", ...allOptions]);
    } else {
      // Nếu không chọn "All", loại bỏ "All" khỏi các giá trị đã chọn
      const filteredValues = values.filter(val => val !== "all");
      setSelectedValues(filteredValues);

      // Kiểm tra nếu tất cả các option còn lại đều được chọn, thì tự động tick "All"
      if (allOptions.every(option => filteredValues.includes(option))) {
        setSelectedValues(["all", ...filteredValues]);
      }
    }
  };

  const handleCheckboxChange = (checkedValues: any) => {
    if (checkedValues.includes("all")) {
      setSelectedValues(["all", "good", "normal", "minorDamage", "severeDamage"]);
    } else {
      setSelectedValues(checkedValues.filter((value: any) => value !== "all"));
    }
  };

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <div className="yardInventoryStatistics_Detail">
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px"
                // marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form>
                <div style={{ marginBottom: "-1px" }} className="">
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "auto",
                      gap: "12px"
                    }}
                    gutter={12}
                  >
                    <div style={{ display: "flex", width: "100%", gap: "6px" }}>
                      <div style={{ width: "17.7%" }}>
                        {/* <Col span={4} 
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "5px 12px 12px 12px",
                          height: "80%",
                          borderRadius: "4px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          width: "100%"
                        }}> */}
                          <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "5px 12px 12px 12px",
                            height: "100%",
                            borderRadius: "8px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                            width: "100%"
                          }}
                          >
                            {/* <h4>{t("time")}</h4> */}
                            <Form.Item name="time" style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
                              <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
                                <Radio.Group
                                  style={{ display: "flex", gap: "12px", width: "100%" }}
                                >
                                  <Radio value="nowDate" style={{ width: "100%" }}>
                                    {t("nowDate")}
                                  </Radio>
                                  <Radio value="reportDate" style={{ width: "100%" }}>
                                    {t("reportDate")}
                                  </Radio>
                                </Radio.Group>
                                <CdatePicker defaultValue={dayjs()} style={{ width: "100%" }} />
                              </div>
                            </Form.Item>
                            </div>
                        {/* </Col> */}
                      </div>
                      <div style={{ width: "82%", display: "flex", gap: "12px", flexDirection: "column", justifyContent: "end" }}>
                        <div style={{ width: "auto", display: "flex" }}>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="statusSelected">
                              <InputShip />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="size">
                              <Cselect
                                mode="multiple"
                                label={t("size")}
                                style={{
                                  width: "100%",
                                  height: "36px",
                                }}
                                options={[
                                  { value: "allSize", label: "All" },
                                  { value: "20", label: "20'" },
                                  { value: "20HC", label: "20' HC" },
                                  { value: "40", label: "40'" },
                                  { value: "40HC", label: "40' HC" },
                                  { value: "45", label: "45'" },
                                  { value: "48", label: "48'" },
                                ]}
                                value={selectedValues}
                                onChange={handleChange}
                                maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                                maxTagPlaceholder={(omittedValues) => (
                                  <Tooltip
                                    overlayStyle={{ pointerEvents: "none" }}
                                    title={omittedValues.map(({ label }) => label).join(", ")}
                                  >
                                    <span>+{omittedValues.length} more</span>
                                  </Tooltip>
                                )}
                              />
                            </Form.Item>
                          </Col>

                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="cargoTypeCD"
                            >
                              <CcargoTypeSelect
                                label={t("cargoType")}
                                mode="multiple"
                                style={{ height: "36px", width: "100%" }}
                                maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                                maxTagPlaceholder={(omittedValues) => (
                                  <Tooltip
                                    overlayStyle={{ pointerEvents: "none" }}
                                    title={omittedValues.map(({ label }) => label).join(", ")}
                                  >
                                    <span>+{omittedValues.length} more</span>
                                  </Tooltip>
                                )}
                                allowClear
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="block"
                            >
                              <CblockSelect
                                label="Block"
                                mode="multiple"
                                style={{ height: "36px", width: "100%" }}
                                maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                                maxTagPlaceholder={(omittedValues) => (
                                  <Tooltip
                                    overlayStyle={{ pointerEvents: "none" }}
                                    title={omittedValues.map(({ label }) => label).join(", ")}
                                  >
                                    <span>+{omittedValues.length} more</span>
                                  </Tooltip>
                                )}
                                allowClear
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="area"
                            >
                              <CareaSelect
                                label={t("area")}
                                mode="multiple"
                                style={{ height: "36px", width: "100%" }}
                                maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                                maxTagPlaceholder={(omittedValues) => (
                                  <Tooltip
                                    overlayStyle={{ pointerEvents: "none" }}
                                    title={omittedValues.map(({ label }) => label).join(", ")}
                                  >
                                    <span>+{omittedValues.length} more</span>
                                  </Tooltip>
                                )}
                                allowClear
                              />
                            </Form.Item>
                          </Col>
                        </div>
                        <div style={{ width: "auto", display: "flex" }}>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="yard"
                            >
                              <CYardSelect
                                label={t("yard")}
                                mode="multiple"
                                style={{ height: "36px", width: "100%" }}
                                maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                                maxTagPlaceholder={(omittedValues) => (
                                  <Tooltip
                                    overlayStyle={{ pointerEvents: "none" }}
                                    title={omittedValues.map(({ label }) => label).join(", ")}
                                  >
                                    <span>+{omittedValues.length} more</span>
                                  </Tooltip>
                                )}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="class"
                            >
                              <CntrClassSelect
                                style={{ width: "100%", height: "36px" }}

                                label={t("class")}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="fe"
                            >
                              <CFESelect
                                style={{ width: "100%", height: "36px" }}

                                label={t("fullEmpty")}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="domesticForeign"
                            >
                              <CLFSelect
                                style={{ width: "100%", height: "36px" }}
                                label={`${t("domesticForeign")}`}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item
                              name="operator"
                            >
                              <CoperatorSelect
                                style={{ width: "100%", height: "36px" }}
                                label={`${t("operator")}`}
                              />
                            </Form.Item>
                          </Col>
                        </div>
                      </div>
                    </div>
                    <div style={{ width: "100%", display: "flex" }}>
                      <Col style={{ width: "18%" }}>
                        <Form.Item
                          name="daysOfYardStorage"
                        >
                          <CInputLabel label={t("daysOfYardStorage")} type="number" /> 
                          {/* >=  */}
                        </Form.Item>
                      </Col>

                      <Col style={{ width: "16.4%" }}>
                        <Form.Item
                          name="solution"
                        >
                          <Cselect
                            mode="multiple"
                            label={t("solution")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                            options={[
                              { value: "*", label: t("all") },
                              { value: "1", label: t("pickUpFull") },
                              { value: "2", label: t("directImport") },
                              { value: "3", label: t("dropAtYard") },
                              { value: "4", label: t("directExport") },
                              { value: "5", label: t("supplyEmpty") },
                              { value: "6", label: t("returnEmpty") },
                              { value: "7", label: t("shipTransfer") },
                              { value: "8", label: t("storeEmpty") },
                              { value: "9", label: t("shipImport") },
                              { value: "10", label: t("shipExport") },
                            ]}
                            value={selectedValues}
                            onChange={handleChange}
                          />
                        </Form.Item>
                      </Col>

                      <Col style={{ width: "16.4%" }}>
                        <Form.Item
                          name="transferPort"
                        >
                          <Cselect
                            mode="multiple"
                            label={t("transferPort")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                            options={[
                              { value: "1", label: t("TO:Trans-Terminal Out") },
                              { value: "2", label: t("TI:Trans-Terminal In") },
                              { value: "3", label: t("TS:Transhipment") },
                              { value: "4", label: t("DT:Domestic Transist") },
                              { value: "5", label: t("CFS:CFS") },
                            ]}
                            value={selectedValues}
                            onChange={handleChange}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item
                          name="deliveryPort"
                        >
                          <Cselect
                            mode="multiple"
                            label={t("deliveryPort")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                            options={[
                              { value: "1", label: t("DVU") },
                              { value: "2", label: t("GFT") },
                              { value: "3", label: t("GIC") },
                              { value: "4", label: t("GLC") },
                              { value: "5", label: t("GRP") },
                            ]}
                            value={selectedValues}
                            onChange={handleChange}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item
                          name="pod"
                        >
                          <CPodSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("loadingPort")}`}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item
                          name="fpod"
                        >
                          <CportFpodSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("destinationPort")}`}
                          />
                        </Form.Item>
                      </Col>
                    </div>
                    <Col style={{ width: "fit-content" }}>
                          <div
                            style={{
                              border: "1px solid #d9d9d9",
                              padding: "6px 12px",
                              height: "auto",
                              borderRadius: "4px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              width: "fit-content"
                            }}
                          >
                            <h4>{t("shellStatus")}</h4>
                            <Form.Item name="time" style={{ display: "flex", gap: "12px" }}>
                              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                <Checkbox.Group
                                  style={{ display: "flex", gap: "12px" }}
                                  value={selectedValues} 
                                  onChange={handleCheckboxChange}
                                >
                                  <CcheckBox value="all">
                                    {t("all")}
                                  </CcheckBox>
                                  <CcheckBox value="good">
                                    {t("good")}
                                  </CcheckBox>
                                  <CcheckBox value="normal">
                                    {t("normal")}
                                  </CcheckBox>
                                  <CcheckBox value="minorDamage">
                                    {t("minorDamage")}
                                  </CcheckBox>
                                  <CcheckBox value="severeDamage">
                                    {t("severeDamage")}
                                  </CcheckBox>
                                </Checkbox.Group>
                              </div>
                            </Form.Item>
                          </div>
                        </Col>
                    <Col
                      span={2}
                      style={{
                        // marginTop: ".16.5px",
                        display: "flex",
                        justifyContent: "flex-end"
                      }}
                    >
                      <Button
                        className="btn-query"
                        type="default"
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
                    </Col>
                  </Row>
                </div>
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} />
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={12}
              // columnFlex={1}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: 0</b>
                </span>
                <span>
                  <b>20E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: 0</b>
                </span>
                <span>
                  <b>40E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: 0</b>
                </span>
                <span>
                  <b>45E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: 0</b>
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}: 0</b>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default Detail;
