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
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Col, Row, Button, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import dayjs from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import { dtoBerthRegister } from "@/model/berth/ke_hoach/berthRegister";
import {
  getBerthCD,
  getBitCD,
  getOPRMain,
  getVesseDetail,
  getVesselName,
} from "@/services/selectTableApi";
import { ISelectCellEditorParams } from "ag-grid-community";

const BerthRegister: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("BerthRegister"); // Use translations for ContainerStatus

  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoBerthRegister[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoBerthRegister[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [shipCDOptions, setShipCDOptions] = useState<string[]>([]);
  const [shipCDData, setShipCDData] = useState<any[]>([]);
  const [shipNameOptions, setShipNameOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [berthCDOptions, setBerthCDOptions] = useState<string[]>([]);
  const [bitCDOptions, setBitCDOptions] = useState<string[]>([]);
  const [selectedShipCD, setSelectedShipCD] = useState<string>(""); // Lưu giá trị shipCD
  const [selectedShipName, setSelectedShipName] = useState<string>(""); // Lưu giá trị shipCD
  const [selectedBitCD, setSelectedBitCDBitCD] = useState<string>(""); // Lưu giá trị bitCD
  const [chooseYear, setChooseYear] = useState<string>(dayjs().format("YYYY")); // Lưu trữ năm được chọn

  console.log(shipCDData, selectedShipCD, selectedShipName);

  const fetchAllOptions = useCallback(async () => {
    try {
      const shipCd = await getVesselName();
      setShipCDData(shipCd.data.data);
      const shipCds = shipCd.data.data.map((item: any) => item.shipCD);
      // Ensure the special item is always included
      const enhancedShipCd = ["", ...shipCds];
      setShipCDOptions(enhancedShipCd);

      const shipName = await getVesselName();
      const shipNames = shipName.data.data.map((item: any) => ({
        label: item.shipName, // Hiển thị tên
        value: item.shipCD, // Lưu mã
      }));
      const enhancedShipNames = [{ value: null, lable: "" }, ...shipNames];
      setShipNameOptions(enhancedShipNames);

      const oprCd = await getOPRMain();
      const options = oprCd.data.data.map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...options];
      setOprOptions(enhancedOptions);

      const berthCD = await getBerthCD();
      const berthCDs = berthCD.data.data.map((item: any) => item.berthCD);
      // Ensure the special item is always included
      const enhancedBerthCDs = ["", ...berthCDs];
      setBerthCDOptions(enhancedBerthCDs);

      const bitCD = await getBitCD(selectedBitCD);
      const bitCDs = bitCD.data.data.map((item: any) => item.bittCD);
      // Ensure the special item is always included
      const enhancedBitCDs = ["", ...bitCDs];
      setBitCDOptions(enhancedBitCDs);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [selectedBitCD]);
  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "shipCD",
        headerName: t("shipCode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: shipCDOptions,
        } as ISelectCellEditorParams,
      },
      {
        field: "shipName",
        headerName: t("shipName"),
        editable: (params) => (params.node.isSelected() ? true : false),
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: shipNameOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = shipNameOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("voyage"), editable: true },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: oprOptions,
        },
      },
      { field: "callNo", headerName: t("callOn"), editable: true },
      {
        field: "berthNo",
        headerName: t("dockCode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: berthCDOptions,
        },
      },
      {
        field: "bittCD",
        headerName: t("bittCode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: bitCDOptions,
        },
      },
      { field: "alongSide", headerName: t("alongSide"), editable: true },
      { field: "fromPos", headerName: t("fromPOS"), editable: true },
      { field: "laneCD", headerName: t("serviceIn"), editable: true },
      { field: "outLane", headerName: t("serviceOut"), editable: true },
      { field: "imVoy", headerName: t("ImVou"), editable: true },
      { field: "exVoy", headerName: t("ExVoy"), editable: true },
      { field: "eta", headerName: "ETA", editable: true },
      { field: "etb", headerName: "ETB", editable: true },
      { field: "etw", headerName: "ETW", editable: true },
      { field: "etd", headerName: "ETD", editable: true },
      { field: "terminalCD", headerName: t("deliveryPort"), editable: true },
      { field: "remark", headerName: t("note"), editable: true },
    ],
    [
      t,
      oprOptions,
      shipCDOptions,
      shipNameOptions,
      berthCDOptions,
      bitCDOptions,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const fieldName: any = event.colDef.field;
      const newValue = event.newValue; // Giá trị mới
      gridRef.current?.api.stopEditing(); // Dừng chỉnh sửa ngay lập tức
      if (fieldName === "shipCD") {
        const res = await getVesseDetail(newValue, chooseYear);
        setSelectedShipCD(newValue); // Lưu giá trị shipCD đã chọn
        setRowData((prev) =>
          prev.map((row) =>
            row.shipCD === event.data.shipCD
              ? {
                  ...row,
                  shipName: newValue,
                  shipVoy: res.data.shipVoy,
                  oprCD: res.data.oprCD,
                  id: res.data.id,
                }
              : row
          )
        );
      }
      if (fieldName === "shipName") {
        const res = await getVesseDetail(newValue, chooseYear);
        setSelectedShipName(newValue); // Lưu giá trị shipName đã chọn// Cập nhật rowData với giá trị shipName mới
        setRowData((prev) =>
          prev.map((row) =>
            row.shipCD === event.data.shipCD
              ? {
                  ...row,
                  shipCD: newValue,
                  shipVoy: res.data.shipVoy,
                  oprCD: res.data.oprCD,
                  id: res.data.id,
                }
              : row
          )
        );
      }

      if (fieldName === "berthNo") {
        setSelectedBitCDBitCD(newValue); // Lưu giá trị shipCD đã chọn
      }
      setEditedRows((prev) => {
        const existingRow = prev.find(
          (row) => row.shipCD === event.data.shipCD
        );
        if (existingRow) {
          return prev.map((row) =>
            row.shipCD === event.data.shipCD ? { ...event.data } : row
          );
        }
        return [...prev, { ...event.data }];
      });
    },
    [chooseYear]
  );

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(mes("success.saveData"));
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoBerthRegister[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipCD: "",
          shipName: "",
          shipYear: chooseYear,
          shipVoy: "",
          oprCD: "",
          callNo: "",
          berthNo: "",
          bittCD: "",
          alongside: "",
          laneCD: "",
          outLane: "",
          imVoy: "",
          exVoy: "",
          eta: "",
          etb: "", // ISO 8601 date o""
          etw: "",
          etd: "",
          terminalCD: "",
          remark: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ` + mes("success.enterValidRowsCount"));
    } else {
      message.error(mes("error.enterValidRowsCount"));
    }
  }, [newRowsCount, chooseYear, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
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
      message.success(mes("success.rowsDeleted"));
    } else {
      message.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="berthRegister-area">
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form className="">
              <Row gutter={24}>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="month">
                    <Cselect
                      label={t("monthChoose")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      options={[
                        { value: 1, label: t("month1") },
                        { value: 2, label: t("month2") },
                        { value: 3, label: t("month3") },
                        { value: 4, label: t("month4") },
                        { value: 5, label: t("month5") },
                        { value: 6, label: t("month6") },
                        { value: 7, label: t("month7") },
                        { value: 8, label: t("month8") },
                        { value: 9, label: t("month9") },
                        { value: 10, label: t("month10") },
                        { value: 11, label: t("month11") },
                        { value: 12, label: t("month12") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="year">
                    <CdatePicker
                      defaultValue={dayjs()}
                      label={t("yearChoose")}
                      picker="year"
                      style={{ width: "100%", height: "36px" }}
                      onChange={(date) =>
                        setChooseYear(date?.format("YYYY") || "")
                      }
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2}>
                  <Button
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
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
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
              maxRowsVisible={13}
              // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default BerthRegister;
