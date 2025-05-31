/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  getAreaList,
  getAreaListDtl,
  updatePriority,
} from "@/services/yard/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";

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

  // Lấy chi tiết khu vực khi một tàu được chọn
  const fetchDataAreaList = async () => {
    try {
      const resDtl = await getAreaListDtl(shipData.code);
      const allDataDtl = resDtl?.data?.data;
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

  // Lấy danh sách khu vực theo độ ưu tiên; nếu có danh sách khu vực, thì load cả priority + seq
  const fetchDataPriorityList = async (areas: string[]) => {
    try {
      const res = await getAreaList(areas);
      const allData = res.data.data;

      // Đặt giá trị priority = true nếu seq > 0
      const dataWithPriority = allData.map((item: any) => ({
        ...item,
        priority: (item.seq ?? 0) > 0,
        seq: item.seq ?? 0,
      }));

      setPriorityRowData(dataWithPriority);
      setClickedPriority(dataWithPriority);
      console.log("Fetched priority list:", dataWithPriority);
    } catch (error: any) {
      setPriorityRowData([]);
      setClickedPriority([]);
      console.error("Error fetching priority list:", error);
    }
  };

  const functionUpdatePriority = async (updatedData: any) => {
    try {
      const formattedData = {
        areaPriorityList: updatedData
          .filter((item: any) => (item.seq ?? 0) > 0)
          .map((item: any) => ({
            id: shipData.id,
            area: item.area,
            areaCode: shipData.code,
            seq: item.seq,
            capacity: Number(item.capacity) ?? 1,
            maxTeu: Number(item.maxTeu) ?? 0,
          })),
      };

      console.log("Sending payload to updatePriority:", formattedData);
      await updatePriority(formattedData);
      // Cập nhật lại danh sách priority sau khi lưu
      await fetchDataPriorityList(
        areaListData.map((item) => item.area).filter(Boolean)
      );
    } catch (error: any) {
      console.error("Lỗi cập nhật priority:", error);
    }
  };

  // Xử lý khi giá trị ô thay đổi (tick/untick checkbox)
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const { data, newValue, colDef } = event;
      const fieldName = colDef.field;

      if (fieldName === "priority") {
        let updatedPriorityData = priorityRowData.map((item) =>
          item.area === data.area
            ? {
                ...item,
                priority: newValue,
                seq: newValue
                  ? item.seq ||
                    Math.max(...priorityRowData.map((x) => x.seq || 0), 0) + 1
                  : 0,
              }
            : item
        );

        // Nếu bỏ tick thì phải đánh lại thứ tự seq cho các hàng còn lại đang được tick
        if (!newValue) {
          const tickedRows = updatedPriorityData
            .filter((item) => item.priority)
            .sort((a, b) => (a.seq || 0) - (b.seq || 0));

          tickedRows.forEach((item, index) => {
            updatedPriorityData = updatedPriorityData.map((row) =>
              row.area === item.area ? { ...row, seq: index + 1 } : row
            );
          });
        }

        setPriorityRowData(updatedPriorityData);
        setClickedPriority(updatedPriorityData);

        // Gọi API với dữ liệu đã cập nhật để đảm bảo thứ tự seq chính xác
        console.log(
          "Checkbox changed, calling updatePriority with:",
          updatedPriorityData
        );
        await functionUpdatePriority(updatedPriorityData);
      }
    },
    [priorityRowData, areaListData]
  );

  useEffect(() => {
    fetchDataPriorityList([]);
    fetchDataAreaList();
  }, [shipData]);

  // Cập nhật danh sách ưu tiên khi dữ liệu khu vực thay đổi
  useEffect(() => {
    const areas = areaListData.map((item) => item.area).filter(Boolean);
    const areasStr = areas.sort().join(",");
    const prevAreasStr = prevAreasRef.current.sort().join(",");
    if (areasStr !== prevAreasStr) {
      fetchDataPriorityList(areas);
      prevAreasRef.current = areas;
    }
  }, [areaListData]);

  const [columnDefsPriorityList] = useState<ColDef[]>([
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
  ]);

  const [columnDefsAreaList] = useState<ColDef[]>([
    { field: "area", headerName: t("area"), editable: false },
    { field: "seq", headerName: t("seq"), editable: false },
    { field: "maxTeu", headerName: t("maxteu"), editable: false },
    { field: "capacity", headerName: t("capacity"), editable: false },
  ]);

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
          ></div>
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
