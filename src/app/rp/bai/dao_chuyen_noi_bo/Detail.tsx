/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
    Button,
    Col,
    DatePicker,
    Form,
    InputNumber,
    message,
    Modal,
    Row
} from "antd";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GetProps } from "react-redux";

export interface Detail {
  id?: string;
  cntrNo: string;
  oprCD: string;
  isoSize: string;
  status: string;
  cntrClass: string;
  fromPos: string;
  toPos: string;
  yardCrane: string;
  reverseDate: Date;
}

function Detail() {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Detail[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const t = useTranslations("Detail");
  const [rowData, setRowData] = useState<Detail[]>([
    {
      cntrNo: "CNTR001",
      oprCD: "OPR001",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron A",
      toPos: "CFS 1",
      yardCrane: "Yard Crane 1",
      reverseDate: new Date("2024-11-29"),
    },
    {
      cntrNo: "CNTR002",
      oprCD: "OPR002",
      isoSize: "40FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron B",
      toPos: "CFS 2",
      yardCrane: "Yard Crane 2",
      reverseDate: new Date("2024-11-28"),
    },
    {
      cntrNo: "CNTR003",
      oprCD: "OPR003",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron C",
      toPos: "CFS 3",
      yardCrane: "Yard Crane 3",
      reverseDate: new Date("2024-11-27"),
    },
    {
      cntrNo: "CNTR004",
      oprCD: "OPR004",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron D",
      toPos: "CFS 4",
      yardCrane: "Yard Crane 4",
      reverseDate: new Date("2024-11-26"),
    },
    {
      cntrNo: "CNTR005",
      oprCD: "OPR005",
      isoSize: "20FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron E",
      toPos: "CFS 5",
      yardCrane: "Yard Crane 5",
      reverseDate: new Date("2024-11-25"),
    },
    {
      cntrNo: "CNTR006",
      oprCD: "OPR006",
      isoSize: "40FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron F",
      toPos: "CFS 6",
      yardCrane: "Yard Crane 6",
      reverseDate: new Date("2024-11-24"),
    },
    {
      cntrNo: "CNTR007",
      oprCD: "OPR007",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron G",
      toPos: "CFS 7",
      yardCrane: "Yard Crane 7",
      reverseDate: new Date("2024-11-23"),
    },
    {
      cntrNo: "CNTR008",
      oprCD: "OPR008",
      isoSize: "20FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron H",
      toPos: "CFS 8",
      yardCrane: "Yard Crane 8",
      reverseDate: new Date("2024-11-22"),
    },
    {
      cntrNo: "CNTR009",
      oprCD: "OPR009",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron I",
      toPos: "CFS 9",
      yardCrane: "Yard Crane 9",
      reverseDate: new Date("2024-11-21"),
    },
    {
      cntrNo: "CNTR010",
      oprCD: "OPR010",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron J",
      toPos: "CFS 10",
      yardCrane: "Yard Crane 10",
      reverseDate: new Date("2024-11-20"),
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "fromPos", headerName: t("fromPos"), editable: true },
      { field: "toPos", headerName: t("toPos"), editable: true },
      { field: "yardCrane", headerName: t("yardCrane"), editable: true },
      {
        field: "reverseDate",
        headerName: t("reverseDate"),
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

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Detail[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cntrNo: `CNTR${currentRowCount + i + 1}`,
          oprCD: "",
          isoSize: "20FT",
          status: "In Progress",
          cntrClass: "Class A",
          fromPos: "",
          toPos: "",
          yardCrane: "",
          reverseDate: new Date(),
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${t("addrow")}`);
    } else {
      message.error(t("plsvalid"));
    }
  }, [newRowsCount, rowData, t]);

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
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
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
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form>
                <div style={{ marginBottom: "-1px" }} className="">
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "65px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={5}>
                      <Form.Item
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <RangePicker
                          showTime={{ format: "HH:mm" }}
                          format="YYYY-MM-DD HH:mm"
                          onChange={(dateString) => {
                            console.log(
                              "Formatted Selected Time: ",
                              dateString
                            );
                          }}
                          onOk={onOk}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="statusSelected"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <CoperatorSelect
                          isOpr
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("operator")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="pod"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <Cselect
                          label={t("isoSZTP")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "1", label: "HA" },
                            { value: "2", label: "HA1" },
                            { value: "3", label: "HA1" },
                            { value: "4", label: "HA1" },
                            { value: "5", label: "HA1" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="cargoTypeCD"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <Cselect
                          label={t("status")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "1", label: "F" },
                            { value: "2", label: "E" },
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={5}>
                      <Form.Item
                        name="oprCD"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <Cselect
                          label={t("upVehicle")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "1", label: "HA" },
                            { value: "2", label: "HA1" },
                            { value: "3", label: "HA1" },
                            { value: "4", label: "HA1" },
                            { value: "5", label: "HA1" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col
                      className="gutter-row"
                      span={2}
                      style={{
                        marginTop: "16.5px",
                      }}
                    >
                      <Button
                        className="btn-query"
                        type="default"
                        style={{
                          padding: "18px",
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
                </div>
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                  />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={12}
                columnFlex={1}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: 0</b>
                </span>
                <span>
                  <b>20E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: 0</b>
                </span>
                <span>
                  <b>40E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: 0</b>
                </span>
                <span>
                  <b>45E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: 0</b>
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}: 0</b>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default Detail;
