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
import {
  getAssignedEquipmentAreas,
  getBayHeaderByBlock,
  getEquipment,
} from "@/services/mc/api";
import {
  dtoAssignedEquipmentAreas,
  dtoAssignment,
  dtoAssignmentHeader,
  dtoAssignmentRow,
} from "@/model/mc/bai/equipmentAllocationAssignment";
import Cselect from "@/components/basicUI/Cselect";
import CRadio from "@/components/basicUI/Cradio";

const Assignment: React.FC = () => {
  const t = useTranslations("EquipmentAllocation");
  // const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<dtoAssignment[]>([]); // Track các dòng đã được chỉnh sửa
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [blockSelect, setBlockSelect] = useState("");
  const [equipSelect, setEquipSelect] = useState("");
  const [rowData, setRowData] = useState<any[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);

  const [activeSelects, setActiveSelects] = useState({
    block: true,
    region: false,
  });

  const handleSelectChange = (option: any) => {
    setActiveSelects({
      block: option === "block",
      region: option === "region",
    });
  };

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
      const allData = resBay.data;

      if (allData?.header) {
        // Tạo danh sách cột động từ header, kiểm tra bno2 và bno4
        const dynamicColumns: ColDef[] = [
          { field: "rowNo", headerName: "Row No", editable: false },
          ...allData.header.map((item: dtoAssignmentHeader) => ({
            field: `bay_${item.ndx}`,
            headerName: `Bay ${item.bno2 ?? ""} - ${item.bno4 ?? ""}`,
            editable: true,
          })),
        ];
        setColumnDefs(dynamicColumns);
      }

      let assignedData: dtoAssignedEquipmentAreas[] = [];
      if (equipSelect) {
        const response = await getAssignedEquipmentAreas(
          blockSelect,
          equipSelect
        );
        assignedData = response.data || [];
      }

      // Chuyển đổi dữ liệu rowNo thành danh sách hàng
      const transformedData = (allData?.rowNo || []).map(
        (row: dtoAssignmentRow) => {
          const rowData: any = { rowNo: row.rno, id: row.rno };

          allData.header.forEach((bay: dtoAssignmentHeader) => {
            // const bayNumbers = (bay.bno2 ?? "").match(/\d+/g);
            // const assigned = assignedData.find(
            //   (item) => bayNumbers?.includes(item.bay.split("(")[0].padStart(2, "0")) && item.row == row.rno
            // );
            // rowData[`bay_${bay.ndx}`] = assigned ? assigned.chkOrder : "";

            const assigned = assignedData.find((item) => {
              const bayNumbers = item.bay.match(/\d+/g); // Lấy tất cả số trong chuỗi "01(02)" -> ["01", "02"]
              return (
                bayNumbers?.includes((bay.bno2 ?? "").padStart(2, "0")) &&
                item.row === row.rno
              );
            });

            rowData[`bay_${bay.ndx}`] = assigned ? assigned.chkOrder : "";
          });
          return rowData;
        }
      );

      setRowData(transformedData);
    } catch (error: any) {
      toast.error(error?.response?.data || "Error fetching data");
    }
  }, [blockSelect, equipSelect]);

  useEffect(() => {
    fetchEquipment();
  }, []);

  useEffect(() => {
    if (blockSelect || (blockSelect && equipSelect)) {
      fetchData();
    }
  }, [blockSelect, equipSelect]);

  const handleAssign = () => {
    if (!gridRef.current) return;

    const selectedNodes = gridRef.current.api.getSelectedNodes();
    if (selectedNodes.length === 0) return;

    const updatedData = [...rowData];
    const direction = form.getFieldValue("direction");
    const isRowFirst = form.getFieldValue("numberingOrder") === "rowFirst";

    // Tìm giá trị chkOrder lớn nhất trong dữ liệu hiện tại
    let maxOrder = Math.max(
      0,
      ...updatedData.flatMap((row) =>
        columnDefs
          .slice(1)
          .map((col) => (col.field ? Number(row[col.field] || 0) : 0))
      )
    );

    console.log("Max chkOrder:", maxOrder);

    const assignedOrder: dtoAssignedEquipmentAreas[] = [];

    if (isRowFirst) {
      updatedData.forEach((row) => {
        const cols = direction.includes("rightToLeft")
          ? [...columnDefs.slice(1)].reverse()
          : [...columnDefs.slice(1)];

        cols.forEach((col) => {
          if (
            selectedNodes.some((node) => node.data.id === row.id) &&
            col.field
          ) {
            assignedOrder.push({
              bay: col.headerName?.match(/\d+/g)?.join("") || "",
              row: row.rowNo,
              chkOrder: ++maxOrder, // Tăng giá trị chkOrder
            });
          }
        });
      });
    } else {
      const rows = direction.includes("BottomUp")
        ? [...updatedData].reverse()
        : [...updatedData];

      columnDefs.slice(1).forEach((col) => {
        rows.forEach((row) => {
          if (
            selectedNodes.some((node) => node.data.id === row.id) &&
            col.field
          ) {
            assignedOrder.push({
              bay: col.headerName?.match(/\d+/g)?.join("") || "",
              row: row.rowNo,
              chkOrder: ++maxOrder, // Tăng giá trị chkOrder
            });
          }
        });
      });
    }

    // Gán lại dữ liệu vào rowData
    assignedOrder.forEach(({ bay, row, chkOrder }) => {
      const foundRow = updatedData.find((r) => r.rowNo === row);
      if (foundRow) {
        const colKey = columnDefs.find((col) =>
          col.headerName?.includes(bay)
        )?.field;
        if (colKey) {
          foundRow[colKey] = chkOrder;
        }
      }
    });

    setRowData([...updatedData]);
    gridRef.current?.api.refreshCells({ force: true });

    console.log("Assigned Order:", assignedOrder);
  };

  const handleUnassign = () => {
    if (!gridRef.current) return;

    const selectedNodes = gridRef.current.api.getSelectedNodes();
    if (selectedNodes.length === 0) return;

    const updatedData = [...rowData];

    selectedNodes.forEach((node) => {
      columnDefs.slice(1).forEach((col) => {
        const foundRow = updatedData.find((row) => row.id === node.data.id);
        if (foundRow && col.field) {
          (foundRow as { [key: string]: any })[col.field] = "";
        }
      });
    });

    setRowData(updatedData);
  };

  const handleClearAll = () => {
    const clearedData = rowData.map((row) => {
      const newRow = { ...row } as dtoAssignment;
      columnDefs.slice(1).forEach((col) => {
        if (col.field) {
          (newRow as any)[col.field] = "";
        }
      });
      return newRow;
    });

    setRowData(clearedData);
  };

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
    <div className="assignment_EquipmentAllocation-area">
      {/* Select */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          marginBottom: '12px',
          gap: "12px",
          width: "100%",
        }}
      >
        {/* Assign */}
        <Form
          form={form}
          name="validateOnly"
          layout="vertical"
          className="antd-form"
        >
          <Row gutter={12}>
            {/* Part 1 */}
            <Col span={8}>
              <CRadio
                value="block"
                checked={activeSelects.block}
                onChange={() => handleSelectChange("block")}
              >
                {t("block")}
              </CRadio>

              <div style={{ display: "flex", gap: "12px", marginTop: 12 }}>
                <div style={{ width: "100%" }}>
                  <Form.Item name="block">
                    <CDistinctBlockSelect
                      placeholder={t("selectBlock")}
                      style={{ width: "100%", height: 36 }}
                      onChange={(value) => {
                        setBlockSelect(value);
                      }}
                      disabled={!activeSelects.block} // Disable nếu không check
                    />
                  </Form.Item>
                </div>

                <div style={{ width: "100%" }}>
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
                      disabled={!activeSelects.block} // Disable nếu không check
                    />
                  </Form.Item>
                </div>
              </div>
            </Col>
            {/* Part 2 */}
            <Col span={16}>
              <div style={{ display: "flex", gap: 12, width: "100%" }}>
                <div
                  style={{
                    display: "flex",
                    gap: 20,
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <Col
                    span={4}
                    style={{ width: "maxContent", textWrap: "nowrap" }}
                  >
                    <CRadio
                      value="region"
                      checked={activeSelects.region}
                      onChange={() => handleSelectChange("region")}
                    >
                      {t("region")}
                    </CRadio>
                  </Col>

                  <Col span={4} style={{ display: "flex", gap: "12px" }}>
                    <div>
                      <Cbutton onClick={handleAssign}> {t("assign")}</Cbutton>
                    </div>

                    <div>
                      <Cbutton onClick={handleUnassign}>
                        {t("unassign")}
                      </Cbutton>
                    </div>

                    <div>
                      <Cbutton
                        origin={{ bgcolor: "#D83232", hoverBgColor: "#D83232" }}
                        onClick={handleClearAll}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <IoMdClose size={20} />
                          {t("clearAll")}
                        </div>
                      </Cbutton>
                    </div>
                  </Col>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    width: "100%",
                    flexWrap: "wrap",
                  }}
                > 
                  <Form.Item style={{ flex: 0.5, padding: 0 }}>
                    <div style={{ height: 73 }} className="select_group">
                      <Form.Item
                        style={{ width: "100%" }}
                        name="numberingOrder"
                      >
                        <Radio.Group
                          onChange={(e) =>
                            form.setFieldsValue({
                              numberingOrder: e.target.value,
                            })
                          }
                          style={{
                            display: "flex",
                            gap: 12,
                            textWrap: "nowrap",
                            width: "100%",
                          }}
                        >
                          <CRadio value="rowFirst">
                            <>{t("numberByRowFirst")}</>
                          </CRadio>
                          <CRadio value="bayFirst">
                            {t("numberByBayFirst")}
                          </CRadio>
                        </Radio.Group>
                      </Form.Item>
                    </div>
                  </Form.Item>

                  <Form.Item style={{ flex: 0.5, padding: 0 }}>
                    <Radio.Group
                      onChange={(e) =>
                        form.setFieldsValue({ direction: e.target.value })
                      }
                      style={{ width: "100%" }}
                    >
                      <div className="select_group flex">
                        <div className="select_group-col">
                          <CRadio value="leftToRightTopDown">
                            {t("leftToRightTopDown")}
                          </CRadio>
                          <CRadio value="rightToLeftTopDown">
                            {t("rightToLeftTopDown")}
                          </CRadio>
                        </div>
                        <div className="select_group-col">
                          <CRadio value="leftToRightBottomUp">
                            {t("leftToRightBottomUp")}
                          </CRadio>
                          <CRadio value="rightToLeftBottomUp">
                            {t("rightToLeftBottomUp")}
                          </CRadio>
                        </div>
                      </div>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </div>
            </Col>
          </Row>
        </Form>

        {/* Button */}
        {/* <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginBottom: 12,
          }}
        > */}
          {/* <ActionButtons
            onSave={onSave}
            rowSelected={1}
          /> */}
        {/* </div> */}
      </div>
      {/* Table */}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={10}
        columnFlex={0}
      />
    </div>
  );
};

export default Assignment;
