"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import "./index.scss";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Button, Divider } from "antd";
import Cmodal from "@/components/basicUI/Cmodal";
import { IoSaveOutline } from "react-icons/io5";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { CheckboxChangeEvent } from "antd/es/checkbox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import TextArea from "antd/es/input/TextArea";
import { FaExchangeAlt } from "react-icons/fa";
interface ShipJob {
  id?: string;
  job: string; // Công Việc
  vesselTrip: string; // Tàu Chuyến
  containerNumber: string; // Số Container
  jobType: string; // Loại CV
  yBlock: string; // Y-Block
  yBay: string; // Y-bay
  yRow: string; // Y-Row
  yTier: string; // Y-tier
  region: string; // Vùng
  isoSize: string; // Kích cỡ ISO
  fullEmpty: string; // F/E
  weight: number; // Trọng lượng
  pod: string; // POD
  containerStatus: string; // Tình trạng Container
  vesselCrane: string; // Cẩu tàu
  bSNumber: string; // B.S number
  cSNumber: string; // C.S number
  vBayRowTier: string; // vBay-vRow-vTier
  vlsPos: string; // Vls-Pos
  trailer: string; // Xe kéo
  sealNo: string; // SealNo
  sealNo1: string; // SealNo1
  sealNo2: string; // SealNo2
  pol: string; // POL
  fpod: string; // FPOD
  customsClearance: string; // Thanh Lý HQ
}

function ShipJob() {
  const t = useTranslations("ShipJob");
  const gridRef = useRef<AgGridReact>(null);
  const [isChecked, setIsChecked] = useState(false);

  // Xử lý khi checkbox thay đổi trạng thái
  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    setIsChecked(e.target.checked);
  };
  const rowData: ShipJob[] = [
    {
      id: "1",
      job: "A",
      vesselTrip: "HABL(239N/240E)",
      containerNumber: "C123456",
      jobType: "Type A",
      yBlock: "B01",
      yBay: "01",
      yRow: "5",
      yTier: "4",
      region: "North",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 20000,
      pod: "POD1",
      containerStatus: "Available",
      vesselCrane: "Crane A",
      bSNumber: "BS-123",
      cSNumber: "CS-456",
      vBayRowTier: "01-02-03",
      vlsPos: "Position A",
      trailer: "Trailer 1",
      sealNo: "Seal123",
      sealNo1: "Seal456",
      sealNo2: "Seal789",
      pol: "POL-A",
      fpod: "FPOD-X",
      customsClearance: "Cleared",
    },
    {
      id: "2",
      job: "Unload",
      vesselTrip: "MSC-101",
      containerNumber: "C654321",
      jobType: "Type B",
      yBlock: "B02",
      yBay: "02",
      yRow: "6",
      yTier: "5",
      region: "South",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 15000,
      pod: "POD2",
      containerStatus: "In Transit",
      vesselCrane: "Crane B",
      bSNumber: "BS-789",
      cSNumber: "CS-012",
      vBayRowTier: "02-04-06",
      vlsPos: "Position B",
      trailer: "Trailer 2",
      sealNo: "Seal321",
      sealNo1: "Seal654",
      sealNo2: "Seal987",
      pol: "POL-B",
      fpod: "FPOD-Y",
      customsClearance: "Pending",
    },
    {
      id: "3",
      job: "Loading",
      vesselTrip: "ONE-555",
      containerNumber: "C111222",
      jobType: "Type C",
      yBlock: "B03",
      yBay: "03",
      yRow: "7",
      yTier: "6",
      region: "East",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 12000,
      pod: "POD3",
      containerStatus: "Loaded",
      vesselCrane: "Crane C",
      bSNumber: "BS-234",
      cSNumber: "CS-567",
      vBayRowTier: "03-06-09",
      vlsPos: "Position C",
      trailer: "Trailer 3",
      sealNo: "Seal456",
      sealNo1: "Seal789",
      sealNo2: "Seal123",
      pol: "POL-C",
      fpod: "FPOD-Z",
      customsClearance: "Approved",
    },
    {
      id: "4",
      job: "Inspection",
      vesselTrip: "HMM-204",
      containerNumber: "C333444",
      jobType: "Type D",
      yBlock: "B04",
      yBay: "04",
      yRow: "8",
      yTier: "7",
      region: "West",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 17000,
      pod: "POD4",
      containerStatus: "Available",
      vesselCrane: "Crane D",
      bSNumber: "BS-345",
      cSNumber: "CS-678",
      vBayRowTier: "04-08-12",
      vlsPos: "Position D",
      trailer: "Trailer 4",
      sealNo: "Seal567",
      sealNo1: "Seal890",
      sealNo2: "Seal234",
      pol: "POL-D",
      fpod: "FPOD-A",
      customsClearance: "Pending",
    },
    {
      id: "5",
      job: "Unload",
      vesselTrip: "HAPAG-407",
      containerNumber: "C555666",
      jobType: "Type E",
      yBlock: "B05",
      yBay: "05",
      yRow: "9",
      yTier: "8",
      region: "Central",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 13000,
      pod: "POD5",
      containerStatus: "Damaged",
      vesselCrane: "Crane E",
      bSNumber: "BS-456",
      cSNumber: "CS-789",
      vBayRowTier: "05-10-15",
      vlsPos: "Position E",
      trailer: "Trailer 5",
      sealNo: "Seal678",
      sealNo1: "Seal123",
      sealNo2: "Seal456",
      pol: "POL-E",
      fpod: "FPOD-B",
      customsClearance: "Under Review",
    },
    {
      id: "6",
      job: "Load",
      vesselTrip: "CMA-501",
      containerNumber: "C777888",
      jobType: "Type F",
      yBlock: "B06",
      yBay: "06",
      yRow: "10",
      yTier: "9",
      region: "North",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 20000,
      pod: "POD6",
      containerStatus: "Waiting",
      vesselCrane: "Crane F",
      bSNumber: "BS-567",
      cSNumber: "CS-890",
      vBayRowTier: "06-12-18",
      vlsPos: "Position F",
      trailer: "Trailer 6",
      sealNo: "Seal890",
      sealNo1: "Seal234",
      sealNo2: "Seal567",
      pol: "POL-F",
      fpod: "FPOD-C",
      customsClearance: "Pending",
    },
    {
      id: "7",
      job: "Docking",
      vesselTrip: "APL-601",
      containerNumber: "C999000",
      jobType: "Type G",
      yBlock: "B07",
      yBay: "07",
      yRow: "11",
      yTier: "10",
      region: "South",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 25000,
      pod: "POD7",
      containerStatus: "Available",
      vesselCrane: "Crane G",
      bSNumber: "BS-678",
      cSNumber: "CS-901",
      vBayRowTier: "07-14-21",
      vlsPos: "Position G",
      trailer: "Trailer 7",
      sealNo: "Seal901",
      sealNo1: "Seal345",
      sealNo2: "Seal678",
      pol: "POL-G",
      fpod: "FPOD-D",
      customsClearance: "Approved",
    },
    {
      id: "8",
      job: "Inspection",
      vesselTrip: "MSC-811",
      containerNumber: "C123123",
      jobType: "Type H",
      yBlock: "B08",
      yBay: "08",
      yRow: "12",
      yTier: "11",
      region: "East",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 16000,
      pod: "POD8",
      containerStatus: "Under Inspection",
      vesselCrane: "Crane H",
      bSNumber: "BS-789",
      cSNumber: "CS-012",
      vBayRowTier: "08-16-24",
      vlsPos: "Position H",
      trailer: "Trailer 8",
      sealNo: "Seal012",
      sealNo1: "Seal456",
      sealNo2: "Seal789",
      pol: "POL-H",
      fpod: "FPOD-E",
      customsClearance: "Pending",
    },
    {
      id: "9",
      job: "Unload",
      vesselTrip: "OOCL-901",
      containerNumber: "C454545",
      jobType: "Type I",
      yBlock: "B09",
      yBay: "09",
      yRow: "13",
      yTier: "12",
      region: "West",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 30000,
      pod: "POD9",
      containerStatus: "In Port",
      vesselCrane: "Crane I",
      bSNumber: "BS-890",
      cSNumber: "CS-345",
      vBayRowTier: "09-18-27",
      vlsPos: "Position I",
      trailer: "Trailer 9",
      sealNo: "Seal234",
      sealNo1: "Seal567",
      sealNo2: "Seal890",
      pol: "POL-I",
      fpod: "FPOD-F",
      customsClearance: "Cleared",
    },
    {
      id: "10",
      job: "Loading",
      vesselTrip: "Evergreen-213",
      containerNumber: "C565656",
      jobType: "Type J",
      yBlock: "B10",
      yBay: "10",
      yRow: "14",
      yTier: "13",
      region: "North",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 18000,
      pod: "POD10",
      containerStatus: "Ready",
      vesselCrane: "Crane J",
      bSNumber: "BS-1234",
      cSNumber: "CS-4567",
      vBayRowTier: "10-20-30",
      vlsPos: "Position J",
      trailer: "Trailer 10",
      sealNo: "Seal345",
      sealNo1: "Seal678",
      sealNo2: "Seal123",
      pol: "POL-J",
      fpod: "FPOD-G",
      customsClearance: "Approved",
    },
    {
      id: "11",
      job: "Unload",
      vesselTrip: "Cosco-707",
      containerNumber: "C787878",
      jobType: "Type K",
      yBlock: "B11",
      yBay: "11",
      yRow: "15",
      yTier: "14",
      region: "South",
      isoSize: "20ft",
      fullEmpty: "Full",
      weight: 22000,
      pod: "POD11",
      containerStatus: "In Transit",
      vesselCrane: "Crane K",
      bSNumber: "BS-2345",
      cSNumber: "CS-6789",
      vBayRowTier: "11-22-33",
      vlsPos: "Position K",
      trailer: "Trailer 11",
      sealNo: "Seal456",
      sealNo1: "Seal789",
      sealNo2: "Seal234",
      pol: "POL-K",
      fpod: "FPOD-H",
      customsClearance: "Under Review",
    },
    {
      id: "12",
      job: "Docking",
      vesselTrip: "NYK-505",
      containerNumber: "C989898",
      jobType: "Type L",
      yBlock: "B12",
      yBay: "12",
      yRow: "16",
      yTier: "15",
      region: "Central",
      isoSize: "40ft",
      fullEmpty: "Empty",
      weight: 19500,
      pod: "POD12",
      containerStatus: "Docked",
      vesselCrane: "Crane L",
      bSNumber: "BS-3456",
      cSNumber: "CS-7890",
      vBayRowTier: "12-24-36",
      vlsPos: "Position L",
      trailer: "Trailer 12",
      sealNo: "Seal567",
      sealNo1: "Seal890",
      sealNo2: "Seal345",
      pol: "POL-L",
      fpod: "FPOD-I",
      customsClearance: "Cleared",
    },
  ];

  const columnDefs = [
    { headerName: t("job"), field: "job" },
    { headerName: t("vesselTrip"), field: "vesselTrip" },
    { headerName: t("containerNumber"), field: "containerNumber" },
    { headerName: t("jobType"), field: "jobType" },
    { headerName: t("yBlock"), field: "yBlock" },
    { headerName: t("yBay"), field: "yBay" },
    { headerName: t("yRow"), field: "yRow" },
    { headerName: t("yTier"), field: "yTier" },
    { headerName: t("region"), field: "region" },
    { headerName: t("isoSize"), field: "isoSize" },
    { headerName: t("fullEmpty"), field: "fullEmpty" },
    { headerName: t("weight"), field: "weight" },
    { headerName: t("pod"), field: "pod" },
    { headerName: t("containerStatus"), field: "containerStatus" },
    { headerName: t("vesselCrane"), field: "vesselCrane" },
    { headerName: t("bSNumber"), field: "bSNumber" },
    { headerName: t("cSNumber"), field: "cSNumber" },
    { headerName: t("vBayRowTier"), field: "vBayRowTier" },
    { headerName: t("vlsPos"), field: "vlsPos" },
    { headerName: t("trailer"), field: "trailer" },
    { headerName: t("sealNo"), field: "sealNo" },
    { headerName: t("sealNo1"), field: "sealNo1" },
    { headerName: t("sealNo2"), field: "sealNo2" },
    { headerName: t("pol"), field: "pol" },
    { headerName: t("fpod"), field: "fpod" },
    { headerName: t("customsClearance"), field: "customsClearance" },
  ];
  const [open, setOpen] = useState(false);

  const showModal = () => {
    setOpen(true);
  };
  const handleOk = () => {
    setOpen(false);
  };

  const handleCancel = () => {
    setOpen(false);
  };
  const [openChange, setOpenChange] = useState(false);

  const showModalChange = () => {
    setOpenChange(true);
  };
  const handleOkChange = () => {
    setOpenChange(false);
  };

  const handleCancelChange = () => {
    setOpenChange(false);
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  return (
    <div className="shipJob">
      <LayoutContent
        layoutType={4}
        content1={
          <div className="content1">
            <InputShip />
            <Cbutton
              origin={{
                color: "#5DC9EF",
                bgcolor: "#e8f7fd",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
            >
              Bắt đầu
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "#1CCA93",
                hoverBgColor: "Green",
                border: "1px solid green",
              }}
            >
              Hoàn tất
            </Cbutton>
            <Cbutton
              onClick={showModal}
              origin={{
                color: "#5DC9EF",
                bgcolor: "#e8f7fd",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
            >
              Điều chỉnh công việc
            </Cbutton>
            <Cbutton
              onClick={showModalChange}
              origin={{
                color: "#5DC9EF",
                bgcolor: "#e8f7fd",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
            >
              Thay đổi cẩu tàu
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
            >
              Hủy công việc
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
            >
              Xóa công việc
            </Cbutton>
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
                opacity: "0.3 : 1",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> Truy vấn
            </Button>
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <div style={{ display: "flex", alignItems: "center" }}>
                <h3>Tổng số Cont:</h3>
                <h2 style={{ color: "red" }}>12</h2>
              </div>
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              // columnFlex={1}
            />
          </>
        }
      />
      <Cmodal
        className="shipJob__modal"
        open={open}
        title={<p className="hearderModal">Điều Chỉnh Công Việc</p>}
        width={800}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "right",
              gap: "5px",
            }}
          >
            <Cbutton
              origin={{
                color: "#fff",
                bgcolor: "#5DC9EF",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
              onClick={handleOk}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "5px",
                }}
              >
                <IoSaveOutline />

                <p>Lưu</p>
              </div>
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
              onClick={handleCancel}
            >
              Hủy
            </Cbutton>
          </div>
        }
      >
        {" "}
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          Xe kéo
        </Divider>
        <div className="xekeo">
          <Cselect
            placeholder="Thông tin xe kéo"
            showSearch
            style={{ width: 200 }}
            options={[
              {
                value: "1",
                label: "Not Identified",
              },
              {
                value: "2",
                label: "Closed",
              },
              {
                value: "3",
                label: "Communicated",
              },
              {
                value: "4",
                label: "Identified",
              },
              {
                value: "5",
                label: "Resolved",
              },
              {
                value: "6",
                label: "Cancelled",
              },
            ]}
          />
          <CcheckBox
            checked={isChecked} // Trạng thái checkbox (đã chọn hoặc chưa)
            onChange={handleCheckboxChange} // Hàm xử lý khi checkbox thay đổi
            disabled={false} // Có thể đặt là true nếu cần vô hiệu hóa checkbox
            className="my-custom-checkbox" // CSS lớp tùy chỉnh nếu cần
          >
            Thay đổi tất cả
          </CcheckBox>
        </div>
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          Số Seal
        </Divider>
        <div className="xekeo">
          <CInputLabel label="Seal No" />
          <CInputLabel label="Seal No1" />
          <CInputLabel label="Seal No2" />
        </div>
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          Ghi Chú
        </Divider>
        <TextArea rows={4} style={{ color: "#999", fontSize: "16px" }} />
      </Cmodal>

      <Cmodal
        className="shipJob__modal"
        open={openChange}
        title={<p className="hearderModal">Thay Đổi Cẩu Tàu</p>}
        width={800}
        onOk={handleOkChange}
        onCancel={handleCancelChange}
        footer={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "right",
              gap: "5px",
            }}
          >
            <Cbutton
              origin={{
                color: "#fff",
                bgcolor: "#5DC9EF",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
              onClick={handleOkChange}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "5px",
                }}
              >
                <IoSaveOutline />

                <p>Lưu</p>
              </div>
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
              onClick={handleCancelChange}
            >
              Hủy
            </Cbutton>
          </div>
        }
      >
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          Số Seal
        </Divider>
        <div className="xekeo">
          <CInputLabel label="Cẩu tàu" disabled />
          <FaExchangeAlt size={50} style={{ color: "#5DC9EF" }} />
          <CInputLabel label="Thay đổi cẩu tàu" />
        </div>
      </Cmodal>
    </div>
  );
}

export default ShipJob;
