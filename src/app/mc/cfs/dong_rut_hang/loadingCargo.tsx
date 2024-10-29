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

interface emptyContainer {
  close: boolean;
  commandNo: string;
  pinCodeNo: string;
  containerNo: string;
  internalSize: string;
  operator: string;
  owner: string;
  bookingNo: string;
  shipYearTripNew: string;
  newDirection: string;
  loadPort: string;
  unloadPort: string;
  targetPort: string;
  sealNo: string;
  weight: string;
  vgm: boolean;
  innerProduct: string;
  productType: string;
  product: string;
  tem: string;
  class: string;
  unno: string;
  vent: string;
  ventUnit: string;
  containerFinishDate: Date;
  note: string;
  productNote: string;
  device1: string;
  device2: string;
  device3: string;
  workerGroup: string;
  ctlhq: string;
}

interface closeContainer {
  print: boolean;
  containerNo: string;
  commandNo: string;
  pinCodeNo: string;
  finishDate: Date;
  operator: string;
  size: string;
  isoSize: string;
  fe: string;
  owner: string;
  yardPosition: string;
  yardArrivalDate: Date;
  blNo: string;
  bookingNo: string;
  productType: string;
  product: string;
  direction: string;
  tlhq: string;
  loadPort: string;
  unloadPort: string;
  arrivalPort: string;
  productWeight: string;
  vgm: string;
  sealNumber: string;
  sealNumber1: string;
  sealNumber2: string;
  tem: string;
  note: string;
  productNote: string;
  device1: string;
  device2: string;
  device3: string;
  workerGroup: string;
}

function LoadingCargo() {
  const t = useTranslations("LoadingCargo");
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const [isClient, setIsClient] = useState(false);
  //table 1
  const [rowData1] = useState<emptyContainer[]>([
    {
      close: false,
      commandNo: "CMD001",
      pinCodeNo: "PIN1234",
      containerNo: "CONT1234567",
      internalSize: "40ft",
      operator: "OPR001",
      owner: "OWNER001",
      bookingNo: "BOOK123",
      shipYearTripNew: "2024-03",
      newDirection: "Import",
      loadPort: "Port A",
      unloadPort: "Port B",
      targetPort: "Port C",
      sealNo: "SEAL001",
      weight: "24000",
      vgm: true,
      innerProduct: "Electronics",
      productType: "Consumer Goods",
      product: "TV",
      tem: "20°C",
      class: "Class 1",
      unno: "UN1234",
      vent: "Open",
      ventUnit: "m3/h",
      containerFinishDate: new Date("2024-10-05T14:00:00Z"),
      note: "Handle with care",
      productNote: "Fragile",
      device1: "Device1",
      device2: "Device2",
      device3: "Device3",
      workerGroup: "Group A",
      ctlhq: "HQ001",
    },
    {
      close: false,
      commandNo: "CMD173",
      pinCodeNo: "PIN2453",
      containerNo: "CONT4872061",
      internalSize: "20ft",
      operator: "OPR003",
      owner: "OWNER002",
      bookingNo: "BOOK562",
      shipYearTripNew: "2024-10",
      newDirection: "Export",
      loadPort: "Port B",
      unloadPort: "Port A",
      targetPort: "Port C",
      sealNo: "SEAL003",
      weight: "25900",
      vgm: true,
      innerProduct: "Clothing",
      productType: "Consumer Goods",
      product: "Jacket",
      tem: "15°C",
      class: "Class 2",
      unno: "UN5678",
      vent: "Closed",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Keep dry",
      productNote: "Fragile",
      device1: "Device1",
      device2: "Device2",
      device3: "Device2",
      workerGroup: "Group C",
      ctlhq: "HQ245",
    },
    {
      close: false,
      commandNo: "CMD574",
      pinCodeNo: "PIN8459",
      containerNo: "CONT8192734",
      internalSize: "40ft",
      operator: "OPR001",
      owner: "OWNER001",
      bookingNo: "BOOK309",
      shipYearTripNew: "2024-10",
      newDirection: "Import",
      loadPort: "Port D",
      unloadPort: "Port B",
      targetPort: "Port A",
      sealNo: "SEAL001",
      weight: "22800",
      vgm: false,
      innerProduct: "Furniture",
      productType: "Appliances",
      product: "Sofa",
      tem: "22°C",
      class: "Class 1",
      unno: "UN91011",
      vent: "Open",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Avoid sunlight",
      productNote: "Handle with care",
      device1: "Device3",
      device2: "Device1",
      device3: "Device3",
      workerGroup: "Group A",
      ctlhq: "HQ305",
    },
    {
      close: false,
      commandNo: "CMD431",
      pinCodeNo: "PIN9462",
      containerNo: "CONT3268592",
      internalSize: "20ft",
      operator: "OPR002",
      owner: "OWNER003",
      bookingNo: "BOOK423",
      shipYearTripNew: "2024-11",
      newDirection: "Import",
      loadPort: "Port A",
      unloadPort: "Port D",
      targetPort: "Port B",
      sealNo: "SEAL002",
      weight: "21200",
      vgm: true,
      innerProduct: "Electronics",
      productType: "Consumer Goods",
      product: "Smartphone",
      tem: "18°C",
      class: "Class 2",
      unno: "UN1234",
      vent: "Closed",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Keep away from moisture",
      productNote: "Sensitive item",
      device1: "Device2",
      device2: "Device1",
      device3: "Device3",
      workerGroup: "Group B",
      ctlhq: "HQ532",
    },
    {
      close: false,
      commandNo: "CMD362",
      pinCodeNo: "PIN5183",
      containerNo: "CONT7362154",
      internalSize: "40ft",
      operator: "OPR003",
      owner: "OWNER001",
      bookingNo: "BOOK791",
      shipYearTripNew: "2024-11",
      newDirection: "Export",
      loadPort: "Port C",
      unloadPort: "Port A",
      targetPort: "Port D",
      sealNo: "SEAL003",
      weight: "27700",
      vgm: false,
      innerProduct: "Furniture",
      productType: "Appliances",
      product: "Refrigerator",
      tem: "5°C",
      class: "Class 1",
      unno: "UN5678",
      vent: "Open",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Do not stack",
      productNote: "Heavy item",
      device1: "Device1",
      device2: "Device2",
      device3: "Device1",
      workerGroup: "Group C",
      ctlhq: "HQ671",
    },
    {
      close: false,
      commandNo: "CMD284",
      pinCodeNo: "PIN3748",
      containerNo: "CONT9163845",
      internalSize: "20ft",
      operator: "OPR001",
      owner: "OWNER002",
      bookingNo: "BOOK152",
      shipYearTripNew: "2024-11",
      newDirection: "Import",
      loadPort: "Port B",
      unloadPort: "Port C",
      targetPort: "Port A",
      sealNo: "SEAL001",
      weight: "24500",
      vgm: true,
      innerProduct: "Electronics",
      productType: "Consumer Goods",
      product: "Laptop",
      tem: "22°C",
      class: "Class 2",
      unno: "UN91011",
      vent: "Closed",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Handle with care",
      productNote: "Fragile",
      device1: "Device2",
      device2: "Device1",
      device3: "Device3",
      workerGroup: "Group A",
      ctlhq: "HQ293",
    },
    {
      close: false,
      commandNo: "CMD107",
      pinCodeNo: "PIN2896",
      containerNo: "CONT4827391",
      internalSize: "40ft",
      operator: "OPR002",
      owner: "OWNER003",
      bookingNo: "BOOK564",
      shipYearTripNew: "2024-10",
      newDirection: "Export",
      loadPort: "Port C",
      unloadPort: "Port D",
      targetPort: "Port A",
      sealNo: "SEAL002",
      weight: "25600",
      vgm: true,
      innerProduct: "Clothing",
      productType: "Consumer Goods",
      product: "Dress",
      tem: "18°C",
      class: "Class 1",
      unno: "UN1234",
      vent: "Open",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Keep cool",
      productNote: "Handle gently",
      device1: "Device3",
      device2: "Device1",
      device3: "Device2",
      workerGroup: "Group B",
      ctlhq: "HQ804",
    },
    {
      close: false,
      commandNo: "CMD646",
      pinCodeNo: "PIN3892",
      containerNo: "CONT5728361",
      internalSize: "20ft",
      operator: "OPR003",
      owner: "OWNER001",
      bookingNo: "BOOK724",
      shipYearTripNew: "2024-10",
      newDirection: "Import",
      loadPort: "Port D",
      unloadPort: "Port C",
      targetPort: "Port B",
      sealNo: "SEAL003",
      weight: "23100",
      vgm: false,
      innerProduct: "Electronics",
      productType: "Consumer Goods",
      product: "Tablet",
      tem: "25°C",
      class: "Class 2",
      unno: "UN5678",
      vent: "Closed",
      ventUnit: "m3/h",
      containerFinishDate: new Date(),
      note: "Fragile",
      productNote: "Sensitive item",
      device1: "Device1",
      device2: "Device2",
      device3: "Device3",
      workerGroup: "Group A",
      ctlhq: "HQ919",
    },
  ]);
  const columnDefsContainer: ColDef[] = useMemo(
    () => [
      { field: "close", headerName: t("close"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "pinCodeNo", headerName: t("pinCodeNo"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "internalSize", headerName: t("internalSize"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      {
        field: "shipYearTripNew",
        headerName: t("shipYearTripNew"),
        editable: true,
      },
      { field: "newDirection", headerName: t("newDirection"), editable: true },
      { field: "loadPort", headerName: t("loadPort"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "targetPort", headerName: t("targetPort"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "innerProduct", headerName: t("innerProduct"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "tem", headerName: t("tem"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "containerFinishDate",
        headerName: t("containerFinishDate"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "productNote", headerName: t("productNote"), editable: true },
      { field: "device1", headerName: t("device1"), editable: true },
      { field: "device2", headerName: t("device2"), editable: true },
      { field: "device3", headerName: t("device3"), editable: true },
      { field: "workerGroup", headerName: t("workerGroup"), editable: true },
      { field: "ctlhq", headerName: t("ctlhq"), editable: true },
    ],
    [t]
  );
  const emptyContainerGridRef = useRef<AgGridReact>(null);

  //table 2
  const [rowData2] = useState<closeContainer[]>([
    {
      print: false,
      containerNo: "CONT1234567",
      commandNo: "CMD001",
      pinCodeNo: "PIN1234",
      finishDate: new Date("2024-10-05T14:00:00Z"),
      operator: "OPR001",
      size: "40ft",
      isoSize: "ISO1",
      fe: "FE001",
      owner: "OWNER001",
      yardPosition: "YP123",
      yardArrivalDate: new Date("2024-09-30T08:00:00Z"),
      blNo: "BL123",
      bookingNo: "BOOK123",
      productType: "Consumer Goods",
      product: "TV",
      direction: "Import",
      tlhq: "HQ001",
      loadPort: "Port A",
      unloadPort: "Port B",
      arrivalPort: "Port C",
      productWeight: "24000",
      vgm: "24000 kg",
      sealNumber: "SEAL001",
      sealNumber1: "SEAL002",
      sealNumber2: "SEAL003",
      tem: "20°C",
      note: "Handle with care",
      productNote: "Fragile",
      device1: "Device1",
      device2: "Device2",
      device3: "Device3",
      workerGroup: "Group A",
    },
    {
      print: false,
      containerNo: "CONT9876543",
      commandNo: "CMD002",
      pinCodeNo: "PIN5678",
      finishDate: new Date("2024-10-10T14:00:00Z"),
      operator: "OPR002",
      size: "20ft",
      isoSize: "ISO2",
      fe: "FE002",
      owner: "OWNER002",
      yardPosition: "YP456",
      yardArrivalDate: new Date("2024-10-01T09:00:00Z"),
      blNo: "BL456",
      bookingNo: "BOOK456",
      productType: "Consumer Goods",
      product: "Smartphone",
      direction: "Export",
      tlhq: "HQ002",
      loadPort: "Port B",
      unloadPort: "Port A",
      arrivalPort: "Port D",
      productWeight: "5000",
      vgm: "5000 kg",
      sealNumber: "SEAL004",
      sealNumber1: "SEAL005",
      sealNumber2: "SEAL006",
      tem: "22°C",
      note: "Keep dry",
      productNote: "Handle with care",
      device1: "Device4",
      device2: "Device5",
      device3: "Device6",
      workerGroup: "Group B",
    },
    {
      print: false,
      containerNo: "CONT1237894",
      commandNo: "CMD003",
      pinCodeNo: "PIN9101",
      finishDate: new Date("2024-10-15T14:00:00Z"),
      operator: "OPR003",
      size: "40ft",
      isoSize: "ISO1",
      fe: "FE003",
      owner: "OWNER001",
      yardPosition: "YP789",
      yardArrivalDate: new Date("2024-10-02T10:00:00Z"),
      blNo: "BL789",
      bookingNo: "BOOK789",
      productType: "Consumer Goods",
      product: "Laptop",
      direction: "Import",
      tlhq: "HQ003",
      loadPort: "Port C",
      unloadPort: "Port D",
      arrivalPort: "Port A",
      productWeight: "8000",
      vgm: "8000 kg",
      sealNumber: "SEAL007",
      sealNumber1: "SEAL008",
      sealNumber2: "SEAL009",
      tem: "18°C",
      note: "Sensitive item",
      productNote: "Keep upright",
      device1: "Device7",
      device2: "Device8",
      device3: "Device9",
      workerGroup: "Group C",
    },
    {
      print: false,
      containerNo: "CONT6543210",
      commandNo: "CMD004",
      pinCodeNo: "PIN1112",
      finishDate: new Date("2024-10-20T14:00:00Z"),
      operator: "OPR001",
      size: "20ft",
      isoSize: "ISO2",
      fe: "FE004",
      owner: "OWNER003",
      yardPosition: "YP321",
      yardArrivalDate: new Date("2024-10-03T11:00:00Z"),
      blNo: "BL321",
      bookingNo: "BOOK321",
      productType: "Appliances",
      product: "Refrigerator",
      direction: "Export",
      tlhq: "HQ004",
      loadPort: "Port A",
      unloadPort: "Port B",
      arrivalPort: "Port C",
      productWeight: "60000",
      vgm: "60000 kg",
      sealNumber: "SEAL010",
      sealNumber1: "SEAL011",
      sealNumber2: "SEAL012",
      tem: "5°C",
      note: "Keep refrigerated",
      productNote: "Heavy item",
      device1: "Device10",
      device2: "Device11",
      device3: "Device12",
      workerGroup: "Group A",
    },
    {
      print: false,
      containerNo: "CONT7531598",
      commandNo: "CMD005",
      pinCodeNo: "PIN1314",
      finishDate: new Date("2024-10-25T14:00:00Z"),
      operator: "OPR002",
      size: "40ft",
      isoSize: "ISO1",
      fe: "FE005",
      owner: "OWNER002",
      yardPosition: "YP654",
      yardArrivalDate: new Date("2024-10-04T12:00:00Z"),
      blNo: "BL654",
      bookingNo: "BOOK654",
      productType: "Furniture",
      product: "Sofa",
      direction: "Import",
      tlhq: "HQ005",
      loadPort: "Port D",
      unloadPort: "Port C",
      arrivalPort: "Port A",
      productWeight: "30000",
      vgm: "30000 kg",
      sealNumber: "SEAL013",
      sealNumber1: "SEAL014",
      sealNumber2: "SEAL015",
      tem: "22°C",
      note: "Do not stack",
      productNote: "Large item",
      device1: "Device13",
      device2: "Device14",
      device3: "Device15",
      workerGroup: "Group B",
    },
    {
      print: false,
      containerNo: "CONT2468135",
      commandNo: "CMD006",
      pinCodeNo: "PIN1516",
      finishDate: new Date("2024-10-30T14:00:00Z"),
      operator: "OPR003",
      size: "20ft",
      isoSize: "ISO2",
      fe: "FE006",
      owner: "OWNER001",
      yardPosition: "YP987",
      yardArrivalDate: new Date("2024-10-05T13:00:00Z"),
      blNo: "BL987",
      bookingNo: "BOOK987",
      productType: "Consumer Goods",
      product: "Washing Machine",
      direction: "Export",
      tlhq: "HQ006",
      loadPort: "Port C",
      unloadPort: "Port B",
      arrivalPort: "Port A",
      productWeight: "7500",
      vgm: "7500 kg",
      sealNumber: "SEAL016",
      sealNumber1: "SEAL017",
      sealNumber2: "SEAL018",
      tem: "10°C",
      note: "Handle with care",
      productNote: "Avoid impacts",
      device1: "Device16",
      device2: "Device17",
      device3: "Device18",
      workerGroup: "Group C",
    },
    {
      print: false,
      containerNo: "CONT1236547",
      commandNo: "CMD007",
      pinCodeNo: "PIN1718",
      finishDate: new Date("2024-11-02T14:00:00Z"),
      operator: "OPR001",
      size: "40ft",
      isoSize: "ISO1",
      fe: "FE007",
      owner: "OWNER003",
      yardPosition: "YP321",
      yardArrivalDate: new Date("2024-10-06T14:00:00Z"),
      blNo: "BL654",
      bookingNo: "BOOK654",
      productType: "Electronics",
      product: "Projector",
      direction: "Import",
      tlhq: "HQ007",
      loadPort: "Port A",
      unloadPort: "Port D",
      arrivalPort: "Port C",
      productWeight: "20000",
      vgm: "20000 kg",
      sealNumber: "SEAL019",
      sealNumber1: "SEAL020",
      sealNumber2: "SEAL021",
      tem: "25°C",
      note: "Sensitive equipment",
      productNote: "Fragile",
      device1: "Device19",
      device2: "Device20",
      device3: "Device21",
      workerGroup: "Group A",
    },
  ]);
  const columnDefsClose: ColDef[] = useMemo(
    () => [
      { field: "print", headerName: t("print"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "pinCodeNo", headerName: t("pinCodeNo"), editable: true },
      { field: "finishDate", headerName: t("finishDate"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      {
        field: "yardArrivalDate",
        headerName: t("yardArrivalDate"),
        editable: true,
      },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "tlhq", headerName: t("tlhq"), editable: true },
      { field: "loadPort", headerName: t("loadPort"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "arrivalPort", headerName: t("arrivalPort"), editable: true },
      {
        field: "productWeight",
        headerName: t("productWeight"),
        editable: true,
      },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "tem", headerName: t("tem"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "productNote", headerName: t("productNote"), editable: true },
      { field: "device1", headerName: t("device1"), editable: true },
      { field: "device2", headerName: t("device2"), editable: true },
      { field: "device3", headerName: t("device3"), editable: true },
      { field: "workerGroup", headerName: t("workerGroup"), editable: true },
    ],
    [t]
  );
  const closeContainerGridRef = useRef<AgGridReact>(null);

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
          {t("emptyContainerList")}
        </h3>
        <AgGridComponent
          rowData={rowData1}
          columnDefs={columnDefsContainer}
          gridRef={emptyContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
      <div style={{ marginTop: "12px" }}>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("loadedContainer")}
        </h3>
        <AgGridComponent
          rowData={rowData2}
          columnDefs={columnDefsClose}
          gridRef={closeContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
    </div>
  );
}

export default LoadingCargo;
