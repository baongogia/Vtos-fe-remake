/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerInOutDetail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "@/model/rp/dtoSumCont";
import dayjs from "dayjs";

function Detail({
  filter,
  onSubmit,
  activeTabKey,
  setFDate,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  setFDate: (date: string) => void;
  // setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("ExportingImportingListVessel");
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("containerNumber"),
        field: "container_no",
        editable: false,
      },
      {
        headerName: t("operator"),
        field: "operation_code",
        editable: false,
      },
      {
        headerName: t("size"),
        field: "local_size_type",
        editable: false,
      },
      { headerName: t("sizeIso"), field: "iso_size_type", editable: false },
      { headerName: t("fullEmpty"), field: "status", editable: false },
      {
        headerName: t("shipName"),
        field: "ship_name",
        editable: false,
      },
      {
        headerName: t("arrivalDate"), field: "berth_date",
        valueFormatter: (params) => {
                  const date = dayjs(params.value);
                  return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
                },
                editable: false,
      },
      { headerName: t("imVoy"), field: "im_voy", editable: false },
      { headerName: t("exVoy"), field: "ex_voy, editable: false"},
      { headerName: t("cargoType"), field: "cargoType", editable: false }, // chưa có
      { headerName: t("cargo"), field: "cmd_cd", editable: false },
      { headerName: t("temperature"), field: "temperature", editable: false },
      { headerName: t("class"), field: "class", editable: false },
      { headerName: t("unNo"), field: "unno", editable: false },
      { headerName: t("pod"), field: "pod", editable: false },
      { headerName: t("fpod"), field: "fpod", editable: false },
      { headerName: t("weight"), field: "cmd_weight", editable: false },
      { headerName: t("sealNumber"), field: "seal_no", editable: false },
      { headerName: t("sealNumber1"), field: "seal_no_1", editable: false },
      { headerName: t("sealNumber2"), field: "seal_no_2", editable: false },
      { headerName: t("yardPosition"), field: "yard_position", editable: false },
      { headerName: t("shipPosition"), field: "ship_position", editable: false },  
      { headerName: t("imYardDate"), field: "date_in", editable: false },
      { headerName: t("exYardDate"), field: "date_out", editable: false },
      { headerName: t("equipment"), field: "c_ma_loai_pt1", editable: false }, // thiếu  
      { headerName: t("truckTractor"), field: "c_ma_loai_pt2", editable: false },
      { headerName: t("inboundSolution"), field: "cj_mode_code", editable: false },
      { headerName: t("inboundDeliveryMethod"), field: "d_method_code", editable: false },
      { headerName: t("outboundSolution"), field: "cj_mode_out_code", editable: false },
      { headerName: t("outboundDeliveryMethod"), field: "d_method_out_code", editable: false },
      { headerName: t("owner"), field: "cus_code", editable: false },
      { headerName: t("blNo"), field: "bl_no", editable: false },
      { headerName: t("bookingNo"), field: "bookingNo", editable: false },
      { headerName: t("liquidationCustomDutiy"), field: "thanh_ly_hai_quan", editable: false },
      { headerName: t("domesticOrForeign"), field: "is_local", editable: false },
      { headerName: t("transferPort"), field: "transit_name", editable: false },
      { headerName: t("deliveryPort"), field: "terminal_cd", editable: false },
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.shipKey) {
      showWarning(t("pleaseSelectShip"));
      return;
    } else {
      try {
        const response = await getContainerInOutDetail(
          filter.direction,
          filter.shipKey,
          filter.operationCode,
          filter.cargoType,
          filter.cjModeCode,
          filter.dMethodOutCode,
          filter.cmStatus,
          filter.fe,
          filter.isoSt,
          filter.pod,
          filter.equipment,
        );
        const allData = response.data.data;
        setRowData(allData);
        setFullData(response.data.sumCont);
        setFDate(response.data.data[0].fDate);
        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        showError(error.response.data.message);
      }
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      <ContReport
        fullData={fullData}
        hiddenItems={["20r", "40r", "45r"]}
      />
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={15}
        columnFlex={0}
        gridRef={gridRef}
        showSearch={true}
      // inputSearchProps={{
      //   id: "filter-text-box",
      //   placeholder: t("search"),
      //   onInput: onFilterTextBoxChanged,
      // }}
      />
    </>
  );
}
export default Detail;
