/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
// AgGridComponent removed: using CraneJobGrid wrapper component
import LayoutContent from "@/components/layoutContent";
import { showWarning } from "@/hooks/useNotification";
import { useSelectData } from "@/hooks/useSelectData";
import useSocket from "@/hooks/useSocket";
import { AgGridReact } from "@ag-grid-community/react";
import { Form, Popconfirm } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { BiReset } from "react-icons/bi";
import { CiSettings } from "react-icons/ci";
import {
  MdOutlineCancel,
  MdOutlineChangeCircle,
  MdOutlineDoneOutline,
  MdOutlineNotStarted,
} from "react-icons/md";
import CraneJobFilter from "./_components/Filter/Filter";
import AdjustJobModal from "./_components/Modals/AdjustJobModal";
import ChangeCraneModal from "./_components/Modals/ChangeCraneModal";
import getTableCraneJobColumns from "./_components/Table/CraneJobColumn";
import CraneJobGrid from "./_components/Table/CraneJobGrid";
import useAction from "./_hooks/useAction";
import useShipJobSocket from "./_hooks/useShipJobSocket";
import { useTableData } from "./_hooks/useTableData";
import "./index.scss";
import { dtoCraneJob } from "./types";
import { useSelector } from "react-redux";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";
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
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShipJob");
  const gridRef = useRef<AgGridReact>(null);
  const [open, setOpen] = useState(false);
  const [openChange, setOpenChange] = useState(false);
  const socket = useSocket();
  const { truckTypeOptions, quayCraneOptions } = useSelectData({
    fetchTruckType: true,
    fetchQuayCrane: true,
  });
  const [filterForm] = Form.useForm();
  const [rowData, setRowData] = useState<dtoCraneJob[]>([]);
  const [changedRows, setChangedRows] = useState<Partial<dtoCraneJob>[]>([]);
  useShipJobSocket(
    socket,
    rowData,
    setRowData,
    filterForm.getFieldValue("shipKey"),
    changedRows,
    setChangedRows
  );

  // Redux validation errors
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessagesString = collectErrorMessagesForItem(itemId);
        const hasErrors = errorMessagesString.length > 0;
        return {
          ...row,
          errorMessages: errorMessagesString ? [errorMessagesString] : [], // Convert string to array
          isError: hasErrors,
          isSaved: !hasErrors,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);
  const { loading, fetchData, onSelectionChanged, rowSelected, handleSuccess } =
    useTableData(filterForm, mes, setRowData, gridRef);

  // Action hook
  const {
    handleOk,
    handleOkChange,
    loadingAdjustJob,
    handleStartJob,
    handleDelete,
    handleCancelJob,
    handleCompleteJob,
  } = useAction(
    filterForm,
    mes,
    setRowData,
    fetchData,
    gridRef,
    setOpen,
    setOpenChange,
    rowSelected,
    setChangedRows
  );
  const columnDefs = useMemo(() => {
    return getTableCraneJobColumns(t, truckTypeOptions);
  }, [t, truckTypeOptions]);

  const showModal = () => {
    if (rowSelected.length > 1) {
      showWarning(t("selectOneRowAdjustJob"));
      return;
    }
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const showModalChange = () => {
    // Only allow when exactly one row is selected
    if (!rowSelected || rowSelected.length !== 1) {
      showWarning(
        mes("selectOneRowChangeCrane") ||
          "Vui lòng chọn đúng 1 dòng để thay đổi cẩu"
      );
      return;
    }
    setOpenChange(true);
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
            <BiReset />
          </>
        }
        onClick={() => {
          fetchData(filterForm.getFieldValue("shipKey"));
        }}
        origin={{
          bgcolor: "white",
          color: "rgb(13, 71, 161)",
          hoverBgColor: "rgb(13, 71, 161)",
          hoverColor: "#fff",
          border: "1px solid rgb(13, 71, 161)",
        }}
      >
        {t("reset")}
      </Cbutton>
      <Cbutton
        icon={
          <>
            <MdOutlineNotStarted />
          </>
        }
        onClick={handleStartJob}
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
        onClick={handleCompleteJob}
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
      <Popconfirm
        title={
          t("confirmCancelJob") || "Bạn có chắc muốn hủy công việc đã chọn?"
        }
        onConfirm={handleCancelJob}
        okText={t("yes") || "Có"}
        cancelText={t("no") || "Không"}
      >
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
      </Popconfirm>
    </>
  );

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
              onSave={handleSuccess}
              t={t}
              onDeleteRow={handleDelete}
              onChangedRowsChange={(changed) => setChangedRows(changed)}
            />
          </>
        }
      />
      <AdjustJobModal
        visible={open}
        onSave={handleOk}
        onCancel={handleCancel}
        truckTypeOptions={truckTypeOptions}
        t={t}
        rowSelected={rowSelected[0]}
        shipKey={filterForm.getFieldValue("shipKey")}
        loading={loadingAdjustJob}
      />
      <ChangeCraneModal
        visible={openChange}
        onSave={handleOkChange}
        onCancel={handleCancelChange}
        t={t}
        quayCraneOptions={quayCraneOptions}
        rowSelected={
          rowSelected && rowSelected.length ? rowSelected[0] : undefined
        }
      />
    </div>
  );
}

export default ShipJob;
