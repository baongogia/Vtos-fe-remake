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
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaRegSave } from "react-icons/fa";
import { toast } from "react-toastify";

interface ShipData {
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
  const [form] = Form.useForm();
  const [priorityRowData, setPriorityRowData] = useState<any[]>([]);

  const fetchDataAreaList = async (areas?: string[]) => {
    try {
      const res = await getAreaList(areas || []);
      const resDtl = await getAreaListDtl(shipData.code);
      const allDataDtil = resDtl?.data?.data;
      if (Array.isArray(allDataDtil)) {
        setAreaListData(allDataDtil);
      } else {
        setAreaListData([]); // Gán giá trị mặc định nếu không phải mảng
      }
      let allData = res.data.data;
      //tôi muốn thêm thuốc tính property vào mảng allData // nếu area của resDtl trùng với res thì property priority = true
      allData = allData.map((item: any) => {
        const found = allDataDtil.find((x: any) => x.area === item.area);
        return {
          ...item,
          priority: !!found,
        };
      });
      // setPriorityListData(allData);
      setClickedPriority(allData);
    } catch (error: any) {
      setAreaListData([]); // Đảm bảo không truyền giá trị undefined
      toast.error(error.response.data);
    }
  };

  // const handlePriorityClick = (params: any) => {
  //   const selectedData = params.data;

  //   setClickedPriority((prev: any[]) => {
  //     // Kiểm tra nếu item đã có trong danh sách thì bỏ chọn (remove khỏi danh sách)
  //     const existingIndex = prev.findIndex(
  //       (item) => item.area === selectedData.area
  //     );
  //     let updatedList;

  //     if (existingIndex !== -1) {
  //       // Nếu đã có, loại bỏ khỏi danh sách
  //       updatedList = prev.filter((item) => item.area !== selectedData.area);
  //     } else {
  //       // Nếu chưa có, thêm vào danh sách
  //       updatedList = [
  //         ...prev,
  //         {
  //           area: selectedData.area,
  //           seq: prev.length + 1, // Thứ tự click
  //           capacity: selectedData.capacity,
  //           maxTeu: selectedData.maxTeu,
  //         },
  //       ];
  //     }

  //     // Cập nhật lại `seq` ngay lập tức
  //     const newPriorityList = updatedList.map((item, index) => ({
  //       ...item,
  //       seq: index + 1, // Đánh lại thứ tự theo index mới
  //     }));

  //     // 🔥 Cập nhật `priorityRowData` ngay lập tức để phản ánh thay đổi lên bảng
  //     setPriorityRowData(newPriorityList);

  //     return newPriorityList;
  //   });
  // };
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const priority = event.data.priority; // Lấy id của dòng
      const { newValue } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      console.log("fieldName", fieldName);
      console.log("newValue", newValue);
      console.log("priority", priority);
      console.log(" event", event.data);
      //kiểm tra nếu priority = true thì tăng seq lên 1 lưu seq max  ví dụ trong mãng seq max đang là 3 thì phải thăng lên 4
      setPriorityRowData((prev) =>
        prev.map((item) => {
          if (fieldName === "priority" && newValue === true) {
            const maxSeq = Math.max(...prev.map((x) => x.seq));
            return { ...item, seq: maxSeq + 1 };
          }
          return item;
        })
      );
    },
    []
  );

  const handleSaveClick = async () => {
    try {
      const formattedData = { areaPriorityList: clickedPriority };

      await updatePriority(shipData.code, formattedData);
      toast.success("Cập nhật priority thành công!");

      // Cập nhật lại priorityRowData để hiển thị dữ liệu với cột priority = true
      setPriorityRowData((prev) =>
        prev.map((item) => ({
          ...item,
          priority: true, // Đặt cột priority thành true
        }))
      );
    } catch (error: any) {
      console.error("Lỗi cập nhật priority:", error);
      toast.error(error.response?.data || "Lỗi khi cập nhật priority!");
    }
  };

  useEffect(() => {
    fetchDataAreaList();
  }, [shipData]);

  useEffect(() => {
    setPriorityRowData(clickedPriority);
  }, [clickedPriority]);

  // useEffect(() => {
  //   const selectedAreas = new Set(clickedPriority.map((item) => item.area));

  //   const updatedPriorityData = priorityRowData.map((item) => ({
  //     ...item,
  //     priority: selectedAreas.has(item.area),
  //   }));

  //   setPriorityRowData(updatedPriorityData); // Không thay đổi clickedPriority
  // }, [clickedPriority, areaListData]);

  const [columnDefsPriorityList] = useState<ColDef[]>([
    {
      field: "priority",
      headerName: t("priority"),
      editable: true,
      cellEditor: "agCheckboxCellEditor",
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
        <Form form={form} onFinish={handleSaveClick}>
          <AgGridComponent
            rowData={priorityRowData}
            columnDefs={columnDefsPriorityList}
            gridRef={gridRef}
            onCellValueChanged={onCellValueChanged}
            maxRowsVisible={3}
            columnFlex={0}
          />
          <h4 className="title-t">{t("areaList")}</h4>
          <AgGridComponent
            rowData={areaListData}
            columnDefs={columnDefsAreaList}
            gridRef={gridRef}
            maxRowsVisible={2}
            columnFlex={0}
          />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              className="btn-save"
              type="default"
              style={{
                border: "1px solid #12825F",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#12825F",
                height: "36px",
                margin: "0px",
              }}
              onClick={() => form.submit()}
            >
              <FaRegSave size={20} />
              {t("save")}
            </Button>
          </div>
        </Form>
      </div>
    </>
  );
};
export default AreaList;
