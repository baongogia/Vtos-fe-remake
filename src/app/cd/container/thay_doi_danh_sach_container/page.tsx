/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoContainerListChange } from "@/model/cd/container/containerListChange";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, message } from "antd"; // Import Modal và InputNumber từ Ant Design
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { toast } from "react-toastify";
import { getContainerList } from "@/services/cd/api";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
interface FormValues {
  searchTerm?: string;
  shipKeyFromForm?: string;
  cntrClassCD?: string;
  oprCD?: string;
  cmStatus?: string;
  isChecked?: string;
  huongCam?: string;
  contSize?: string[];
  contProperty?: string[];
}
const ContainerListChange: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerListChange");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoContainerListChange[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoContainerListChange[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sizeChecks, setSizeChecks] = useState<{
    all: boolean;
    size20: boolean;
    size40: boolean;
    size45: boolean;
  }>({
    all: false,
    size20: false,
    size40: false,
    size45: false,
  });
  // Mảng quy đổi tên size thành giá trị chuỗi tương ứng
  const sizeMapping: any = {
    size20: "20",
    size40: "40",
    size45: "45",
  };

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    dry: false,
    reffer: false,
    other: false,
  });

  const fetchData = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      cntrClassCD?: string,
      oprCD?: string,
      cmStatus?: string,
      contSize?: any,
      contProperty?: any
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "shipCode", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (cntrClassCD)
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClassCD,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cmStatus)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cmStatus,
          });

        const queryParams: any[] = [searchFilter]; // Sử dụng map để tạo mảng kết quả

        if (contSize !== undefined) {
          queryParams.push(contSize);
        }
        if (contProperty !== undefined) {
          queryParams.push(contProperty);
        }
        const res = await getContainerList(...queryParams);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFinish = (values: FormValues) => {
    console.log(values);
    const contSize = Object.keys(sizeChecks)
      .filter(
        (size) =>
          sizeChecks[size as keyof typeof sizeChecks] === true && size !== "all"
      ) // Lọc size có giá trị true và không phải 'all'
      .map((size) => sizeMapping[size]); // Quy đổi tên size thành giá trị chuỗi
    console.log({ contSize });
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      searchTerm,
      shipKeyFromForm,
      values.cntrClassCD,
      values.oprCD,
      values.cmStatus,
      contSize
    );
  };
  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    if (key === "all") {
      const allSelected = !sizeChecks.all;
      setSizeChecks({
        all: allSelected,
        size20: allSelected,
        size40: allSelected,
        size45: allSelected,
      });
    } else {
      const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
      newSizeChecks.all =
        newSizeChecks.size20 && newSizeChecks.size40 && newSizeChecks.size45;
      setSizeChecks(newSizeChecks);
    }
  };

  const handleCharacteristicsChange = (
    key: keyof typeof characteristicsChecks
  ) => {
    if (key === "all") {
      const allSelected = !characteristicsChecks.all;
      setCharacteristicsChecks({
        all: allSelected,
        dry: allSelected,
        reffer: allSelected,
        other: allSelected,
      });
    } else {
      const newCharacteristicsChecks = {
        ...characteristicsChecks,
        [key]: !characteristicsChecks[key],
      };
      newCharacteristicsChecks.all =
        newCharacteristicsChecks.dry &&
        newCharacteristicsChecks.reffer &&
        newCharacteristicsChecks.other;
      setCharacteristicsChecks(newCharacteristicsChecks);
    }
  };

  const columnDefs = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipKey"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("voyage"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "classMode.className", headerName: t("class"), editable: true },
      { field: "status", headerName: t("fullEmpty"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("sizeISO"), editable: true },
      {
        field: "stateMode.stateName",
        headerName: t("ctnStatus"),
        editable: true,
      },
      { field: "cBlock", headerName: t("block"), editable: true },
      { field: "cBay", headerName: t("bay"), editable: true },
      { field: "cRow", headerName: t("row"), editable: true },
      { field: "cTier", headerName: t("tier"), editable: true },
      { field: "cArea", headerName: t("region"), editable: true },
      { field: "portCD", headerName: t("loadingPort"), editable: true },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fPod",
        headerName: t("destinationPort"),
        editable: true,
      },
      {
        field: "dateIn",
        headerName: t("enteredYardDate"),
        editable: true,
      },
      {
        field: "dateOut",
        headerName: t("exitedYardDate"),
        editable: true,
      },
      { field: "cWeight", headerName: t("shellWeight"), editable: true },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      {
        field: "cargoType.description",
        headerName: t("cargoType"),
        editable: true,
      },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "dgCD", headerName: t("hazardCode"), editable: true },
      {
        field: "customer.cusName",
        headerName: t("cargoOwner"),
        editable: true,
      },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNumber"), editable: true },
      { field: "cmdCD", headerName: t("cmdCD"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "eirNo", headerName: t("eirNo"), editable: true }, //số lệnh
      {
        field: "hangngoaiMode.hangngoaiName",
        headerName: t("IsLocal"),
        editable: true,
      }, //Hàng nội ngoại
      { field: "dMode.cjModeName", headerName: t("dMode"), editable: true }, //phương án
      {
        field: "dMethod.dMethodName",
        headerName: t("dMethod"), ////phương án giao nhận
        editable: true,
      },
      {
        field: "dModeOut.cjModeName",
        headerName: t("dModeOut"), //phương án xuất
        editable: true,
      },
      {
        field: "dMethodOut.dMethodName",
        headerName: t("dMethodOut"), //phương án ra
        editable: true,
      },
      {
        field: "cTLHQ",
        headerName: t("cTLHQ"), //TLHQ
        editable: true,
      },
      {
        field: "cXBay",
        headerName: t("cXBay"), //Bay tàu
        editable: true,
      },
      {
        field: "cXRow",
        headerName: t("cXRow"), //Row tàu
        editable: true,
      },
      {
        field: "cXTier",
        headerName: t("cXTier"), //Tier tàu
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true }, //ghi chú
    ],
    [t]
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
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerListChange-container">
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              form={form}
              onFinish={onFinish}
              style={{
                display: "flex",
                justifyContent: "space-between", // Giãn đều các phần tử
                gap: "12px", // Khoảng cách giữa các nhóm
              }}
              layout="inline"
            >
              <div style={{ width: "30%" }} className="">
                {/* Choose vessel */}
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{t("characteristic")}</div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("characteristics.all")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("characteristics.dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("characteristics.reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("characteristics.other")}
                      </CcheckBox>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <CcheckBox
                      checked={sizeChecks.all}
                      onChange={() => handleSizeChange("all")}
                    >
                      {t("characteristics.all")}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size20}
                      onChange={() => handleSizeChange("size20")}
                    >
                      {"20'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size40}
                      onChange={() => handleSizeChange("size40")}
                    >
                      {"40'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size45}
                      onChange={() => handleSizeChange("size45")}
                    >
                      {"45'"}
                    </CcheckBox>
                  </div>
                </div>
                <div className="vertical-divider"></div>
              </div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "20%",
                  height: "100%",
                }}
                className=""
              >
                <div
                  style={{
                    width: "100%",
                  }}
                >
                  <div style={{ fontWeight: "600", marginBottom: "12px" }}>
                    {t("port")}
                  </div>
                  <Form.Item className="filterField" name="port_cd">
                    <CPortSelect label={`${t("loadingPort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField" name="pod">
                    <CPodSelect label={`${t("dischargePort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField" name="fpod">
                    <CportFpodSelect label={`${t("destinationPort")}`} />
                  </Form.Item>
                </div>
                <div className="vertical-divider"></div>
              </div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "40%",
                  height: "100%",
                }}
                className=""
              >
                <div style={{ fontWeight: "600", width: "100%" }}>
                  {t("ctnInfor")}
                </div>
                <div
                  style={{
                    display: "flex",
                    // gridTemplateColumns: "repeat(3, 1fr)",
                    // gap: "12px",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      marginRight: "12px",
                    }}
                  >
                    <Form.Item className="filterField" name="cntrNo">
                      <CInputLabel label={`${t("ctnNum")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cntrClass">
                      <CntrClassSelect label={`${t("ctnClass")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cBlock">
                      <CblockSelect label={`${t("block")}`} />
                    </Form.Item>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      marginRight: "12px",
                    }}
                  >
                    <Form.Item className="filterField" name="oprCD">
                      <CoperatorSelect isOpr label={`${t("operator")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="status">
                      <CntrTypeSelect label={`${t("ctnStatus")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="">
                      <Cselect
                        placeholder={`${t("domesticOrForeign")}`}
                        options={[
                          { value: null, label: "*" },
                          { value: "L", label: "Hàng nội" },
                          { value: "F", label: "Hàng ngoại" },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Form.Item className="filterField">
                      <CFESelect label={`${t("fullEmpty")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <CcargoTypeSelect label={`${t("cargoType")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("region")}`} />
                    </Form.Item>
                  </div>
                </div>
              </div>
            </Form>

            <Button
              className="btn-query"
              onClick={() => {
                form.submit();
              }}
              // type="default"
              style={{
                padding: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                float: "right",
                backgroundColor: "white",
                color: "#EFB008",
                marginRight: "14px",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                onSearch={onSearch}
                onPressEnter={() => form.submit()}
              />
              <ActionButtons
                onAdd={() => {}}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerListChange;
