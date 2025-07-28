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

      const dataWithPriority = allData.map((item: any) => {
        const areaData = areaListData.find(
          (areaItem) => areaItem.area === item.area
        );
        return {
          ...item,
          priority: (item.seq ?? 0) > 0,
          seq: item.seq ?? 0,
          id: areaData?.id ?? undefined,
          capacity: Number(item.capacity) ?? 1,
          maxTeu: Number(item.maxTeu) ?? 0,
        };
      });

      // Chỉ xóa pendingChanges nếu API trả về dữ liệu hợp lệ
      if (dataWithPriority.length > 0) {
        // merge lại thay đổi người dùng vừa làm (pendingChanges)
        const merged = dataWithPriority.map((item: any) => {
          const pending = pendingChanges.find((p) => p.area === item.area);
          return pending ? { ...item, ...pending } : item;
        });

        // có thể có pending cho các area mới mà API chưa trả
        const missingPendings = pendingChanges.filter(
          (p) => !merged.some((m: any) => m.area === p.area)
        );

        const finalMerged = [...merged, ...missingPendings];

        setPriorityRowData(finalMerged);
        setClickedPriority(finalMerged);
        setPendingChanges([]); // clear sau khi apply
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

  const functionDeletePriority = async (area: string, id?: string) => {
    if (!id) return;
    try {
      const formattedData = {
        areaPriorityList: [
          {
            id: id,
            area: area,
            areaCode: shipData.code,
            seq: 0,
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
        await functionDeletePriority(item.area, item.id);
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
      const { data, newValue, colDef } = event;
      const fieldName = colDef.field;

      if (fieldName === "priority") {
        let updatedPriorityData = [...priorityRowData];
        const areaData = areaListData.find((item) => item.area === data.area);

        if (newValue) {
          updatedPriorityData = updatedPriorityData.map((item) =>
            item.area === data.area
              ? {
                  ...item,
                  priority: true,
                  seq:
                    item.seq ||
                    Math.max(...priorityRowData.map((x) => x.seq || 0), 0) + 1,
                  id: areaData?.id ?? undefined,
                  capacity: Number(item.capacity) ?? 1,
                  maxTeu: Number(item.maxTeu) ?? 0,
                }
              : item
          );
        } else {
          updatedPriorityData = updatedPriorityData.map((item) =>
            item.area === data.area
              ? {
                  ...item,
                  priority: false,
                  seq: 0,
                  id: areaData?.id ?? undefined,
                  capacity: Number(item.capacity) ?? 1,
                  maxTeu: Number(item.maxTeu) ?? 0,
                }
              : item
          );

          const tickedRows = updatedPriorityData
            .filter((item) => item.priority)
            .sort((a, b) => (a.seq || 0) - (b.seq || 0));

          tickedRows.forEach((item, index) => {
            const areaDataForSeq = areaListData.find(
              (areaItem) => areaItem.area === item.area
            );
            updatedPriorityData = updatedPriorityData.map((row) =>
              row.area === item.area
                ? {
                    ...row,
                    seq: index + 1,
                    id: areaDataForSeq?.id ?? undefined,
                    capacity: Number(item.capacity) ?? 1,
                    maxTeu: Number(item.maxTeu) ?? 0,
                  }
                : row
            );
          });
        }

        setPriorityRowData(updatedPriorityData);
        setClickedPriority(updatedPriorityData);
        const changedItem = updatedPriorityData.find(
          (item) => item.area === data.area
        );
        setPendingChanges((prev) => [
          ...prev.filter((item) => item.area !== data.area),
          changedItem,
        ]);
      }
    },
    [priorityRowData, areaListData]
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
