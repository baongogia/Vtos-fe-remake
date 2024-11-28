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
import { message, Button, Radio, Col, Row, Form } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { IoIosSave } from "react-icons/io";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { toast } from "react-toastify";
import { reconcileExport } from "@/services/om/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import SearchContainer from "@/components/SearchContainer";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";

interface FormValues {
  searchTerm: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
}

const OMReconcile: React.FC = () => {
  const t = useTranslations("OMReconcile");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);

  const fetchDataCus = useCallback(
    async (
      searchTerm: string = "",
      opr?: string,
      status?: string,
      cntrNo?: string[]
    ) => {
      if (!selectedShipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      console.log({ cntrNo });
      console.log(cntrNo && cntrNo.length > 0);
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "shipCode", type: "ilike", value: searchTerm }]
          : [];
        if (opr)
          searchFilter.push({
            key: "opr",
            type: FilterOperationType.IContains,
            value: opr,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        console.log({ cntrNo });
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }
        const res = await reconcileExport(
          selectedShipKey,
          "OPR001",
          searchFilter
        );
        const allData = res.data.data;
        setRowData(allData);
      } catch (error: any) {
        toast.error(error.response?.data || "Failed to fetch data");
      }
    },
    [mes, selectedShipKey]
  );

  const onFinish = (values: FormValues) => {
    fetchDataCus(searchTerm, values.opr, values.status, cntrNo);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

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
      setRowSelected(gridRef.current.api.getSelectedNodes().length);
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
      { field: "cboMCntrClass", headerName: t("direction"), editable: true },
      { field: "mCJModeCD", headerName: t("planCode"), editable: true },
      { field: "mDMethodCD", headerName: t("gnMethod"), editable: true },
      { field: "mCARGOType", headerName: t("cargoType"), editable: true },
      {
        field: "mIsLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "mCLASS", headerName: t("class"), editable: true },
      { field: "mUNNO", headerName: t("unno"), editable: true },
      { field: "mTemperature", headerName: t("temperature"), editable: true },
      {
        field: "mTerminalCD",
        headerName: t("deliveryPort"),
        editable: true,
      },
      { field: "mTransist", headerName: t("transitPort"), editable: true },
      {
        field: "mCntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "mShipID", headerName: t("vesselCode"), editable: true },
      { field: "mShipYear", headerName: t("year"), editable: true },
      { field: "mCJModeCD", headerName: t("voyage"), editable: true },

      { field: "mOprID", headerName: t("operator"), editable: true },
      { field: "mLocalSZPT", headerName: t("size"), editable: true },
      { field: "mISOSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "mStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "mCMDWeight", headerName: t("cargoWeight"), editable: true },
      { field: "mVGM", headerName: t("vgm"), editable: true },
      {
        field: "mcCangXD",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "mPOD",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "mFPOD",
        headerName: t("destinationPort"),
        editable: true,
      },
      // Part 2
      { field: "cboCCntrClass", headerName: t("direction"), editable: true },
      { field: "cCJModeCD", headerName: t("planCode"), editable: true },
      { field: "cboMCJModeCD", headerName: t("gnMethod"), editable: true },
      { field: "cCARGOType", headerName: t("cargoType"), editable: true },
      {
        field: "cIsLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "cCLASS", headerName: t("class"), editable: true },
      { field: "cUNNO", headerName: t("unno"), editable: true },
      { field: "cTemperature", headerName: t("temperature"), editable: true },
      { field: "cTerminalCD", headerName: t("deliveryPort"), editable: true },
      { field: "cTransist", headerName: t("transitPort"), editable: true },
      {
        field: "cStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      {
        field: "ccTLHQ",
        headerName: t("customsDeclaration"),
        editable: true,
      },
      { field: "cSealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "cBooking",
        headerName: t("bookingNumber"),
        editable: true,
      },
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

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ");
    message.success(t("datasave"));
  }, [t]);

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
                  <InputShip onSelectShip={handleSelectShip} />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Form.Item style={{ height: 0 }} name="opr">
                    <CoperatorSelect label={t("kt")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={8}>
                  <Form.Item style={{ height: 0 }} name="status">
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("full/empty")}`}
                      options={[
                        { label: "Full", value: "F" },
                        { label: "Empty", value: "E" },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>
              {/* Check box */}
              <Radio.Group
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <Radio value={1}>{t("all")}</Radio>
                <Radio value={2}>{t("fit")}</Radio>
                <Radio value={3}>{t("nofit")}</Radio>

                <div
                  style={{ height: "24px" }}
                  className="vertical-divider"
                ></div>

                <Radio value={4}>{t("all")}</Radio>
                <Radio value={5}>{t("exportlist")}</Radio>
                <Radio value={6}>{t("inyard")}</Radio>
              </Radio.Group>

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
                    onClick={toggleModal}
                  >
                    <IoIosSave size={20} />
                    {t("searchcont")}
                  </Button>
                  {/* Search cont modal */}
                  <SearchContainer
                    isOpen={isSearchContainerOpen}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNo(data);
                      setIsSearchContainerOpen(false);
                      form.submit();
                    }}
                  />
                  {/* Cont button */}
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      paddingLeft: "24px",
                      paddingRight: "24px",
                      borderRadius: "4px",
                      backgroundColor: "white",
                      color: "#4F575E",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      marginRight: "12px",
                    }}
                  >
                    0 cont
                  </Button>
                </div>
                {/* Query & check all button */}
                <div style={{ display: "flex", gap: "12px" }} className="">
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
                    onClick={() => fetchDataCus(searchTerm)}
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
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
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
                  <AiOutlineImport color="#39BF2D" size={20} />{" "}
                  {t("importExcel")}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>

                <ActionButtons
                  onAdd={() => console.log("Add new row")}
                  onDelete={() => console.log("Delete")}
                  onSave={onSave}
                  rowSelected={rowSelected}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onSelectionChanged={onSelectionChanged}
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
