/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import BookingNoSelect from "@/components/basicUI/CapiSelect/BookingNoSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dataTotal, TotalComponent } from "@/components/basicUI/Ctotal";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import {
  getListContainerExportParams2,
  updateListReserveTab2,
} from "@/services/om/api";
import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./PreBooked.scss";

interface PreBookedProps {
  shipKey: string;
}

interface FormValues {
  searchTerm: string;
  shipKey?: string;
  bookingNo?: string;
  oprCD?: string;
  contType?: string;
  cargoTypeCD?: string;
  fpod?: string;
  contSize?: string;
  cjMode?: string;
  isLocal?: string;
  status?: string;
}

const PreBooked: React.FC<PreBookedProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("PreBooked");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const isActionRef = useRef("");

  // Search function
  const fetchData = useCallback(
    async (
      shipKey?: string,
      bookingNo?: string,
      oprCD?: string,
      contType?: string,
      cargoTypeCD?: string,
      fpodFilter?: string,
      contSize?: string,
      isLocal?: string,
      status?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (bookingNo) {
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.Eq,
            value: bookingNo,
          });
        }
        if (fpodFilter) {
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.Eq,
            value: fpodFilter,
          });
        }
        if (cargoTypeCD) {
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.Eq,
            value: cargoTypeCD,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Eq,
            value: oprCD,
          });
        }
        if (isLocal) {
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.Eq,
            value: isLocal,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Eq,
            value: status,
          });
        }
        const res = await getListContainerExportParams2(
          searchFilter,
          contType,
          contSize,
          shipKey
        );
        const data = res.data.data.data.map((item: any) => ({
          ...item,
          isLocked: item.isShipside === true,
        }));
        setRowData(data);
        if (isActionRef.current !== "action") {
          if (data.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
        setEditedRows([]);
        setSelectedIds([]); // Clear selected IDs when fetching new data
        setContCount(res.data.sumCont);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const CustomCheckboxRenderer = (props: any) => {
    const { value, data, colDef, node } = props;
    const isDisabled = data?.isLocked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isDisabled) return;
      node.setDataValue(colDef.field, e.target.checked);
    };

    return (
      <input
        type="checkbox"
        checked={!!value}
        disabled={isDisabled}
        style={{ cursor: isDisabled ? "not-allowed" : "pointer" }}
        onChange={handleChange}
      />
    );
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = shipKey;
    fetchData(
      shipKeyFromForm,
      values.bookingNo,
      values.oprCD,
      values.contType,
      values.cargoTypeCD,
      values.fpod,
      values.contSize,
      values.cjMode,
      values.isLocal
    );
  };

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn dựa trên selectedIds
    setRowSelected(selectedIds.length);
  }, [selectedIds]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;
      if (fieldName === "isShipside") {
        const checked = newValue === true;
        setSelectedIds((prev) => {
          if (checked) {
            // Thêm ID nếu chưa có trong mảng
            if (!prev.includes(id)) return [...prev, id];
            return prev;
          } else {
            // Xóa ID khỏi mảng khi bỏ tick
            return prev.filter((selectedId) => selectedId !== id);
          }
        });
      }

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    []
  );

  useEffect(() => {
    onSelectionChanged();
  }, [selectedIds, onSelectionChanged]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("Select"),
        field: "isShipside",
        editable: false,
        cellStyle: {
          justifyContent: "center",
        },
        cellRenderer: CustomCheckboxRenderer,
      },
      {
        headerName: t("containerNumber"),
        editable: false,
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerClass: "header-with-asterisk",
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        cellRendererSelector: (params: any) => {
          if (!isValidISOContainerNo(params.value)) {
            return {
              component: CustomInvalidCntrNoISORenderer,
              params: {
                style: { color: "red" },
              },
            };
          } else {
            return undefined;
          }
        },
      },
      {
        headerName: t("operator"),
        field: "oprCD",
        headerClass: "header-with-asterisk",
        editable: false,
      },
      {
        headerName: t("bookingNumber"),
        field: "bookNo",
        editable: false,
      },
      {
        headerName: t("size"),
        field: "localSztp",
        editable: false,
      },
      {
        headerName: t("isoSize"),
        field: "isoSztp",
        editable: false,
      },
      {
        headerName: t("feType"),
        field: "status",
        editable: false,
      },
      {
        headerName: t("loadingPort"),
        field: "cCangXD",
        editable: false,
      },
      {
        headerName: t("dischargePort"),
        field: "pod",
        editable: false,
      },
      {
        headerName: t("destinationPort"),
        field: "fpod",
        editable: false,
      },
      { headerName: t("cargoWeight"), field: "cmdWeight", editable: false },
      {
        headerName: "CLASS",
        field: "class",
        editable: false,
      },
      {
        headerName: "UNNO",
        editable: false,
        field: "unno",
      },
      {
        headerName: t("temperature"),
        field: "temperature",
        editable: false,
      },
      { headerName: t("vent"), field: "vent", editable: false },
      { headerName: t("ventUnit"), field: "ventUnit", editable: false },
      { headerName: t("sealNumber"), field: "sealNo", editable: false },
      { headerName: t("sealNumber1"), field: "sealNo", editable: false },
      { headerName: t("sealNumber2"), field: "sealNo2", editable: false },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: false,
      },
      {
        headerName: t("cargoClass"),
        field: "cmdCD",
        editable: false,
      },
      {
        headerName: t("domesticForeign"),
        field: "isLocal",
        editable: false,
      },
      {
        headerName: t("containerClass"),
        field: "cntrClass",
        editable: false,
      },
      {
        headerName: t("commandNo"),
        field: "chuabiet",
        editable: false,
      },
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

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (selectedIds.length > 0) {
      try {
        const payload = selectedIds.map((id) => ({ reservedId: Number(id) }));
        await updateListReserveTab2(payload);
        showSuccess(
          mes("success.reserveUpdated", { count: selectedIds.length })
        );
      } catch (error: any) {
        console.error("Error updating reserved list:", error);
        showError(error.response?.data?.message);
      }
    }
    setRowData((prevRowData) =>
      prevRowData.map((row) =>
        editedRows.some((editedRow) => getItemId(editedRow) === getItemId(row))
          ? { ...row, isError: false, isSaved: true }
          : row
      )
    );
    isActionRef.current = "action";
    setEditedRows([]);
    setSelectedIds([]); // Clear selected IDs after save
    fetchData(shipKey);
    store.dispatch(clearAllItemErrors());
  }, [selectedIds, editedRows, mes, shipKey, fetchData]);

  // const handleModalOk = useCallback(
  //   (count: number) => {
  //     if (count > 0) {
  //       const newRows: dtoMnfLd[] = [];
  //       for (let i = 0; i < count; i++) {
  //         newRows.push({
  //           quantity: 0,
  //           blNo: "",
  //           cntrNo: "",
  //           oprCD: "",
  //           localSztp: "",
  //           isoSztp: "",
  //           status: "",
  //           cWeight: "",
  //           vgm: false,
  //           cmdWeight: "",
  //           sealNo: "",
  //           sealNo2: "",
  //           cCangXD: "",
  //           pod: "",
  //           fpod: "",
  //           cjModeCD: "",
  //           dMethodCD: "",
  //           cusCD: "",
  //           cargoTypeCD: "",
  //           cmdCD: "",
  //           class: "",
  //           unno: "",
  //           temperature: "",
  //           vent: "",
  //           ventUnit: "",
  //           cntrClass: "3",
  //           isLocal: "",
  //           note: "",
  //           oogTop: "",
  //           oogLeft: "",
  //           oogRight: "",
  //           oogBack: "",
  //           oogFront: "",
  //           term: "",
  //           sttMnf: "",
  //           transistCD: "",
  //           terminalCD: "",
  //           hInsCD: "",
  //         });
  //       }
  //       // Use unshift to add new rows to the top
  //       setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
  //       showSuccess(mes("success.rowsAdded", { count: count }));
  //     } else {
  //       showError(mes("error.invalidRowCount"));
  //     }
  //   },
  //   [mes]
  // );
  // // Xóa các dòng được chọn
  // const deleteRow = useCallback(async () => {
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();

  //   if (selectedNodes && selectedNodes.length > 0) {
  //     const selectedData = selectedNodes.map((node) => node.data);
  //     const remainingRows = [...rowData];
  //     try {
  //       for (const data of selectedData) {
  //         if (data.id) {
  //           // Xóa thông qua API nếu có id
  //           await deleteListContainerExport(data.id);
  //         }
  //         const index = remainingRows.findIndex(
  //           (row) => getItemId(row) === getItemId(data)
  //         );
  //         if (index !== -1) {
  //           remainingRows.splice(index, 1);
  //         }

  //         setEditedRows((prevEditedRows) =>
  //           prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
  //         );
  //       }
  //       isActionRef.current = "action";
  //       setRowData(remainingRows);
  //       showSuccess(mes("success.rowsDeleted"));
  //     } catch (error: any) {
  //       showError(error.response?.data?.message);
  //     }
  //   } else {
  //     showWarning(mes("warning.noRowsSelected"));
  //   }
  // }, [rowData, mes]);

  const buttonProps = {
    return: (
      <>
        <div
          className="button-container"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Button
            onClick={() => {
              form.submit();
            }}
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

          <div
            style={{
              height: "37px",
            }}
            className="vertical-divider"
          ></div>
        </div>
      </>
    ),
  };
  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={4}
        option={{
          floatButton: true,
        }}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className="form-container"
            >
              {/* Select */}
              <Form
                form={form}
                onFinish={onFinish}
                className="from-quey"
                layout="vertical"
              >
                {/* Select */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "12px",
                  }}
                  gutter={12}
                  className="select-row"
                >
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="bookingNo" style={{ margin: 0 }}>
                      <BookingNoSelect
                        label={t("bookingNumber")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        label={t("kt")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="contType" style={{ margin: 0 }}>
                      <CntrTypeSelect
                        label={t("contype")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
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
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="fpod" style={{ margin: 0 }}>
                      <CportFpodSelect
                        label={t("target")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                {/* Radio checkbox */}
                <Row
                  style={{
                    // display: "flex",
                    marginTop: "12px",
                    marginBottom: "12px",
                    // width: "100%",
                  }}
                  gutter={12}
                  className="radio-checkbox-row"
                >
                  {[
                    {
                      span: 5,
                      title: t("size"),
                      name: "contSize",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ],
                    },
                    {
                      span: 5,
                      title: t("method"),
                      name: "cjMode",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "XTAU", label: t("exportport") },
                        { value: "XGTH", label: t("exportstraight") },
                      ],
                    },
                    {
                      span: 4,
                      title: t("domesticForeign"),
                      name: "isLocal",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "L", label: t("domestic") },
                        { value: "F", label: t("foreign") },
                      ],
                    },
                    {
                      span: 5,
                      title: t("full/empty"),
                      name: "status",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "F", label: "Full" },
                        { value: "E", label: "Empty" },
                      ],
                    },
                    {
                      span: 5,
                      title: t("direction"),
                      name: "classMode.className",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "NHẬP", label: t("import") },
                        { value: "XUẤT", label: t("export") },
                      ],
                    },
                  ].map((item, index) => (
                    <Col
                      key={index}
                      className="gutter-row"
                      style={{ width: "20%" }}
                    >
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "95%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item name={item.name} style={{ margin: 0 }}>
                          <Radio.Group
                            style={{
                              display: "flex",
                              // flexDirection: "column",
                              gap: "12px",
                            }}
                          >
                            {item.options.map((option, idx) => (
                              <Radio key={idx} value={option.value}>
                                {option.label}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </Form.Item>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                onSelectionChanged={onSelectionChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                showActionButtons={true}
                actionButtonsProps={{
                  onSave: onSave,
                  rowSelected,
                  buttonProps: buttonProps,
                  hideAdd: true,
                }}
              />
            </div>
          </>
        }
        content2={<TotalComponent data={contCount || {}} />}
      />
    </div>
  );
};

export default PreBooked;
