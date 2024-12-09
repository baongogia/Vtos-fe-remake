/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoManageEmpty } from "@/model/cd/thay_doi/manageEmpty";
import { getEmptyManagement, updateEmptyManagement } from "@/services/cd/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";

const EmptyManagement: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoManageEmpty[]>([]);
  const [rowData, setRowData] = useState<dtoManageEmpty[]>([]);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EmptyManagement");
  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };

  const fetchData = async (cntrNo: string[]) => {
    try {
      const searchFilter: any = cntrNo
        ? [
            {
              key: "cntrNo",
              type: FilterOperationType.InStrings,
              value: cntrNo,
            },
          ]
        : [];
      const res = await getEmptyManagement(searchFilter);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching worker data");
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      // TÌnh trạng cont
      { field: "contCondition", headerName: t("damageStatus"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "specialWarnMsg",
        headerName: t("internalNotes"),
        editable: true,
      },
      { field: "note", headerName: t("notes"), editable: true },
      {
        field: "vesselPosition",
        headerName: t("vesselPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cXBay, cXRow, cXTier } = params.data;
          return [cXBay, cXRow, cXTier].filter(Boolean).join("-");
        },
      },
      {
        field: "vessel.shipName",
        headerName: t("vesselName"),
        editable: false,
      },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSZPT", headerName: t("size"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      { field: "portCD", headerName: t("loadingPort"), editable: false },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fPod",
        headerName: t("destinationPort"),
        editable: false,
      },
      {
        field: "cargoType.description",
        headerName: t("cargoType"),
        editable: false,
      },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "stateMode.stateName",
        headerName: t("containerStatus"),
        editable: false,
      },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      { field: "cArea", headerName: t("area"), editable: false },
      { field: "dateIn", headerName: t("YardDate"), editable: false },
      { field: "dateOut", headerName: t("outYardDate"), editable: false },
      { field: "blNo", headerName: t("blNumber"), editable: false },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const existingRow = prev.find((row) => row.id === event.data.id);
        const updatedFields: Partial<dtoManageEmpty> = {};
        (Object.keys(event.data) as Array<keyof dtoManageEmpty>).forEach(
          (key) => {
            if (event.data[key] !== event.oldValue?.[key]) {
              updatedFields[key] = event.data?.[key];
            }
          }
        );
        if (Object.keys(updatedFields).length > 0) {
          if (existingRow) {
            return prev.map((row) =>
              row.id === event.data.id ? { ...row, ...updatedFields } : row
            );
          } else {
            return [...prev, { id: event.data.id, ...updatedFields }];
          }
        }
        return prev;
      });
    },
    [cntrNo]
  );

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.warning(t("noChangesToSave"));
      return;
    }
    try {
      for (const row of editedRows) {
        const { id, ...data } = row; // Tách id truyền API
        if (!id) {
          console.error("Row ID is missing or invalid:", row);
          continue;
        }
        await updateEmptyManagement(id, data);
      }
      toast.success(t("datasave"));
      setEditedRows([]);
    } catch (error) {
      console.error("Error updating rows: ", error);
      toast.error(t("errorUpdate"));
    }
  }, [cntrNo, editedRows, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Cbutton
                origin={{
                  bgcolor: "#FFF",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#fff",
                  border: "1px solid gray",
                }}
                onClick={toggleModal}
              >
                {t("searchCont")}
              </Cbutton>
              <SearchContainer
                isOpen={isSearchContainerOpen}  
                onClose={() => setIsSearchContainerOpen(false)}
                onSubmit={(data) => {
                  setCntrNo(data);
                  setIsSearchContainerOpen(false);
                  fetchData(data);
                }}
              />
              <ActionButtons onSave={onSave} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default EmptyManagement;
