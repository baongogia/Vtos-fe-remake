/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
// import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoContShipside } from "@/model/om/hang_xuat/contShipside";
import { getContShipside } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, Modal, Row } from "antd";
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

interface FormValues {
  shipKeyFromForm: string;
  cntrNo?: string;
  oprCD?: string;
  contSize?: string;
}

const DirectDelivery: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoContShipside[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("DirectDelivery");
  const [form] = Form.useForm();

  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      containerNo?: string,
      oprCD?: string,
      contSize?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (containerNo) {
          searchFilter.push({
            key: "cntrNo",
            type: "ilike",
            value: containerNo,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: "ilike",
            value: oprCD,
          });
        }
        let res;
        if (contSize === null) {
          res = await getContShipside(searchFilter);
        } else {
          res = await getContShipside(searchFilter, contSize);
        }
        setRowData(res.data.data);
        if (res.data.data.length === 0) {
          toast.warning(t("noData"));
        } else {
          toast.success(t("successLoaded"));
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(shipKeyFromForm, values.cntrNo, values.oprCD, values.contSize);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "isShipside",
        headerName: t("select"),
        editable: false,
        maxWidth: 150,
      },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
        editable: false,
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      {
        field: "cCangXD",
        headerName: t("portOfLoading"),
        editable: false,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: false,
      },
      { field: "bookNo", headerName: t("bookingNo"), editable: false },
      { field: "cjModeCD", headerName: t("planCode"), editable: false },
      {
        field: "dMethodCD",
        headerName: t("gnMethod"),
        editable: false,
      },
      { field: "note", headerName: t("notes"), editable: false },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  // Effect to initialize client-side rendering
  useEffect(() => setIsClient(true), []);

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
      <Modal title={t("rowadd")}>
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="">
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <Row gutter={12}>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="cntrNo">
                    <CInputLabel
                      label={t("containerNumber")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("kt")}`}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="contSize">
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("size")}`}
                      options={[
                        { value: null, label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={2}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "17px",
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
                </Col>
              </Row>
            </Form>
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
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              {/* <ActionButtons /> */}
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

export default DirectDelivery;
