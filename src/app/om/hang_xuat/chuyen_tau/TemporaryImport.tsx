/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCntrDetails } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  Button,
  Col,
  Form,
  InputNumber,
  message,
  Modal,
  Radio,
  Row,
} from "antd";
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

const TemporaryImportForReExport: React.FC = () => {
  const t = useTranslations("TemporaryImportForReExport");
  const [shipKey, setShipKey] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);

  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getCntrDetails();
      const allData = res.data.data; // Retrieve all data
      const filteredByShipKey = shipKey
        ? allData.filter((item: dtoCntrDetails) => item.shipKey === shipKey)
        : [];
      const filteredData = searchText
        ? filteredByShipKey.filter(
            (item: dtoCntrDetails) =>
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
      const searchFilter = Object.keys(values)
        .filter(
          (key) =>
            values[key] !== undefined &&
            values[key] !== null &&
            values[key] !== ""
        )
        .map((key) => ({
          key,
          type: FilterOperationType.IContains,
          value: values[key],
        }));

      const res = await getCntrDetails(searchFilter);
      const fetchedData = res.data.data;
      if (
        fetchedData.some((item: dtoCntrDetails) => item.shipKey === shipKey)
      ) {
        const filteredData = fetchedData.filter(
          (item: dtoCntrDetails) => item.shipKey === shipKey
        );
        setRowData(filteredData);
      } else {
        console.log("No data matches the current shipKey in localStorage.");
        setRowData([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDataCus();
  }, []);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const handleSelectShip = (selectedShip: any) => {
    setShipKey(selectedShip.shipKey);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "cmdWeight", headerName: t("weight"), editable: true },
      { field: "cmStatus", headerName: t("containerStatus"), editable: true },
      // Trường chưa có
      { field: "newShipKey", headerName: t("newShipKey"), editable: true },
      { field: "newYear", headerName: t("newYear"), editable: true },
      { field: "newTrip", headerName: t("newTrip"), editable: true },
      { field: "tripExOut", headerName: t("tripExOut"), editable: true },
      // hết
      { field: "isLocal", headerName: t("domesticOrForeign"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo2"), editable: true },
      { field: "bookingNo", headerName: t("cargoType"), editable: true },
      { field: "cCangXD2", headerName: t("cCangXD2"), editable: true },
      { field: "pod2", headerName: t("pod2"), editable: true },
      { field: "fpod2", headerName: t("fpod2"), editable: true },
      { field: "portCD", headerName: t("cCang"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fPod", headerName: t("fpod"), editable: true },
      {
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
        headerName: t("yardPosition"),
        editable: true,
      },
      { field: "berthDate", headerName: t("berthDate"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "dMethodCD", headerName: t("method"), editable: true },
      { field: "transistCD", headerName: t("transitPort"), editable: true },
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
          <>
            <div
              style={{ display: "flex", flexDirection: "column" }}
              className=""
            >
              <Row className="gutter-row">
                <Col className="" span={5}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Col>
              </Row>
              {/* Select */}
              <Form form={form}>
                <div style={{ marginBottom: "-12px" }} className="">
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={4}>
                      {/* chưa biết trường loại container */}
                      <Form.Item
                        name="contType"
                        style={{ marginTop: "16.5px" }}
                      >
                        <CntrTypeSelect
                          label={t("containertype")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="cargoTypeCD"
                        style={{ marginTop: "16.5px" }}
                      >
                        <CcargoTypeSelect
                          label={t("protype")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={3}>
                      <Form.Item
                        name="cmStatus"
                        style={{ marginTop: "16.5px" }}
                      >
                        <CStateModeSelect
                          label={`${t("status")}`}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={3}>
                      <Form.Item name="oprCD" style={{ marginTop: "16.5px" }}>
                        <CoperatorSelect
                          isOpr
                          label={t("operator")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    {[
                      {
                        span: 3,
                        title: t("full/empty"),
                        name: "status",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "F", label: "F" },
                          { value: "E", label: "E" },
                        ],
                      },
                      {
                        span: 3,
                        title: t("direction"),
                        name: "cntrClass",
                        options: [
                          { value: "all", label: "*" },
                          { defaultValue: "1", label: t("import") },
                          { value: "2", label: t("export") },
                        ],
                      },
                      {
                        span: 4,
                        title: t("size"),
                        name: "localSZPT",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "20DC", label: "20" },
                          { value: "40DC", label: "40" },
                          { value: "45DC", label: "45" },
                        ],
                      },
                    ].map((item, index) => (
                      <Col key={index} className="gutter-row" span={item.span}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "10px",
                            height: "70%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Radio.Group
                              style={{ display: "flex", gap: "12px" }}
                            >
                              {item.options.map((option, idx) => (
                                <Radio
                                  key={idx}
                                  value={option.value}
                                  disabled={
                                    item.name === "cntrClass" &&
                                    option.value !== "1"
                                  }
                                >
                                  {option.label}
                                </Radio>
                              ))}
                            </Radio.Group>
                          </Form.Item>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
                {/* Button */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <InputSearch placeholder={t("search")} onSearch={onSearch} />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "12px",
                    }}
                    className=""
                  >
                    <Button
                      className="btn-query"
                      type="default"
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleQuery}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>

                    <ActionButtons onAdd={addRow} onDelete={deleteRow} />
                  </div>
                </div>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                gridRef={gridRef}
                maxRowsVisible={11}
                columnFlex={0}
              />
            </div>
          </>
        }
        // content2={
        //   <div className="">
        //     <AgGridComponent
        //       rowData={[
        //         { shipcode: "SC001", year: "2023" },
        //         { shipcode: "SC002", year: "2024" },
        //       ]}
        //       columnDefs={[
        //         {
        //           field: "shipcode",
        //           headerName: t("shipcode"),
        //           editable: true,
        //         },
        //         { field: "year", headerName: t("year"), editable: true },
        //       ]}
        //       gridRef={gridRef}
        //       maxRowsVisible={2}
        //       columnFlex={1}
        //     />
        //   </div>
        // }
      />
    </div>
  );
};

export default TemporaryImportForReExport;
