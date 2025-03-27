/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getAreaList, getAreaListDtl, updatePriority } from "@/services/yard/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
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
  fPod: string;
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
  // const [priorityListData, setPriorityListData] = useState<any[]>([]);
  const [areaListData, setAreaListData] = useState<any[]>([]);
  const [IDArrea, setIDArrea] = useState<any[]>([]);
  const [clickedPriority, setClickedPriority] = useState<any[]>([]);
  const [form] = Form.useForm();
  // const [sequence, setSequence] = useState(0);

  const fetchDataAreaList = async (
    areas?: string[]
  ) => {
    try {
      const res = await getAreaList(areas || []);
      const allData = res.data.data; 
      // setPriorityListData(allData);
      setClickedPriority(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const fetchDataAreaListDtl = async (
  ) => {
    try {
      const res = await getAreaListDtl(shipData.code);
      const allData = res.data.data; 
      setAreaListData(allData);
      const areaIDs = allData.map((item: any) => item.id);
      setIDArrea(areaIDs);
      fetchDataAreaList(IDArrea);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const handlePriorityClick = (params: any) => {
    const selectedData = params.data;
    setClickedPriority((prev) => [...prev, { ...selectedData, seq: prev.length + 1 }]);
    // setSequence(seq);
  };

  const handleSaveClick = async () => {
    try {
      await updatePriority(shipData.code, clickedPriority);
      toast.success("Cập nhật priority thành công!");
      setClickedPriority([]);
    } catch (error: any) {
      console.error("Lỗi cập nhật priority:", error);
      toast.error(error.response?.data || "Lỗi khi cập nhật priority!");
    }
  };

  useEffect(() => {
    fetchDataAreaListDtl();
    
  }, [shipData]);

  const [columnDefsPriorityList] = useState<ColDef[]>([
    {
      field: "priority", headerName: t("priority"), editable: true, checkboxSelection: true,
      onCellClicked: handlePriorityClick
    },
    { field: "seq", headerName: t("seq"), editable: false,       onCellClicked: handlePriorityClick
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
            rowData={clickedPriority}
            columnDefs={columnDefsPriorityList}
            gridRef={gridRef}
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
          <div style={{display: "flex", justifyContent: "flex-end"}}>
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
}
export default AreaList;
