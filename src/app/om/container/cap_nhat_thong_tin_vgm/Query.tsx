/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { dtoVermassInfoCommand } from "@/model/om/container/vermassInfoCommand";
import { getVermassInfo } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Radio } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { RadioChangeEvent } from "antd/lib";

const QueryVGMInfor: React.FC = () => {
  const t = useTranslations("QueryVGMInfor");
  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // Search term for container number
  const [filterDateRange, setFilterDateRange] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string | undefined>();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoVermassInfoCommand[]>([]);
  const [form] = Form.useForm();

  const fetchDataCus = async (
    searchText: string = "",
    dateRange: string[] = [],
    filterType: string = ""
  ) => {
    try {
      const searchFilter: any = [
        // Filter for `cntrNo` column (based on `ctnNum` input)
        ...(searchText ? [{ key: "cntrNo", type: "ilike", value: searchText }] : []),
  
        // Filter for `updatedAt` column based on `dateRange`
        ...(dateRange.length === 2 ? [{ key: "updatedAt", type: "between", value: dateRange }] : []),
  
        // Conditional filter for `updatedAt` or `weightDate` based on `filterType`
        ...(filterType === "updateTime"
          ? [{ key: "updatedAt", type: "notNull" }]
          : filterType === "weightDate"
          ? [{ key: "weightDate", type: "notNull" }]
          : []),
      ];
  
      // Fetch data with filters
      const res = await getVermassInfo(searchFilter);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  };

  

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onQuery = () => {
    fetchDataCus(searchTerm, filterDateRange, selectedFilter || "");
  };

  const onDateChange = (dates: any) => {
    if (dates) {
      setFilterDateRange(dates.map((date: any) => date.format("YYYY-MM-DD")));
    } else {
      setFilterDateRange([]);
    }
  };

  const onChange = (e: RadioChangeEvent) => {
    setSelectedFilter(e.target.value);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "updatedAt", headerName: t("updateTime"), filter: "agDateColumnFilter", editable: false },
      { field: "cntrNo", headerName: t("containerNo"), filter: "agTextColumnFilter", editable: false },
      { field: "shipKey", headerName: t("shipKey"), editable: false },
      { field: "masterRowguid", headerName: t("line"), editable: false },
      { field: "cntrClass", headerName: t("booking"), editable: false },
      { field: "country", headerName: t("country"), editable: false },
      { field: "city", headerName: t("city"), editable: false },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: false },
      { field: "refNo", headerName: t("referenceNum"), editable: false },
      { field: "companyName", headerName: t("companyName"), editable: false },
      { field: "address", headerName: t("address"), editable: false },
      { field: "workerName", headerName: t("workerName"), editable: false },
      { field: "weighDate", headerName: t("weightDate"), filter: "agDateColumnFilter", editable: false },
      { field: "weighMethod", headerName: t("weightMethod"), editable: false },
      { field: "remark", headerName: t("remarks"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    fetchDataCus(searchTerm, filterDateRange, selectedFilter || "");
  }, [searchTerm, filterDateRange, selectedFilter]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="queryVGMInfor-container" style={{ width: "100%", height: "100%" }}>
      <div className="filter-container">
        <div style={{ width: "31%" }}>
          <Form.Item name="dateRange">
            <CRangePicker placeholder={[t("fromDate"), t("toDate")]} className="input-field" onChange={onDateChange} />
          </Form.Item>
        </div>
        <div style={{ width: "31%" }}>
        <Form.Item name="updateTime">
          <Radio.Group onChange={onChange} value={selectedFilter} className="radioGroup">
            <CRadio value={"updateTime"}>{t("updateTime")}</CRadio>
            <CRadio value={"weightDate"}>{t("weightDate")}</CRadio>
          </Radio.Group>
          </Form.Item>
        </div>
        <div style={{ width: "31%" }}>
          {/* <CInputLabel label={t("ctnNum")} /> */}
          <Form.Item name="ctnNum" rules={[{ required: true, message: t("searchRequired") }]}>
            <CInputLabel label={t("ctnNum")} value="cntrNo" />
          </Form.Item>
        </div>
        <div style={{ width: "7%", display: "flex", justifyContent: "end" }}>
          <Button
            className="btn-query"
            htmlType="submit"
            style={{
              height: "36px",
              border: "1px solid #EFB008",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "white",
              color: "#EFB008",
              opacity: "1",
            }}
            onClick={() => {
              form
                .validateFields()
                .then(() => {
                  onQuery();
                })
                .catch((errorInfo) => {
                  console.log("Validation Failed:", errorInfo);
                });
            }}
          >
            <AiOutlineLoading3Quarters size={20} />
            {t("query")}
          </Button>
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <InputSearch placeholder={t("search")} onSearch={onSearch} />
      </div>
      <AgGridComponent rowData={rowData} columnDefs={columnDefs} gridRef={gridRef} maxRowsVisible={12} />
    </div>
  );
};

export default QueryVGMInfor;
