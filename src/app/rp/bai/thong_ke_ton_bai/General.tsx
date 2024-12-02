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
  Row,
} from "antd";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GetProps } from "react-redux";

export interface General {
  id?: string;
  equipment: string;
  F20: number;
  F40: number;
  E20: number;
  E40: number;
  total: number;
}

function General() {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<General[]>([]); // Track các dòng đã được chỉnh sửa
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
  const t = useTranslations("General");
  const [rowData, setRowData] = useState<General[]>([
    {
      id: "1",
      equipment: "Equipment 1",
      F20: 10,
      F40: 5,
      E20: 8,
      E40: 2,
      total: 25,
    },
    {
      id: "2",
      equipment: "Equipment 2",
      F20: 7,
      F40: 3,
      E20: 6,
      E40: 1,
      total: 17,
    },
    {
      id: "3",
      equipment: "Equipment 3",
      F20: 12,
      F40: 4,
      E20: 10,
      E40: 3,
      total: 29,
    },
    {
      id: "4",
      equipment: "Equipment 4",
      F20: 5,
      F40: 2,
      E20: 4,
      E40: 1,
      total: 12,
    },
    {
      id: "5",
      equipment: "Equipment 5",
      F20: 8,
      F40: 6,
      E20: 7,
      E40: 2,
      total: 23,
    },
    {
      id: "6",
      equipment: "Equipment 6",
      F20: 15,
      F40: 7,
      E20: 12,
      E40: 4,
      total: 38,
    },
    {
      id: "7",
      equipment: "Equipment 7",
      F20: 6,
      F40: 3,
      E20: 5,
      E40: 2,
      total: 16,
    },
    {
      id: "8",
      equipment: "Equipment 8",
      F20: 9,
      F40: 4,
      E20: 8,
      E40: 3,
      total: 24,
    },
    {
      id: "9",
      equipment: "Equipment 9",
      F20: 11,
      F40: 5,
      E20: 9,
      E40: 3,
      total: 28,
    },
    {
      id: "10",
      equipment: "Equipment 10",
      F20: 13,
      F40: 6,
      E20: 11,
      E40: 4,
      total: 34,
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "equipment", headerName: t("equipment"), editable: false },
      { field: "F20", headerName: "20'F", editable: false },
      { field: "F40", headerName: "40'F", editable: false },
      { field: "E20", headerName: "20'E", editable: false },
      { field: "E40", headerName: "40'E", editable: false },
      { field: "total", headerName: t("total"), editable: false },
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
                    isAddDelete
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

export default General;
