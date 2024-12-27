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
  updateExpcancel,
} from "@/services/om/api";
import { getYearOnShipCD } from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, message, Radio, Row } from "antd";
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
  shipKeyFromForm?: string;
  contSize?: string;
  cjMode?: string;
  contType?: string;
  cmStatus?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  status?: string;
  isoSztp?: string;
}

const CancelVesselTransfer: React.FC = () => {
  const t = useTranslations("CancelVesselTransfer");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  // const [newShipCode, setNewShipCode] = useState([{ shipCD: "" }]);
  // const [newArr, setNewArr] = useState([{ shipVoy: "" }]);
  const [newShipCode, setNewShipCode] = useState<string[]>([]);
  const [newShipYear, setNewShipYear] = useState<number[]>([]);
  const [newShipVoy, setNewShipVoy] = useState<string[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");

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
      shipKeyFromForm?: string,
      contSize?: string,
      cjMode?: string,
      contType?: string,
      cargoTypeCD?: string,
      oprCD?: string,
      cmStatus?: string,
      status?: string,
      isoSztp?: string,
      cntrNo?: string[]
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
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
        if (cmStatus) {
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cmStatus,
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
        const shipCodes = shipCodeRes.data.map(
          (item: { shipCD: string }) => item.shipCD
        );
        setNewShipCode(shipCodes);

        const res = await getCntrDetails(
          searchFilter,
          contSize,
          cjMode,
          contType
        );

        if (res.data.data.length === 0) {
          toast.info("No data found");
        }
        const modifiedData = res.data.data.data.map((row: any) => ({
          ...row,
          totalWeight:
            (Number(row.cWeight) || 0) + (Number(row.cmdWeight) || 0),
          tripExOut: `${row.imVoy || ""}/${row.exVoy || ""}`,
        }));
        setRowData(modifiedData);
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

  const fetchYear = useCallback(
    async (selectedCode: string) => {
      try {
        if (!selectedCode) {
          setNewShipYear([]);
          return;
        }
        const newShipYear = await getYearOnShipCD(selectedCode);
        const newShipYears = newShipYear.data.data.map(
          (item: any) => item.shipYear
        );
        // Ensure the special item is always included
        const enhancedOptions = ["", ...newShipYears];
        setNewShipYear(enhancedOptions);
      } catch (error: any) {
        console.error("Error fetching data:", error);
      }
    },
    [selectedCode]
  );

  useEffect(() => {
    fetchYear(selectedCode);
  }, [selectedCode]);

  const fetchVoy = useCallback(
    async (selectedCode: string, selectedYear: string) => {
      try {
        if (!selectedCode && !selectedYear) {
          setNewShipVoy([]);
          return;
        }
        const newShipVoy = await getSeq(selectedCode, selectedYear.toString());
        const newShipVoys = newShipVoy.data.data.map(
          (item: { shipVoy: string }) => item.shipVoy
        );
        // Ensure the special item is always included
        const enhancedOptions = ["", ...newShipVoys];
        setNewShipVoy(enhancedOptions);
      } catch (error: any) {
        console.error("Error fetching data:", error);
      }
    },
    []
  );
  useEffect(() => {
    fetchVoy(selectedCode, selectedYear);
  }, [selectedCode, selectedYear]);

  // const handleRowSelection = async () => {
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();
  //   if (!selectedNodes || selectedNodes.length === 0) {
  //     toast.warning("No row selected");
  //     return;
  //   }

  //   // Lấy dòng đầu tiên được chọn
  //   const selectedRow = selectedNodes[0]?.data;

  //   if (!selectedRow?.shipCD || !selectedRow?.shipYear) {
  //     toast.error("Missing shipCD or shipYear in selected row");
  //     return;
  //   }

  //   try {
  //     // Gọi API getSeq với shipCD và shipYear
  //     const response = await getSeq(selectedRow.shipCD, selectedRow.shipYear);
  //     const updatedNewArr = response.data;

  //     // Cập nhật state với kết quả trả về
  //     setNewArr(updatedNewArr);
  //   } catch (error: any) {
  //     toast.error("Failed to fetch sequence", error);
  //   }
  // };

  const onSave = async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning("No row selected");
      return;
    }

    const selectedRow = selectedNodes[0]?.data;

    if (!selectedRow) {
      toast.error("No data found in selected row");
      return;
    }

    // Tạo payload từ các trường được chọn
    const payload = {
      cMaTau_new: selectedRow.newShipKey || "DefaultValue",
      cNam_new: selectedRow.newYear || "DefaultValue",
      cChuyen_new: selectedRow.newTrip || "DefaultValue",
      cCangDi_new: selectedRow.portCD || "DefaultValue",
      cCangDen_new: selectedRow.pod || "DefaultValue",
      cMaCang_new: selectedRow.fPod || "DefaultValue",
      bookingNo: selectedRow.bookingNo || "DefaultValue",
      cntrNo: selectedRow.cntrNo || "DefaultValue",
      shipID: selectedRow.shipCD || "DefaultValue",
      shipYear: selectedRow.shipYear || "DefaultValue",
      shipVoy: selectedRow.shipVoy || "DefaultValue",
      imExVoy: selectedRow.tripExOut || "DefaultValue",
    };

    console.log({ payload });

    try {
      const response = await updateExpcancel(payload); // Thay `/api/v1/endpoint` bằng endpoint thực tế
      if (response.status === 200) {
        toast.success("Data saved successfully");
        // Thực hiện hành động cần thiết sau khi lưu thành công (nếu có)
      } else {
        toast.error("Failed to save data");
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error while saving data");
    }
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      shipKeyFromForm,
      values.contSize,
      values.cjMode,
      values.contType,
      values.cargoTypeCD,
      values.oprCD,
      values.cmStatus,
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
      { field: "shipKey", headerName: t("shipKey"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      {
        field: "totalWeight",
        headerName: t("weight"),
        editable: false,
      },
      { field: "cmStatus", headerName: t("containerStatus"), editable: false },
      // New update
      {
        field: "newShipKey",
        headerName: t("newShipKey"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: newShipCode,
          onValueChange: (newValue: string) => {
            setSelectedCode(newValue); // Lưu giá trị mới vào state
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "newYear",
        headerName: t("newYear"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: newShipYear,
          onValueChange: (newValue: string) => {
            setSelectedYear(newValue); // Lưu giá trị mới vào state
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
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: newShipVoy,
        },
      },
      // End new update
      {
        field: "tripExOut",
        headerName: t("tripExOut"),
        editable: false,
      },
      { field: "portCD", headerName: t("cCangXD2"), editable: false },
      { field: "pod", headerName: t("pod2"), editable: false },
      { field: "fPod", headerName: t("fpod2"), editable: false },
      {
        headerName: t("yardPosition"),
        field: "vPos",
        editable: true,
      },
      { field: "berthDate", headerName: t("berthDate"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "eirNo", headerName: t("commandNo"), editable: true },
    ],
    [t, newShipCode, newShipYear, newShipYear] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
              }}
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
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={4}>
                      <Form.Item name="contType" style={{ margin: 0 }}>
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
                      <Form.Item name="cargoTypeCD" style={{ margin: 0 }}>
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
                      <Form.Item name="cmStatus" style={{ margin: 0 }}>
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
                      <Form.Item name="oprCD" style={{ margin: 0 }}>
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
                          { value: "1", label: t("import") },
                          { defaultValue: "2", label: t("export") },
                        ],
                      },
                      {
                        span: 4,
                        title: t("size"),
                        name: "contSize",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "20", label: "20" },
                          { value: "40", label: "40" },
                          { value: "45", label: "45" },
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
                          <Form.Item name={item.name} style={{ margin: 0 }}>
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
                                    option.value !== "2"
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
                  <InputSearch
                    placeholder={t("search")}
                    id="filter-text-box"
                    onInput={onFilterTextBoxChanged}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "12px",
                    }}
                    className=""
                  >
                    <Button
                      htmlType="submit"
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
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>

                    <ActionButtons onDelete={deleteRow} onSave={onSave} />
                  </div>
                </div>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                gridRef={gridRef}
                maxRowsVisible={9}
                // onSelectionChanged={handleRowSelection}
                columnFlex={0}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default CancelVesselTransfer;
