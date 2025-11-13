/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
// AgGridComponent removed: using CraneJobGrid wrapper component
import LayoutContent from "@/components/layoutContent";
import useSocket from "@/hooks/useSocket";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import CraneJobFilter from "./_components/Filter/Filter";
import AdjustJobModal from "./_components/Modals/AdjustJobModal";
import ChangeCraneModal from "./_components/Modals/ChangeCraneModal";
import getTableCraneJobColumns from "./_components/Table/CraneJobColumn";
import CraneJobGrid from "./_components/Table/CraneJobGrid";
import { useTableData } from "./_hooks/useTableData";
import "./index.scss";
import {
  MdOutlineCancel,
  MdOutlineChangeCircle,
  MdOutlineDoneOutline,
  MdOutlineNotStarted,
} from "react-icons/md";
import { CiSettings } from "react-icons/ci";
import { GoTrash } from "react-icons/go";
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
  const [dataSocket, setDataSocket] = useState<any>(null);
  const socket = useSocket();
  useEffect(() => {
    if (!socket) return;
    // Định nghĩa hàm callback để xử lý dữ liệu nhận được
    const handleQuayJobData = (data: any) => {
      console.log("Dữ liệu socket nhận được:", data); // Hiển thị dữ liệu nhận được từ socket
      setDataSocket(data); // Lưu dữ liệu vào state
    };
    // Đăng ký lắng nghe sự kiện
    // socket.emit("message", "BEGIN_QUAYJOB"); // Gửi yêu cầu bắt đầu nhận dữ liệu công việc cầu tàu
    socket.on("BEGIN_QUAYJOB", handleQuayJobData); // Lắng nghe sự kiện BEGIN_QUAYJOB
    console.log("Kết nối socket thành công"); // Thông báo kết nối socket thành công

    return () => {
      // Dọn dẹp bằng cách xóa lắng nghe sự kiện khi component unmount
      if (socket) {
        socket.off("BEGIN_QUAYJOB", handleQuayJobData);
      }
    };
  }, [socket]);
  // In ra dữ liệu socket để kiểm tra
  console.log("Dữ liệu socket hiện tại:", dataSocket);

  // checkbox handling removed (moved into modal component)
  const [filterForm] = Form.useForm();
  const { loading, fetchData, onSelectionChanged, rowData } = useTableData();

  // handleShip removed - CraneJobFilter sets the form value
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs = getTableCraneJobColumns(t);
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
  const buttonProps = (
    <>
      {" "}
      <Cbutton
        icon={
          <>
            <MdOutlineNotStarted />
          </>
        }
        origin={{
          bgcolor: "white",
          color: "rgb(13, 71, 161)",
          hoverBgColor: "rgb(13, 71, 161)",
          hoverColor: "#fff",
          border: "1px solid rgb(13, 71, 161)",
        }}
      >
        {t("start")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <MdOutlineDoneOutline />
          </>
        }
        origin={{
          bgcolor: "white",
          color: "#198803ff",
          hoverBgColor: "#198803ff",
          hoverColor: "#fff",
          border: "1px solid #198803ff",
        }}
      >
        {t("complete")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <CiSettings />
          </>
        }
        onClick={showModal}
        origin={{
          bgcolor: "white",
          color: "rgb(13, 71, 161)",
          hoverBgColor: "rgb(13, 71, 161)",
          hoverColor: "#fff",
          border: "1px solid rgb(13, 71, 161)",
        }}
      >
        {t("adjustJob")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <MdOutlineChangeCircle />
          </>
        }
        onClick={showModalChange}
        origin={{
          bgcolor: "white",
          color: "#faad14",
          hoverBgColor: "#faad14",
          hoverColor: "#fff",
          border: "1px solid #faad14",
        }}
      >
        {t("changeCrane")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <MdOutlineCancel />
          </>
        }
        origin={{
          bgcolor: "white",
          color: "rgba(235, 11, 11, 1)",
          hoverBgColor: "rgba(235, 11, 11, 1)",
          hoverColor: "#fff",
          border: "1px solid  rgba(235, 11, 11, 1)",
        }}
      >
        {t("cancelJob")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <GoTrash />
          </>
        }
        origin={{
          bgcolor: "white",
          color: "rgba(235, 11, 11, 1)",
          hoverBgColor: "rgba(235, 11, 11, 1)",
          hoverColor: "#fff",
          border: "1px solid  rgba(235, 11, 11, 1)",
        }}
      >
        {t("deleteJob")}
      </Cbutton>
    </>
  );

  // quick filter & helper UI removed (not used in refactor)

  return (
    <div className="shipJob">
      <LayoutContent
        layoutType={4}
        content1={
          <div className="content1">
            <CraneJobFilter
              form={filterForm}
              onFinish={() => {
                const values = filterForm.getFieldsValue();
                fetchData(values.shipKey);
              }}
              t={t}
            />
          </div>
        }
        content2={
          <>
            <CraneJobGrid
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              onRowSelect={() => onSelectionChanged?.()}
              loading={loading}
              buttonProps={buttonProps}
            />
          </>
        }
      />
      <AdjustJobModal
        visible={open}
        onSave={handleOk}
        onCancel={handleCancel}
        t={t}
      />
      <ChangeCraneModal
        visible={openChange}
        onSave={handleOkChange}
        onCancel={handleCancelChange}
        t={t}
      />
    </div>
  );
}

export default ShipJob;
