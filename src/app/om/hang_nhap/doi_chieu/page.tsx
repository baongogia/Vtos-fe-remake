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

// Định nghĩa interface Reconcile
const Reconcile: React.FC = () => {
  const t = useTranslations("Reconcile");

  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [shipKey, setShipKey] = useState<string>("");
  const [selectedOperator, setSelectedOperator] = useState<string>("");

  // Fetch data
  const fetchDataCus = useCallback(
    async (searchText = "") => {
      try {
        const res = await getListContainerExport();
        const allData = res.data.data;

        // Filter data based on shipKey, searchTerm, and selectedOperator
        const filteredData = allData.filter((item: dtoMnfLd) => {
          const matchesShipKey = item.shipKey === shipKey;
          const matchesOperator =
            !selectedOperator || item.oprCD === selectedOperator;
          const matchesSearchTerm =
            !searchText || item.cntrNo?.toString().includes(searchText);

          return matchesShipKey && matchesOperator && matchesSearchTerm;
        });

        setRowData(filteredData);
      } catch (error: any) {
        toast.error(error.response.data || "Lỗi khi tải dữ liệu.");
      }
    },
    [shipKey, selectedOperator]
  );

  // Get shipkey from local storage
  useEffect(() => {
    const storedShipKey = localStorage.getItem("shipKey");
    if (storedShipKey) {
      setShipKey(storedShipKey);
    }
  }, []);

  useEffect(() => {
    const storedShipKey = localStorage.getItem("shipKey");
    if (storedShipKey) {
      setShipKey(storedShipKey);
    }
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const updatedShipKey = localStorage.getItem("shipKey");
      if (updatedShipKey !== shipKey) {
        setShipKey(updatedShipKey || "");
      }
    }, 1000);

    // Clear interval on component unmount
    return () => clearInterval(intervalId);
  }, [shipKey]);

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
            style={{ display: "flex", alignItems: "center" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 1 }}>
              <InputShip />
            </Form.Item>

            <div>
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
            </div>

            <Form.Item style={{ flexGrow: 1 }}>
              <CoperatorSelect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("operator")}`}
                onChange={(value) => setSelectedOperator(value)}
              />
            </Form.Item>

            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("full/empty")}`}
              />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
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
