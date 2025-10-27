/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SearchContainer from "@/components/SearchContainer";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { dtoInternalNote } from "@/model/cd/thay_doi/internalNote";
import { getGhiChuNoiBo, updateGhiChuNoiBo } from "@/services/cd/api";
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

interface ChangedValue {
  id: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}

const InternalNote: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("InternalNote");
  const [rowData, setRowData] = useState<dtoInternalNote[]>([]);
  const [editedRows, setEditedRows] = useState<dtoInternalNote[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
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
  // console.log(cntrNo);
  const fetchData = async (cntrNo: string[]) => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = cntrNo
        ? [
            {
              key: "cntrNo",
              type: FilterOperationType.InStrings,
              value: cntrNo,
            },
          ]
        : [];
      const res = await getGhiChuNoiBo(searchFilter);
      const data = res.data.data;
      if (data.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
      setRowData(data);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching worker data");
    }
  };
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      {
        field: "specialWarnMsg",
        headerName: t("internalNotes"),
        editable: true,
      },
      {
        field: "specialWarnCHK",
        headerName: t("specialWarnCHK"),
        editable: false,
      },
      { field: "vessel.shipName", headerName: t("shipName"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      { field: "portCD", headerName: t("loadingPort"), editable: false },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fpol",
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
      { field: "dateIn", headerName: t("entryDate"), editable: false },
      { field: "dateOut", headerName: t("exitDate"), editable: false },
      { field: "blNo", headerName: t("blNo"), editable: false },
      {
        field: "contCondition",
        headerName: t("damageStatus"),
        editable: false,
      },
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

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
    const id = event.data.id; // Lấy id, giá trị mới và tên trường
    const fieldName: any = event.colDef.field;
    const newValue = event.newValue;
    setChangedValues((prevChangedValues) => {
      // Kiểm tra xem id đã có trong mảng chưa
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        // Nếu đã có, cập nhật giá trị của trường tương ứng trong phần data
        const updatedChangedValues = [...prevChangedValues];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            [fieldName]: newValue,
          },
        };
        return updatedChangedValues;
      } else {
        // Nếu chưa có, thêm một đối tượng mới vào mảng
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(mes("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateGhiChuNoiBo(row.id, row.data);
          })
        );
        showSuccess(t("saveSuccess"));
        fetchData(cntrNo);
      } catch (error) {
        showError(t("saveError"));
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues, fetchData, cntrNo, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              position: "absolute",
              top: 0,
              left: 0,
            }}
          >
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
              label={t("searchCont")}
              isOpen={isSearchContainerOpen}
              onClose={() => setIsSearchContainerOpen(false)}
              onSubmit={(data) => {
                setCntrNo(data);
                setIsSearchContainerOpen(false);
                fetchData(data);
              }}
            />
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
            gridRef={gridRef}
            maxRowsVisible={15}
            columnFlex={0}
            showSearch={false}
            showActionButtons={true}
            actionButtonsProps={{
              onSave: onSave,
              // onDelete: deleteRow,
              // onModalOk: handleModalOk,
              // rowSelected,
              showAddRowsModal: false,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
};

export default InternalNote;
