/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoGateMonitor } from "@/model/om/hang_xuat/gateMonitor";
import { getGateMonitor } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, message, Modal, Row } from "antd";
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
  searchTerm: string;
  shipKeyFromForm?: string;
}

const FastVesselTransfer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoGateMonitor[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible] = useState(false); // Hiển thị Modal
  const [searchTerm, setSearchTerm] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("FastVesselTransfer");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();

  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (searchTerm: string = "", shipKeyFromForm?: string) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "cntrNo", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });

        const res = await getGateMonitor(searchFilter);
        const data = res.data.data;
        setRowData(data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  useEffect(() => setIsClient(true), []);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onSearch = useCallback(
    (value: string) => {
      setSearchTerm(value);
      const shipKeyFromForm = form.getFieldValue("shipKey");
      console.log({ value });
      fetchData(value, shipKeyFromForm);
    },
    [fetchData, form]
  );
  const onFinish = (values: FormValues) => {
    console.log(values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(searchTerm, shipKeyFromForm);
  };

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
      {
        field: "select",
        headerName: t("select"),
        editable: true,
        maxWidth: 100,
        cellStyle: { display: "flex", justifyContent: "center" },
        cellRenderer: "agCheckboxCellRenderer",
        cellEditor: "agCheckboxCellEditor",
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "status",
        headerName: t("containerStatus"),
        editable: true,
      },
      {
        field: "cCangXD",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: true,
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "shipKey", headerName: t("vesselCode"), editable: true },
      { field: "cntrDetail.shipYear", headerName: t("year"), editable: true },
      { field: "cntrDetail.shipVoy", headerName: t("voyage"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "cntrDetail.localSZPT", headerName: t("size"), editable: true },
      { field: "cntrDetail.isoSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "cntrDetail.cmStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal title={t("rowadd")} visible={isModalVisible}>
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
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div className="">
              <Row
                style={{ display: "flex", justifyContent: "space-between" }}
                gutter={12}
              >
                <Col className="gutter-row" span={7}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>

                <div style={{ display: "flex", gap: "12px" }} className="">
                  <Button
                    htmlType="submit"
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
                    {t("truyvan")}
                  </Button>
                  {/* <Button
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "17px",
                      borderRadius: "4px",
                      backgroundColor: "white",
                      color: "#4F575E",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      marginRight: "6px",
                    }}
                  >
                    0 cont
                  </Button> */}
                </div>
              </Row>
            </div>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                onSearch={onSearch}
                onPressEnter={() => form.submit()}
              />
              <ActionButtons isAddDelete onDelete={deleteRow} isSaveHidden />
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

export default FastVesselTransfer;
