"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";

function PartnersList() {
  const t = useTranslations("PartnersList");
  const gridRef = useRef<AgGridReact>(null);
  const rowData = [
    {
      customerCode: "KH001",
      description: "Mô tả 1",
      email: "kh001@example.com",
      ccMail: "cc001@example.com",
      senderId: "ID001",
      areaCode: "KV001",
      relationship: "Đối tác A",
      operation: true,
    },
    {
      customerCode: "KH002",
      description: "Mô tả 2",
      email: "kh002@example.com",
      ccMail: "cc002@example.com",
      senderId: "ID002",
      areaCode: "KV002",
      relationship: "Đối tác B",
      operation: false,
    },
    {
      customerCode: "KH003",
      description: "Mô tả 3",
      email: "kh003@example.com",
      ccMail: "cc003@example.com",
      senderId: "ID003",
      areaCode: "KV003",
      relationship: "Đối tác C",
      operation: true,
    },
    {
      customerCode: "KH004",
      description: "Mô tả 4",
      email: "kh004@example.com",
      ccMail: "cc004@example.com",
      senderId: "ID004",
      areaCode: "KV004",
      relationship: "Đối tác D",
      operation: false,
    },
    {
      customerCode: "KH005",
      description: "Mô tả 5",
      email: "kh005@example.com",
      ccMail: "cc005@example.com",
      senderId: "ID005",
      areaCode: "KV005",
      relationship: "Đối tác E",
      operation: true,
    },
    {
      customerCode: "KH006",
      description: "Mô tả 6",
      email: "kh006@example.com",
      ccMail: "cc006@example.com",
      senderId: "ID006",
      areaCode: "KV006",
      relationship: "Đối tác F",
      operation: true,
    },
    {
      customerCode: "KH007",
      description: "Mô tả 7",
      email: "kh007@example.com",
      ccMail: "cc007@example.com",
      senderId: "ID007",
      areaCode: "KV007",
      relationship: "Đối tác G",
      operation: false,
    },
    {
      customerCode: "KH008",
      description: "Mô tả 8",
      email: "kh008@example.com",
      ccMail: "cc008@example.com",
      senderId: "ID008",
      areaCode: "KV008",
      relationship: "Đối tác H",
      operation: false,
    },
    {
      customerCode: "KH009",
      description: "Mô tả 9",
      email: "kh009@example.com",
      ccMail: "cc009@example.com",
      senderId: "ID009",
      areaCode: "KV009",
      relationship: "Đối tác I",
      operation: true,
    },
    {
      customerCode: "KH010",
      description: "Mô tả 10",
      email: "kh010@example.com",
      ccMail: "cc010@example.com",
      senderId: "ID010",
      areaCode: "KV010",
      relationship: "Đối tác J",
      operation: false,
    },
  ];
  const columnDefs = [
    {
      headerName: t("customerCode"),
      field: "customerCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ccMail"),
      field: "ccMail",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("senderId"),
      field: "senderId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("areaCode"),
      field: "areaCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("relationship"),
      field: "relationship",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("operation"),
      field: "operation",
      flex: 1,
    },
  ];

  const rowData2 = [
    {
      messageId: "MSG001",
      startTime: "08:00:00",
      endTime: "10:00:00",
      sentTime: "09:00:00",
      subject: "Thông báo A",
      content: "Nội dung A",
      dateFormat: "2024-11-25",
    },
    {
      messageId: "MSG002",
      startTime: "10:00:00",
      endTime: "12:00:00",
      sentTime: "11:00:00",
      subject: "Thông báo B",
      content: "Nội dung B",
      dateFormat: "2024-11-26",
    },
    {
      messageId: "MSG003",
      startTime: "12:00:00",
      endTime: "14:00:00",
      sentTime: "13:00:00",
      subject: "Thông báo C",
      content: "Nội dung C",
      dateFormat: "2024-11-27",
    },
    {
      messageId: "MSG004",
      startTime: "14:00:00",
      endTime: "16:00:00",
      sentTime: "15:00:00",
      subject: "Thông báo D",
      content: "Nội dung D",
      dateFormat: "2024-11-28",
    },
    {
      messageId: "MSG005",
      startTime: "16:00:00",
      endTime: "18:00:00",
      sentTime: "17:00:00",
      subject: "Thông báo E",
      content: "Nội dung E",
      dateFormat: "2024-11-29",
    },
  ];
  const columnDefs2 = [
    {
      headerName: t("messageId"),
      field: "messageId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("startTime"),
      field: "startTime",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("endTime"),
      field: "endTime",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sentTime"),
      field: "sentTime",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("subject"),
      field: "subject",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("content"),
      field: "content",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("dateFormat"),
      field: "dateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <ActionButtons
              onAdd={() => console.log("add")}
              onDelete={() => console.log("delete")}
              onSave={() => console.log("save")}
            />
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={8}
            columnFlex={1}
          />
        </>
      }
      content2={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <ActionButtons
              onAdd={() => console.log("add")}
              onDelete={() => console.log("delete")}
              onSave={() => console.log("save")}
            />
          </div>

          <AgGridComponent
            rowData={rowData2}
            columnDefs={columnDefs2}
            gridRef={gridRef}
            maxRowsVisible={6}
            columnFlex={1}
          />
        </>
      }
    />
  );
}

export default PartnersList;
