/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import {
  getArr,
  getCntrDetails,
  getSeq,
  updateImpToExp,
} from "@/services/om/api";
import { getYearOnShipCD } from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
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

interface FormValues {
  searchTerm: string;
  shipKeyFromForm?: string;
  contSize?: string;
  cjMode?: string;
  contType?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  status?: string;
  isoSztp?: string;
}

const TemporaryImportForReExport: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TemporaryImportForReExport");
  const [isClient, setIsClient] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [newShipCode, setNewShipCode] = useState([{ shipCD: "" }]);
  const [newArr, setNewArr] = useState([{ shipVoy: "" }]);
  const [shipYear, setShipYear] = useState([{ shipYear: "" }]);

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

  const fetchData = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      contSize?: string,
      cjMode?: string,
      contType?: string,
      cargoTypeCD?: string,
      oprCD?: string,
      status?: string,
      isoSztp?: string,
      cntrNo?: string[]
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [
              {
                key: "cntrNo",
                type: FilterOperationType.IContains,
                value: searchTerm,
              },
            ]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: FilterOperationType.Eq,
            value: shipKeyFromForm,
          });
        if (isoSztp)
          searchFilter.push({
            key: "isoSztp",
            type: FilterOperationType.IContains,
            value: isoSztp,
          });
        if (cargoTypeCD) {
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        }
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings, // Thay bằng kiểu phù hợp nếu `FilterOperationType` tồn tại
            value: cntrNo,
          });
        }
        const shipCodeRes = await getArr();
        setNewShipCode(shipCodeRes.data);

        const res = await getCntrDetails(
          searchFilter,
          contSize,
          cjMode,
          contType
        );
        const modifiedData = res.data.data.data.map((row: any) => ({
          ...row,
          totalWeight:
            (Number(row.cWeight) || 0) + (Number(row.cmdWeight) || 0),
          tripExOut: `${row.imVoy || ""}/${row.exVoy || ""}`,
        }));
        setRowData(modifiedData);
        console.log({ modifiedData });
        if (modifiedData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const handleRowSelection = async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning("No row selected");
      return;
    }
    // Lấy dòng đầu tiên được chọn
    const selectedRow = selectedNodes[0]?.data;
    if (!selectedRow?.shipCD || !selectedRow?.shipYear) {
      toast.error("Missing shipCD or shipYear in selected row");
      return;
    }
  };

  const handleCellValueChanged = async (event: any) => {
    const { colDef, data } = event;
    if (colDef.field === "newShipKey" && data.newShipKey) {
      try {
        // Fetch dữ liệu shipYear dựa trên newShipKey
        const response = await getYearOnShipCD(data.newShipKey);
        const updatedShipYear = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        if (data.newShipKey && updatedShipYear[0]?.shipYear) {
          const seqResponse = await getSeq(
            data.newShipKey,
            updatedShipYear[0].shipYear
          );
          const updatedNewArr = Array.isArray(seqResponse.data)
            ? seqResponse.data
            : [];
          setNewArr(updatedNewArr);
        }
        setShipYear(updatedShipYear);
      } catch (error: any) {
        toast.error("Failed to fetch ship year or sequence", error);
      }
    }
    if (colDef.field === "newYear" && data.newYear && data.newShipKey) {
      try {
        const seqResponse = await getSeq(data.newShipKey, data.newYear);
        const updatedNewArr = Array.isArray(seqResponse.data)
          ? seqResponse.data
          : [];
        setNewArr(updatedNewArr);
      } catch (error: any) {
        toast.error("Failed to fetch sequence", error);
      }
    }
  };

  const onSaveSelectedRows = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelect"));
      return;
    }
    const selectedRows = selectedNodes.map((node) => node.data);
    const payload: any[] = selectedRows.map((row) => ({
      cMaTau_new: row.newShipKey || "",
      cNam_new: row.newYear || "",
      cChuyen_new: row.newTrip || "",
      cCangDi_new: row.transistCD || "",
      cCangDen_new: row.portCD || "",
      cMaCang_new: row.pod || "",
      cSoBooking_new: row.bookingNo || "",
      cntrNo: row.cntrNo || "",
      shipID: row.shipCD || "",
      shipYear: row.shipYear,
      shipVoy: row.shipVoy || "",
      imExVoy: row.tripExOut || "",
      dMethodCD: row.dMethodCD || "",
      isLocal: row.isLocal || "",
    }));
    console.log("payload", payload);
    try {
      let res;
      for (const item of payload) {
        res = await updateImpToExp(item);
      }
      if (res?.data?.success) {
        toast.success(mes("savesuccess"));
      } else {
        toast.error(mes("savefail"));
      }
    } catch (error: any) {
      toast.error(error.response?.data);
    }
  }, [mes]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      searchTerm,
      shipKeyFromForm,
      values.contSize,
      values.cjMode,
      values.contType,
      values.cargoTypeCD,
      values.oprCD,
      values.status,
      values.isoSztp,
      cntrNo
    );
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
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
      { field: "localSztp", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "cmdWeight", headerName: t("weight"), editable: true },
      { field: "cmStatus", headerName: t("containerStatus"), editable: true },
      // Trường chưa có
      {
        field: "newShipKey",
        headerName: t("newShipKey"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: newShipCode?.map((item) => item?.shipCD),
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "newYear",
        cellEditor: SearchableSelectCellEditor,
        headerName: t("newYear"),
        editable: true,
        cellEditorParams: {
          values: shipYear?.map((item) => item?.shipYear) || [],
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "newTrip",
        headerName: t("newTrip"),
        cellEditor: SearchableSelectCellEditor,
        editable: true,
        cellEditorParams: {
          values: newArr?.map((item) => item?.shipVoy),
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      { field: "tripExOut", headerName: t("tripExOut"), editable: true },
      // hết
      { field: "isLocal", headerName: t("domesticOrForeign"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo2"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: true },
      { field: "cCangXD2", headerName: t("cCangXD2"), editable: true },
      { field: "pod2", headerName: t("pod2"), editable: true },
      { field: "fpod2", headerName: t("fpod2"), editable: true },
      { field: "portCD", headerName: t("cCang"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpol", headerName: t("fpod"), editable: true },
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
    [t, newArr, newShipCode, shipYear] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
              <Form
                form={form}
                onFinish={onFinish}
                className="from-quey"
                layout="vertical"
              >
                <Row
                  className="gutter-row"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "10px",
                  }}
                >
                  <Col className="" span={5}>
                    <Form.Item name="shipKey">
                      <InputShip onSelectShip={handleSelectShip} />
                    </Form.Item>
                  </Col>
                  <Col>
                    <Cbutton
                      origin={{
                        bgcolor: "#FFF",
                        color: "#5DC9EF",
                        hoverBgColor: "#5DC9EF",
                        hoverColor: "#fff",
                        border: "1px solid #5DC9EF",
                      }}
                      onClick={toggleModal}
                    >
                      {t("searchCont")}
                    </Cbutton>
                    <SearchContainer
                      isOpen={isSearchContainerOpen}
                      onClose={() => setIsSearchContainerOpen(false)}
                      onSubmit={(data) => {
                        setCntrNo(data);
                        setIsSearchContainerOpen(false);
                        form.submit();
                      }}
                    />
                    <span
                      style={{
                        paddingLeft: "4px",
                        paddingRight: "12px",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "black",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      ({cntrNo.length} cont)
                    </span>
                  </Col>
                </Row>
                {/* Select */}
                <div style={{ marginBottom: "12px" }} className="">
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
                        name: "localSztp",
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
                            height: "100%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Radio.Group
                              style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap",
                              }}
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
                      htmlType="submit"
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>

                    <ActionButtons
                      hideAdd
                      hideDelete
                      onAdd={addRow}
                      onDelete={deleteRow}
                      onSave={onSaveSelectedRows}
                    />
                  </div>
                </div>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                gridRef={gridRef}
                maxRowsVisible={11}
                onSelectionChanged={handleRowSelection}
                onCellValueChanged={handleCellValueChanged}
                columnFlex={0}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default TemporaryImportForReExport;
