/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  getBay,
  getListCntrExport,
  getRow,
  getTier,
} from "@/services/ship-planning/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

interface exportContainer {
  containerNo: string;
  bay: string;
  row: string;
  tier: string;
  unloadPort: string;
  isoSize: string;
  productType: string;
  containerSeq: string;
  yardPosition: string;
}
interface FormValues {
  bay: string;
  row: string;
  tier: string;
  isoSztp: string;
}

function UpdateListContainerExport() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UpdateListContainerExport");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<exportContainer[]>([]);
  const [rowData, setRowData] = useState<exportContainer[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef<string>("");
  const { shipData } = useSelector(selectShipData);
  const [bayFilter, setBayFilter] = useState<any[]>([]);
  const [rowFilter, setRowFilter] = useState<any[]>([]);
  const [tierFilter, setTierFilter] = useState<any[]>([]);
  const [form] = Form.useForm();
  const fetchDataFilter = async () => {
    try {
      if (!shipData?.shipCD) return;
      const resBay = await getBay(shipData.shipCD);
      const resRow = await getRow(shipData.shipCD);
      const resTier = await getTier(shipData.shipCD);
      setBayFilter(resBay.data);
      setRowFilter(resRow.data);
      setTierFilter(resTier.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchDataFilter();
  }, [shipData?.shipKey]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: true,
      },
      { field: "cVBay", headerName: t("bay"), editable: true },
      { field: "cVRow", headerName: t("row"), editable: true },
      { field: "cVTier", headerName: t("tier"), editable: true },
      { field: "fpoDischarge", headerName: t("unloadPort"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "cargoType", headerName: t("productType"), editable: true },
      { field: "cntrSeq", headerName: t("containerSeq"), editable: true },
      { field: "viTriBai", headerName: t("yardPosition"), editable: true },
    ],
    [t]
  );
  const fetchListCntrExport = async (
    shipKey: string,
    bay: string,
    row: string,
    tier: string,
    isoSztp: string
  ) => {
    try {
      const searchFilter: any = [];
      if (shipKey)
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: shipKey,
        });
      const res = await getListCntrExport(
        bay,
        row,
        tier,
        isoSztp,
        searchFilter
      );
      const allData = res.data.data;
      setRowData(allData);
      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          toast.warning(mes("nofind")); // Không tìm thấy
        } else {
          toast.success(mes("successs")); // Tải dữ liệu thành công
        }
      }
    } catch (error) {
      console.error("Error fetching list container export:", error);
      toast.error(mes("error")); // Đã xảy ra lỗi
    }
  };
  const onFinish = (value: FormValues) => {
    isActionRef.current = "";
    form.setFieldsValue({ shipKey: shipData?.shipKey });
    fetchListCntrExport(
      shipData?.shipKey || "",
      value.bay,
      value.row,
      value.tier,
      value.isoSztp
    );
  };
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.containerNo === event.data.containerNo
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNo === event.data.containerNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: exportContainer[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          containerNo: "",
          bay: "",
          row: "",
          tier: "",
          unloadPort: "",
          isoSize: "",
          productType: "",
          containerSeq: "",
          yardPosition: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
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
          <>
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Row gutter={12}>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="bay">
                    <Cselect
                      label={t("chooseBay")}
                      style={{ width: "100%", height: "36px" }}
                      options={bayFilter.map((item) => ({
                        label: item.cBay,
                        value: item.cBay,
                      }))}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="row">
                    <Cselect
                      label={t("chooseRow")}
                      style={{ width: "100%", height: "36px" }}
                      options={rowFilter.map((item) => ({
                        label: item.cRow,
                        value: item.cRow,
                      }))}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="tier">
                    <Cselect
                      label={t("chooseTier")}
                      style={{ width: "100%", height: "36px" }}
                      options={tierFilter.map((item) => ({
                        label: item.cTier,
                        value: item.cTier,
                      }))}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="isoSize">
                    <Cselect
                      placeholder={t("chooseSize")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { label: "*", value: null },
                        { label: "20", value: "20" },
                        { label: "40", value: "40" },
                        { label: "45", value: "45" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={2}>
                  <Button
                    className="btn-query"
                    htmlType="submit"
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
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "right" }}>
              {/* <InputSearch placeholder={t("search")} /> */}
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default UpdateListContainerExport;
