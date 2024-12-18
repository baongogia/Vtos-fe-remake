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
import CRangePicker from "@/components/basicUI/CrangePicker";
import { RadioChangeEvent } from "antd/lib";
import moment from "moment";

interface FormValues {
  searchTerm: string;
  filterDateRange?: string[];
  timeRadio?: string;
  cntrNo?: string;
}

const QueryVGMInfor: React.FC = () => {
  const t = useTranslations("QueryVGMInfor");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoVermassInfoCommand[]>([]);
  const [value, setValue] = useState<string | undefined>();
  const [cntrNo, setCntrNo] = useState<string>("");
  const [selectedFilter] = useState<string | undefined>();

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };

  const fetchDataCus = useCallback(
    async (
      searchTerm: string = "",
      filterDateRange: string[],
      timeRadio?: string,
      cntrNo?: string
    ) => {
      try {
        const res = await getVermassInfo();
        const allData = res.data.data.data;

        const filteredData = allData.filter((item: dtoVermassInfoCommand) => {
          const matchesSearchTerm = searchTerm
            ? item.cntrNo?.includes(searchTerm)
            : true;
          const matchesCntrNo = cntrNo ? item.cntrNo?.includes(cntrNo) : true;

          let matchesDateRange = true;
          if (filterDateRange.length === 2) {
            const dateField =
              timeRadio === "updatedAt"
                ? item.updatedAt
                : timeRadio === "weightDate"
                ? item.weighDate
                : null;

            matchesDateRange = dateField
              ? new Date(dateField) >= new Date(filterDateRange[0]) &&
                new Date(dateField) <= new Date(filterDateRange[1])
              : false;
          }

          let matchesTimeRadio = true;
          if (timeRadio === "updatedAt") {
            matchesTimeRadio = item.updatedAt !== null;
          } else if (timeRadio === "weightDate") {
            matchesTimeRadio = item.weighDate !== null;
          }

          return (
            matchesSearchTerm &&
            matchesCntrNo &&
            matchesDateRange &&
            matchesTimeRadio
          );
        });

        setRowData(filteredData);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [searchTerm, selectedFilter]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onContainerNumberChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setCntrNo(e.target.value); // Lấy giá trị từ event và cập nhật state
    },
    []
  );

  const onFinish = (values: FormValues) => {
    fetchDataCus(
      searchTerm,
      values.filterDateRange || [], // Default to an empty array if undefined
      values.timeRadio,
      values.cntrNo
    );
  };

  // const onDateChange = (dates: any) => {
  //   setFilterDateRange(dates ? dates.map((date: any) => date.format("DD/MM/YYYY")) : []);
  // };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "updatedAt",
        headerName: t("updateTime"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "cntrNo", headerName: t("containerNo"), editable: false },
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
      {
        field: "weighDate",
        headerName: t("weightDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "weighMethod", headerName: t("weightMethod"), editable: false },
      { field: "remark", headerName: t("remarks"), editable: false },
    ],
    [t]
  );

  if (!isClient) {
    return null;
  }

  return (
    <Form
      form={form}
      onFinish={onFinish}
      className="from-quey"
      layout="vertical"
    >
      <div
        className="queryVGMInfor-container"
        style={{ width: "100%", height: "100%" }}
      >
        <div className="filter-container">
          <div style={{ width: "31%" }}>
            <Form.Item name="filterDateRange">
              <CRangePicker
                placeholder={[t("fromDate"), t("toDate")]}
                className="input-field"
                // onChange={onDateChange}
              />
            </Form.Item>
          </div>
          <div style={{ width: "31%" }}>
            <Form.Item name="timeRadio">
              <Radio.Group
                onChange={onChangeRadio}
                value={value}
                className="radioGroup"
                defaultValue={null}
              >
                <CRadio value={"updatedAt"}>{t("updateTime")}</CRadio>
                <CRadio value={"weightDate"}>{t("weightDate")}</CRadio>
              </Radio.Group>
            </Form.Item>
          </div>
          <div style={{ width: "31%" }}>
            <Form.Item name="cntrNo">
              <CInputLabel
                label={t("ctnNum")}
                value={cntrNo}
                onChange={onContainerNumberChange}
              />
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
            >
              <AiOutlineLoading3Quarters size={20} />
              {t("query")}
            </Button>
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <InputSearch
            placeholder={t("search")}
            onSearch={onSearch}
            onPressEnter={() => form.submit()}
          />
        </div>
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={12}
        />
      </div>
    </Form>
  );
};

export default QueryVGMInfor;
