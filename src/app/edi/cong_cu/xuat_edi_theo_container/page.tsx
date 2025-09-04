"use client";
import "./custom.scss";
import ActionButtons from "@/components/action-button";
import Cinput from "@/components/basicUI/Cinput";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Cbutton from "@/components/basicUI/Cbutton";
import { Button, Col, Radio, Row, Switch } from "antd";
import SearchContainer from "@/components/SearchContainer";

function ExportEDIByContainer() {
  const t = useTranslations("ExportEDIByContainer");
  const [selectedMessageId, setSelectedMessageId] = useState<string>("CODECO");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const options = [
    { value: "BAPLIE", label: "BAPLIE" },
    { value: "CODECO", label: "CODECO" },
    { value: "COARRI", label: "COARRI" },
    { value: "DYNAMY", label: "DYNAMY" },
    { value: "STIFF", label: "STIFF" },
    { value: "DESTIM", label: "DESTIM" },
    { value: "BOOKING", label: "BOOKING" },
  ];

  const rowData = [
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
  ];
  const columnDefs = [
    {
      headerName: t("select"),
      field: "select",
      width: 100,
      cellStyle: { display: "flex", justifyContent: "center" },
    },
    {
      headerName: t("containerNo"),
      field: "containerNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("direction"),
      field: "direction",
      sortable: true,
      filter: true,
    },
    { headerName: t("fe"), field: "fe", sortable: true, filter: true },
    {
      headerName: t("carrier"),
      field: "carrier",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("isoSize"),
      field: "isoSize",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("containerWeight"),
      field: "containerWeight",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("bookingNo"),
      field: "bookingNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("blNo"),
      field: "blNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("ediSendTime"),
      field: "ediSendTime",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("exitGate"),
      field: "exitGate",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("entryGate"),
      field: "entryGate",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("status"),
      field: "status",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogLeft"),
      field: "oogLeft",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogRight"),
      field: "oogRight",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogTop"),
      field: "oogTop",
      sortable: true,
      filter: true,
    },
  ];

  // const columnDefs2 = [
  //   {
  //     headerName: t("containerNo"),
  //     field: "containerNo",
  //     sortable: true,
  //     filter: true,
  //     flex: 1,
  //   },
  //   {
  //     headerName: t("foundCntr"),
  //     field: "foundCntr",
  //     sortable: true,
  //     filter: true,
  //     flex: 1,
  //   },
  // ];
  // const rowData2 = [
  //   { containerNo: "C12345", foundCntr: "Yes" },
  //   { containerNo: "C67890", foundCntr: "No" },
  //   { containerNo: "C11223", foundCntr: "Yes" },
  //   { containerNo: "C44556", foundCntr: "No" },
  // ];

  // const renderContent4 = () => {
  //   switch (selectedMessageId) {
  //     case "BAPLIE":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("fplan")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("actual")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">
  //               {t("include_container_rob")}
  //             </Checkbox>
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("schedule")}
  //           </Col>
  //           <Col span={24}>
  //             <InputShip />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("quantity")}
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("load")}
  //               disabled
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("unload")}
  //               disabled
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "CODECO":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all_containers")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">
  //               {t("non_transit_containers")}
  //             </Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("transit_containers")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("gate_in")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("gate_out")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all_codeco")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("loading")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("unloading")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("repair_container")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all_codeco_shipside")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "COARRI":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all_containers")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">
  //               {t("non_transit_containers")}
  //             </Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("transit_containers")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("loading")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("unloading")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("schedule")}
  //           </Col>
  //           <Col span={24}>
  //             <InputShip />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("quantity")}
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("load")}
  //               disabled
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("unload")}
  //               disabled
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "DYNAMY":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("import_goods")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">
  //               {t("receive_empty_container")}
  //             </Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">
  //               {t("return_empty_container")}
  //             </Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("repair_container")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "STIFF":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("repairContainer")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("schedule")}
  //           </Col>
  //           <Col span={24}>
  //             <InputShip />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("quantity")}
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("load")}
  //               disabled
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("unload")}
  //               disabled
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "DESTIM":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("all_codeco")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("repair_container")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">
  //               {t("include_container_rob")}
  //             </Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("schedule")}
  //           </Col>
  //           <Col span={24}>
  //             <InputShip />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("quantity")}
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("load")}
  //               disabled
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("unload")}
  //               disabled
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     case "BOOKING":
  //       return (
  //         <>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("carrier")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Radio className="custom-radio">{t("repair_container")}</Radio>
  //           </Col>
  //           <Col span={24}>
  //             <Divider style={{ margin: 0 }} />
  //           </Col>
  //           <Col span={24}>
  //             <Checkbox className="custom-checkbox">{t("useVERMAS")}</Checkbox>
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <CdatePicker
  //               style={{ width: "100%", height: 36 }}
  //               label={"dd/mm/yyyy"}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("direction")}
  //             />
  //           </Col>
  //           <Col span={24}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("status")}
  //             />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("schedule")}
  //           </Col>
  //           <Col span={24}>
  //             <InputShip />
  //           </Col>
  //           <Col style={{ fontWeight: "bold" }} span={24}>
  //             {t("quantity")}
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("load")}
  //               disabled
  //             />
  //           </Col>
  //           <Col span={12}>
  //             <Cselect
  //               style={{ width: "100%", height: 36 }}
  //               label={t("unload")}
  //               disabled
  //             />
  //           </Col>
  //           <div
  //             style={{
  //               display: "flex",
  //               justifyContent: "flex-end",
  //               width: "100%",
  //               marginRight: 6,
  //               gap: 12,
  //             }}
  //             className=""
  //           >
  //             <Cbutton
  //               style={{
  //                 textTransform: "uppercase",
  //                 letterSpacing: "1px",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
  //             >
  //               {t("reset")}
  //             </Cbutton>
  //             <Cbutton
  //               style={{
  //                 display: "flex",
  //                 textTransform: "uppercase",
  //                 justifyContent: "center",
  //                 alignItems: "center",
  //                 color: "white",
  //                 padding: "0 24px",
  //               }}
  //               origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
  //             >
  //               {t("createEDI")}
  //             </Cbutton>
  //           </div>
  //         </>
  //       );
  //     default:
  //       return <div style={{ height: 495 }}>{""}</div>;
  //   }
  // };

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
          <Col
            span={
              selectedMessageId === "BAPLIE" ||
              selectedMessageId === "CODECO" ||
              selectedMessageId === "STIFF"
                ? 2
                : 3
            }
          >
            <Cselect
              style={{ width: "100%", height: 36 }}
              label="Message ID"
              options={options}
              onChange={(value) => setSelectedMessageId(value)}
            />
          </Col>
          {(selectedMessageId !== "BAPLIE" && selectedMessageId === "CODECO") ||
          selectedMessageId === "STIFF" ? (
            <Col
              style={{
                display: "flex",
                justifyContent: "center",
                flexDirection: "column",
                alignItems: "center",
              }}
              span={selectedMessageId === "STIFF" ? 2 : 1}
            >
              <div style={{ marginBottom: 2 }} className="">
                {selectedMessageId === "STIFF" ? "CODECO Format" : "Update"}
              </div>
              <Switch />
            </Col>
          ) : (
            ""
          )}

          <Col span={selectedMessageId === "BAPLIE" ? 3 : 4}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("receiver")}
            />
          </Col>
          <Col span={selectedMessageId === "STIFF" ? 3 : 4}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("sender")}
              disabled
            />
          </Col>
          {selectedMessageId === "BAPLIE" && (
            <Col span={2}>
              <Radio className="custom-radio">Baplie 1.5</Radio>
              <Radio className="custom-radio">Baplie 2.0</Radio>
            </Col>
          )}
          <Col span={4}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("carrier")}
            />
          </Col>
          <Col span={5}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("template")}
            />
          </Col>
          <Col span={4}>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                gap: 12,
              }}
            >
              <Cbutton
                style={{
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  padding: "0 24px",
                }}
                origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
              >
                {t("reset")}
              </Cbutton>
              <Cbutton
                style={{
                  display: "flex",
                  textTransform: "uppercase",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  padding: "0 24px",
                }}
                origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
              >
                {t("createEDI")}
              </Cbutton>
            </div>
          </Col>
        </Row>
      }
      content2={
        <>
          <Row style={{ fontWeight: 600, marginBottom: 12 }}>
            {t("containerList")}
          </Row>
          <div
            style={{ display: "flex", justifyContent: "space-between" }}
            className=""
          >
            <Col
              span={12}
              style={{ display: "flex", alignItems: "center", gap: 12 }}
            >
              <Col span={12}>
                <Cinput placeholder="Container" />
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", gap: "12px" }}>
                  <Cbutton
                    className="btn-add"
                    origin={{
                      bgcolor: "#FFF",
                      color: "#5DC9EF",
                      hoverBgColor: "#5DC9EF",
                      hoverColor: "#fff",
                      border: "1px solid gray",
                    }}
                    onClick={() => setIsSearchContainerOpen(true)}
                  >
                    {mes("searchCont")}
                  </Cbutton>
                  <SearchContainer
                    isOpen={isSearchContainerOpen}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNo(data);
                      setIsSearchContainerOpen(false);
                    }}
                  />
                  <span
                    style={{
                      paddingTop: "7px",
                      paddingLeft: "4px",
                      paddingRight: "12px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "black",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </div>
              </Col>
            </Col>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 12,
              }}
            >
              <Button
                className="btn-query"
                type="default"
                style={{
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  padding: 12,
                  height: 38,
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
              <ActionButtons
                onAdd={() => console.log("add")}
                onDelete={() => console.log("delete")}
                onSave={() => console.log("save")}
              />
            </div>
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={7}
            gridRef={React.createRef()}
          />
        </>
      }
      // content3={

      // <>
      //   <Row style={{ fontWeight: 600, marginBottom: 12 }}>
      //     {t("containerSearchList")}
      //   </Row>
      //   <div
      //     style={{
      //       display: "flex",
      //       justifyContent: "flex-end",
      //       gap: 12,
      //     }}
      //   >
      //     <Button
      //       className="btn-query"
      //       type="default"
      //       style={{
      //         border: "1px solid #EFB008",
      //         borderRadius: "4px",
      //         padding: 12,
      //         height: 38,
      //         fontWeight: "bold",
      //         backgroundColor: "white",
      //         textAlign: "center",
      //         color: "#EFB008",
      //         whiteSpace: "nowrap",
      //         flexShrink: 0,
      //       }}
      //     >
      //       <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
      //     </Button>
      //     <ActionButtons
      //       onAdd={() => console.log("add")}
      //       onDelete={() => console.log("delete")}
      //       onSave={() => console.log("save")}
      //     />
      //   </div>
      //   <AgGridComponent
      //     rowData={rowData2}
      //     columnDefs={columnDefs2}
      //     maxRowsVisible={5}
      //     columnFlex={1}
      //     gridRef={React.createRef()}
      //   />
      // </>
      // <Row gutter={[12, 12]}>{renderContent4()}</Row>
      // }
      // content4={<Row gutter={[12, 12]}>{renderContent4()}</Row>}
    />
  );
}

export default ExportEDIByContainer;
