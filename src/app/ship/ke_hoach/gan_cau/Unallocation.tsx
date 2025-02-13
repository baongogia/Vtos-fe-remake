"use client";
// import Cbutton from "@/clomponents/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Checkbox, GetProp } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./gancau.scss";

interface allocation {
  shiftNo: string;
}

function Unallocation() {
  const t = useTranslations("Unallocation");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<allocation[]>([
    {
      shiftNo: "KH1234",
    },
    {
      shiftNo: "KH4567",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
    {
      shiftNo: "KH7891",
    },
  ]);
  const onChange: GetProp<typeof Checkbox.Group, "onChange"> = (
    checkedValues
  ) => {
    console.log("checked = ", checkedValues);
  };
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "shiftNo",
        headerName: t("shiftNo"),
        editable: false,
      },
    ],
    [t]
  );
  useEffect(() => {
    setIsClient(true);
  }, []);
  if (!isClient) {
    return null;
  }
  return (
    <div
      style={{
        position: "relative",
      }}
    >
      {/* <Cbutton style={{ position: "absolute", top: "-62px", right: "0px" }}>
        {t("unAllocated")}
      </Cbutton> */}
      <Checkbox.Group
        className="unalo-check"
        style={{
          width: "100%",
          marginBottom: "12px",
          display: "flex",
          justifyContent: "center",
          gap: "200px",
        }}
        onChange={onChange}
      >
        <CcheckBox value="inbound">Inbound</CcheckBox>
        <CcheckBox value="outbound">Outbound</CcheckBox>
      </Checkbox.Group>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={5}
        columnFlex={1}
      />
    </div>
  );
}

export default Unallocation;
