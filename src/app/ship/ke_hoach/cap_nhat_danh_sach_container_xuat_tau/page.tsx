/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoExportContainer } from "@/model/ship/ke-hoach/ExportContainer";
import { useMediaQuery } from "react-responsive";
import {
  getBay,
  getListCntrExport,
  getRow,
  getTier,
  updateListCntrExport,
} from "@/services/ship-planning/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useSelector } from "react-redux";
import "./index.scss";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  bay: string;
  row: string;
  tier: string;
  isoSztp: string;
}

function UpdateListContainerExport() {
  const isTablet = useMediaQuery({ maxWidth: 1024 });
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UpdateListContainerExport");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoExportContainer[]>([]);
  const [rowData, setRowData] = useState<dtoExportContainer[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef<string>("");
  const { shipData } = useSelector(selectShipData);
  const [bayFilter, setBayFilter] = useState<any[]>([]);
  const [rowFilter, setRowFilter] = useState<any[]>([]);
  const [tierFilter, setTierFilter] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [bay, setBay] = useState("");
  const [row, setRow] = useState("");
  const [tier, setTier] = useState("");
  const [isoSztp, setIsoSztp] = useState("");
  const [shipKey, setShipKey] = useState("");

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
        cellEditorParams: { maxLength: 11 },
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
      setShipKey(shipKey);

      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          showWarning(mes("nofind")); // Không tìm thấy
        } else {
          showSuccess(mes("successs")); // Tải dữ liệu thành công
        }
      }
    } catch (error) {
      console.error("Error fetching list container export:", error);
      showError(mes("error")); // Đã xảy ra lỗi
    }
  };
  const onFinish = (value: FormValues) => {
    isActionRef.current = "";
    form.setFieldsValue({ shipKey: shipData?.shipKey });
    setBay(value.bay);
    setRow(value.row);
    setTier(value.tier);
    setIsoSztp(value.isoSztp);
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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const { newValue } = event;
    const id = event.data.id; // Lấy id của dòng
    const fieldName: any = event.colDef.field; // Tên trường

    // Cập nhật mảng changedValues
    setChangedValues((prevChangedValues) => {
      if (!id) {
        return prevChangedValues;
      }
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        const updatedChangedValues = [...prevChangedValues];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            [fieldName]: newValue,
          },
        };
        return updatedChangedValues;
      } else {
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });

    setEditedRows((prev) => {
      const updatedRows = prev.filter((row) => row.id !== id);
      updatedRows.push({ ...event.data, [fieldName]: newValue });

      if (gridRef.current) {
        gridRef.current.api.refreshCells({
          force: true,
          rowNodes: [event.node], // Chỉ làm mới dòng đã chỉnh sửa
        });
      }
      return updatedRows;
    });
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      try {
        // // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        // const invalidRows = editedRows.filter((row) => !validateRowData(row));
        // if (invalidRows.length > 0) {
        //   // Đánh dấu lỗi cho các dòng không hợp lệ
        //   setRowData((prevRowData) =>
        //     prevRowData.map((row) =>
        //       invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
        //         ? { ...row, isError: true, isSaved: false }
        //         : row
        //     )
        //   );
        //   return; // Dừng lại nếu có lỗi
        // }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateListCntrExport(row.id, updateData);
            })
          );
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        fetchListCntrExport(shipKey, bay, row, tier, isoSztp);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedRows, mes, changedValues]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoExportContainer[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cntrNo: "",
          cVBay: "",
          cVRow: "",
          cVTier: "",
          poDischarge: "",
          isoSztp: "",
          cargoType: "",
          cntrSeq: 0,
          viTriBai: "",
          code: "",
          shipKey: "",
          cntrClass: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      showSuccess(t("rowsAdded", { count: newRowsCount }));
    } else {
      showError(t("invalidRowCount"));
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
      showSuccess(t("rowsDeleted"));
    } else {
      showWarning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null;
  }

  return (
    <div className="updateListContainerExport-area">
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
            <div className="updateListContainerExport-area">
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
            </div>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "right" }}>
              {/* <InputSearch placeholder={t("search")} /> */}
              <ActionButtons
                hideAdd
                hideDelete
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
              columnFlex={isTablet ? 0 : 1}
            />
          </>
        }
      />
    </div>
  );
}

export default UpdateListContainerExport;
