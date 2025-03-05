/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import Cbutton from "@/components/basicUI/Cbutton";
import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import "./style.scss";
import { getGroupingCriteria, updateGroupFactor } from "@/services/yard/api";
import { toast } from "react-toastify";

type GroupingCriteriaItem = {
  gfName: string;
  priority?: number | null;
  chkMandatory: boolean;
};

type ApiItem = {
  priority: number | null;
  required: boolean;
};

export default function LocalImport() {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("GroupingCriteria");

  const [fullContData, setFullContData] = useState<GroupingCriteriaItem[]>([]);
  const [emptyContData, setEmptyContData] = useState<GroupingCriteriaItem[]>(
    []
  );
  const [selectedRows, setSelectedRows] = useState<{ [key: string]: boolean }>(
    {}
  );

  useEffect(() => {
    const criteriaMapping: { [key: string]: string } = {
      SZ: "Container Size",
      HC_CHK: "Hi Cubic",
      EQU_NO: "G/C No",
      EQU_SEQ: "G/C Seq",
      PTNR_CODE: "Operator",
      FDEST: "Final Destination",
      TP: "Container Type",
      CARGO_TYPE: "Cargo Type",
      DELV: "Sound Grade",
      BL_NO: "B/L",
      TRANS_TYPE: "Transport Type",
    };

    const fullCriteria = [
      "SZ",
      "HC_CHK",
      "EQU_NO",
      "EQU_SEQ",
      "PTNR_CODE",
      "FDEST",
      "TP",
      "CARGO_TYPE",
      "BL_NO",
      "TRANS_TYPE",
    ];
    const emptyCriteria = [
      "SZ",
      "HC_CHK",
      "EQU_NO",
      "EQU_SEQ",
      "PTNR_CODE",
      "FDEST",
      "TP",
      "CARGO_TYPE",
      "BL_NO",
      "DELV",
    ];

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
              priority: number;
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

  // Xử lý sự kiện thay đổi checkbox
  const handleCheckboxChange = (gfName: string) => {
    setSelectedRows((prev) => ({
      ...prev,
      [gfName]: !prev[gfName],
    }));

    // Cập nhật dữ liệu bảng để phản ánh trạng thái disable
    setFullContData((prevData) =>
      prevData.map((item) =>
        item.gfName === gfName
          ? {
              ...item,
              priority: !selectedRows[gfName] ? item.priority ?? 1 : null,
              chkMandatory: !selectedRows[gfName] ? true : false,
            }
          : item
      )
    );

    setTimeout(() => {
      gridRef.current?.api.refreshCells({
        force: true,
      });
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
            checked={params.data.selected || false}
            onChange={() => handleCheckboxChange(params)}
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
      editable: true,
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

  const handleCellValueChanged = async (event: any) => {
    const updatedRow = { ...event.data };
    const previousRow = event.oldValue;
    // When change
    const hasOtherChanges =
      event.colDef.field !== "selected" &&
      previousRow !== updatedRow[event.colDef.field];

    // Cập nhật giá trị priority
    if (event.colDef.field === "chkMandatory") {
      if (updatedRow.chkMandatory) {
        const currentPriorities = fullContData
          .map((item) => Number(item.priority))
          .filter((priority) => !isNaN(priority));

        const maxPriority = currentPriorities.length
          ? Math.max(...currentPriorities)
          : 0;

        updatedRow.priority = (maxPriority + 1).toString();
      } else {
        updatedRow.priority = "";
      }
    }
    setFullContData((prevData) =>
      prevData.map((item) =>
        item.gfName === updatedRow.gfName
          ? { ...item, priority: updatedRow.priority }
          : item
      )
    );
    // Update row
    if (hasOtherChanges) {
      try {
        const feValue = fullContData.some(
          (item) => item.gfName === updatedRow.gfName
        )
          ? "F"
          : "E";
        const payload = {
          ixCD: "3",
          fe: feValue,
          gfName: updatedRow.gfName,
          priority: updatedRow.priority.toString(),
          mandatory: updatedRow.chkMandatory,
          cyType: "C",
        };
        await updateGroupFactor([payload]);

        toast.success("Row updated successfully!");
      } catch (error: any) {
        toast.error(error.response?.data?.message);
      }
    }
  };
  return (
    <>
      <div style={{ display: "flex", gap: 12 }} className="">
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("loaded_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              rowData={fullContData}
              columnDefs={columnDefs}
              gridRef={gridRef}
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
              rowData={emptyContData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              onCellValueChanged={handleCellValueChanged}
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
