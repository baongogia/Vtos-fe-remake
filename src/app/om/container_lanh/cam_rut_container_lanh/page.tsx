/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoRfOnOffCommand } from "@/model/om/container_lanh/rfOnOffCommand";
import { deteleRefeerOnOff, getRefeerOnOff } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Col,
  Radio,
  RadioChangeEvent,
  Row
} from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

function PlugUnPlugReeferContainer() {
  const t = useTranslations("PlugUnPlugReeferContainer");
  const mes = useTranslations("HandleNotion");
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };
  const [value, setValue] = useState();
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const [searchTerm, setSearchTerm] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoRfOnOffCommand[]>([]);
  const fetchDataCus = async (searchText = "") => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = searchText
        ? [{ key: "shipCode", type: "ilike", value: searchText }]
        : [];
      const res = await getRefeerOnOff(searchFilter);
      setRowData(res.data.data);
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
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCode", headerName: t("shipNo"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: false,
      },
      { field: "oprCode", headerName: t("operator"), editable: false },
      { field: "localSZPT", headerName: t("size"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      {
        field: "yardLocation",
        headerName: t("yardPosition"),
        editable: false,
      },
      {
        field: "shipLocation",
        headerName: t("shipPosition"),
        editable: false,
      },
      { field: "temperature", headerName: t("setUpTem"), editable: false },
      { field: "vent", headerName: t("param"), editable: false },
      { field: "ventUnit", headerName: t("unit"), editable: false },
      { field: "dateIn", headerName: t("yardDate"), editable: false },
      { field: "cCam", headerName: t("plug"), editable: false },
      {
        field: "chuongCam",
        headerName: t("plugDirection"),
        editable: false,
      },
      { field: "inTemp", headerName: t("plugTem"), editable: false },
      { field: "datePlugIn", headerName: t("plugDate"), editable: false },
      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: false,
      },
      { field: "cRut", headerName: t("plugOut"), editable: false },
      {
        field: "chuongRut",
        headerName: t("plugOutDirection"),
        editable: false,
      },
      { field: "outTemp", headerName: t("plugOutTem"), editable: false },
      { field: "datePlugOut", headerName: t("plugOutDate"), editable: false },
      { field: "fDate", headerName: t("usageDate"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
      { field: "CusID", headerName: t("customer"), editable: false },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: false,
      },
      { field: "paymentChk", headerName: t("payment"), editable: false },
      { field: "draftInvNo", headerName: t("fareNote"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deteleRefeerOnOff(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.code === row.code)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="plug-container">
            <div className="plug-container__section1">
              <section className="first-left">
                <Row className="row-gap-left">
                  <Col className="gutter-row" span={24}>
                    <InputShip onSelectShip={() => console.log("HandleShip")} />
                  </Col>
                  <Col className="gutter-row col-gap" span={24}>
                    <Cselect
                      placeholder={t("operator")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "jack", label: "Jack" },
                        { value: "lucy", label: "Lucy" },
                        { value: "Yiminghe", label: "Yiminghe" },
                      ]}
                    />
                  </Col>
                </Row>
              </section>
              <section className="first-right">
                <Row className="row-gap-right">
                  <Col className="gutter-row" span={24}>
                    <CdatePicker
                      placeholder={t("fromDate")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row col-gap" span={24}>
                    <CdatePicker
                      placeholder={t("toDate")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                </Row>
              </section>
            </div>
            <div className="plug-container__section2">
              <h4>{t("plugStatus")}</h4>
              <Row gutter={12}>
                <Col className="gutter-row" span={24}>
                  <Radio.Group
                    onChange={onChangeRadio}
                    value={value}
                    className="rows-gap"
                  >
                    <CRadio value={1}>{t("all")}</CRadio>
                    <CRadio value={2}>{t("unPlugged")}</CRadio>
                    <CRadio value={3}>{t("notUnplugged")}</CRadio>
                    <CRadio value={4}>{t("notPluggedIn")}</CRadio>
                  </Radio.Group>
                </Col>
              </Row>

              <Row style={{ marginTop: "12px" }}>
                <Col className="gutter-row" span={10}>
                  <CcheckBox checked={isChecked} onChange={onChange}>
                    {t("getList")}
                  </CcheckBox>
                </Col>
              </Row>
              <Row gutter={12} style={{ marginTop: "12px" }}>
                <Col className="gutter-row" span={17}>
                  <CInputLabel
                    label={t("containerNo")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={7}>
                  <Button
                    className="query-button"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                    }}
                  >
                    {t("query")}
                  </Button>
                </Col>
              </Row>
            </div>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons isAddDelete onDelete={deleteRow} isSaveHidden />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
            />
          </>
        }
      />
    </div>
  );
}

export default PlugUnPlugReeferContainer;
