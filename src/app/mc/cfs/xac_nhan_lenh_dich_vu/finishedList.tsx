"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, DatePicker, Row } from "antd";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GetProps } from "react-redux";

interface serviceList {
  commandNo: string;
  pincodeNo: string;
  plan: string;
  orderDate: Date;
  expireDate: Date;
  paymentMethod: string;
}

interface detailedContainer {
  print: boolean;
  containerNo: string;
  shipKey: string;
  operator: string;
  internalSize: string;
  isoSize: string;
  fe: string;
  productType: string;
  product: string;
  weight: string;
  owner: string;
  sealNumber: string;
  sealNumber1: string;
  sealNumber2: string;
  finishContainerDate: Date;
  note: string;
}

function FinishedCommandList() {
  const t = useTranslations("FinishedCommandList");
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const [isClient, setIsClient] = useState(false);
  //table 1
  const [rowData1] = useState<serviceList[]>([
    {
      commandNo: "CMD001",
      pincodeNo: "PIN1234",
      plan: "Plan A",
      orderDate: new Date("2024-03-01"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-04-01"), // Cập nhật ngày hết hạn
      paymentMethod: "Credit Card", // Cập nhật hình thức thanh toán
    },
    {
      commandNo: "CMD173",
      pincodeNo: "PIN2453",
      plan: "Plan B",
      orderDate: new Date("2024-10-01"),
      expireDate: new Date("2024-11-01"),
      paymentMethod: "Bank Transfer",
    },
    {
      commandNo: "CMD574",
      pincodeNo: "PIN8459",
      plan: "Plan C",
      orderDate: new Date("2024-10-01"),
      expireDate: new Date("2024-11-01"),
      paymentMethod: "Cash",
    },
    {
      commandNo: "CMD002",
      pincodeNo: "PIN5678",
      plan: "Plan B",
      orderDate: new Date("2024-04-05"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-05-05"), // Cập nhật ngày hết hạn
      paymentMethod: "PayPal", // Cập nhật hình thức thanh toán
    },
    {
      commandNo: "CMD003",
      pincodeNo: "PIN9101",
      plan: "Plan C",
      orderDate: new Date("2024-05-10"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-06-10"), // Cập nhật ngày hết hạn
      paymentMethod: "Bank Transfer", // Cập nhật hình thức thanh toán
    },
    {
      commandNo: "CMD004",
      pincodeNo: "PIN1121",
      plan: "Plan D",
      orderDate: new Date("2024-06-15"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-07-15"), // Cập nhật ngày hết hạn
      paymentMethod: "Cash", // Cập nhật hình thức thanh toán
    },
    {
      commandNo: "CMD005",
      pincodeNo: "PIN3141",
      plan: "Plan E",
      orderDate: new Date("2024-07-20"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-08-20"), // Cập nhật ngày hết hạn
      paymentMethod: "Debit Card", // Cập nhật hình thức thanh toán
    },
    {
      commandNo: "CMD006",
      pincodeNo: "PIN5161",
      plan: "Plan F",
      orderDate: new Date("2024-08-25"), // Cập nhật ngày lệnh
      expireDate: new Date("2024-09-25"), // Cập nhật ngày hết hạn
      paymentMethod: "Cryptocurrency", // Cập nhật hình thức thanh toán
    },
  ]);
  const columnDefsContainer: ColDef[] = useMemo(
    () => [
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "pincodeNo", headerName: t("pinCodeNo"), editable: true },
      { field: "plan", headerName: t("plan"), editable: true }, // Thêm trường plan
      { field: "orderDate", headerName: t("orderDate"), editable: true }, // Thêm trường orderDate
      { field: "expireDate", headerName: t("expireDate"), editable: true }, // Thêm trường expireDate
      {
        field: "paymentMethod",
        headerName: t("paymentMethod"),
        editable: true,
      },
    ],
    [t]
  );
  const emptyContainerGridRef = useRef<AgGridReact>(null);

  //table 2
  const [rowData2] = useState<detailedContainer[]>([
    {
      print: true,
      containerNo: "CONT0012345",
      shipKey: "SHIP001",
      operator: "OPR001",
      internalSize: "40ft",
      isoSize: "ISO1",
      fe: "FE001",
      productType: "Consumer Goods",
      product: "Television",
      weight: "24000 kg",
      owner: "OWNER001",
      sealNumber: "SEAL001",
      sealNumber1: "SEAL002",
      sealNumber2: "SEAL003",
      finishContainerDate: new Date("2024-10-05T14:00:00Z"),
      note: "Handle with care",
    },
    {
      print: true,
      containerNo: "CONT0098765",
      shipKey: "SHIP002",
      operator: "OPR002",
      internalSize: "20ft",
      isoSize: "ISO2",
      fe: "FE002",
      productType: "Consumer Goods",
      product: "Smartphone",
      weight: "5000 kg",
      owner: "OWNER002",
      sealNumber: "SEAL004",
      sealNumber1: "SEAL005",
      sealNumber2: "SEAL006",
      finishContainerDate: new Date("2024-10-10T14:00:00Z"),
      note: "Keep dry",
    },
    {
      print: true,
      containerNo: "CONT0034567",
      shipKey: "SHIP003",
      operator: "OPR001",
      internalSize: "40ft",
      isoSize: "ISO1",
      fe: "FE001",
      productType: "Electronics",
      product: "Laptop",
      weight: "2000 kg",
      owner: "OWNER001",
      sealNumber: "SEAL001",
      sealNumber1: "SEAL002",
      sealNumber2: "SEAL003",
      finishContainerDate: new Date("2024-10-12T14:00:00Z"),
      note: "Fragile, handle with care",
    },
    {
      print: true,
      containerNo: "CONT0076543",
      shipKey: "SHIP004",
      operator: "OPR003",
      internalSize: "20ft",
      isoSize: "ISO2",
      fe: "FE003",
      productType: "Food",
      product: "Rice",
      weight: "1000 kg",
      owner: "OWNER003",
      sealNumber: "SEAL007",
      sealNumber1: "SEAL008",
      sealNumber2: "SEAL009",
      finishContainerDate: new Date("2024-10-15T14:00:00Z"),
      note: "Keep in a cool place",
    },
    {
      print: true,
      containerNo: "CONT0054321",
      shipKey: "SHIP005",
      operator: "OPR004",
      internalSize: "40ft",
      isoSize: "ISO1",
      fe: "FE004",
      productType: "Clothing",
      product: "Jackets",
      weight: "1500 kg",
      owner: "OWNER004",
      sealNumber: "SEAL010",
      sealNumber1: "SEAL011",
      sealNumber2: "SEAL012",
      finishContainerDate: new Date("2024-10-20T14:00:00Z"),
      note: "Do not expose to moisture",
    },
    {
      print: true,
      containerNo: "CONT0098765",
      shipKey: "SHIP006",
      operator: "OPR005",
      internalSize: "20ft",
      isoSize: "ISO2",
      fe: "FE005",
      productType: "Furniture",
      product: "Chairs",
      weight: "3000 kg",
      owner: "OWNER005",
      sealNumber: "SEAL013",
      sealNumber1: "SEAL014",
      sealNumber2: "SEAL015",
      finishContainerDate: new Date("2024-10-22T14:00:00Z"),
      note: "Stack carefully",
    },
    {
      print: true,
      containerNo: "CONT0065432",
      shipKey: "SHIP007",
      operator: "OPR006",
      internalSize: "40ft",
      isoSize: "ISO1",
      fe: "FE006",
      productType: "Automobile Parts",
      product: "Engine Parts",
      weight: "7000 kg",
      owner: "OWNER006",
      sealNumber: "SEAL016",
      sealNumber1: "SEAL017",
      sealNumber2: "SEAL018",
      finishContainerDate: new Date("2024-10-25T14:00:00Z"),
      note: "Handle with care, heavy items",
    },
    {
      print: true,
      containerNo: "CONT0043210",
      shipKey: "SHIP008",
      operator: "OPR007",
      internalSize: "20ft",
      isoSize: "ISO2",
      fe: "FE007",
      productType: "Chemicals",
      product: "Paint",
      weight: "2500 kg",
      owner: "OWNER007",
      sealNumber: "SEAL019",
      sealNumber1: "SEAL020",
      sealNumber2: "SEAL021",
      finishContainerDate: new Date("2024-10-30T14:00:00Z"),
      note: "Hazardous material, handle with care",
    },
  ]);
  const columnDefsDetail: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "internalSize", headerName: t("internalSize"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      {
        field: "finishContainerDate",
        headerName: t("containerFinishDate"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );
  const detailContainerGridRef = useRef<AgGridReact>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  if (!isClient) {
    return null;
  }
  return (
    <div className="cargo-container" style={{ width: "100%", height: "100%" }}>
      <div style={{ marginBottom: "12px" }}>
        <Row gutter={12}>
          <Col
            style={{ borderRight: "1px solid #CBD4E1" }}
            className="gutter-row"
            span={10}
          >
            <RangePicker
              showTime={{ format: "HH:mm" }}
              format="YYYY-MM-DD HH:mm"
              onChange={(dateString) => {
                console.log("Formatted Selected Time: ", dateString);
              }}
              onOk={onOk}
              style={{ width: "100%", height: "36px" }}
            />
          </Col>
          <Col className="gutter-row" span={6}>
            <CInputLabel label={t("commandNo")} />
          </Col>
          <Col className="gutter-row" span={6}>
            <CInputLabel label={t("pinCodeNo")} />
          </Col>
          <Col className="gutter-row" span={2}>
            <Button
              className="query-button"
              icon={<AiOutlineLoading3Quarters />}
              style={{
                padding: "18px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
              }}
            >
              {t("query")}
            </Button>
          </Col>
        </Row>
      </div>
      <div>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("serviceList")}
        </h3>
        <AgGridComponent
          rowData={rowData1}
          columnDefs={columnDefsContainer}
          gridRef={emptyContainerGridRef}
          maxRowsVisible={5}
          columnFlex={1}
        />
      </div>
      <div style={{ marginTop: "12px" }}>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("detailedContainer")}
        </h3>
        <AgGridComponent
          rowData={rowData2}
          columnDefs={columnDefsDetail}
          gridRef={detailContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
    </div>
  );
}

export default FinishedCommandList;
