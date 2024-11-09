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
import { Form, Button } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getArea, getBlock, getCntrDetails } from "@/services/om/api";
import { toast } from "react-toastify";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { getCargoType, getCustomer, getTerminal } from "@/services/ca/api";
import { dtoBlock } from "@/model/om/block/block";
import { dtoArea } from "@/model/om/area/area";
import { dtoTerminals } from "@/model/ca/danh_muc_chung/terminals";
import { dtoCustomer } from "@/model/ca/danh_muc_chung/customer";
import { dtoCargoType } from "@/model/ca/hang_hoa/cargoType";

// export interface ContainerListQuery {
//   Masid: number;
//   stt: number;
//   status: string;
//   containerNumber: string;
//   operator: string;
//   size: string;
//   isoSize: string;
//   feType: string;
//   cargoWeight: number;
//   vgm: number;
//   weightGroup: string;
//   portOfLoading: string;
//   dischargePort: string;
//   destinationPort: string;
//   owner: string;
//   cargoType: string;
//   cargoDescription: string;
//   class: string;
//   unno: string;
//   temperature: number;
//   notes: string;
//   oogTop: number;
//   oogLeft: number;
//   oogRight: number;
//   oogBack: number;
//   oogFront: number;
//   paymentTerms: string;
//   unloadingInstructions: string;
// }

const ContainerListQuery: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ContainerListQuery");
  const [searchTerm, setSearchTerm] = useState("");
  const [terminals, setTerminals] = useState<dtoTerminals[]>([]);
  const [operators, setOperators] = useState<dtoCustomer[]>([]);
  const [cargoTypes, setCargoTypes] = useState<dtoCargoType[]>([]);
  const [blocks, setBlocks] = useState<dtoBlock[]>([]);
  const [areas, setAreas] = useState<dtoArea[]>([]);
  const [selectedLoadingPort, setSelectedLoadingPort] = useState<string | undefined>(undefined);
  const [selectedDischargePort, setSelectedDischargePort] = useState<string | undefined>(undefined);
  const [selectedDestinationPort, setSelectedDestinationPort] = useState<string | undefined>(undefined);
  const [selectedFEType, setSelectedFEType] = useState<string | undefined>(undefined);
  const [selectedBlock, setSelectedBlock] = useState<string | undefined>(undefined);
  const [selectedDomesticOrForeign, setSelectedDomesticOrForeign] = useState<string | undefined>(undefined);
  const [selectedArea, setSelectedArea] = useState<string | undefined>(undefined);
  const [selectedDirection, setSelectedDirection] = useState<string | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(undefined);
  const [selectedCargoType, setSelectedCargoType] = useState<string | undefined>(undefined);
  const [selectedOperator, setSelectedOperator] = useState<string | undefined>(undefined);

  const fetchDataCus = async (searchText = "") => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = searchText
        ? [{ key: "cntrNo", type: "ilike", value: searchText }]
        : [];
      const responseContainers = await getCntrDetails(searchFilter);
      const responseTerminals = await getTerminal();
      const responseOperators = await getCustomer();
      const responseCargoTypes = await getCargoType();
      const responseBlocks = await getBlock();
      const responseAreas = await getArea();

      // const { data: containersData } = responseContainers.data;
      const { data: terminalsData } = responseTerminals.data;
      const { data: operatorsData } = responseOperators.data;
      const { data: cargoTypesData } = responseCargoTypes.data;
      const { data: blocksData } = responseBlocks.data;
      const { data: areasData } = responseAreas.data;

      const formattedTerminals = terminalsData
      .map((terminal: any) => ({
        portCD: terminal.portCD,
        portName: terminal.portName,
      }));

      const formattedOperators = operatorsData
      .filter((opr: any) => (opr.CustomerID !== null && opr.isOpr === true))
      .map((opr: any) => ({
        cusID: opr.cusID,
        cusName: opr.cusName,
      }));

      const formattedCargoTypes = cargoTypesData
      .map((cargoType: any) => ({
        code: cargoType.code,
      }));
      
      const formattedBlocks = blocksData
      .map((block: any) => ({
        block: block.block,
      }));

      const formattedAreas = areasData
      .map((area: any) => ({
        area: area.area,
      }));

      setRowData(responseContainers.data.data);
      setTerminals(formattedTerminals);
      setOperators(formattedOperators);
      setCargoTypes(formattedCargoTypes);
      setBlocks(formattedBlocks);
      setAreas(formattedAreas);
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
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]); 

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const [sizeChecks, setSizeChecks] = useState({
    all: false,
    size20: false,
    size40: false,
    size45: false,
  });

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    dry: false,
    reffer: false,
    other: false,
  });

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    if (key === "all") {
      const allSelected = !sizeChecks.all;
      setSizeChecks({
        all: allSelected,
        size20: allSelected,
        size40: allSelected,
        size45: allSelected,
      });
    } else {
      const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
      newSizeChecks.all =
        newSizeChecks.size20 && newSizeChecks.size40 && newSizeChecks.size45;
      setSizeChecks(newSizeChecks);
    }
  };

  const handleCharacteristicsChange = (
    key: keyof typeof characteristicsChecks
  ) => {
    if (key === "all") {
      const allSelected = !characteristicsChecks.all;
      setCharacteristicsChecks({
        all: allSelected,
        dry: allSelected,
        reffer: allSelected,
        other: allSelected,
      });
    } else {
      const newCharacteristicsChecks = {
        ...characteristicsChecks,
        [key]: !characteristicsChecks[key],
      };
      newCharacteristicsChecks.all =
        newCharacteristicsChecks.dry &&
        newCharacteristicsChecks.reffer &&
        newCharacteristicsChecks.other;
      setCharacteristicsChecks(newCharacteristicsChecks);
    }
  };

  const getTerminalOptions = (data: any[]) => {
    return data.map((item) => ({
      value: item.portCD,
      label: item.portName,
    }));
  };

  const getFETypeOptions = () => {
    return [
      {
        value: 'full',
        label: 'FULL',
      },
      {
        value: 'empty',
        label: 'EMPTY',
      },
    ];
  };

  const getDomesticOrForeignOptions = () => {
    return [
      {
        value: 'domestic',
        label: 'Domestic',
      },
      {
        value: 'foreign',
        label: 'Foreign',
      },
    ];
  };
  
  const getOperatorOptions = (data: any[]) => {
    return data.map((item) => ({
      value: item.cusID,
      label: item.cusName,
    }));
  };

  const getCargoTypeOptions = (data: any[]) => {
    return data.map((item) => ({
      value: item.code,
      label: item.code,
    }));
  };

  const getBlockOptions = (data: any[]) => {
    return data.map((item) => ({
      value: item.block,
      label: item.block,
    }));
  };

  const getAreaOptions = (data: any[]) => {
    return data.map((item) => ({
      value: item.area,
      label: item.area,
    }));
  };

  const getDirectionOptions = () => {
    return [
      {
        value: 'import',
        label: 'Import',
      },
      {
        value: 'empty',
        label: 'Storage Empty',
      },
      {
        value: 'export',
        label: 'Export',
      },
      {
        value: 'imStorage',
        label: 'Import Storage',
      },
    ];
  };

  const getStatusOptions = () => {
    return [
      {
        value: 'baplieReserved',
        label: 'Baplie Reserved',
      },
      {
        value: 'stacking',
        label: 'Stacking',
      },
      {
        value: 'delivery',
        label: 'Delivery',
      },
      {
        value: 'incoming',
        label: 'Incoming',
      },
      {
        value: 'outgoing',
        label: 'Outgoing',
      },
      {
        value: 'remashalling',
        label: 'Remashalling',
      },
      {
        value: 'reserved',
        label: 'Reserved',
      },
    ];
  };

  const handleLoadingPortChange = (value: string) => {
    setSelectedLoadingPort(value);
  };
  const handleDischargePortChange = (value: string) => {
    setSelectedDischargePort(value);
  };
  const handleDestinationPortChange = (value: string) => {
    setSelectedDestinationPort(value);
  };
  const handleFETypeChange = (value: string) => {
    setSelectedFEType(value);
  };
  const handleBlockChange = (value: string) => {
    setSelectedBlock(value);
  };
  const handleDomesticOrForeignChange = (value: string) => {
    setSelectedDomesticOrForeign(value);
  };
  const handleAreaChange = (value: string) => {
    setSelectedArea(value);
  };
  const handleDirectionChange = (value: string) => {
    setSelectedDirection(value);
  };
  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);
  };
  const handleCargoTypeChange = (value: string) => {
    setSelectedCargoType(value);
  };
  const handleOperatorChange = (value: string) => {
    setSelectedOperator(value);
  };

  const columnDefs: ColDef[] = useMemo(() => [
      { field: "status", headerName: t("status"), editable: true },
      { field: "containerNumber", headerName: t("containerNumber"), editable: true, },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "weightGroup", headerName: t("weightGroup"), editable: true },
      { field: "portOfLoading", headerName: t("portOfLoading"), editable: true, },
      { field: "dischargePort", headerName: t("dischargePort"), editable: true, },
      { field: "destinationPort", headerName: t("destinationPort"), editable: true, },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargoDescription", headerName: t("cargoDescription"), editable: true, },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "paymentTerms", headerName: t("paymentTerms"), editable: true },
      { field: "unloadingInstructions", headerName: t("unloadingInstructions"), editable: true, },
    ],
    [t] 
  );

  useEffect(() => {
    setIsClient(true); 
  }, []);


  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between", 
                gap: "12px", 
              }}
              layout="inline"
            >
              <div
                style={{
                  flexGrow: 0.4,
                }}
                className=""
              >
                {/* Choose vessel */}
                <Form.Item style={{ width: "100%" }}>
                  <InputShip />
                </Form.Item>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("All")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("Dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("Reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("Other")}
                      </CcheckBox>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <CcheckBox
                      checked={sizeChecks.all}
                      onChange={() => handleSizeChange("all")}
                    >
                      {t("All")}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size20}
                      onChange={() => handleSizeChange("size20")}
                    >
                      {"20'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size40}
                      onChange={() => handleSizeChange("size40")}
                    >
                      {"40'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size45}
                      onChange={() => handleSizeChange("size45")}
                    >
                      {"45'"}
                    </CcheckBox>
                  </div>
                </div>
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect
                    placeholder={`${t("portOfLoading")}`}
                    options={getTerminalOptions(terminals)}
                    value={selectedLoadingPort}
                    onChange={handleLoadingPortChange}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect
                    placeholder={`${t("dischargePort")}`}
                    options={getTerminalOptions(terminals)}
                    value={selectedDischargePort}
                    onChange={handleDischargePortChange}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect
                    placeholder={`${t("destinationPort")}`}
                    options={getTerminalOptions(terminals)}
                    value={selectedDestinationPort}
                    onChange={handleDestinationPortChange}
                  />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item>
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("operator")}`}
                      options={getOperatorOptions(operators)}
                      value={selectedOperator}
                      onChange={handleOperatorChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("feType")}`}
                      options={getFETypeOptions()}
                      value={selectedFEType}
                      onChange={handleFETypeChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("enterblock")}`}
                      options={getBlockOptions(blocks)}
                      value={selectedBlock}
                      onChange={handleBlockChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("domesticOrForeign")}`}
                      options={getDomesticOrForeignOptions()}
                      value={selectedDomesticOrForeign}
                      onChange={handleDomesticOrForeignChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("Region")}`}
                      options={getAreaOptions(areas)}
                      value={selectedArea}
                      onChange={handleAreaChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("enterdirection")}`}
                      options={getDirectionOptions()}
                      value={selectedDirection}
                      onChange={handleDirectionChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("status")}`}
                      options={getStatusOptions()}
                      value={selectedStatus}
                      onChange={handleStatusChange}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Cselect
                      placeholder={`${t("cargoType")}`}
                      options={getCargoTypeOptions(cargoTypes)}
                      value={selectedCargoType}
                      onChange={handleCargoTypeChange}
                    />
                  </Form.Item>
                </div>
              </div>
            </Form>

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
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch}/>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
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

export default ContainerListQuery;
