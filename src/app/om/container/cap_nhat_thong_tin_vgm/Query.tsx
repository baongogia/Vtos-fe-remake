/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { dtoVermassInfoCommand } from "@/model/om/container/vermassInfoCommand";
import { getVermassInfo } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Radio,
} from "antd"; // Import Modal và InputNumber từ Ant Design
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { RadioChangeEvent } from "antd/lib";
import CRangePicker from "@/components/basicUI/CrangePicker";

const QueryVGMInfor: React.FC = () => {
  const t = useTranslations("QueryVGMInfor");  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [value, setValue] = useState();
  const [rowData, setRowData] = useState<dtoVermassInfoCommand[]>([]);
  const fetchDataCus = async (searchText = "") => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = searchText
        ? [{ key: "cntrNo", type: "ilike", value: searchText }]
        : [];
      const res = await getVermassInfo(searchFilter);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching customer data");
    }
  };

  // Cập nhật data mỗi khi thay đổi `searchTerm`
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const onChange = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "updatedAt", headerName: t("updateTime"), editable: false },
      { field: "cntrNo", headerName: t("containerNo"), editable: false },
      { field: "shipKey", headerName: t("shipKey"), editable: false },
      { field: "line", headerName: t("line"), editable: false },
      { field: "cntrClass", headerName: t("booking"), editable: false },
      { field: "country", headerName: t("country"), editable: false },
      { field: "city", headerName: t("city"), editable: false },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: false },
      { field: "refNo", headerName: t("referenceNum"), editable: false },
      { field: "companyName", headerName: t("companyName"), editable: false },
      { field: "address", headerName: t("address"), editable: false },
      { field: "workerName", headerName: t("workerName"), editable: false },
      { field: "weighDate", headerName: t("weightDate"), editable: false },
      { field: "weighMethod", headerName: t("weightMethod"), editable: false },
      { field: "remark", headerName: t("remarks"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="queryVGMInfor-container" style={{ width: "100%", height: "100%" }}>
      <div className="filter-container">
        <div style={{width: "31%"}}>
          <CRangePicker placeholder={[t("fromDate"), t("toDate")]} className="input-field" />
        </div>
        <div style={{width: "31%"}} >
          <Radio.Group onChange={onChange} value={value} className="radioGroup">
            <CRadio value={"updateTime"}>{t("updateTime")}</CRadio>
            <CRadio value={"weightDate"}>{t("weightDate")}</CRadio>
          </Radio.Group>
        </div>
        <div style={{width: "31%"}}>
          <CInputLabel label={t("ctnNum")} />
        </div>
        <div style={{width: "7%", display: "flex", justifyContent: "end"}}>
            <Button
              className="btn-query"
              type="default"
              style={{
                // padding: "18px",
                height: "36px",
                // marginRight: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
                opacity: "0.3 : 1",
              }}
            >
              <AiOutlineLoading3Quarters size={20} />{t("query")}
            </Button>
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <InputSearch placeholder={t("search")} onSearch={onSearch} />
      </div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={12}
      />
    </div>
  );
};

export default QueryVGMInfor;
