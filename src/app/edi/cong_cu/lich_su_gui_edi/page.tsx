"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function EDISubmissionHistory() {
  const t = useTranslations("EDISubmissionHistory");
  const rowData = [
    {
      sendDate: "2024-11-25",
      ediFileName: "file1.edi",
      carrier: "Carrier A",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
    {
      sendDate: "2024-11-24",
      ediFileName: "file2.edi",
      carrier: "Carrier B",
      containerStatus: "Empty",
      sendStatus: "Pending",
      sendMethod: "Email",
    },
    {
      sendDate: "2024-11-23",
      ediFileName: "file3.edi",
      carrier: "Carrier C",
      containerStatus: "Damaged",
      sendStatus: "Failed",
      sendMethod: "API",
    },
    {
      sendDate: "2024-11-22",
      ediFileName: "file4.edi",
      carrier: "Carrier D",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
    {
      sendDate: "2024-11-25",
      ediFileName: "file1.edi",
      carrier: "Carrier A",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
    {
      sendDate: "2024-11-24",
      ediFileName: "file2.edi",
      carrier: "Carrier B",
      containerStatus: "Empty",
      sendStatus: "Pending",
      sendMethod: "Email",
    },
    {
      sendDate: "2024-11-23",
      ediFileName: "file3.edi",
      carrier: "Carrier C",
      containerStatus: "Damaged",
      sendStatus: "Failed",
      sendMethod: "API",
    },
    {
      sendDate: "2024-11-22",
      ediFileName: "file4.edi",
      carrier: "Carrier D",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
    {
      sendDate: "2024-11-25",
      ediFileName: "file1.edi",
      carrier: "Carrier A",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
    {
      sendDate: "2024-11-24",
      ediFileName: "file2.edi",
      carrier: "Carrier B",
      containerStatus: "Empty",
      sendStatus: "Pending",
      sendMethod: "Email",
    },
    {
      sendDate: "2024-11-23",
      ediFileName: "file3.edi",
      carrier: "Carrier C",
      containerStatus: "Damaged",
      sendStatus: "Failed",
      sendMethod: "API",
    },
    {
      sendDate: "2024-11-22",
      ediFileName: "file4.edi",
      carrier: "Carrier D",
      containerStatus: "Full",
      sendStatus: "Success",
      sendMethod: "FTP",
    },
  ];

  const columnDefs = [
    {
      headerName: t("sendDate"),
      field: "sendDate",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ediFileName"),
      field: "ediFileName",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("carrier"),
      field: "carrier",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("containerStatus"),
      field: "containerStatus",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sendStatus"),
      field: "sendStatus",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sendMethod"),
      field: "sendMethod",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{ display: "flex", justifyContent: "space-between" }}
            className=""
          >
            <Col span={6}>
              <CdatePicker style={{ width: "100%", height: 36 }} />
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

          <Row style={{ fontWeight: "bold" }}>
            {t("filePath")}: D:\EDI\LogSendEDII
          </Row>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={15}
            columnFlex={1}
            gridRef={React.createRef()}
          />
        </div>
      }
    />
  );
}

export default EDISubmissionHistory;
