/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CDistinctBlockSelect from "@/components/basicUI/CapiSelect/DistinctBlock";
import Cbutton from "@/components/basicUI/Cbutton";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Divider, Form, Radio } from "antd";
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
  const [isAssign, setIsAssign] = useState(false);
  const [isUnAssign, setIsUnAssign] = useState(false);
  const [isUnAssignAll, setIsUnAssignAll] = useState(false);

  const [selectedCells, setSelectedCells] = useState<
    {
      row: string;
      bayIdx: number;
      tier: number;
      bayName: string;
      chkOrder?: number;
    }[]
  >([]);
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
      const headers = allData.header; // DTO array of bays
      const cols: Column[] = [
        { field: "rowNo", headerName: "Row No" },
        ...headers.map((h: any) => ({
          field: `bay_${h.ndx}`,
          headerName: `${h.bno2?.padStart(2, "0") ?? ""}(${
            h.bno4?.padStart(2, "0") ?? ""
          })`,
        })),
      ];
      setColumnDefs(cols);

      let assigned: dtoAssignedEquipmentAreas[] = [];
      if (equipSelect) {
        const respAssign = await getAssignedEquipmentAreas(
          blockSelect,
          equipSelect
        );
        assigned = respAssign.data || [];
      }
      const rows = (allData.rowNo || []).map((r: dtoAssignmentRow) => {
        const paddedRow = r.rno.toString().padStart(2, "0");
        const base: any = { rowNo: paddedRow, id: paddedRow };
        headers.forEach((h: any) => {
          const bayKey = `bay_${h.ndx}`;
          const bayHeader = `${h.bno2?.padStart(2, "0") ?? ""}(${
            h.bno4?.padStart(2, "0") ?? ""
          })`;
          const found = assigned.find(
            (item: any) => item.row === paddedRow && item.bay === bayHeader
          );

          base[bayKey] = found ? found.chkOrder : "";
        });

        return base;
      });

      setRowData(rows);
    } catch (err: any) {
      toast.error(err?.response?.data || "Error fetching data");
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

  const handleMouseDown = (
    row: string,
    bayIdx: number,
    tier: number,
    bayName: string
  ) => {
    // setDragStart({ row, bayIdx, tier, bayName });
    // setTempCells([{ row, bayIdx, tier, bayName }]);
    // setIsDragging(true);

    setSelectedCells([]); // clear vùng chọn cũ
    setDragStart({ row, bayIdx, tier, bayName });
    setTempCells([{ row, bayIdx, tier, bayName }]);
    setIsDragging(true);
  };

  const handleMouseMove = (row: string, bayIdx: number, tier: number) => {
    if (!isDragging || !dragStart) return;

    const rows = rowData.map((r) => r.rowNo);
    const sRowIdx = rows.indexOf(dragStart.row);
    const eRowIdx = rows.indexOf(row);

    if (sRowIdx < 0 || eRowIdx < 0) return;

    const [r0, r1] = [Math.min(sRowIdx, eRowIdx), Math.max(sRowIdx, eRowIdx)];
    const [b0, b1] = [
      Math.min(dragStart.bayIdx, bayIdx),
      Math.max(dragStart.bayIdx, bayIdx),
    ];
    const [t0, t1] = [
      Math.min(dragStart.tier, tier),
      Math.max(dragStart.tier, tier),
    ];

    const newCells: any[] = [];

    for (let ri = r0; ri <= r1; ri++) {
      for (let bi = b0; bi <= b1; bi++) {
        for (let ti = t0; ti <= t1; ti++) {
          const rowNo = rows[ri];
          // const col = columnDefs[bi + 1];
          const field = `bay_${bi}`;
          const col = columnDefs.find((c) => c.field === field);
          if (!col) continue;

          // const field = col.field;
          // const assignedValue = rowData[ri]?.[field];
          // if (assignedValue) continue;

          newCells.push({
            row: rowNo,
            bayIdx: bi,
            tier: ti,
            field,
          });
        }
      }
    }

    setTempCells(newCells);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setSelectedCells(tempCells);

    // Xóa vùng tạm
    setTempCells([]);
    setDragStart(null);
  };

  const handleAssign = () => {
    if (!selectedCells.length) return;

    const rowFirst = form.getFieldValue("numberingOrder") === "rowFirst";
    const direction = form.getFieldValue("direction");

    const rows = rowData.map((r) => r.rowNo);

    // Sort theo radio
    const sorted = [...selectedCells]
      .filter((cell) => {
        const row = rowData.find((r) => r.rowNo === cell.row);
        const val = row?.[`bay_${cell.bayIdx}`];
        return !val; // Chỉ giữ ô chưa được đánh số
      })
      .sort((a, b) => {
        const rA = rows.indexOf(a.row);
        const rB = rows.indexOf(b.row);
        const bA = a.bayIdx;
        const bB = b.bayIdx;

        let rowCompare = rA - rB;
        let colCompare = bA - bB;

        switch (direction) {
          case "leftToRightTopDown":
            return rowFirst
              ? rowCompare || colCompare
              : colCompare || rowCompare;
          case "rightToLeftTopDown":
            colCompare = -colCompare;
            return rowFirst
              ? rowCompare || colCompare
              : colCompare || rowCompare;
          case "leftToRightBottomUp":
            rowCompare = -rowCompare;
            return rowFirst
              ? rowCompare || colCompare
              : colCompare || rowCompare;
          case "rightToLeftBottomUp":
            rowCompare = -rowCompare;
            colCompare = -colCompare;
            return rowFirst
              ? rowCompare || colCompare
              : colCompare || rowCompare;
          default:
            return 0;
        }
      });

    let maxOrder = Math.max(
      0,
      ...rowData.flatMap((r) =>
        columnDefs.slice(1).map((c) => +r[c.field] || 0)
      )
    );

    const assignments = sorted.map((cell) => {
      const chkOrder = ++maxOrder;
      rowData.forEach((r) => {
        if (r.rowNo === cell.row) r[`bay_${cell.bayIdx}`] = chkOrder;
      });
      return { ...cell, chkOrder };
    });

    setRowData([...rowData]);
    setSelectedCells(assignments);
    setIsAssign(true);
    setTempCells([]);
  };

  const handleUnassign = () => {
    if (!selectedCells.length) return;

    // 1. Xóa giá trị ở các ô đã chọn
    const newData = rowData.map((r) => ({ ...r }));
    selectedCells.forEach((cell) => {
      const row = newData.find((r) => r.rowNo === cell.row);
      if (row) {
        row[`bay_${cell.bayIdx}`] = "";
      }
    });

    // 2. Lấy danh sách tất cả các ô còn số, kèm oldOrder
    const remaining: {
      row: string;
      bayIdx: number;
      oldOrder: number;
    }[] = [];
    newData.forEach((r) => {
      columnDefs.slice(1).forEach((col) => {
        const idx = Number(col.field.replace("bay_", ""));
        const val = +r[col.field] || 0;
        if (val > 0) {
          remaining.push({ row: r.rowNo, bayIdx: idx, oldOrder: val });
        }
      });
    });

    // 3. Sắp xếp theo oldOrder và re-assign thứ tự mới
    remaining.sort((a, b) => a.oldOrder - b.oldOrder);
    remaining.forEach((cell, i) => {
      const newOrder = i + 1;
      const row = newData.find((r) => r.rowNo === cell.row);
      if (row) {
        row[`bay_${cell.bayIdx}`] = newOrder;
      }
    });

    // 4. Cập nhật state
    setRowData(newData);
    setSelectedCells([]);
    setIsUnAssign(true);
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
    setIsUnAssignAll(true);
  };

  const handleSave = async () => {
    // // Kiểm tra nếu không có ô nào được gán số
    // const hasChanges = rowData.some((row) =>
    //   columnDefs.slice(1).some((col) => +row[col.field] > 0)
    // );
  
    if ( !isAssign && !isUnAssign && !isUnAssignAll) {
      toast.warning("Không có dữ liệu bị thay đổi");
      return;
    }
  
    const assignmentsPayload = rowData.flatMap((r, rowIdx) =>
      columnDefs.slice(1).flatMap((col) => {
        const bayIdx = Number(col.field.replace("bay_", ""));
        const chkOrder = +r[col.field];
  
        if (chkOrder !== 0) {
          return {
            bay: col.headerName, // hoặc format lại nếu cần
            row: r.rowNo,
            bayIdx: String(bayIdx),
            rowIdx: String(rowIdx + 1),
            chkOrder,
          };
        }
  
        return []; // Bỏ qua nếu chkOrder = 0
      })
    );
  
    const payload = {
      equNo: equipSelect,
      block: blockSelect,
      mode: form.getFieldValue("mode") || "block",
      assignments: assignmentsPayload,
    };
  
    await addAssignedEquipmentAreas(payload);
    toast.success("Phân bổ thiết bị thành công");
    setIsAssign(false);
setIsUnAssign(false);
setIsUnAssignAll(false);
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
          marginBottom: "12px",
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
          initialValues={{
            numberingOrder: "rowFirst",
            direction: "leftToRightTopDown",
          }}
        >
          <div className="filter-container">
            {/* Part 1 */}
            <div className="part1">
              <div className="block-filter">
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
                        showSearch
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
                        showSearch
                        disabled={!activeSelects.block} // Disable nếu không check
                      />
                    </Form.Item>
                  </div>
                </div>
              </div>
              {/* Part 2 */}
              <div className="area-filter">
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
                          origin={{
                            bgcolor: "#D83232",
                            hoverBgColor: "#D83232",
                          }}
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
                </div>
              </div>
            </div>
            {/* <div className="divider"></div> */}
            <Divider style={{ margin: 0, height: "140px" }} type="vertical" />
            <div className="direc-filter">
              <Form.Item style={{ padding: 0, width: "100%" }}>
                <div className="select_group">
                  <Form.Item style={{ width: "100%" }} name="numberingOrder">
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
                      <div className="select_group-col">
                        <CRadio value="rowFirst">
                          <>{t("numberByRowFirst")}</>
                        </CRadio>
                      </div>
                      <div className="select_group-col">
                        <CRadio value="bayFirst">
                          {t("numberByBayFirst")}
                        </CRadio>
                      </div>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Form.Item>

              <Form.Item style={{ padding: 0, width: "100%" }} name="direction">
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
        </Form>
      </div>
      <div
        style={{ display: "flex", justifyContent: "flex-end", width: "100%" }}
      >
        <ActionButtons hideAdd hideDelete hideDivider onSave={handleSave} />
      </div>
      <Draggable handle=".draggable-handle" onStop={() => setTempCells([])}>
        <div className="grid-container" onMouseUp={() => setTempCells([])}>
          {/* Header */}
          <div className="grid-row header-row">
            <div className="grid-cell header-cell">Row No</div>
            {columnDefs.slice(1).map((col) => (
              <div
                key={col.field}
                className="grid-cell header-cell highlight-cell"
              >
                Bay {col.headerName}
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
                const rowKey = String(row.rowNo);
                const isSelected = selectedCells.some(
                  (c) => c.row === rowKey && c.bayIdx === bayIdx && c.tier === 1
                );

                return (
                  <div
                    key={`cell-${rowKey}-${bayIdx}`}
                    className={`grid-cell${isSelected ? " selected" : ""}`}
                    onMouseDown={() =>
                      handleMouseDown(rowKey, bayIdx, 1, col.headerName)
                    }
                    onMouseMove={() => handleMouseMove(rowKey, bayIdx, 1)}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={() => {
                      if (isDragging) handleMouseMove(rowKey, bayIdx, 1);
                    }}
                  >
                    {row[col.field]}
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
