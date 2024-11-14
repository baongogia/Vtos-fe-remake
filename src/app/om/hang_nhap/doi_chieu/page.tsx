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
import { Form, Button, Radio } from "antd";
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
      status?: string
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
        const res = await getListContainerExport(searchFilter);
        setRowData(res.data.data);
        console.log(res.data.data);
      } catch (error: any) {
        toast.error(error.response.data || "Lỗi khi tải dữ liệu.");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    if (!shipKeyFromForm) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    fetchDataCus(searchTerm, shipKeyFromForm, values.oprCD, values.status);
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
        field: "Reconcile",
        headerName: t("reconcile"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      {
        field: "oprCD",
        headerName: t("oprCD"),
        editable: true,
      },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "cCangXD", headerName: t("cCangXD"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
        editable: false,
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
        editable: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: true,
      },
      {
        field: "cargoTypeCD",
        headerName: t("cargoTypeCD"),
        editable: true,
      },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      {
        field: "transistCD",
        headerName: t("transistCD"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "localSZPT", headerName: t("localSZPT"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "cCangXD", headerName: t("cCangXD"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      {
        field: "classMode.className",
        headerName: t("cntrClass"),
        editable: true,
      },
      { field: "cjModeCD", headerName: t("cjModeCD"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoTypeCD"), editable: true },
      { field: "isLocal", headerName: t("isLocal"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "transistCD", headerName: t("transistCD"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
              <Radio.Group
                style={{ display: "flex", gap: "12px", alignItems: "center" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <Radio value={1}>{t("all")}</Radio>
                  <Radio value={4}>{t("all")}</Radio>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Radio value={2}>{t("fit")}</Radio>
                  <Radio value={5}>Manifest</Radio>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Radio value={3}>{t("nofit")}</Radio>
                  <Radio value={6}>SBP</Radio>
                </div>
              </Radio.Group>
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
