/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { getGroupingCriteria } from "@/services/yard/api";
import "./style.scss";

type GroupingCriteriaItem = {
  gfName: string;
  priority?: number | null;
  chkMandatory: boolean;
  selected?: boolean;
};

type ApiItem = {
  priority: number | null;
  required: boolean;
};

export default function LocalExport() {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("GroupingCriteria");

  const [fullContData, setFullContData] = useState<GroupingCriteriaItem[]>([]);
  const [emptyContData, setEmptyContData] = useState<GroupingCriteriaItem[]>(
    []
  );

  useEffect(() => {
    const criteriaMapping: { [key: string]: string } = {
      SZ: "Container Size",
      HC_CHK: "Hi Cubic",
      PTNR_CODE: "Operator",
      POD: "POD",
      FPOD: "FPOD",
      TP: "Container Type",
      CARGO_TYPE: "Cargo Type",
      WGT_GRP: "Weight Group",
    };

    const fullCriteria = [
      "SZ",
      "HC_CHK",
      "PTNR_CODE",
      "POD",
      "FPOD",
      "TP",
      "CARGO_TYPE",
      "WGT_GRP",
    ];
    const emptyCriteria = ["SZ", "HC_CHK", "PTNR_CODE", "POD", "FPOD", "TP"];

    const fetchData = async (
      isFull: boolean,
      criteriaList: string[],
      setData: React.Dispatch<React.SetStateAction<GroupingCriteriaItem[]>>
    ) => {
      try {
        const res = await getGroupingCriteria(
          isFull,
          "localExport",
          criteriaList
        );
        const allData = res.data;

        const apiDataMap = new Map<string, ApiItem>(
          allData.map(
            (item: {
              gfName: string;
              priority?: number;
              chkMandatory: string;
            }) => [
              item.gfName,
              {
                priority: item.priority !== undefined ? item.priority : null,
                required: item.chkMandatory === "Y",
              },
            ]
          )
        );

        const transformedData = criteriaList.map((gfName) => {
          const apiItem = apiDataMap.get(gfName);
          return {
            gfName,
            name:
              criteriaMapping[gfName as keyof typeof criteriaMapping] || gfName,
            priority: apiItem?.priority ?? null,
            chkMandatory: apiItem?.required ?? false,
            selected: apiItem?.required ?? false,
          };
        });

        setData(transformedData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData(true, fullCriteria, setFullContData);
    fetchData(false, emptyCriteria, setEmptyContData);
  }, []);

  const handleCheckboxChange = (params: any) => {
    const updatedData = fullContData.map((item) => {
      if (item.gfName === params.data.gfName) {
        return { ...item, selected: !item.selected };
      }
      return item;
    });

    setFullContData(updatedData);

    setTimeout(() => {
      gridRef.current?.api.refreshCells({
        rowNodes: [params.node],
        columns: ["priority", "chkMandatory"],
        force: true,
      });
      gridRef.current?.api.redrawRows({ rowNodes: [params.node] });
    }, 0);
  };

  // Cấu hình cột
  const columnDefs = [
    {
      headerName: t("selected"),
      field: "selected",
      flex: 1,
      cellRendererFramework: (params: any) => (
        <div
          onMouseDown={() => handleCheckboxChange(params)}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer",
          }}
        >
          <input
            title="selected"
            type="checkbox"
            checked={params.data.selected}
            readOnly
          />
        </div>
      ),

      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: t("item"),
      field: "name",
      sortable: true,
      flex: 8,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "" },
    },
    {
      headerName: t("priority"),
      field: "priority",
      sortable: true,
      flex: 2,
      editable: false,
      cellStyle: (params: any) => ({
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: params.data.selected ? "white" : "#f0f0f0",
        cursor: params.data.selected ? "pointer" : "not-allowed",
      }),
    },
    {
      headerName: t("required"),
      field: "chkMandatory",
      flex: 2,
      editable: (params: any) => !!params.data.selected,
      cellStyle: (params: any) => ({
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: params.data.selected ? "white" : "#f0f0f0",
        cursor: params.data.selected ? "pointer" : "not-allowed",
      }),
    },
  ];

  const handleCellValueChanged = (event: any) => {
    const updatedRow = event.data;
    const updatedData = [...fullContData];

    if (event.colDef.field === "chkMandatory") {
      if (updatedRow.chkMandatory) {
        const currentPriorities = updatedData
          .map((item) => item.priority)
          .filter((priority) => priority !== null) as number[];

        const nextPriority =
          currentPriorities.length > 0 ? Math.max(...currentPriorities) + 1 : 1;

        updatedRow.priority = nextPriority;
      } else {
        updatedRow.priority = null;
      }

      setFullContData([...updatedData]);
    }

    console.log("Updated Row Data:", updatedRow);
  };
  return (
    <>
      <div style={{ display: "flex", gap: 12 }} className="">
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("loaded_container")}</div>
          <div style={{ paddingTop: 35 }}>
            <AgGridComponent
              gridRef={gridRef}
              rowData={fullContData}
              columnDefs={columnDefs}
              onCellValueChanged={handleCellValueChanged}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("empty_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              gridRef={gridRef}
              rowData={emptyContData}
              columnDefs={columnDefs}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          marginRight: 6,
          marginTop: 12,
        }}
        className=""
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
      </div>
    </>
  );
}
