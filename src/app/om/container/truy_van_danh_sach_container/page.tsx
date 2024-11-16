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
import CcheckBox from "@/components/basicUI/CcheckBox";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCntrDetails } from "@/services/om/api";
import { toast } from "react-toastify";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/TerminalSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import moment from "moment";

interface FormValues {
  searchTerm: string;
  pod?: string;
  portCD?: string;
  fPod?: string;
  cntrNo?: string;
  eirNo?: string;
  oprCD?: string;
  feType?: string;
  cBlock?: string;
  blNo?: string;
  isLocal?: string;
  cArea?: string;
  classMode?: string;
  className?: string;
  bookingNo?: string;
  cargoTypeCD?: string;
  stateMode?: string;
  stateName?: string;
  localSZPT?: string;
  // selectedSizes?: string[];
  // selectedISO?: string[];
}

const ContainerListQuery: React.FC = () => {
  const t = useTranslations("ContainerListQuery");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [shipKey, setShipKey] = useState<string>("");
  // const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  // const [selectedISO, setSelectedISO] = useState<string[]>([]);


  const fetchDataCus = useCallback(
    async (
      searchTerm: string = "",
      pod?: string,
      portCD?: string,
      fPod?: string,
      cntrNo?: string,
      eirNo?: string,
      oprCD?: string,
      feType?: string,
      cBlock?: string,
      blNo?: string,
      isLocal?: string,
      cArea?: string,
      classMode?: string,
      className?: string,
      bookingNo?: string,
      cargoTypeCD?: string,
      stateMode?: string,
      stateName?: string,
      // selectedSizes: string[] = [],
      // selectedISO: string[] = []
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }

      try {
        // Tạo bộ lọc tìm kiếm dựa trên từ khóa
        const searchFilter: any = searchTerm
          ? [{ key: "cntrNo", type: "ilike", value: searchTerm }]
          : [];
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (portCD)
          searchFilter.push({
            key: "portCD",
            type: FilterOperationType.IContains,
            value: portCD,
          });
        if (fPod)
          searchFilter.push({
            key: "fPod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (eirNo)
          searchFilter.push({
            key: "eirNo",
            type: FilterOperationType.IContains,
            value: eirNo,
          });
        if (feType)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: feType,
          });
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          });
        if (blNo)
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        if (isLocal)
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.IContains,
            value: cArea,
          });
        if (classMode)
          searchFilter.push({
            key: "classMode.classCode",
            type: FilterOperationType.IContains, // Dựa vào code
            value: classMode,
          });
        if (className)
          searchFilter.push({
            key: "classMode.className",
            type: FilterOperationType.IContains, // Dựa vào tên lớp
            value: className,
          });
        if (bookingNo)
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.IContains,
            value: bookingNo,
          });
        if (stateMode)
          searchFilter.push({
            key: "stateMode.stateCode",
            type: FilterOperationType.IContains, // Dựa vào mã trạng thái
            value: stateMode,
          });
        if (stateName)
          searchFilter.push({
            key: "stateMode.stateName",
            type: FilterOperationType.IContains, // Dựa vào mã trạng thái
            value: stateName,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        // if (selectedSizes.length > 0) {
        //   searchFilter.push({
        //     key: "localSZPT",
        //     type: FilterOperationType.IContains,
        //     value: selectedSizes.map((size) => size.padStart(2, "0")), // Lọc 2 ký tự đầu
        //   });
        // }

        // if (selectedISO.length > 0) {
        //   searchFilter.push({
        //     key: "isoSZTP",
        //     type: FilterOperationType.In,
        //     value: selectedISO, // Lọc ký tự thứ 3
        //   });
        // }


        const responseContainers = await getCntrDetails(searchFilter);
        setRowData(responseContainers.data.data);


      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching customer data");
      }
    },
    [shipKey, mes]
  );

  const onFinish = (values: FormValues) => {
    console.log("value", values.localSZPT);
  //   console.log("Selected Sizes:", values.selectedSizes); //localSZPT
  // console.log("Selected ISO:", values.selectedISO);
    fetchDataCus(searchTerm, values.pod, values.portCD, values.fPod, values.cntrNo, values.eirNo, values.oprCD, values.feType, values.cBlock, values.blNo, values.isLocal, values.cArea, values.classMode, values.className, values.bookingNo, values.cargoTypeCD, values.stateMode, values.stateName);
  };

  // Get shipkey from local storage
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

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const [sizeChecks, setSizeChecks] = useState({
    all: false,
    20: false,
    40: false,
    45: false,
  });

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    G: false,
    R: false,
    O: false,
  });

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    if (key === "all") {
      const allSelected = !sizeChecks.all;
      setSizeChecks({
        all: allSelected,
        20: allSelected,
        40: allSelected,
        45: allSelected,
      });
    } else {
      const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
      newSizeChecks.all =
        newSizeChecks[20] && newSizeChecks[40] && newSizeChecks[45];
      setSizeChecks(newSizeChecks);
    }
  };

  // const handleSizeChange = (key: keyof typeof sizeChecks) => {
  //   if (key === "all") {
  //     const allSelected = !sizeChecks.all;
  //     setSizeChecks({
  //       all: allSelected,
  //       20: allSelected,
  //       40: allSelected,
  //       45: allSelected,
  //     });

  //     // Nếu chọn "All", lọc tất cả các kích cỡ
  //     setSelectedSizes(allSelected ? ["20", "40", "45"] : []);
  //   } else {
  //     const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
  //     newSizeChecks.all =
  //       newSizeChecks[20] && newSizeChecks[40] && newSizeChecks[45];

  //     setSizeChecks(newSizeChecks);

  //     // Cập nhật selectedSizes theo các kích cỡ đã chọn
  //     const newSelectedSizes = Object.keys(newSizeChecks)
  //       .filter((size) => size !== "all" && newSizeChecks[size as keyof typeof sizeChecks])
  //       .map((size) => size.toString());

  //     setSelectedSizes(newSelectedSizes);
  //   }
  // };


  const handleCharacteristicsChange = (
    key: keyof typeof characteristicsChecks
  ) => {
    if (key === "all") {
      const allSelected = !characteristicsChecks.all;
      setCharacteristicsChecks({
        all: allSelected,
        G: allSelected,
        R: allSelected,
        O: allSelected,
      });
    } else {
      const newCharacteristicsChecks = {
        ...characteristicsChecks,
        [key]: !characteristicsChecks[key],
      };
      newCharacteristicsChecks.all =
        newCharacteristicsChecks.G &&
        newCharacteristicsChecks.R &&
        newCharacteristicsChecks.O;
      setCharacteristicsChecks(newCharacteristicsChecks);
    }
  };

  // const handleCharacteristicsChange = (key: keyof typeof characteristicsChecks) => {
  //   console.log({key})
  //   if (key === "all") {
  //     const allSelected = !characteristicsChecks.all;
  //     setCharacteristicsChecks({
  //       all: allSelected,
  //       G: allSelected,
  //       R: allSelected,
  //       O: allSelected,
  //     });

  //     // Nếu chọn "All", lọc tất cả các đặc tính
  //     setSelectedISO(allSelected ? ["G", "R", "O"] : []);
  //   } else {
  //     const newCharacteristicsChecks = {
  //       ...characteristicsChecks,
  //       [key]: !characteristicsChecks[key],
  //     };
  //     newCharacteristicsChecks.all =
  //       newCharacteristicsChecks.G &&
  //       newCharacteristicsChecks.R &&
  //       newCharacteristicsChecks.O;

  //     setCharacteristicsChecks(newCharacteristicsChecks);

  //     // Cập nhật selectedISO theo các đặc tính đã chọn
  //     const newSelectedISO = Object.entries(newCharacteristicsChecks)
  //       .filter(([characteristic, isChecked]) => characteristic !== "all" && isChecked)
  //       .map(([characteristic]) =>
  //         characteristic === "G"
  //           ? "G"
  //           : characteristic === "reffer"
  //             ? "R"
  //             : "O"
  //       );

  //     setSelectedISO(newSelectedISO);
  //   }
  // };



  const columnDefs: ColDef[] = useMemo(() => [
    { field: "shipCD", headerName: t("shipCode"), editable: false, },
    { field: "shipYear", headerName: t("shipYear"), editable: false },
    { field: "shipVoy", headerName: t("shipVoy"), editable: false },
    // { field: "shipYear", headerName: t("shipYear"), editable: false },
    { field: "cntrNo", headerName: t("containerNumber"), editable: false },
    { field: "oprCD", headerName: t("operator"), editable: false, },
    { field: "classMode.className", headerName: t("class"), editable: false },
    { field: "status", headerName: t("feType"), editable: false },
    { field: "localSZPT", headerName: t("size"), editable: false },
    { field: "isoSZTP", headerName: t("isoSize"), editable: false },
    { field: "stateMode.stateName", headerName: t("status"), editable: false },
    { field: "cBlock", headerName: "Block", editable: false },
    { field: "cBay", headerName: "Bay", editable: false },
    { field: "cRow", headerName: "Row", editable: false },
    { field: "cTier", headerName: "Tier", editable: false },
    { field: "cArea", headerName: t("Region"), editable: false },
    { field: "pod", headerName: t("portOfLoading"), editable: false, },
    { field: "portCD", headerName: t("dischargePort"), editable: false, },
    { field: "fPod", headerName: t("destinationPort"), editable: false, },
    {
      field: "dateIn", headerName: t("enteredYardDate"), editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "dateOut", headerName: t("exitedYardDate"), editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "cWeight", headerName: t("shellWeight"), editable: false },
    { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
    { field: "cargoTypeCD", headerName: t("cargoType"), editable: false, },
    { field: "dgCD", headerName: t("dangerousCD"), editable: false },
    { field: "customer.cusName", headerName: t("owner"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "blNo", headerName: t("billLandingNum"), editable: false },
    { field: "cmdCD", headerName: t("cargo"), editable: false },
    { field: "sealNo", headerName: t("sealNum"), editable: false },
    { field: "sealNo1", headerName: t("sealNum1"), editable: false },
    { field: "eirNo", headerName: t("commandNo"), editable: false },
    { field: "isLocal", headerName: t("domesticOrForeign"), editable: false, },
    { field: "cjModeCD", headerName: t("solution"), editable: false },
    { field: "dMethodCD", headerName: t("method"), editable: false },
    { field: "cjModeOutCD", headerName: t("exportSolution"), editable: false },
    { field: "dMethodOutCD", headerName: t("exportMethod"), editable: false },
    { field: "cTLHQ", headerName: "TLHQ", editable: false },
    { field: "cXBay", headerName: t("shipBay"), editable: false },
    { field: "cXRow", headerName: t("shipRow"), editable: false },
    { field: "cXTier", headerName: t("shipTier"), editable: false },
    { field: "note", headerName: t("notes"), editable: false },
    { field: "specialWarnMsg", headerName: t("internalNote"), editable: false },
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
              form={form}
              onFinish={onFinish}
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
                <Form.Item name="shipCD" style={{ width: "100%" }}>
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
                      <Form.Item name="isoSZTP">
                        <CcheckBox
                          checked={characteristicsChecks.all}
                          onChange={() => handleCharacteristicsChange("all")}
                        >
                          {t("All")}
                        </CcheckBox>
                      </Form.Item>
                      <Form.Item name="isoSZTP">
                        <CcheckBox
                          checked={characteristicsChecks.G}
                          onChange={() => handleCharacteristicsChange("G")} // G
                        >
                          {t("Dry")}
                        </CcheckBox>
                      </Form.Item>
                      <Form.Item name="isoSZTP">
                        <CcheckBox
                          checked={characteristicsChecks.R}
                          onChange={() => handleCharacteristicsChange("R")} //R
                        >
                          {t("Reffer")}
                        </CcheckBox>
                      </Form.Item>
                      <Form.Item name="isoSZTP">
                        <CcheckBox
                          checked={characteristicsChecks.O}
                          onChange={() => handleCharacteristicsChange("O")} // || (G && R)
                        >
                          {t("Other")}
                        </CcheckBox>
                      </Form.Item>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Form.Item name="localSZPT">
                      <CcheckBox
                        checked={sizeChecks.all}
                        onChange={() => handleSizeChange("all")}
                      >
                        {t("All")}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="isoSZTP">
                      <CcheckBox
                        checked={sizeChecks[20]}
                        // onChange={() => handleSizeChange(20)}
                      >
                        {"20'"}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="isoSZTP">
                      <CcheckBox
                        checked={sizeChecks[40]}
                        onChange={() => handleSizeChange(40)}
                      >
                        {"40'"}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="isoSZTP">
                      <CcheckBox
                        checked={sizeChecks[45]}
                        onChange={() => handleSizeChange(45)}
                      >
                        {"45'"}
                      </CcheckBox>
                    </Form.Item>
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
                <Form.Item style={{ width: "100%" }} name="pod">
                  <CPortSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("portOfLoading")}`}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }} name="portCD">
                  <CPortSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("dischargePort")}`}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }} name="fPod">
                  <CPortSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("destinationPort")}`}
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
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item name="eirNo">
                    <CInputLabel label={`${t("command")}`} />
                  </Form.Item>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("operator")}`}
                    />
                  </Form.Item>
                  <Form.Item name="status">
                    <CFESelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("feType")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("enterblock")}`}
                    />
                  </Form.Item>
                  <Form.Item name="blNo">
                    <CInputLabel label={`${t("billLandingNum")}`} />
                  </Form.Item>
                  <Form.Item name="isLocal">
                    <CLFSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("domesticOrForeign")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("Region")}`}
                    />
                  </Form.Item>
                  <Form.Item name="classMode">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("enterdirection")}`}
                    />
                  </Form.Item>
                  <Form.Item name="bookingNo">
                    <CInputLabel label={`${t("bookingNo")}`} />
                  </Form.Item>
                  <Form.Item name="stateMode">
                    <CStateModeSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("status")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cargoTypeCD">
                    <CcargoTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("cargoType")}`}
                    />
                  </Form.Item>
                </div>
              </div>


              <Button
                className="btn-query"
                htmlType="submit"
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
                onClick={() => fetchDataCus(searchTerm)}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Form>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
