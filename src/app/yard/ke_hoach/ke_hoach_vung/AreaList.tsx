import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";

export interface PriorityList {
    priority: boolean;
    seq: number;
    lineID: string;
    area: string;
    maxteu: string;
    capacity: string;
    remain: string;
  }

export interface AreaList {
  area: string;
  seq: number;
  maxteu: string;
  capacity: string;
}


export default function AreaList() {
    const t = useTranslations("RegionalPlan");
  const gridRef = useRef<AgGridReact>(null);

      const [priorityListData] = useState<PriorityList[]>(
          Array.from({ length: 10 }, (_, index) => ({
            priority: index % 2 === 0, // Ưu tiên là true cho các hàng chẵn
            seq: index + 1, // Thứ tự tăng dần
            lineID: `Line${index + 1}`, // ID của tuyến, ví dụ: Line1, Line2...
            area: `Area${index + 1}`, // Khu vực, ví dụ: Area1, Area2...
            maxteu: `${100 * (index + 1)} TEU`, // Sức chứa tối đa, ví dụ: 100 TEU, 200 TEU...
            capacity: `${50 * (index + 1)} TEU`, // Công suất hiện tại
            remain: `${(50 * (index + 1)) / 2} TEU`, // Số TEU còn lại
          }))
        );
      
        const [areaListData] = useState<AreaList[]>(
            Array.from({ length: 10 }, (_, index) => ({
              area: `Area${index + 1}`, // Tên khu vực
              seq: index + 1, // Thứ tự
              maxteu: `${100 * (index + 1)} TEU`, // Sức chứa tối đa
              capacity: `${50 * (index + 1)} TEU`, // Công suất hiện tại
            }))
          );
        
          const [columnDefsPriorityList] = useState<ColDef[]>([
            { field: "priority", headerName: t("priority"), editable: false },
            { field: "seq", headerName: t("seq"), editable: false },
            { field: "lineID", headerName: t("lineID"), editable: false },
            { field: "area", headerName: t("area"), editable: false },
            { field: "maxteu", headerName: t("maxteu"), editable: false },
            { field: "capacity", headerName: t("capacity"), editable: false },
            { field: "remain", headerName: t("remain"), editable: false },
          ]);

          const [columnDefsAreaList] = useState<ColDef[]>([
              { field: "area", headerName: t("area"), editable: false },
              { field: "seq", headerName: t("seq"), editable: false },
              { field: "maxteu", headerName: t("maxteu"), editable: false },
              { field: "capacity", headerName: t("capacity"), editable: false },
            ]);
          
    return (
        <>
            <div>
                  <AgGridComponent
                    rowData={priorityListData}
                    columnDefs={columnDefsPriorityList}
                    // onCellValueChanged={onCellValueChanged}
                    gridRef={gridRef}
                    maxRowsVisible={3}
                  columnFlex={0}
                  />
                <h4 className="title-t">{t("areaList")}</h4>
              <AgGridComponent
                rowData={areaListData}
                columnDefs={columnDefsAreaList}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={2}
                columnFlex={0}
              />
            </div>
        </>
    );
}
