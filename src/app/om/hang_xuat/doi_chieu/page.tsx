/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SearchContainer from "@/components/SearchContainer";
// import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import InputSearch from "@/components/basicUI/InputSearch";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { reconcileExport } from "@/services/om/api";
import { getMethodTable, getModeTable } from "@/services/selectTableApi";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Divider, Form, message, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoIosSave } from "react-icons/io";
import { toast } from "react-toastify";

interface FormValues {
  shipKey?: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
  matchOption?: string;
  listOption?: string;
}

const OMReconcile: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("OMReconcile");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  // const [rowSelected, setRowSelected] = useState<number>(0);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [value, setValue] = useState();
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };

  const fetchAllOptions = useCallback(async () => {
    try {
      const mode = await getModeTable();
      const modes = mode.data.data.map((item: any) => ({
        label: item.cjModeName, // Hiển thị tên
        value: item.cjModeCD, // Lưu mã
      }));
      const enhancedModes = [{ value: null, lable: "" }, ...modes];
      setModeOptions(enhancedModes);

      const method = await getMethodTable();
      const methods = method.data.data.map((item: any) => ({
        label: item.mapaName, // Hiển thị tên
        value: item.mapaCode, // Lưu mã
      }));
      const enhancedMethods = [{ value: null, lable: "" }, ...methods];
      setMethodOptions(enhancedMethods);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchDataCus = useCallback(
    async (
      shipKey?: string,
      opr?: string,
      status?: string,
      cntrNo?: string[],
      matchOptions?: string,
      listOption?: string
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      if (!opr) {
        toast.warning(mes("warning.selectOpr"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }
        if (matchOptions) {
          searchFilter.push({
            key: "matchOptions",
            type: FilterOperationType.EqNull,
            value: matchOptions,
          });
        }
        if (listOption) {
          searchFilter.push({
            key: "listOption",
            type: FilterOperationType.EqNull,
            value: listOption,
          });
        }
        const res = await reconcileExport(shipKey, opr, searchFilter);
        const allData = res.data.data;
        setRowData(allData);
        console.log("All Data:", allData);
        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Failed to fetch data");
      }
    },
    [mes]
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const oprFromForm = form.getFieldValue("oprCD");
    fetchDataCus(
      shipKeyFromForm,
      oprFromForm,
      values.status,
      cntrNo,
      values.matchOption,
      values.listOption
    );
    fetchAllOptions();
  };

  // const onSelectionChanged = useCallback(() => {
  //   // Cập nhật số lượng dòng được chọn
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();
  //   setRowSelected(selectedNodes ? selectedNodes.length : 0);
  // }, []);

  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };

  const handleCheckAll = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setSelected(true);
      });
      // setRowSelected(gridRef.current.api.getSelectedNodes().length);
      message.success(t("allChecked"));
    }
  }, [t]);

  const handleCheckAllVGM = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setDataValue("mVGM", true);
      });
      message.success(t("allVGMsChecked"));
    }
  }, [t]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cboMCntrClass", headerName: t("direction"), editable: false },
      {
        field: "mCJModeCD",
        headerName: t("planCode"),
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "mDMethodCD",
        headerName: t("gnMethod"),
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "mCARGOType", headerName: t("cargoType"), editable: false },
      {
        field: "mIsLocal",
        headerName: t("domesticOrForeign"),
        editable: false,
      },
      { field: "mCLASS", headerName: t("class"), editable: false },
      { field: "mUNNO", headerName: t("unno"), editable: false },
      { field: "mTemperature", headerName: t("temperature"), editable: false },
      {
        field: "mTerminalCD",
        headerName: t("deliveryPort"),
        editable: false,
      },
      { field: "mTransist", headerName: t("transitPort"), editable: false },
      {
        field: "mCntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "mShipID", headerName: t("vesselCode"), editable: false },
      { field: "mShipYear", headerName: t("year"), editable: false },
      { field: "mCJModeCD", headerName: t("voyage"), editable: false },

      { field: "mOprID", headerName: t("operator"), editable: false },
      { field: "mLocalSZPT", headerName: t("size"), editable: false },
      { field: "mISOSZTP", headerName: t("isoSize"), editable: false },
      {
        field: "mStatus",
        headerName: t("containerStatus"),
        editable: false,
      },
      { field: "mCMDWeight", headerName: t("cargoWeight"), editable: false },
      { field: "mVGM", headerName: t("vgm"), editable: false },
      {
        field: "mcCangXD",
        headerName: t("portOfLoading"),
        editable: false,
      },
      {
        field: "mPOD",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "mFPOD",
        headerName: t("destinationPort"),
        editable: false,
      },
      // Part 2
      { field: "cboCCntrClass", headerName: t("direction"), editable: false },
      { field: "cCJModeCD", headerName: t("planCode"), editable: false },
      { field: "cboMCJModeCD", headerName: t("gnMethod"), editable: false },
      { field: "cCARGOType", headerName: t("cargoType"), editable: false },
      {
        field: "cIsLocal",
        headerName: t("domesticOrForeign"),
        editable: false,
      },
      { field: "cCLASS", headerName: t("class"), editable: false },
      { field: "cUNNO", headerName: t("unno"), editable: false },
      { field: "cTemperature", headerName: t("temperature"), editable: false },
      { field: "cTerminalCD", headerName: t("deliveryPort"), editable: false },
      { field: "cTransist", headerName: t("transitPort"), editable: false },
      {
        field: "cStatus",
        headerName: t("containerStatus"),
        editable: false,
      },
      {
        field: "ccTLHQ",
        headerName: t("customsDeclaration"),
        editable: false,
      },
      { field: "cSealNo", headerName: t("sealNumber"), editable: false },
      {
        field: "cBooking",
        headerName: t("bookingNumber"),
        editable: false,
      },
    ],
    [t]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Modal */}
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
              form={form}
              onFinish={onFinish}
            >
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={8}>
                  <Form.Item style={{ margin: 0 }} name="oprCD">
                    <CoperatorSelect
                      isOpr={true}
                      label={t("kt")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={8}>
                  <Form.Item style={{ margin: 0 }} name="status">
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("full/empty")}`}
                      options={[
                        { label: "*", value: null },
                        { label: "Full", value: "F" },
                        { label: "Empty", value: "E" },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>
              {/* Check box */}

              <Row gutter={12}>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="matchOption" style={{ margin: 0 }}>
                    <Radio.Group
                      onChange={onChangeRadio}
                      value={value}
                      className="rows-gap"
                      defaultValue={"allMatch"}
                    >
                      <Radio value={"allMatch"}>{t("all")}</Radio>
                      <Radio value={"matched"}>{t("fit")}</Radio>
                      <Radio value={"unmatched"}>{t("nofit")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col span={1}>
                  <Divider type="vertical" style={{ height: 24, margin: 0 }} />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Form.Item name="listOption" style={{ margin: 0 }}>
                    <Radio.Group
                      onChange={onChangeRadio}
                      value={value}
                      className="rows-gap"
                      defaultValue={"allList"}
                    >
                      <Radio value={"allList"}>{t("all")}</Radio>
                      <Radio value={"loadingList"}>{t("exportlist")}</Radio>
                      <Radio value={"inYard"}>{t("inyard")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>

              {/* Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                className=""
              >
                {/* Search cont button */}
                <div style={{ display: "flex", gap: "12px" }}>
                  <Cbutton
                    className="btn-add"
                    origin={{
                      bgcolor: "#FFF",
                      color: "#5DC9EF",
                      hoverBgColor: "#5DC9EF",
                      hoverColor: "#fff",
                      border: "1px solid gray",
                    }}
                    onClick={toggleModal}
                  >
                    {mes("searchCont")}
                  </Cbutton>
                  <SearchContainer
                    isOpen={isSearchContainerOpen}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNo(data);
                      setIsSearchContainerOpen(false);
                      form.submit();
                    }}
                  />
                  <span
                    style={{
                      paddingTop: "7px",
                      paddingLeft: "4px",
                      paddingRight: "12px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "black",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </div>
                {/* Query & check all button */}
                <div style={{ display: "flex", gap: "12px" }}>
                  <Button
                    className="btn-query"
                    type="default"
                    htmlType="submit"
                    style={{
                      padding: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      paddingLeft: "24px",
                      paddingRight: "24px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#5DC9EF",
                      color: "white",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleCheckAllVGM}
                  >
                    <IoIosSave size={20} />
                    {t("checkallvgm")}
                  </Button>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      paddingLeft: "24px",
                      paddingRight: "24px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#5DC9EF",
                      color: "white",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleCheckAll}
                  >
                    <IoIosSave size={20} />
                    {t("checkall")}
                  </Button>
                </div>
              </div>
            </Form>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                {/* <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#EFB008";
                  }}
                >
                  <AiOutlineExport color="#EFB008" size={20} />{" "}
                  {t("exportExcel")}
                </Button>

                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#39BF2D";
                  }}
                >
                  <AiOutlineImport color="#39BF2D" size={20} />
                  {t("importExcel")}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div> */}

                {/* <ActionButtons rowSelected={rowSelected} /> */}
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onSelectionChanged={onSelectionChanged}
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

export default OMReconcile;
