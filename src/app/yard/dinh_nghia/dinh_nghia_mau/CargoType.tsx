"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React from "react";

export default function CargoType() {
  const t = useTranslations("ColorDefine");

  const columnDefs = [
    { headerName: "ID", field: "id", sortable: true, filter: true },
    {
      headerName: "BD_COLOR",
      field: "bd_color",
      cellStyle: (params: { value: string }) => ({
        backgroundColor: params.value,
        color: params.value,
      }),
    },
    {
      headerName: "FORE_COLOR",
      field: "fore_color",
      cellStyle: (params: { value: string }) => ({
        backgroundColor: params.value,
        color: params.value,
      }),
    },
    {
      headerName: "DESCRIPTION",
      field: "description",
      sortable: true,
      filter: true,
    },
  ];

  const rowData = [
    {
      id: "HAVI",
      bd_color: "#004d00",
      fore_color: "#000000",
      description: "NO",
    },
    {
      id: "HAVI",
      bd_color: "#004d00",
      fore_color: "#000000",
      description: "NO",
    },
    {
      id: "HAVI",
      bd_color: "#004d00",
      fore_color: "#000000",
      description: "NO",
    },
    {
      id: "HAVI",
      bd_color: "#781c40",
      fore_color: "#004d00",
      description: "NO",
    },
    {
      id: "HAVI",
      bd_color: "#144c63",
      fore_color: "#000000",
      description: "NO",
    },
    {
      id: "HAVI",
      bd_color: "#2b9ec4",
      fore_color: "#004d00",
      description: "NO",
    },
  ];

  return (
    <>
      <div style={{ float: "right" }}>
        <ActionButtons
          onAdd={() => console.log("Add")}
          onDelete={() => console.log("Delete")}
          onSave={() => console.log("Save")}
          rowSelected={0}
        />
      </div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={1}
        gridRef={React.createRef()}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          marginRight: 6,
        }}
        className=""
      >
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
            marginTop: 12,
          }}
          origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
        >
          {t("reset")}
        </Cbutton>
      </div>
    </>
  );
}
