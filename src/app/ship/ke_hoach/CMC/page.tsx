/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Button } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRadio from "@/components/basicUI/Cradio";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import ChooseShip from "@/components/modalChooseShip";
import { Ship } from "@/model/ship/ship-definition/ship";

// Định nghĩa interface CMC
export interface CMC {
  vBay: number;
  vRow: number;
  vTier: number;
  checkPrint: boolean;
  operationSequence: string;
  ctnNum: string;
  operator: string;
  status: string;
  loadingPort: string;
  destinationPort: string;
  weight: number;
  temperature: string;
  hazardCode: string;
  isoSize: string;
  ctnSEQ: string;
  deviceCode: string;
  bayTTNum: string;
  ttDevice: string;
  sealNo: number;
  workType: string;
  note: string;
}

const CMC: React.FC = () => {
  const t = useTranslations("CMC");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  // const [isSelected, setIsSelected] = useState(false); // Thêm state để kiểm tra đã chọn
  const [rowData] = useState<CMC[]>(
    Array.from({ length: 20 }, (_, index) => ({
      vBay: index + 1,
      vRow: index + 1,
      vTier: index + 1,
      checkPrint: false,
      operationSequence: `OpSeq ${index + 1}`,
      ctnNum: `CTN${index + 1}`,
      operator: `OP${String.fromCharCode(65 + index)}`,
      status: "Active",
      loadingPort: `Port ${String.fromCharCode(65 + index)}`,
      destinationPort: `Dest ${String.fromCharCode(65 + index)}`,
      weight: 1000 + index * 10,
      temperature: `Temp ${index + 1}°C`,
      hazardCode: `HZ${index + 1}`,
      isoSize: `ISO${100 + index}`,
      ctnSEQ: `SEQ${index + 1}`,
      deviceCode: `DEV${index + 1}`,
      bayTTNum: `BayTT${index + 1}`,
      ttDevice: `TT${index + 1}`,
      sealNo: 100 + index,
      workType: `WorkType ${String.fromCharCode(65 + index)}`,
      note: `Note ${index + 1}`,
    }))
  );

  const [activeSelects, setActiveSelects] = useState({
    import: false,
    export: false,
  });

  const handleSelectChange = (option: any) => {
    setActiveSelects({
      import: option === "import",
      export: option === "export",
    });
  };

  const [sizeChecks, setSizeChecks] = useState({
    size20: false,
    size40: false,
  });

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    setSizeChecks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const [fullEmptyChecks, setFullEmptyChecks] = useState({
    full: false,
    empty: false,
  });

  const handleFullEmptyChange = (key: keyof typeof fullEmptyChecks) => {
    setFullEmptyChecks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "vBay", headerName: "V-Bay", editable: true },
      { field: "vRow", headerName: "V-Row", editable: true },
      { field: "vTier", headerName: "V-Tier", editable: true },
      { field: "checkPrint", headerName: t("checkPrint"), editable: true },
      {
        field: "operationSequence",
        headerName: t("operationSequence"),
        editable: true,
      },
      { field: "ctnNum", headerName: t("ctnNum"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "hazardCode", headerName: t("hazardCode"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "ctnSEQ", headerName: t("ctnSEQ"), editable: true },
      { field: "deviceCode", headerName: t("deviceCode"), editable: true },
      { field: "bayTTNum", headerName: t("bayTTNum"), editable: true },
      { field: "ttDevice", headerName: t("ttDevice"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "workType", headerName: t("workType"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="filter-component">
            {/* Column 1 */}
            <div className="col1-filter">
              <div className="filter-with-title">
                <h3 className="title-filter">{t("direction")}</h3>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                    height: 32,
                  }}
                >
                  <CRadio
                    value={activeSelects.import}
                    checked={activeSelects.import}
                    onChange={() => handleSelectChange("import")}
                  >
                    {t("importCargo")}
                  </CRadio>
                  <CRadio
                    value={activeSelects.export}
                    checked={activeSelects.export}
                    onChange={() => handleSelectChange("export")}
                  >
                    {t("exportCargo")}
                  </CRadio>
                </div>
              </div>
              <CInputLabel label={t("ctnNum")} />
            </div>

            {/* Column 2 */}
            <div className="col2-filter">
              <Cselect label={`${t("print")}`} className="childSelect-field" />
              <Cselect label={`${t("crane")}`} className="childSelect-field" />
              <CRangePicker
                placeholder={[t("fromDate"), t("toDate")]}
                className="input-field"
              />
            </div>

            {/* Column 3 */}
            <div className="col2-filter">
              <CInputLabel label={`${t("workerTeam")}`} />
              <div style={{ display: "flex", gap: 12 }} className="">
                <Cselect
                  label={`${t("bay")}`}
                  style={{ width: 255 }}
                  className="childSelect-field"
                />
                <Cselect
                  label="OPR"
                  style={{ width: 255 }}
                  className="childSelect-field"
                />
              </div>
              <div style={{ display: "flex", gap: 12 }} className="">
                <Cselect
                  label="POD"
                  style={{ width: 255 }}
                  className="childSelect-field"
                />
                <Cselect
                  label="FPOD"
                  style={{ width: 255 }}
                  className="childSelect-field"
                />
              </div>
            </div>

            <div className="col1-filter">
              <div style={{ display: "flex", width: "100%" }}>
                <div style={{ height: 130 }} className="filter-with-title">
                  <h3 className="title-filter">{t("size")}</h3>
                  <div className="checkbox-filter">
                    <CcheckBox
                      checked={sizeChecks.size20}
                      onChange={() => handleSizeChange("size20")}
                    >
                      20
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size40}
                      onChange={() => handleSizeChange("size40")}
                    >
                      {`${"40'"}`}
                    </CcheckBox>
                  </div>
                </div>
                <div className="filter-with-title">
                  <h3 className="title-filter">{t("status")}</h3>
                  <div className="checkbox-filter">
                    <CcheckBox
                      checked={fullEmptyChecks.full}
                      onChange={() => handleFullEmptyChange("full")}
                    >
                      {t("full")}
                    </CcheckBox>
                    <CcheckBox
                      checked={fullEmptyChecks.empty}
                      onChange={() => handleFullEmptyChange("empty")}
                    >
                      {t("empty")}
                    </CcheckBox>
                  </div>
                </div>
              </div>
              <div>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "12px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    float: "right",
                    backgroundColor: "white",
                    color: "#EFB008",
                    marginRight: "14px",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>
            </div>
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder={t("search")} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default CMC;
