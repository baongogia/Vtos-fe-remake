/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportDtlSelect from "@/components/basicUI/CapiSelect/PortDtlSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoTkhq } from "@/model/om/hang_xuat/tkhq";
import { getTKHQ } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form, InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

const CustomsDeclarationUpdate: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoTkhq[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("CustomsDeclarationUpdate");
  const [searchTerm, setSearchTerm] = useState("");
  const [shipKey, setShipKey] = useState("");

  const [form] = Form.useForm();

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setShipKey(selectedShip.shipKey);
  };

  const fetchData = async (searchText = "") => {
    if (!shipKey) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const res = await getTKHQ();
      const allData = res.data.data; // Retrieve all data
      const storedShipKey = localStorage.getItem("shipKey");

      const filteredByShipKey = storedShipKey
        ? allData.filter((item: dtoTkhq) => item.shipKey === storedShipKey)
        : [];

      const filteredData = searchText
        ? filteredByShipKey.filter(
            (item: dtoTkhq) =>
              item?.cntrNo &&
              item.cntrNo.toLowerCase().includes(searchText.toLowerCase())
          )
        : filteredByShipKey;

      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const handleQuery = async () => {
    try {
      const values = await form.validateFields();
      const storedShipKey = localStorage.getItem("shipKey");
      const cntrSize = values.cntrSize;
      const searchFilter = Object.keys(values)
        .filter(
          (key) =>
            values[key] !== undefined &&
            values[key] !== null &&
            values[key] !== "" &&
            key !== "cntrSize"
        )
        .map((key) => ({
          key,
          type: FilterOperationType.IContains,
          value: values[key],
        }));
      const res = await getTKHQ(searchFilter, cntrSize);
      const fetchedData = res.data.data;
      if (fetchedData.some((item: dtoTkhq) => item.shipKey === storedShipKey)) {
        const filteredData = fetchedData.filter(
          (item: dtoTkhq) => item.shipKey === storedShipKey
        );
        setRowData(filteredData);
      } else {
        console.log("No data matches the current shipKey");
        setRowData([]);
      }
    } catch (error) {
      console.error("Error querying data:", error);
    }
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  useEffect(() => {
    fetchData(searchTerm);
  }, [searchTerm]);

  const [sizeChecks, setSizeChecks] = useState({
    all: false,
    size20: false,
    size40: false,
    size45: false,
  });

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    dry: false,
    reffer: false,
    other: false,
  });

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
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "tkhxNo",
        headerName: t("hqDeclaration"),
        editable: true,
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "class", headerName: t("direction"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "cmStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "cBlock", headerName: t("block"), editable: true },
      { field: "cBay", headerName: t("bay"), editable: true },
      { field: "cRow", headerName: t("row"), editable: true },
      { field: "cTier", headerName: t("tier"), editable: true },
      { field: "cArea", headerName: t("region"), editable: true },
      {
        field: "portCD",
        headerName: t("portOfLoading"),
        editable: true,
      },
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
      { field: "dateIn", headerName: t("entryDate"), editable: true },
      { field: "dateOut", headerName: t("exitDate"), editable: true },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      {
        field: "bookingNo",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "billOfLading", headerName: t("billOfLading"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      { field: "dMethodCD", headerName: t("planCode"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: true },
      {
        field: "cargoType.description",
        headerName: t("goodsDescription"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "note", headerName: t("notes"), editable: true },
      { field: "transistCD", headerName: t("transitPort"), editable: true },
      { field: "terminalCD", headerName: t("deliveryPort"), editable: true },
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

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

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
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
              }}
              layout="inline"
              form={form}
            >
              <div style={{ flexGrow: 0.4 }} className="">
                {/* Choose vessel */}
                <Form.Item style={{ width: "100%" }}>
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
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <Form.Item name="cntrSize">
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={sizeChecks.all}
                        onChange={() => handleSizeChange("all")}
                        value="all"
                      >
                        {t("All")}
                      </CcheckBox>
                      <CcheckBox
                        checked={sizeChecks.size20}
                        onChange={() => handleSizeChange("size20")}
                        value="20"
                      >
                        {"20'"}
                      </CcheckBox>
                      <CcheckBox
                        checked={sizeChecks.size40}
                        onChange={() => handleSizeChange("size40")}
                        value="40"
                      >
                        {"40'"}
                      </CcheckBox>
                      <CcheckBox
                        checked={sizeChecks.size45}
                        onChange={() => handleSizeChange("size45")}
                        value="45"
                      >
                        {"45'"}
                      </CcheckBox>
                    </div>
                  </Form.Item>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("All")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("Dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("Reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("Other")}
                      </CcheckBox>
                    </div>
                  </div>
                </div>
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item name="portCD" style={{ width: "100%" }}>
                  <CPortSelect label={`${t("portOfLoading")}`} />
                </Form.Item>
                <Form.Item
                  name="pod"
                  style={{
                    width: "100%",
                  }}
                >
                  <CportDtlSelect label={t("dischargePort")} />
                </Form.Item>
                <Form.Item name="fPod" style={{ width: "100%" }}>
                  <CportFpodSelect label={`${t("destinationPort")}`} />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                  <Form.Item name="status">
                    <Cselect
                      label={`${t("feType")}`}
                      options={[
                        { value: "F", label: "Full" },
                        { value: "E", label: "Empty" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect label={`${t("enterblock")}`} />
                  </Form.Item>
                  <Form.Item name="isLocal">
                    <Cselect
                      label={`${t("domesticOrForeign")}`}
                      options={[
                        { value: "L", label: "Hàng nội" },
                        { value: "F", label: "Hàng ngoại" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect label={`${t("Region")}`} />
                  </Form.Item>
                  <Form.Item name="cntrClassCD">
                    <CntrClassSelect label={`${t("enterdirection")}`} />
                  </Form.Item>
                  <Form.Item name="cmStatus">
                    <CStateModeSelect label={`${t("status")}`} />
                  </Form.Item>
                  <Form.Item name="cargoTypeCD">
                    <CcargoTypeSelect label={`${t("cargoType")}`} />
                  </Form.Item>
                </div>
              </div>

              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "12px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  float: "right",
                  backgroundColor: "white",
                  color: "#EFB008",
                  marginTop: "12px",
                  marginRight: "14px",
                }}
                onClick={handleQuery}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Form>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                isAddDelete
                isDeleteDelete
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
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

export default CustomsDeclarationUpdate;
