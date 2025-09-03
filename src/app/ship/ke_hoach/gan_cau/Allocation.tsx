/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./gancau.scss";
import {
  dtoAllocation,
  dtoAllocationRequest,
} from "@/model/ship/ke-hoach/Allocation";
import { useSelector } from "react-redux";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { getAllocation, createAllocation } from "@/services/ship-planning/api";
import Cbutton from "@/components/basicUI/Cbutton";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface AllocationProps {
  setIsAllocation: (value: boolean) => void;
  refreshKey?: number; // Add refresh key to force refetch
}

const Allocation2: React.FC<AllocationProps> = ({
  setIsAllocation,
  refreshKey,
}) => {
  const t = useTranslations("Allocation2");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoAllocation[]>([]);
  const [form] = Form.useForm();
  const { shipData } = useSelector(selectShipData);
  const [inBound, setInBound] = useState(true); // Default to "vào trong"
  const [outBound, setOutBound] = useState(false);

  const fetchData = useCallback(
    async (inBound: boolean, outBound: boolean) => {
      try {
        if (!shipData?.shipKey) return;
        const res = await getAllocation(shipData.shipKey, inBound, outBound);
        const data = res.data;
        setRowData(data);
      } catch (error) {
        console.error(error);
      }
    },
    [shipData]
  );

  // Fetch dữ liệu khi thay đổi giá trị checkbox
  useEffect(() => {
    fetchData(inBound, outBound);
  }, [shipData?.shipKey, inBound, outBound, fetchData]);

  // Refetch data when component mounts or when setIsAllocation changes
  useEffect(() => {
    fetchData(inBound, outBound);
  }, [fetchData, inBound, outBound]);

  // Force refetch when component key changes (tab switch) or refreshKey changes
  useEffect(() => {
    fetchData(inBound, outBound);
  }, [refreshKey, fetchData, inBound, outBound]);

  const handleCheckChange = (type: "inBound" | "outBound") => {
    if (type === "inBound") {
      setInBound((prev) => !prev);
    } else {
      setOutBound((prev) => !prev);
    }
  };

  const handleAllocation = async () => {
    if (!shipData?.shipKey) {
      showError("Missing shipKey!");
      return;
    }

    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    const selectedRows = selectedNodes?.map((node) => node.data) || [];

    if (selectedRows.length === 0) {
      showWarning(t("noRowsSelected"));
      return;
    }

    // Định dạng lại dữ liệu theo yêu cầu
    const updateData: dtoAllocationRequest = {
      shipKey: shipData.shipKey,
      listBay: selectedRows.map((row) => ({
        bay: row.bay,
        io: row.io,
      })),
    };

    try {
      await createAllocation(updateData);
      showSuccess(t("successAllocation"));
      fetchData(inBound, outBound);
      setIsAllocation(true);
    } catch (error) {
      showError(t("failedAllocation"));
      console.error(error);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        // field: "select",
        headerName: t("select"),
        editable: true,
        checkboxSelection: true,
      },
      {
        field: "bay",
        headerName: "Bay",
        editable: false,
      },
      {
        field: "io",
        headerName: "IO",
        editable: false,
      },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ position: "relative" }}>
      <Form form={form} className="from-quey" layout="vertical">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
          }}
        >
          <div style={{ display: "flex", gap: "30px" }}>
            <CcheckBox
              value={inBound}
              checked={inBound}
              onChange={() => handleCheckChange("inBound")}
            >
              {t("inbound")}
            </CcheckBox>
            <CcheckBox
              value={outBound}
              checked={outBound}
              onChange={() => handleCheckChange("outBound")}
            >
              {t("outbound")}
            </CcheckBox>
          </div>
          <Cbutton onClick={handleAllocation}>{t("allocated")}</Cbutton>
        </div>
      </Form>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={5}
        columnFlex={1}
      />
    </div>
  );
};

export default Allocation2;
