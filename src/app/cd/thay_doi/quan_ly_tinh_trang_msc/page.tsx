/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcontConditionSelect from "@/components/basicUI/CapiSelect/ContConditionSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoMscStatus } from "@/model/cd/thay_doi/mscStatus";
import { ChangedValue } from "@/model/dtoUpdate";
import { getMscStatus, updateMscStatus } from "@/services/cd/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row, Tooltip } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import "./index.scss";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AiOutlineLoading3Quarters,
  AiOutlineCheckCircle,
} from "react-icons/ai";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  date?: any;
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  ngayHoanTat: boolean;
  tinhTrangCont?: string;
  cntrNo?: string;
  oprCD?: string;
  isoSztp?: string[];
}

const MscStatusManagement: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MscStatusManagement");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMscStatus[]>([]);
  const [form] = Form.useForm();
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [postRepairChecked, setPostRepairChecked] = useState(false);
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
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const fetchData = useCallback(
    async (
      fromDate: string,
      toDate: string,
      ngayHoanTat: boolean = false,
      tinhTrangCont?: string,
      cntrNo?: string,
      oprCD?: string,
      isoSztp?: string[]
    ) => {
      if (!fromDate) {
        showWarning(t("pleaseSelectFromDate"));
        return;
      }
      if (!toDate) {
        showWarning(t("pleaseSelectToDate"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        }
        const res = await getMscStatus(
          searchFilter,
          fromDate,
          toDate,
          ngayHoanTat,
          tinhTrangCont,
          isoSztp
        );
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching worker data");
      }
    },
    [mes, t]
  );

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchData(
      fromDate,
      toDate,
      values.ngayHoanTat,
      values.tinhTrangCont,
      values.cntrNo,
      values.oprCD,
      values.isoSztp
    );
  };
  const [rowData, setRowData] = useState<dtoMscStatus[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cntrDetail.status", headerName: t("feType"), editable: false },
      {
        field: "contConditionBefore",
        headerName: t("inspectionStatus"),
        editable: false,
      },
      {
        field: "inprocessDate",
        headerName: t("inspectionTime"),
        editable: true,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      { field: "noteBefore", headerName: t("notes"), editable: true },
      {
        field: "contConditionAfter",
        headerName: t("postRepairStatus"),
        editable: true,
        width: 230,
      },
      {
        field: "completedDate",
        headerName: t("postRepairCompletionTime"),
        editable: true,
        width: 230,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      {
        field: "noteAfter",
        headerName: t("postRepairNotes"),
        editable: true,
        width: 230,
      },
      {
        field: "cntrDetail.dateIn",
        headerName: t("inYardDate"),
        editable: false,
      },
      {
        field: "cntrDetail.dateOut",
        headerName: t("outYardDate"),
        editable: false,
      },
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

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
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
    const id = event.data.id; // Lấy id, giá trị mới và tên trường
    const fieldName: any = event.colDef.field;
    const newValue = event.newValue;
    setChangedValues((prevChangedValues) => {
      // Kiểm tra xem id đã có trong mảng chưa
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        // Nếu đã có, cập nhật giá trị của trường tương ứng trong phần data
        const updatedChangedValues = [...prevChangedValues];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            [fieldName]: newValue,
          },
        };
        return updatedChangedValues;
      } else {
        // Nếu chưa có, thêm một đối tượng mới vào mảng
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(mes("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateMscStatus(row.id, row.data);
          })
        );
        showSuccess(t("datasave"));
        fetchData(
          form.getFieldValue("fromDate"),
          form.getFieldValue("toDate"),
          form.getFieldValue("ngayHoanTat")
        );
        setEditedRows([]);
      } catch (error: any) {
        const errorMessage = error.response?.data.message || t("errorUpdate");
        showError(errorMessage);
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues, form, mes, fetchData]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Giá trị mặc định date range
  const getDefaultDateRange = () => {
    const today = dayjs();
    const fromDate = today.startOf("day");
    const toDate = today.endOf("day");

    return {
      date: [fromDate, toDate],
      fromDate: fromDate.toISOString(),
      toDate: toDate.toISOString(),
    };
  };

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
              initialValues={{
                ...getDefaultDateRange(),
              }}
            >
              <Row gutter={[12, 12]}>
                <Col className="gutter-row" span={6}>
                  <Form.Item name="date" style={{ margin: 0 }}>
                    <CRangePicker
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
                      style={{ width: "100%", height: "36px" }}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          const fromDate = dates[0].toISOString();
                          const toDate = dates[1].toISOString();
                          form.setFieldsValue({
                            fromDate,
                            toDate,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={1}>
                  <Form.Item name="ngayHoanTat" style={{ margin: 0 }}>
                    <Tooltip title={t("postRepairCompletionTime")}>
                      <Button
                        type={postRepairChecked ? "primary" : "default"}
                        size="small"
                        icon={<AiOutlineCheckCircle />}
                        onClick={() => {
                          const newValue = !postRepairChecked;
                          setPostRepairChecked(newValue);
                          form.setFieldsValue({ ngayHoanTat: newValue });
                        }}
                        style={{
                          width: "100%",
                          height: "36px",
                          padding: "0 8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      />
                    </Tooltip>
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={3}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="tinhTrangCont" style={{ margin: 0 }}>
                    <CcontConditionSelect
                      style={{ width: "100%", height: "36px" }}
                      label={t("contstatus")}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={3}>
                  <Form.Item name="isoSztp" style={{ margin: 0 }}>
                    <CSizeMultiSelect
                      label={t("size")}
                      mode="multiple"
                      style={{ width: "100%", height: "36px" }}
                      placeholder={t("selectSize")}
                      maxTagCount={2}
                      maxTagPlaceholder={(omittedValues) =>
                        `+${omittedValues.length}`
                      }
                    />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={3}>
                  <Cbutton
                    origin={{
                      bgcolor: "#FFF",
                      color: "#5DC9EF",
                      hoverBgColor: "#5DC9EF",
                      hoverColor: "#fff",
                      border: "1px solid gray",
                    }}
                    style={{ height: "36px" }}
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
                      paddingTop: "7px",
                      paddingLeft: "4px",
                      paddingRight: "12px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </Col>

                <Col className="gutter-row" span={2}>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <Button
                      htmlType="submit"
                      className="btn-query"
                      type="default"
                      style={{
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        height: "34px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        display: "flex",
                        justifyContent: "flex-end",
                        textAlign: "right",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </div>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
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
                showAddRowsModal: false,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default MscStatusManagement;
