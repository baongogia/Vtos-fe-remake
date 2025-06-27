/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcontConditionSelect from "@/components/basicUI/CapiSelect/ContConditionSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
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
import { Button, Col, Form, Row } from "antd";
import { CheckboxChangeEvent } from "antd/es/checkbox";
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
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface FormValues {
  date?: any;
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  ngayHoanTat: boolean;
  tinhTrangCont?: string;
  cntrNo?: string;
  oprCD?: string;
}

const MscStatusManagement: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MscStatusManagement");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMscStatus[]>([]);
  const [checkedAll, setCheckedAll] = useState(false);
  const [checked20, setChecked20] = useState(false);
  const [checked40, setChecked40] = useState(false);
  const [checked45, setChecked45] = useState(false);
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
        toast.warning(t("pleaseSelectFromDate"));
        return;
      }
      if (!toDate) {
        toast.warning(t("pleaseSelectToDate"));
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
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        setRowData(data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching worker data");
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
      values.oprCD
    );
  };

  const handleAllChange = () => {
    const newValue = !checkedAll;
    setCheckedAll(newValue);
    setChecked20(newValue);
    setChecked40(newValue);
    setChecked45(newValue);
  };

  const handleIndividualChange = (size: "20" | "40" | "45") => {
    if (size === "20") setChecked20((prev) => !prev);
    if (size === "40") setChecked40((prev) => !prev);
    if (size === "45") setChecked45((prev) => !prev);
    setCheckedAll(checked20 && checked40 && checked45);
  };
  const handlePostRepairChange = (e: CheckboxChangeEvent) => {
    // setPostRepairChecked(true); // Toggle postRepair checkbox
    setPostRepairChecked(e.target.checked);
    form.setFieldsValue({ ngayHoanTat: e.target.checked });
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
      toast.warning(mes("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateMscStatus(row.id, row.data);
          })
        );
        toast.success(t("datasave"));
        fetchData(
          form.getFieldValue("fromDate"),
          form.getFieldValue("toDate"),
          form.getFieldValue("ngayHoanTat")
        );
        setEditedRows([]);
      } catch (error: any) {
        const errorMessage = error.response?.data.message || t("errorUpdate");
        toast.error(errorMessage);
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues, form, mes]);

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
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className=""
          >
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
              initialValues={{
                ...getDefaultDateRange(),
              }}
            >
              <Row gutter={[12, 12]} style={{ marginBottom: "12px" }}>
                <Col className="gutter-row" span={10}>
                  <Form.Item name="date" style={{ margin: 0 }}>
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      style={{ width: "100%", height: "36px" }}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          // Lấy giá trị fromDate và toDate dưới dạng ISO string
                          const fromDate = dates[0].toISOString();
                          const toDate = dates[1].toISOString();
                          // Cập nhật lại giá trị form với ngày đã chuyển đổi
                          form.setFieldsValue({
                            fromDate,
                            toDate,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={7}>
                  <Form.Item name="ngayHoanTat" style={{ margin: 0 }}>
                    <CcheckBox
                      checked={postRepairChecked}
                      onChange={handlePostRepairChange}
                    >
                      {t("postRepairCompletionTime")}
                    </CcheckBox>
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={6}>
                  <Form.Item name="isoSztp" style={{ margin: 0 }}>
                    <div className="">{t("size")}</div>
                    <Row gutter={12} align="middle">
                      <Col className="gutter-row" span={6}>
                        <CcheckBox
                          checked={checkedAll}
                          onChange={handleAllChange}
                        >
                          {t("all")}
                        </CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <CcheckBox
                          checked={checked20}
                          onChange={() => handleIndividualChange("20")}
                        >
                          {"20'"}
                        </CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <CcheckBox
                          checked={checked40}
                          onChange={() => handleIndividualChange("40")}
                        >
                          {"40'"}
                        </CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <CcheckBox
                          checked={checked45}
                          onChange={() => handleIndividualChange("45")}
                        >
                          {"45'"}
                        </CcheckBox>
                      </Col>
                    </Row>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={12} align="middle">
                <Col className="gutter-row" span={5}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="tinhTrangCont" style={{ margin: 0 }}>
                    <CcontConditionSelect
                      style={{ width: "100%", height: "36px" }}
                      label={t("contstatus")}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={7}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{ width: "100%", height: "36px" }}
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
                      backgroundColor: "white",
                      color: "black",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </Col>

                <Col className="gutter-row" span={1}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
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
