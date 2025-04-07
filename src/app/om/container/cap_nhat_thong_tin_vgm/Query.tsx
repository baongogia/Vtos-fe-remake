/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { dtoVGMInforUpdate } from "@/model/om/container/vermassInfoCommand";
import { getVGMQuery } from "@/services/om/api";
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
import { Dayjs } from "dayjs";

interface FormValues {
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  updateTime: boolean;
  cntrNo: string;
}

const QueryVGMInfor: React.FC = () => {
  const t = useTranslations("QueryVGMInfor");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoVGMInforUpdate[]>([]);
  const [value, setValue] = useState<string | undefined>();

  const onChangeRadio = (e: RadioChangeEvent) => {
    const selectedValue = e.target.value === "true"; // Chuyển đổi giá trị thành boolean
    form.setFieldsValue({
      updateTime: selectedValue,
    });
    setValue(e.target.value);
  };
 
  const fetchDataCus = useCallback(
    async (
      fromDate: string,
      toDate: string,
      updateTime: boolean,
      cntrNo: string,
    ) => {
      try {
        const searchFilter: any = [];
        const res = await getVGMQuery(
          searchFilter,
          fromDate,
          toDate,
          updateTime,
          cntrNo,
          // ...queryParams
        );
        setRowData(res.data);

      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    const updateTime = form.getFieldValue("updateTime");
    // const cntrNo = form.getFieldValue("cntrNo");

    fetchDataCus(
      fromDate,
      toDate,
      updateTime,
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
      { field: "cntrClass", headerName: t("line"), editable: false },
      { field: "shipKey", headerName: t("booking"), editable: false },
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div
      className="queryVGMInfor-container"
      style={{ width: "100%", height: "100%" }}
    >
      <Form
        form={form}
        onFinish={onFinish}
        className="from-quey"
        layout="vertical"
      >
        <div className="filter-container">
          <div style={{ width: "31%" }}>
            <Form.Item name="filterDateRange" style={{ width: "100%" }}>
              <CRangePicker
                placeholder={[t("fromDate"), t("toDate")]}
                className="input-field"
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    // Lấy giá trị fromDate và toDate dưới dạng ISO string
                    const fromDate = dates[0].toISOString();
                    const toDate = dates[1].toISOString();
                    // Cập nhật lại giá trị form với ngày đã chuyển đổi
                    form.setFieldsValue({
                      fromDate,
                      toDate,
                    });
                  }
                }}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>
          <div style={{ width: "31%" }}>
            <Form.Item name="">
              <Radio.Group
                onChange={onChangeRadio}
                value={value}
                className="radioGroup"
                defaultValue="true"
              >
                <CRadio value="true">{t("updateTime")}</CRadio>
                <CRadio value="false">{t("weightDate")}</CRadio>
              </Radio.Group>
            </Form.Item>
          </div>
          <div style={{ width: "31%" }}>
            <Form.Item name="cntrNo">
              <CInputLabel
                label={t("ctnNum")}
              />
            </Form.Item>
          </div>
          <div style={{ width: "7%", display: "flex", justifyContent: "end" }}>
            <Button
              className="button-query"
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
      </Form>
      <div>
        <div style={{ marginBottom: "12px" }}>
          <InputSearch
            placeholder={t("search")}
            id="filter-text-box"
            onInput={onFilterTextBoxChanged}
          />
        </div>
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={12}
        />
      </div>
    </div>

  );
};

export default QueryVGMInfor;
