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
  const [priorityListData, setPriorityListData] = useState<any[]>([]);
  const [areaListData, setAreaListData] = useState<any[]>([]);
  const [IDArrea, setIDArrea] = useState<any[]>([]);
  const [form] = Form.useForm();

  const fetchDataAreaList = async (
    areas?: string[]
  ) => {
    try {
      const res = await getAreaList(areas || []);
      const allData = res.data.data; 
      setPriorityListData(allData);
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
      // Lấy tất cả ID từ danh sách
      const areaIDs = allData.map((item: any) => item.id);
      setIDArrea(areaIDs);
      fetchDataAreaList(IDArrea);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const handlePriorityClick = async (params: any) => {
    const selectedData = params.data; // Lấy dòng được chọn
    console.log("Dữ liệu được chọn:", selectedData);

    try {
      const payload = {
        shipCD: shipData.shipCD,
        shipYear: shipData.shipYear,
        shipVoy: shipData.shipVoy,
        cntrClass: shipData.cntrClass
      };

      await updatePriority(
        shipData.shipCD,
        shipData.shipYear,
        shipData.shipVoy,
        shipData.oprCD,
        shipData.typeCD,
        shipData.cargoType,
        shipData.dmgCond, 
        shipData.sz,
        shipData.hcChk, 
        shipData.pod,
        shipData.fPod,
        shipData.fe,
        shipData.cntrClass,
        payload
      );

      toast.success("Cập nhật priority thành công!");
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
      field: "priority", headerName: t("priority"), editable: true,
      onCellClicked: (params) => handlePriorityClick(params)
    },
    { field: "seq", headerName: t("seq"), editable: false },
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
        <Form
          form={form}
        onFinish={handlePriorityClick}
        >
          <AgGridComponent
            rowData={priorityListData}
            columnDefs={columnDefsPriorityList}
            // onCellValueChanged={onCellValueChanged}
            gridRef={gridRef}
            maxRowsVisible={3}
            columnFlex={0}
          />
          <h4 className="title-t">{t("areaList")}</h4>
          <AgGridComponent
            rowData={areaListData}
            columnDefs={columnDefsAreaList}
            // onCellValueChanged={onCellValueChanged}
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
              // width: "100%",
              height: "36px",
              margin: "0px",
              
            }}
            // onClick={() => {
            //   if (gridRef.current) {
            //     const updatedData = gridRef.current.api.getSelectedRows(); // Lấy dòng được chọn
            //     updatedData.forEach((row) => handlePriorityClick({ data: row }));
            //   }
            // }}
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
