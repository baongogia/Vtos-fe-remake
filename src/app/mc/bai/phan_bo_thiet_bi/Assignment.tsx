/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CDistinctBlockSelect from "@/components/basicUI/CapiSelect/DistinctBlock";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IoMdClose } from "react-icons/io";
import "./index.scss";
import { ColDef } from "@ag-grid-community/core";
import { toast } from "react-toastify";
import { getAssignedEquipmentAreas, getBayHeaderByBlock, getEquipment } from "@/services/mc/api";
import { dtoAssignment } from "@/model/mc/bai/equipmentAllocationAssignment";
import Cselect from "@/components/basicUI/Cselect";

const Assignment: React.FC = () => {
  const t = useTranslations("EquipmentAllocation");
  // const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<dtoAssignment[]>([]); // Track các dòng đã được chỉnh sửa
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [blockSelect, setBlockSelect] = useState("");
  const [equipSelect, setEquipSelect] = useState("");
  const [rowData, setRowData] = useState<dtoAssignment[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);

  const fetchEquipment = async () => {
    try {
      const response = await getEquipment();
      setEquipmentList(response.data); // API trả về array JSON trực tiếp
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  const fetchData = useCallback(async () => {
    try {
      const resBay = await getBayHeaderByBlock(blockSelect);
      const allData = resBay.data; // API trả về object chứa { header, rowNo }

      if (allData?.header) {
        // Tạo danh sách cột động từ header
        const dynamicColumns: ColDef[] = [
          { field: "rowNo", headerName: "Row No", editable: false },
          ...allData.header.map((item: any) => ({
            field: `bay_${item.ndx}`, // Đặt key riêng cho mỗi cột
            headerName: `Bay ${item.bno2} - ${item.bno4}`,
            editable: true,
          })),
        ];

        setColumnDefs(dynamicColumns);
      }

      setRowData(allData?.rowNo || []); // Gán dữ liệu hàng nếu có
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [blockSelect]);

  const fetchAssignedEquipmentAreas = useCallback(async () => {
    if (!blockSelect || !equipSelect) return;

    try {
      const response = await getAssignedEquipmentAreas(blockSelect, equipSelect);
      setRowData(response.data || []); // Cập nhật dữ liệu bảng từ API
    } catch (error) {
      console.error("Error fetching assigned equipment areas:", error);
      toast.error("Failed to load assigned equipment areas");
    }
  }, [blockSelect, equipSelect]);

  useEffect(() => {
    fetchEquipment();
  }, []);

  useEffect(() => {
    if (blockSelect) {
      fetchData();
    }
  }, [blockSelect]);

  useEffect(() => {
    if (blockSelect && equipSelect) {
      fetchAssignedEquipmentAreas();
    }
  }, [blockSelect, equipSelect]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);


  // // Lưu các dòng đã chỉnh sửa
  // const onSave = useCallback(() => {
  //   gridRef.current?.api.stopEditing();
  //   console.log("All Edited Rows: ", editedRows);
  //   message.success(t("datasave"));
  // }, [editedRows, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="assignment_EquipmentAllocation-area" style={{ width: "100%", height: "100%" }}>
      {/* Select */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Assign */}
        <Form
          form={form}
          name="validateOnly"
          layout="vertical"
          className="antd-form"
        >
          <Row gutter={[24, 24]}>
            {/* Part 1 */}
            <div style={{ display: "flex", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "30%" }}>
                <Col span={4}>
                  <Radio value="block">{t("block")}</Radio>
                </Col>

                <Col style={{ width: "100%" }}>
                  <Form.Item name="block">
                    <CDistinctBlockSelect
                      placeholder={t("selectBlock")}
                      style={{ width: "100%", height: 36 }}
                      onChange={(value) => {
                        setBlockSelect(value);
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col style={{ width: "100%" }}>
                  <Form.Item name="equNo">
                    <Cselect
                      placeholder={t("selectDevice")}
                      style={{ width: "100%", height: 36 }}
                      options={equipmentList.map((item) => ({
                        key: item.equNo,
                        value: item.equNo,
                        label: item.equNo,
                      }))}
                      onChange={(value) => {
                        setEquipSelect(value);
                      }}
                    />
                  </Form.Item>
                </Col>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "70%" }}>
                <div style={{ display: "flex" }}>
                  <Col span={6} style={{ display: "flex" }}>
                    <Radio value="region">{t("region")}</Radio>
                  </Col>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Col span={6}>
                      <Cbutton> {t("assign")}</Cbutton>
                    </Col>

                    <Col span={8}>
                      <Cbutton> {t("unassign")}</Cbutton>
                    </Col>

                    <Col style={{ marginLeft: "12px" }} span={3}>
                      <Cbutton
                        origin={{ bgcolor: "#D83232", hoverBgColor: "#D83232" }}
                      >
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 4 }}
                        >
                          <IoMdClose size={20} />
                          {t("clearAll")}
                        </div>
                      </Cbutton>
                    </Col>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <div style={{ display: "flex", flexDirection: "column", border: "1px solid #d9d9d9", borderRadius: "8px" }}>
                    <Col style={{ width: "100%" }}>
                      <Radio value="rowFirst">{t("numberByRowFirst")}</Radio>
                    </Col>
                    <Col style={{ width: "100%" }}>
                      <Radio value="bayFirst">{t("numberByBayFirst")}</Radio>
                    </Col>
                  </div>
                  <div style={{ display: "flex", border: "1px solid #d9d9d9", borderRadius: "8px" }}>
                    <Col span={12}>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <Radio value="leftToRightTopDown">
                          {t("leftToRightTopDown")}
                        </Radio>
                        <Radio value="rightToLeftTopDown">
                          {t("rightToLeftTopDown")}
                        </Radio>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <Radio value="leftToRightBottomUp">
                          {t("leftToRightBottomUp")}
                        </Radio>
                        <Radio value="rightToLeftBottomUp">
                          {t("rightToLeftBottomUp")}
                        </Radio>
                      </div>
                    </Col>
                  </div>
                </div>
              </div>
            </div>
          </Row>
        </Form>

        {/* Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginBottom: 12,
          }}
        >

          {/* <ActionButtons
            onAdd={addRow}
            onDelete={deleteRow}
            onSave={onSave}
            rowSelected={1}
          /> */}
        </div>
      </div>
      {/* Table */}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        // onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        columnFlex={0}
      />
    </div>
  );
};

export default Assignment;
