/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio, Col } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { toast } from "react-toastify";
import { getListContainerExport } from "@/services/om/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

// Định nghĩa interface Reconcile
interface FormValues {
  searchTerm: string;
  oprCD?: string;
  shipKeyFromForm?: string;
  status?: string;
}
const Reconcile: React.FC = () => {
  const t = useTranslations("Reconcile");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);

  // Fetch data
  const fetchDataCus = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      operatorCode?: string,
      status?: string,
      matchOption?: string,
      option?: string
    ) => {
      if (!shipKeyFromForm) {
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "shipCode", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (operatorCode)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Eq,
            value: operatorCode,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (matchOption)
          searchFilter.push({
            key: "matchOption",
            type: FilterOperationType.Eq,
            value: matchOption,
          });
        if (option)
          searchFilter.push({
            key: "option",
            type: FilterOperationType.Eq,
            value: option,
          });
        const res = await getListContainerExport(searchFilter);
        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response.data || "Lỗi khi tải dữ liệu.");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const matchOption = form.getFieldValue("matchOption");
    const option = form.getFieldValue("option");
    if (!shipKeyFromForm) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    fetchDataCus(
      searchTerm,
      shipKeyFromForm,
      values.oprCD,
      values.status,
      matchOption,
      option
    );
  };

  const handleSelectShip = (selectedShip: any) => {
    if (selectedShip && selectedShip.shipKey) {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    } else {
      toast.warning(mes("warning.selectShipFirst"));
    }
  };
  // Col
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hasCompared",
        headerName: t("reconcile"),
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      { field: "cntrNo", headerName: t("cntrNo") },
      {
        field: "oprCD",
        headerName: t("oprCD"),
      },
      { field: "localSZPT", headerName: t("localSZPT") },
      { field: "isoSZTP", headerName: t("isoSZTP") },
      { field: "status", headerName: t("status") },
      { field: "cmdWeight", headerName: t("cmdWeight") },
      { field: "cCangXD", headerName: t("cCangXD") },
      { field: "pod", headerName: t("pod") },
      { field: "fpod", headerName: t("fpod") },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
      },
      {
        field: "cargoTypeCD",
        headerName: t("cargoTypeCD"),
      },
      { field: "isLocal", headerName: t("isLocal") },
      { field: "class", headerName: t("class") },
      { field: "unno", headerName: t("unno") },
      { field: "temperature", headerName: t("temperature") },
      {
        field: "transistCD",
        headerName: t("transistCD"),
      },
      { field: "cntrNo", headerName: t("cntrNo") },
      { field: "oprCD", headerName: t("oprCD") },
      { field: "localSZPT", headerName: t("localSZPT") },
      { field: "isoSZTP", headerName: t("isoSZTP") },
      { field: "status", headerName: t("status") },
      { field: "cmdWeight", headerName: t("cmdWeight") },
      { field: "cCangXD", headerName: t("cCangXD") },
      { field: "pod", headerName: t("pod") },
      { field: "fpod", headerName: t("fpod") },
      {
        field: "classMode.className",
        headerName: t("cntrClass"),
      },
      { field: "cjModeCD", headerName: t("cjModeCD") },
      { field: "cargoTypeCD", headerName: t("cargoTypeCD") },
      { field: "isLocal", headerName: t("isLocal") },
      { field: "class", headerName: t("class") },
      { field: "unno", headerName: t("unno") },
      { field: "temperature", headerName: t("temperature") },
      { field: "transistCD", headerName: t("transistCD") },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Search
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            layout="inline"
            style={{ display: "flex", alignItems: "center" }}
          >
            {/* Choose Ship */}
            <Form.Item name="shipKey" style={{ flexGrow: 1 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>
            {/* Radio check box  */}
            <Form.Item
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "20px",
              }}
            >
              <Col span={24}>
                <Form.Item name="matchOption">
                  <Radio.Group>
                    <Radio value="all_match">{t("all")}</Radio>
                    <Radio value="matched">{t("fit")}</Radio>
                    <Radio value="unmatched">{t("nofit")}</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="option">
                  <Radio.Group>
                    <Radio value="all_list">{t("all")}</Radio>
                    <Radio value="spb">SBP</Radio>
                    <Radio style={{ marginLeft: 7 }} value="manifest">
                      Manifest
                    </Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Form.Item>

            <Form.Item name="oprCD" style={{ flexGrow: 1 }}>
              <CoperatorSelect
                isOpr
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("operator")}`}
              />
            </Form.Item>

            <Form.Item name="status" style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("full/empty")}`}
                options={[
                  { value: "F", label: "Full" },
                  { value: "E", label: "Empty" },
                ]}
              />
            </Form.Item>
            {/* Button */}
            <Button
              className="btn-query"
              type="default"
              htmlType="submit"
              style={{
                padding: "24px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => fetchDataCus(searchTerm)}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>

            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {t("checkall")}
            </Button>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                marginBottom: 12,
              }}
            >
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default Reconcile;
