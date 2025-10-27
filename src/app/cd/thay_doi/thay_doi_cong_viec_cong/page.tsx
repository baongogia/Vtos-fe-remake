/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoGateOperation } from "@/model/cd/thay_doi/gateOperation";
import { ChangedValue } from "@/model/dtoUpdate";
import { getGateOperation, updateGateOperation } from "@/services/cd/api";
import { getTransitMode } from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form } from "antd";
import dayjs, { Dayjs } from "dayjs";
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
import Cbutton from "@/components/basicUI/Cbutton";
import SearchContainer from "@/components/SearchContainer";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  cntrNo?: string;
  gateJob?: string;
  cntrNoList?: string[];
}

const VesselOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoGateOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("VesselOperationChange");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [shipKey, setShipKey] = useState("");
  const [cntrNoList, setCntrNoList] = useState<string[]>([]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]);
  const [form] = Form.useForm();
  const fetchGateOperation = useCallback(
    async (
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      cntrNo?: string,
      gateJob?: string,
      cntrNoList?: string[]
    ) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (cntrNoList && cntrNoList.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings, // Thay bằng kiểu phù hợp nếu `FilterOperationType` tồn tại
            value: cntrNoList,
          });
        }
        const res = await getGateOperation(
          searchFilter,
          fromDate,
          toDate,
          cntrNo,
          gateJob
        );
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(data);
        const transitMode = await getTransitMode();
        setTransitModes(
          transitMode.data.data.map((item: any) => ({
            label: item.transitName, // Hiển thị tên
            value: item.transitCD, // Lưu mã
          }))
        );
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    setShipKey(selectedShip.shipKey);
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchGateOperation(
      shipKeyFromForm,
      fromDate,
      toDate,
      values.cntrNo,
      values.gateJob,
      cntrNoList
    );
  };
  const [rowData, setRowData] = useState<dtoGateOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "eirNo", headerName: t("orderNumber"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("localSztp"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "deliveryMode.cjModeName",
        headerName: t("solution"),
        editable: false,
      },
      {
        field: "allJobType.nameGate",
        headerName: t("workType"),
        editable: false,
      },
      { field: "gateInName", headerName: t("gateIn"), editable: true },
      { field: "gateOutName", headerName: t("gateOut"), editable: true },
      {
        field: "timeIn",
        headerName: t("timeIn"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "timeOut",
        headerName: t("timeOut"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "isTruckBarge", headerName: t("isTruckBarge"), editable: true },
      { field: "truckNo", headerName: t("vehicleNo"), editable: true },
      { field: "trailersNumber", headerName: t("remoocNo"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "transist",
        headerName: t("transist"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      { field: "terminalCD", headerName: t("terminalCD"), editable: true },
    ],
    [t, transitMode] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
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
            await updateGateOperation(row.id, row.data);
          })
        );
        showSuccess(t("datasave"));
        fetchGateOperation();
        setEditedRows([]);
      } catch (error: any) {
        const errorMessage = error.response?.data.message || t("errorUpdate");
        showError(errorMessage);
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues]);

  const [outGateDate, setOutGateDate] = useState({
    createdAt: false,
  });

  const handleDateChange = (key: keyof typeof outGateDate) => {
    if (key === "createdAt") {
      const allSelected = !outGateDate.createdAt;
      setOutGateDate({
        createdAt: allSelected,
      });
    }
  };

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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Content */}
      <LayoutContent
        layoutType={3}
        content1={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className="header"
          >
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              {/* Input */}
              <div style={{ width: "100%", display: "flex", gap: "12px" }}>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" style={{ width: "9%" }}>
                  <Form.Item name="roiCauRaPhao" valuePropName="checked">
                    <CcheckBox
                      checked={outGateDate.createdAt}
                      onChange={() => handleDateChange("createdAt")}
                    >
                      {t("outGateDate")}
                    </CcheckBox>
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item
                    name="date"
                    style={{ margin: 0 }}
                    initialValue={[
                      dayjs().startOf("day"), // Giá trị mặc định: 00:00 ngày hiện tại
                      dayjs().endOf("day"), // Giá trị mặc định: 23:59 ngày hiện tại
                    ]}
                  >
                    <CRangePicker
                      // label={t("fromDate")}
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
                      style={{ width: "100%", height: "36px" }}
                      disabled={!outGateDate.createdAt} // Disable nếu không check
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          // Lấy giá trị fromDate và toDate dưới dạng ISO string
                          const fromDate = dates[0].toISOString();
                          const toDate = dates[1].toISOString();
                          form.setFieldsValue({
                            fromDate,
                            toDate,
                          });
                        } else {
                          form.setFieldsValue({
                            fromDate: undefined,
                            toDate: undefined,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="gateJob" style={{ margin: 0 }}>
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameGate
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "8%" }}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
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
                      width: "100%",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
                <div
                  style={{
                    borderRadius: "4px",
                    fontWeight: "bold",
                    float: "left",
                    display: "flex",
                    height: "36px",
                  }}
                >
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
                    isOpen={shipKey ? isSearchContainerOpen : false}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNoList(data);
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
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNoList.length} cont)
                  </span>
                </div>
              </div>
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
                hideAdd: true,
                hideDelete: true,
                hideDivider: true,
                // onDelete: deleteRow,
                // onModalOk: handleModalOk,
                // rowSelected,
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

export default VesselOperationChange;
