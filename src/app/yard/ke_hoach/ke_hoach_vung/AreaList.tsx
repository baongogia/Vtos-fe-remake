/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  getAreaList,
  getAreaListDtl,
  updatePriority,
} from "@/services/yard/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";

interface ShipData {
  id: string;
  shipCD: string;
  shipYear: string;
  shipVoy: string;
  cntrClass: string;
  oprCD: string;
  fe: string;
  sz: string;
  pod: string;
  fpol: string;
  typeCD: string;
  cargoType: string;
  code: string;
  dmgCond: string;
  hcChk: string;
}

interface ShipDataProps {
  shipData: ShipData;
}

const AreaList: React.FC<ShipDataProps> = ({ shipData }) => {
  const t = useTranslations("RegionalPlan");
  const gridRef = useRef<AgGridReact>(null);
  const [areaListData, setAreaListData] = useState<any[]>([]);
  const [clickedPriority, setClickedPriority] = useState<any[]>([]);
  console.log(clickedPriority);
  const [form] = Form.useForm();
  const [priorityRowData, setPriorityRowData] = useState<any[]>([]);
  const prevAreasRef = useRef<string[]>([]);
  const [pendingChanges, setPendingChanges] = useState<any[]>([]);

  const fetchDataAreaList = async () => {
    try {
      const resDtl = await getAreaListDtl(shipData.code);
      const allDataDtl = resDtl?.data?.data || [];
      if (Array.isArray(allDataDtl)) {
        setAreaListData(allDataDtl);
      } else {
        setAreaListData([]);
      }
      console.log("Fetched area list:", allDataDtl);
    } catch (error: any) {
      setAreaListData([]);
      console.error("Error fetching area list:", error);
    }
  };

  const fetchDataPriorityList = async (areas: string[]) => {
  try {
    const res = await getAreaList(areas);
    const allData = res.data.data || [];
    console.log("getAreaList response:", allData);

    // đảm bảo id tồn tại và là string
    const dataWithPriority = allData.map((item: any) => {
      // const areaData = areaListData.find((areaItem) => areaItem.area === item.area);
      return {
        ...item,
        id: item.id !== undefined && item.id !== null ? String(item.id) : undefined,
        priority: (item.seq ?? 0) > 0,
        seq: item.seq ?? 0,
        capacity: Number(item.capacity) ?? 1,
        maxTeu: Number(item.maxTeu) ?? 0,
      };
    });

    if (dataWithPriority.length > 0) {
      // merge pendingChanges: ưu tiên match theo id, fallback area
      const merged = dataWithPriority.map((item: any) => {
        const pending = pendingChanges.find(
          (p) =>
            (p.id !== undefined && p.id !== null && String(p.id) === String(item.id)) ||
            (p.id === undefined && p.area && p.area === item.area)
        );
        return pending ? { ...item, ...pending } : item;
      });

      // pending mà chưa có trong API trả về -> append (giữ nguyên id nếu có)
      const missingPendings = pendingChanges.filter(
        (p) =>
          !merged.some(
            (m: any) =>
              (m.id !== undefined && String(m.id) === String(p.id)) ||
              (m.id === undefined && m.area === p.area)
          )
      );

      const finalMerged = [...merged, ...missingPendings.map((p) => ({ ...p }))];

      // ensure ids are strings (consistency)
      const normalized = finalMerged.map((it: any) => ({ ...it, id: it.id ? String(it.id) : undefined }));

      setPriorityRowData(normalized);
      setClickedPriority(normalized);
      setPendingChanges([]); // clear sau khi apply
    } else {
      setPriorityRowData([]);
      setClickedPriority([]);
    }
  } catch (error: any) {
    // Giữ pendingChanges nếu fetch thất bại
    setPriorityRowData(pendingChanges);
    setClickedPriority(pendingChanges);
    console.error("Error fetching priority list:", error);
  }
};

  const functionUpdatePriority = async (updatedData: any) => {
    try {
      const formattedData = {
        areaPriorityList: updatedData
          .filter((item: any) => (item.seq ?? 0) > 0)
          .map((item: any) => {
            const areaData = areaListData.find(
              (areaItem) => areaItem.area === item.area
            );
            const baseData = {
              area: item.area,
              areaCode: shipData.code,
              seq: item.seq,
              capacity: Number(item.capacity) ?? 1,
              maxTeu: Number(item.maxTeu) ?? 0,
            };
            return areaData?.id ? { ...baseData, id: areaData.id } : baseData;
          }),
      };

      await updatePriority(formattedData);
    } catch (error: any) {
      console.error("Lỗi thêm priority:", error);
      throw error;
    }
  };

  const functionDeletePriority = async (item: any) => {
    if (!item?.id) return;
    try {
      const formattedData = {
        areaPriorityList: [
          {
            id: item.id,
          area: item.area,
          areaCode: shipData.code,
          seq: 0,
          // Gửi capacity và maxTeu cùng lúc (ép kiểu số để nhất quán)
          capacity: Number(item.capacity ?? 1),
          maxTeu: Number(item.maxTeu ?? 0),
          },
        ],
      };
      const response = await updatePriority(formattedData);
      return response;
    } catch (error: any) {
      console.error("Error deleting priority:", error);
      throw error;
    }
  };

  const handleSave = async () => {
    try {
      const addData = pendingChanges.filter(
        (item) => item.priority && item.seq > 0
      );
      const deleteData = pendingChanges.filter(
        (item) => !item.priority && item.id
      );

      if (addData.length > 0) {
        await functionUpdatePriority(addData);
      }

      for (const item of deleteData) {
        await functionDeletePriority(item);
      }

      await fetchDataPriorityList(
        areaListData.map((item) => item.area).filter(Boolean)
      );
    } catch (error: any) {
      console.error("Error", error);
    }
  };

  const onCellValueChanged = useCallback(
  (event: CellValueChangedEvent) => {
    const { colDef, data, newValue } = event;
    if (colDef?.field !== "priority") return;

    const checked = !!newValue;
    // LUÔN ưu tiên dùng data.id (string). Nếu không có id thì fallback area (ít xảy ra với data bạn gửi).
    const rowId = data?.id !== undefined && data?.id !== null ? String(data.id) : data?.area;
    if (!rowId) {
      console.warn("Row không có id hoặc area:", data);
      return;
    }

    setPriorityRowData((prev) => {
      // clone shallow
      const updated = prev.map((r) => ({ ...r }));

      // tìm index bằng id (ưu tiên) hoặc area
      const idx = updated.findIndex((r) => {
        const key = r.id !== undefined && r.id !== null ? String(r.id) : r.area;
        return key === rowId;
      });

      if (idx === -1) {
        // hàng mới (không có trong prev) -> thêm mới với id/area từ event.data
        const newItem = {
          ...data,
          id: data?.id !== undefined && data?.id !== null ? String(data.id) : undefined,
          priority: checked,
          seq: checked ? Math.max(0, ...updated.map((x) => Number(x.seq ?? 0))) + 1 : 0,
        };
        updated.push(newItem);
      } else {
        // cập nhật hàng tồn tại
        if (checked) {
          const maxSeq = updated.reduce((m, it) => Math.max(m, Number(it.seq ?? 0)), 0);
          updated[idx].priority = true;
          updated[idx].seq = Number(updated[idx].seq ?? 0) > 0 ? Number(updated[idx].seq) : maxSeq + 1;
        } else {
          // untick: set seq = 0 cho hàng này và reindex các hàng tick còn lại
          updated[idx].priority = false;
          updated[idx].seq = 0;

          const ticked = updated
            .filter((it) => it.priority)
            .sort((a, b) => Number(a.seq ?? 0) - Number(b.seq ?? 0));

          ticked.forEach((it, i) => {
            it.seq = i + 1;
          });
        }
      }

      // normalise: đảm bảo id là string nếu có
      const finalArr = updated.map((it) => ({ ...it, id: it.id ? String(it.id) : undefined }));

      // cập nhật pendingChanges theo id/area
      const changedKey = rowId;
      setPendingChanges((prevPend) => {
        const filtered = prevPend.filter(
          (p) => {
            const key = p.id !== undefined && p.id !== null ? String(p.id) : p.area;
            return key !== changedKey;
          }
        );
        // tìm item mới nhất trong finalArr theo changedKey
        const changed = finalArr.find((r) => {
          const key = r.id !== undefined && r.id !== null ? String(r.id) : r.area;
          return key === changedKey;
        });
        return changed ? [...filtered, { ...changed }] : filtered;
      });

      setClickedPriority(finalArr);
      return finalArr;
    });
  },
  [areaListData]
);



  useEffect(() => {
    fetchDataPriorityList([]);
    fetchDataAreaList();
  }, [shipData]);

  // useEffect(() => {
  //   const areas = areaListData.map((item) => item.area).filter(Boolean);
  //   const areasStr = areas.sort().join(",");
  //   const prevAreasStr = prevAreasRef.current.sort().join(",");
  //   if (areasStr !== prevAreasStr && areas.length > 0) {
  //     fetchDataPriorityList(areas);
  //     prevAreasRef.current = areas;
  //   }
  // }, [areaListData]);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const resDtl = await getAreaListDtl(shipData.code);
        const allDataDtl = resDtl?.data?.data || [];

        if (Array.isArray(allDataDtl)) {
          setAreaListData(allDataDtl);
          const areas = allDataDtl.map((item) => item.area).filter(Boolean);

          // Gọi tiếp sau khi có dữ liệu areaList
          await fetchDataPriorityList(areas);

          // Cập nhật vùng đã gọi để tránh gọi lại trong useEffect bên dưới
          prevAreasRef.current = areas;
        } else {
          setAreaListData([]);
        }
      } catch (error: any) {
        console.error("Error fetching area list:", error);
        setAreaListData([]);
      }
    };

    fetchAllData();
  }, [shipData]);

  const columnDefsPriorityList = useMemo<ColDef[]>(() => [
    {
      field: "priority",
      headerName: t("priority"),
      editable: true,
      cellEditor: "agCheckboxCellEditor",
      cellRenderer: "agCheckboxCellRenderer",
    },
    {
      field: "seq",
      headerName: t("seq"),
      editable: false,
    },
    { field: "lineCD", headerName: t("lineID"), editable: false },
    { field: "area", headerName: t("area"), editable: false },
    { field: "maxTeu", headerName: t("maxteu"), editable: false },
    { field: "capacity", headerName: t("capacity"), editable: false },
    { field: "remain", headerName: t("remain"), editable: false },
  ], [t]); 

  const columnDefsAreaList = useMemo<ColDef[]>(() => [
    { field: "area", headerName: t("area"), editable: false },
    { field: "seq", headerName: t("seq"), editable: false },
    { field: "maxTeu", headerName: t("maxteu"), editable: false },
    { field: "capacity", headerName: t("capacity"), editable: false },
  ], [t]); 

  return (
    <>
      <div>
        <Form form={form}>
          <AgGridComponent
            rowData={priorityRowData}
            columnDefs={columnDefsPriorityList}
            gridRef={gridRef}
            onCellValueChanged={onCellValueChanged}
            maxRowsVisible={3}
            columnFlex={0}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "8px",
            }}
          >
            <Button
              type="primary"
              onClick={handleSave}
              disabled={pendingChanges.length === 0}
            >
              {t("save")}
            </Button>
          </div>
          <h4 className="title-t">{t("areaList")}</h4>
          <AgGridComponent
            rowData={areaListData}
            columnDefs={columnDefsAreaList}
            gridRef={gridRef}
            maxRowsVisible={2}
            columnFlex={0}
          />
        </Form>
      </div>
    </>
  );
};

export default AreaList;
