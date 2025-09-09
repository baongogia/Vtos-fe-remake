/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getMechanicalEquipment_Detail } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "./page";

function Detail({
  filter,
  onSubmit,
  activeTabKey,
  setFullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("MechanicalEquipmentDeatail");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullDataDetail, setFullDataDetail] = useState<any>({ sumCont: {} });

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getMechanicalEquipment_Detail(
          filter.timeCriteria,
          filter.fromDate,
          filter.toDate,
          filter.mechanicalType,
          filter.mechanicalValue,
          filter.shift,
          filter.cntrNo,
          filter.workerCode,
          filter.jobType || undefined,
          filter.containerClass,
          filter.shipKey
        );
        const allData = response.data.data;
        setRowData(allData);
        setFullData(response.data.sumCont);
        setFullDataDetail(response.data.sumCont);
        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data ??
          error?.message ??
          JSON.stringify(error);
        showError(msg);
      }
    }
  }, [filter, mes, t, setFullData]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "thietBi", headerName: t("Device"), editable: false }, // Thiết bị
      {
        field: "workerCode",
        headerName: t("teamofworkers"), //Tổ đội Công nhân
        editable: false,
      },
      {
        field: "fdate",
        headerName: t("plugDate"), //Ngày Hoàn Tất
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "shipProfile",
        headerName: t("shipVOY"), //Tàu/Chuyến (B52/0001)
        editable: false,
      },
      {
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerName: t("containerNo"), //Container
        editable: true,
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: true }, //Kích cở Iso
      { field: "cntrClass", headerName: t("cntrClass"), editable: false }, //Hướng
      {
        field: "fe",
        headerName: t("status"),
        editable: false,
        valueGetter: (params) => {
          console.log(params); // Kiểm tra giá trị của params
          const status = params.data.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
      },
      { field: "cYardJob", headerName: t("typeWork"), editable: false }, //Loại Công Việc
      { field: "note", headerName: t("note"), editable: true },
      { field: "modifiedBy", headerName: t("Staff"), editable: true }, //Nhân viên
      {
        field: "position",
        headerName: t("yardPosition"), //Vị trí
        editable: false,
        // valueGetter: (params: any) => {
        //   const { cBlock, cBay, cRow, cTier } = params.data;
        //   return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        // },
      },
    ],
    [t]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <div>
      {/* {" "} */}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={15}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: ("Tìm kiếm..."),
          onInput: onFilterTextBoxChanged,
        }}
      />
      <ContReport
        fullData={fullDataDetail}
        hiddenItems={["20r", "40r", "45r"]}
      />
    </div>
  );
};

export default Detail;
