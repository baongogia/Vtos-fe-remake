/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { getCVCT } from "@/services/mc/api";
import useSocket from "@/hooks/useSocket";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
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
  const [selectedShipKey, setSelectedShipKey] = useState<any>();
  const mes = useTranslations("HandleNotion");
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

  // Xử lý khi checkbox thay đổi trạng thái
  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    setIsChecked(e.target.checked);
  };
  const isActionRef = useRef("");
  const [rowData, setRowData] = useState<ShipJob[]>([]);

  const handleShip = (ship: any) => {
    setSelectedShipKey(ship?.shipKey);
  };
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const fetchDataCus = useCallback(
    async (selectedShipKey: string) => {
      if (!selectedShipKey) {
          showWarning(mes("warning.selectShipFirst")); 
        return;
      }
      try {
        const searchFilter: any = [];
        console.log("selectedShipKey:", selectedShipKey);
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "=",
            value: selectedShipKey,
          });
        console.log("searchFilter:", searchFilter);

        const res = await getCVCT(searchFilter);
        const allData = res.data.data;
        setRowData(allData);

        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        }
      } catch (error: any) {
        showError(error.response.data);
      }
    },
    [selectedShipKey, mes]
  );

  const fetchData = useCallback(() => {
    fetchDataCus(selectedShipKey);
  }, [fetchDataCus]);

  const columnDefs = [
    { headerName: t("job"), field: "jobStatus" },
    { headerName: t("vesselTrip"), field: "shipVoy" },
    { headerName: t("containerNumber"), field: "cntrNo", cellEditorParams: { maxLength: 11 } },
    { headerName: t("jobType"), field: "jobTypeRF" },
    { headerName: t("yBlock"), field: "cBlock" },
    { headerName: t("yBay"), field: "cBay" },
    { headerName: t("yRow"), field: "cRow" },
    { headerName: t("yTier"), field: "cTier" },
    { headerName: t("region"), field: "cArea" },
    { headerName: t("isoSize"), field: "isoSztp" },
    { headerName: t("fullEmpty"), field: "status" },
    { headerName: t("weight"), field: "cmdWeight" },
    { headerName: t("pod"), field: "poDischarge" },
    { headerName: t("containerStatus"), field: "jobStatus" },
    { headerName: t("vesselCrane"), field: "cMaLoaiPT1" },
    { headerName: t("bSNumber"), field: "cntrSeq" },
    { headerName: t("cSNumber"), field: "equSeq" },
    {
      headerName: t("vBayRowTier"),
      field: "vBayRowTier",
      valueGetter: (params: any) =>
        `${params.data.cBay}-${params.data.cRow}-${params.data.cTier}`,
    },
    {
      headerName: t("vlsPos"),
      field: "vlsPos",
      valueGetter: (params: any) =>
        `${params.data.cBay}-${params.data.cRow}-${params.data.cTier}`,
    },
    { headerName: t("trailer"), field: "workerCD" },
    { headerName: t("sealNo"), field: "sealNo" },
    { headerName: t("sealNo1"), field: "sealNo1" },
    { headerName: t("sealNo2"), field: "sealNo2" },
    { headerName: t("pol"), field: "poLoading" },
    { headerName: t("fpod"), field: "fpoDischarge" },
    { headerName: t("customsClearance"), field: "billChk" },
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
  const buttonProps = {
    return: (
      <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "12px",
      }}
    >
      {/* <InputSearch
        placeholder={t("search")}
        id="filter-text-box"
        onInput={onFilterTextBoxChanged}
      /> */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <h3>{t("totalContainers")}:</h3>
        <h2 style={{ color: "red" }}>12</h2>
      </div>
    </div>
    ),
  };

  return (
    <div className="shipJob">
      <LayoutContent
        layoutType={4}
        content1={
          <div className="content1">
            <InputShip onSelectShip={handleShip} />
            <Cbutton
              origin={{
                color: "#5DC9EF",
                bgcolor: "#e8f7fd",
                hoverBgColor: "#5DC9EF",
                border: "1px solid #5DC9EF",
              }}
            >
             {t("start")}
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "#1CCA93",
                hoverBgColor: "Green",
                border: "1px solid green",
              }}
            >
              {("complete")}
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
              {t("adjustJob")}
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
              {t("changeCrane")}
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
            >
              {t("cancelJob")}
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
            >
              {t("deleteJob")}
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
              onClick={fetchData}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
          </div>
        }
        content2={
          <>
            
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                showAddRowsModal: true,
                hideAdd: true,
                hideDelete:true,
                hideDivider:true,
                hideSave:true,
                buttonProps: buttonProps,
              }}
              // columnFlex={1}
            />
          </>
        }
      />
      <Cmodal
        className="shipJob__modal"
        open={open}
        title={<p className="hearderModal">{t("adjustJobTitle")}</p>}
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

                <p>{t("save")}</p>
              </div>
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
              onClick={handleCancel}
            >
              {t("cancel")}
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
          {t("trailer")}
        </Divider>
        <div className="xekeo">
          <Cselect
            placeholder={t("trailerInfo")}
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
            {t("changeAll")}
          </CcheckBox>
        </div>
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          {t("sealNo")}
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
          {t("notes")}
        </Divider>
        <TextArea rows={4} style={{ color: "#999", fontSize: "16px" }} />
      </Cmodal>

      <Cmodal
        className="shipJob__modal"
        open={openChange}
        title={<p className="hearderModal">{t("changeCrane")}</p>}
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

                <p>{t("save")}</p>
              </div>
            </Cbutton>
            <Cbutton
              origin={{
                bgcolor: "red",
                hoverBgColor: "#e05b5b",
              }}
              onClick={handleCancelChange}
            >
              {t("cancel")}
            </Cbutton>
          </div>
        }
      >
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          {t("sealNo")}
        </Divider>
        <div className="xekeo">
          <CInputLabel label={t("crane")} disabled />
          <FaExchangeAlt size={50} style={{ color: "#5DC9EF" }} />
          <CInputLabel label={t("changeCrane")} />
        </div>
      </Cmodal>
    </div>
  );
}

export default ShipJob;
