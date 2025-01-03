"use client";
import ActionButtons from "@/components/action-button";
import CSelectLaneCode from "@/components/basicUI/CapiSelect/cSelectLaneCode";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import useDebounce from "@/hook/useDebounce";
import { LaneInfo } from "@/model/berth/dinh_nghia/laneInfo";
import { getLaneDtl, getOpr } from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { BiTrash } from "react-icons/bi";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { GrNext } from "react-icons/gr";
import { IoMdSave } from "react-icons/io";
import { toast } from "react-toastify";
import "./vessel.scss";
import VesselBlock from "./VesselBlock";
interface Opr {
  unitKey?: string;
  select: boolean;
  cusCD: string;
  cusName: string;
}
function TrainSchedule() {
  // Data
  const t = useTranslations("TrainSchedule");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [oprData, setOprData] = useState<Opr[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [laneCD, setLaneCD] = useState<string>("");
  const [laneDtl, setLaneDtl] = useState<LaneInfo[]>([]);

  const fetchData = async (serviceCD?: string) => {
    try {
      const res = await getOpr(serviceCD);
      setOprData(res?.data.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  // Table data
  const columnDefs = [
    {
      headerName: "Chọn",
      field: "select",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Code",
      field: "cusCD",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Name",
      field: "cusName",
      sortable: true,
      filter: true,
    },
  ];
  // Dữ liệu cho các VesselBlock
  const [vesselData, setVesselData] = useState([
    { id: 1, name: "DAWD", code: "T", background: "#8080FF" },
    { id: 2, name: "MYPKG", code: "P", background: "#80FFFF" },
    { id: 3, name: "VNCLN", code: "C", background: "#FFFF00" },
    { id: 4, name: "VNHPH", code: "H", background: "#00FF40" },
    { id: 5, name: "LUMUT", code: "L", background: "#FFFFFF" },
    ...Array.from({ length: 5 }, (_, i) => ({
      id: 6 + i,
      name: "",
      code: "",
      background: "#FFFFFF",
    })), // Right blocks
    ...Array.from({ length: 4 }, (_, i) => ({
      id: 11 + i,
      name: "",
      code: "",
      background: "#FFFFFF",
    })), // Bottom blocks
    ...Array.from({ length: 4 }, (_, i) => ({
      id: 15 + i,
      name: "",
      code: "",
      background: "#FFFFFF",
    })), // Left blocks
  ]);

  interface VesselBlock {
    id: number;
    name: string;
    code: string;
    background: string;
  }

  interface UpdatedBlock {
    name?: string;
    code?: string;
    background?: string;
  }

  const updateBlock = (id: number, updatedBlock: UpdatedBlock) => {
    setVesselData((prevData) =>
      prevData.map((block) =>
        block.id === id ? { ...block, ...updatedBlock } : block
      )
    );
  };

  // Hàm lưu tất cả các block
  const handleSave = () => {
    console.log("Danh sách các block:", vesselData);
  };
  // Ports
  const ports = [
    "BH : MAN : MANAMA",
    "BH : SIT : SITRAN",
    "BJ : COO : COTONOW",
    "BM : BDA : HAMILTON.BEF",
    "BN : LUM : LUMUT",
    "DN : MUA : MUARA, BRUNEY",
    "BN : SER : SERIA",
    "BN : TSA : TANJONG",
    "BR : BLM : BELEM",
    "BR : BRA : PANARAGUA",
    "BR : FOR : FORTALEZA",
    "BR : GBD : GUAIBA ISLAND",
    "BR : IBB : IMBITUBA...",
  ];
  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current?.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Handle event
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Opr[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          select: false,
          cusCD: "",
          cusName: "",
        });
      }
      setOprData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(async () => {}, []);
  const onSave = useCallback(async () => {}, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  // Lấy laneCD
  const debouncedValue = useDebounce(laneCD, 500);
  // lấy dữ liệu từ laneCD
  React.useEffect(() => {
    console.log("Debounced Value:", debouncedValue);
    const fetLaneDtl = async () => {
      const res = await getLaneDtl(debouncedValue);
      setLaneDtl(res.data.data);
    };
    fetchData(debouncedValue);
    fetLaneDtl();
  }, [debouncedValue]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  if (!isClient) {
    return null;
  }

  return (
    <>
      {/* Modal */}
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onChange={(e: any) => {
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      {/* Content */}
      <LayoutContent
        layoutType={11}
        content1={
          <Row gutter={12}>
            <Col span={9}>
              <CSelectLaneCode
                style={{ width: "100%", height: 36 }}
                label="Service Code"
                onChange={(val) => {
                  setLaneCD(val); // Update the raw value
                }}
              />
            </Col>

            <Col span={9}>
              <CInputLabel
                style={{ width: "100%", height: 36 }}
                label="Service Name"
                value={(laneDtl.map((lane) => lane.portCD), "")}
              />
            </Col>

            <Col
              style={{
                display: "flex",
                gap: 12,
              }}
              span={6}
            >
              <Button
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  padding: 16,
                  height: 36,
                  color: "white",
                  backgroundColor: "#5DC9EF",
                }}
                onClick={handleSave}
              >
                <IoMdSave size={20} />
                Lưu
              </Button>
              <Button
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 16,
                  width: "100%",
                  height: 36,
                  color: "white",
                  backgroundColor: "#D83232",
                }}
              >
                <BiTrash size={20} />
                CLear
              </Button>
            </Col>
          </Row>
        }
        content2={
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Vessel schedule */}
            <div style={{ height: 400, position: "relative" }}>
              {/* Top */}
              <Row>
                {vesselData.slice(0, 6).map((vessel, index) => {
                  const isLastBlock =
                    index === vesselData.slice(0, 6).length - 1;
                  return isLastBlock ? (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={4}
                      isBottomBorder={true}
                    />
                  ) : (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={4}
                      isLongBorder={true}
                    />
                  );
                })}
              </Row>

              {/* Right */}
              <Col
                style={{
                  float: "right",
                  display: "flex",
                  flexDirection: "column",
                  height: "10%",
                  width: "16.7%",
                  position: "absolute",
                  right: 0,
                  top: 40,
                  justifyContent: "space-between",
                }}
              >
                {vesselData.slice(5, 10).map((vessel) => (
                  <VesselBlock
                    key={vessel.id}
                    id={vessel.id}
                    name={vessel.name}
                    code={vessel.code}
                    background={vessel.background}
                    onUpdate={updateBlock}
                    style={{ marginTop: 19, width: "100%" }}
                    span={24}
                    isBottomBorder={true}
                    isLeftBorder={false}
                    isLongBorder={false}
                  />
                ))}
              </Col>

              {/* Bottom */}
              <Row
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "flex-end",
                  position: "absolute",
                  width: "100%",
                  bottom: 4,
                }}
              >
                {vesselData.slice(10, 15).map((vessel, index, array) => {
                  const isLastBlock = index === array.length - 1;
                  return isLastBlock ? (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={4}
                    />
                  ) : (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={4}
                      isLongBorder={true}
                    />
                  );
                })}
              </Row>

              {/* Left */}
              <Col
                style={{
                  float: "right",
                  display: "flex",
                  flexDirection: "column",
                  height: "10%",
                  width: "16.7%",
                  position: "absolute",
                  left: 0,
                  bottom: 181,
                  justifyContent: "space-between",
                }}
              >
                {vesselData.slice(14, 18).map((vessel, index, array) => {
                  const isLastBlock = index === array.length - 1;
                  return isLastBlock ? (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={24}
                      isLongBorder
                    />
                  ) : (
                    <VesselBlock
                      key={vessel.id}
                      id={vessel.id}
                      name={vessel.name}
                      code={vessel.code}
                      style={{ marginBottom: 19, width: "100%" }}
                      background={vessel.background}
                      onUpdate={updateBlock}
                      span={24}
                      isBottomBorder
                    />
                  );
                })}
              </Col>

              {/* VESSEL */}
              <div
                style={{
                  width: "55%",
                  height: 210,
                  position: "absolute",
                  top: "25%",
                  left: "22.5%",
                  border: "1px dashed black",
                }}
                className=""
              >
                <div className="container">
                  <div className="ship">
                    <svg
                      width="145"
                      height="47"
                      viewBox="0 0 145 47"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      xmlnsXlink="http://www.w3.org/1999/xlink"
                    >
                      <rect
                        x="0.046875"
                        width="144.254"
                        height="47"
                        fill="url(#pattern0_1465_59929)"
                      />
                      <defs>
                        <pattern
                          id="pattern0_1465_59929"
                          patternContentUnits="objectBoundingBox"
                          width="1"
                          height="1"
                        >
                          <use
                            xlinkHref="#image0_1465_59929"
                            transform="matrix(0.012987 0 0 0.0398602 0 -0.0381123)"
                          />
                        </pattern>
                        <image
                          id="image0_1465_59929"
                          width="77"
                          height="27"
                          xlinkHref="data:image/png;base64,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"
                        />
                      </defs>
                    </svg>
                  </div>
                  {/* Border */}
                  <div className="hide-border"></div>
                  <div className="arrow-top">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-top-2">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-bottom">
                    <GrNext />
                    <GrNext />
                  </div>
                </div>
              </div>
            </div>
            {/* Table */}
            <>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch
                  placeholder="Tìm kiếm..."
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                >
                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                    rowSelected={rowSelected}
                  />
                </div>
              </div>
              <AgGridComponent
                rowData={oprData}
                columnDefs={columnDefs}
                maxRowsVisible={9}
                columnFlex={1}
                gridRef={gridRef}
                onSelectionChanged={onSelectionChanged}
              />
            </>
          </div>
        }
        content3={
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <CportFpodSelect
              style={{ width: "100%", height: 36 }}
              label="Cảng đích"
            />
            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 400,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              {ports.map((port, index) => (
                <div key={index} style={{ whiteSpace: "nowrap" }}>
                  {port}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              <Button
                type="primary"
                icon={<FaChevronDown size={20} />}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
              <Button
                type="primary"
                icon={<FaChevronUp size={20} />}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            </div>

            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 500,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              VNHAP
            </div>
          </div>
        }
      />
    </>
  );
}

export default TrainSchedule;
