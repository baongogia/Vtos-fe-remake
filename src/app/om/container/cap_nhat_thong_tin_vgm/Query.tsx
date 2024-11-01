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
  Col,
  DatePicker,
  Row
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

const QueryVGMInfor: React.FC = () => {
  const t = useTranslations("QueryVGMInfor");
  const { RangePicker } = DatePicker;
  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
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
    <div style={{ width: "100%", height: "100%" }}>
      <Row
        gutter={12}
        style={{
          display: "flex",
          justifyContent: "end",
          marginBottom: "12px",
          marginLeft: "200px",
        }}
      >
        <Col className="gutter-row" span={6}>
          <RangePicker style={{ width: "100%", height: "36px" }} />
        </Col>
        <Col
          className="gutter-row"
          style={{
            paddingTop: "5px",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <CRadio>{t("timeTitle")}</CRadio>
          <CRadio>{t("weightDate")}</CRadio>
        </Col>
        <Col className="gutter-row" span={2}>
          <Button
            className="btn-query"
            type="default"
            style={{
              padding: "18px",
              marginRight: "12px",
              border: "1px solid #EFB008",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "white",
              color: "#EFB008",
              opacity: "0.3 : 1",
            }}
          >
            <AiOutlineLoading3Quarters size={20} /> Truy vấn
          </Button>
        </Col>
      </Row>

      <div style={{ marginBottom: "12px" }}>
        {/* <ActionButtons
            onAdd={addRow}
            onDelete={deleteRow}
            onSave={onSave}
            isAddDelete={true}
            isDeleteDelete={true}
          /> */}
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
