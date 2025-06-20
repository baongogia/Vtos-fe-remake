/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CDistinctBlockSelect from "@/components/basicUI/CapiSelect/DistinctBlock";
import Cbutton from "@/components/basicUI/Cbutton";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IoMdClose } from "react-icons/io";
import "./index.scss";
import { toast } from "react-toastify";
import {
  addAssignedEquipmentAreas,
  getAssignedEquipmentAreas,
  getBayHeaderByBlock,
  getEquipment,
} from "@/services/mc/api";
import {
  dtoAssignedEquipmentAreas,
  dtoAssignment,
  dtoAssignmentRow,
} from "@/model/mc/bai/equipmentAllocationAssignment";
import Cselect from "@/components/basicUI/Cselect";
import CRadio from "@/components/basicUI/Cradio";
import ActionButtons from "@/components/action-button";
import Draggable from "react-draggable";
type Column = { field: string; headerName: string };


const Assignment: React.FC = () => {
  const t = useTranslations("EquipmentAllocation");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [blockSelect, setBlockSelect] = useState("");
  const [equipSelect, setEquipSelect] = useState("");
  const [rowData, setRowData] = useState<any[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [columnDefs, setColumnDefs] = useState<Column[]>([]);
  const [selectedCells, setSelectedCells] = useState<{
    row: string;
    bayIdx: number;
    tier: number;
    bayName: string;
    chkOrder?: number;
  }[]>([]);
  const [tempCells, setTempCells] = useState<typeof selectedCells>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{
    row: string;
    bayIdx: number;
    tier: number;
    bayName: string;
  } | null>(null);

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
      const headers = allData.header;   // DTO array of bays
      const cols: Column[] = [
        { field: "rowNo", headerName: "Row No" },
        ...headers.map((h: any) => ({
          field: `bay_${h.ndx}`,
          headerName: `Bay ${h.bno2?.padStart(2, "0") ?? ""}(${h.bno4?.padStart(2, "0") ?? ""})`,
        }))
      ];
      setColumnDefs(cols);

      let assigned: dtoAssignedEquipmentAreas[] = [];
      if (equipSelect) {
        const respAssign = await getAssignedEquipmentAreas(blockSelect, equipSelect);
        assigned = respAssign.data || [];
      }
      const rows = (allData.rowNo || []).map((r: dtoAssignmentRow) => {
        const paddedRow = r.rno.toString().padStart(2, "0");
        const base: any = { rowNo: paddedRow, id: paddedRow }; // <- SỬA Ở ĐÂY
      
        headers.forEach((h: any) => {
          const bayHeader = `Bay ${h.bno2?.padStart(2, "0") ?? ""}(${h.bno4?.padStart(2, "0") ?? ""})`;
        
          const found = assigned.find((item: any) =>
            item.row === paddedRow && item.bay === bayHeader // <- FIX CHÍNH Ở ĐÂY
          );
        
          base[`bay_${h.ndx}`] = found ? found.chkOrder : "";
        });
        
        return base;
      });
      
      setRowData(rows);
    } catch (err: any) {
      toast.error(err?.response?.data || 'Error fetching data');
    }
  }, [blockSelect, equipSelect]);

  useEffect(() => {
    fetchEquipment();
  }, []);

  useEffect(() => {
    if (blockSelect || (blockSelect && equipSelect)) {
      fetchData();
    }
  }, [blockSelect, equipSelect, fetchData]);

  const handleMouseDown = (row: string, bayIdx: number, tier: number, bayName: string) => {
    setDragStart({ row, bayIdx, tier, bayName });
    setTempCells([{ row, bayIdx, tier, bayName }]);
    setIsDragging(true);
  };

  const handleMouseMove = (row: string, bayIdx: number, tier: number) => {
    if (!isDragging || !dragStart || bayIdx !== dragStart.bayIdx) return;
    const rows = rowData.map(r => r.rowNo);
    const sIdx = rows.indexOf(dragStart.row);
    const cIdx = rows.indexOf(row);
    if (sIdx < 0 || cIdx < 0) return;
    const [r0, r1] = [Math.min(sIdx, cIdx), Math.max(sIdx, cIdx)];
    const [t0, t1] = [Math.min(dragStart.tier, tier), Math.max(dragStart.tier, tier)];
    const newCells: any[] = [];
    for (let ri = r0; ri <= r1; ri++) {
      for (let ti = t0; ti <= t1; ti++) {
        newCells.push({ row: rows[ri], bayIdx, tier: ti, bayName: dragStart.bayName });
      }
    }
    setTempCells(newCells);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
  
    // Thêm tempCells vào selectedCells (loại trùng)
    setSelectedCells(prev => {
      const merged = [...prev];
      tempCells.forEach(tc => {
        const exists = merged.some(sc =>
          sc.row === tc.row &&
          sc.bayIdx === tc.bayIdx &&
          sc.tier  === tc.tier
        );
        if (!exists) merged.push(tc);
      });
      return merged;
    });
  
    // Xóa vùng tạm
    setTempCells([]);
    setDragStart(null);
  };
  
  const handleAssign = () => {
    if (!selectedCells.length) return;
    // const direction = form.getFieldValue('direction');
    const rowFirst = form.getFieldValue('numberingOrder') === 'rowFirst';
    let maxOrder = Math.max(0, ...rowData.flatMap(r => columnDefs.slice(1).map(c => +r[c.field] || 0)));
    const sorted = [...selectedCells].sort((a, b) => {
      const rA = rowData.findIndex(r => r.rowNo === a.row);
      const rB = rowData.findIndex(r => r.rowNo === b.row);
      if (rowFirst) return rA - rB;
      return a.bayIdx - b.bayIdx;
    });
    const assignments = sorted.map(cell => {
      const chkOrder = ++maxOrder;
      rowData.forEach(r => { if (r.rowNo === cell.row) r[`bay_${cell.bayIdx}`] = chkOrder; });
      return { ...cell, chkOrder };
    });
    setRowData([...rowData]);
    setSelectedCells(assignments);
  };

  const handleUnassign = () => {
    if (!selectedCells.length) return;
    const newData = [...rowData];
    // remove
    selectedCells.forEach(cell => {
      newData.forEach(r => { if (r.rowNo === cell.row) r[`bay_${cell.bayIdx}`] = ''; });
    });
    // collect remaining and reindex
    const remaining: { row: string; bayIdx: number; order: number }[] = [];
    newData.forEach(r => {
      columnDefs.slice(1).forEach((col, i) => {
        const val = +r[col.field] || 0;
        if (val) remaining.push({ row: r.rowNo, bayIdx: i, order: val });
      });
    });
    remaining.sort((a, b) => a.order - b.order);
    remaining.forEach((item, idx) => {
      newData.forEach(r => {
        if (r.rowNo === item.row) r[`bay_${item.bayIdx}`] = idx + 1;
      });
    });
    setRowData(newData);
    setSelectedCells([]);
  };

  const handleSave = async () => {
    const payload = {
      equNo: equipSelect,
      block: blockSelect,
      mode: form.getFieldValue('mode') || 'block',
      assignments: selectedCells.map(c => {
        const rowIdxNum = rowData.findIndex(r => r.rowNo === c.row);
        return {
          bay: c.bayName,
          row: c.row,
          bayIdx: String(c.bayIdx),            // ép về string
          rowIdx: String(rowIdxNum),            // ép về string
          chkOrder: c.chkOrder ?? 0,
        };
      }),
    };
    await addAssignedEquipmentAreas(payload);
    toast.success('Saved');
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
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <ActionButtons
          hideAdd
          hideDelete
          hideDivider
          onSave={handleSave}
        />
      </div>
      <Draggable handle=".draggable-handle">
  <div className="grid-container">
    {/* Header */}
    <div className="grid-row header-row">
      <div className="grid-cell header-cell">Row No</div>
      {columnDefs.slice(1).map(col => (
        <div key={col.field} className="grid-cell header-cell">
          {col.headerName}
        </div>
      ))}
    </div>

    {/* Data rows */}
    {rowData.map((row, ri) => (
      <div key={ri} className="grid-row">
        <div className="grid-cell highlight-cell">
          {row.rowNo.toString().padStart(2, "0")}
        </div>
        {columnDefs.slice(1).map((col) => {
  const bayIdx = Number(col.field?.replace("bay_", ""));
  // const rowKey = row.rowNo.toString().padStart(2, "0");
  const rowKey = String(row.rowNo);

  const isSelecting = tempCells.some(c =>
    c.row === rowKey && c.bayIdx === bayIdx && c.tier === 1
  );
  const isSelected = selectedCells.some(c =>
    c.row === rowKey && c.bayIdx === bayIdx && c.tier === 1
  );

  let cls = "grid-cell";
  if (isSelected) cls += " selected";
  else if (isSelecting) cls += " selecting";

  return (
    <div
      key={`cell-${rowKey}-${bayIdx}`}
      className={cls}
      onMouseDown={() => handleMouseDown(rowKey, bayIdx, 1, col.headerName)}
      onMouseMove={() => handleMouseMove(rowKey, bayIdx, 1)}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        if (isDragging) handleMouseMove(rowKey, bayIdx, 1);
      }}
    >
      {row[col.field]} {/* giá trị hiển thị từ rowData */}
    </div>
  );
})}

      </div>
    ))}
  </div>
</Draggable>

    </div>
  );
};

export default Assignment;
