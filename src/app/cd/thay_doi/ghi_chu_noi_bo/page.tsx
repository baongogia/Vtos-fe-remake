/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import { dtoInternalNote } from "@/model/cd/thay_doi/internalNote";
import SearchContainer from "@/components/SearchContainer";
import Cbutton from "@/components/basicUI/Cbutton";
import { getGhiChuNoiBo, updateGhiChuNoiBo } from "@/services/cd/api";
import { toast } from "react-toastify";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

const InternalNote: React.FC = () => {
  const [isClient, setIsClient] = useState(false);

  interface ChangedValue {
    id: string; // id là kiểu number
    data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
  }
  const [rowData, setRowData] = useState<dtoInternalNote[]>([]);
  const [editedRows, setEditedRows] = useState<dtoInternalNote[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const t = useTranslations("InternalNote");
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
      { field: "note", headerName: t("notes"), editable: false },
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
      toast.warning(t("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        changedValues.map(async (row) => {
          console.log(row);
          await updateGhiChuNoiBo(row.id, row.data);
        });
        toast.success("Thành cong rồi pro");
        fetchData(cntrNo);
      } catch (error) {
        console.log(error);
      }
    } else {
      console.log("hehe");
    }
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoInternalNote[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cntrNo: "", // field: "cntrNo"
          specialWarnMsg: "", // field: "specialWarnMsg"
          specialWarnCHK: "",
          note: "", // field: "note"
          vessel: { shipName: "" }, // field: "vessel.shipName"
          shipYear: "", // field: "shipYear"
          shipVoy: "", // field: "shipVoy"
          oprCD: "", // field: "operator"
          localSztp: "", // field: "size"
          isoSztp: "", // field: "isoSize"
          status: "", // field: "feType"
          portCD: "", // field: "loadingPort"
          pod: "", // field: "dischargePort"
          fPod: "", // field: "destinationPort"
          cargoType: {
            description: "",
          }, // field: "cargoType"
          classMode: {
            className: "",
          }, // field: "direction"
          stateMode: {
            stateName: "",
          }, // field: "containerStatus"
          cBlock: "", // field: "block"
          cBay: "", // field: "bay"
          cRow: "", // field: "row"
          cTier: "", // field: "tier"
          cArea: "", // field: "area"
          dateIn: "", // field: "entryDate"
          dateOut: "", // field: "exitDate"
          blNo: "", // field: "blNo"
          contCondition: "", // field: "damageStatus"
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${t("addrow")}`);
    } else {
      message.error(t("plsvalid"));
    }
  }, [newRowsCount, t]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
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
                label="Nhập container"
                isOpen={isSearchContainerOpen}
                onClose={() => setIsSearchContainerOpen(false)}
                onSubmit={(data) => {
                  setCntrNo(data);
                  setIsSearchContainerOpen(false);
                  fetchData(data);
                }}
              />

              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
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

export default InternalNote;
