/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getAreaListDtl } from "@/services/yard/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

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
interface ShipDataProps {
  code: string;
}

const AreaList: React.FC<ShipDataProps> = ({ code }) => {
  const t = useTranslations("RegionalPlan");
  const gridRef = useRef<AgGridReact>(null);
  const [priorityListData, setPriorityListData] = useState<any[]>([]);
  const [areaListData, setAreaListData] = useState<any[]>([]);


   const fetchDataAreaListDtl = async (
    // code: string,
    ) => {
      try {
        const res = await getAreaListDtl( code );
        const allData = res.data.data; // Retrieve all data
        setPriorityListData(allData);
        setAreaListData(allData);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    };

    useEffect(() => {
        // if (code) {
          fetchDataAreaListDtl();
        // } 
      }, [code]);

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
    { field: "maxTeu", headerName: t("maxteu"), editable: false },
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
export default AreaList;
