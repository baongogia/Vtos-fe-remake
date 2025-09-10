/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoHoldCont_OM } from "@/model/om/holdCont/holdCont";
import {
  deleteWarningContainer,
  getWarningContainer,
  updateWarningContainer,
} from "@/services/cd/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import { Dayjs } from "dayjs";
import dayjs from "dayjs";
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
import { getOPR } from "@/services/selectTableApi";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  cntrNo?: string;
  oprCD?: string;
}

const ContainerAlert: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerAlert");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const [editedRows, setEditedRows] = useState<dtoHoldCont_OM[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoHoldCont_OM[]>([]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchData = useCallback(
    async (
      fromDate: string,
      toDate: string,
      cargoTypeCD?: string,
      cntrNo?: string,
      oprCD?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        const res = await getWarningContainer(searchFilter, fromDate, toDate);
        setRowData(res.data.data);
        const oprCd = await getOPR();
        const options = oprCd.data.data
          .filter((item: any) => item.isOpr === true)
          .map((item: any) => item.cusCD);
        // Ensure the special item is always included
        const enhancedOptions = ["", ...options];
        setOprOptions(enhancedOptions);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchData(fromDate, toDate, values.cntrNo, values.oprCD);
  };
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const [createdAtCheck, setDateChecks] = useState({
    createdAt: false,
  });

  const handleDateChange = (key: keyof typeof createdAtCheck) => {
    if (key === "createdAt") {
      const allSelected = !createdAtCheck.createdAt;
      setDateChecks({
        createdAt: allSelected,
      });
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "createdAt",
        headerName: t("createDate"),
        editable: false,
        valueFormatter: (params: any) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:mm") : "";
        },
      },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: true,
        cellEditorParams: { maxLength: 11 },
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: oprOptions,
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: "agSelectCellEditor", // Sử dụng Select Editor
        cellEditorParams: {
          values: ["FULL", "EMPTY"], // Các giá trị để chọn
        },
        valueGetter: (params) => {
          const status = params.data?.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
        valueSetter: (params: any) => {
          const newValue = params.newValue;
          if (newValue === "FULL") {
            params.data.status = "F";
          } else if (newValue === "EMPTY") {
            params.data.status = "E";
          } else {
            params.data.status = newValue;
          }
          return true; // Return true để xác nhận giá trị đã được cập nhật
        },
      },
      {
        field: "expDate",
        headerName: t("expirationDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor",
        valueFormatter: (params: any) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:mm") : "";
        },
      },
      { field: "holdReason", headerName: t("warningMessage"), editable: true },
    ],
    [t, oprOptions]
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
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const id = event.data.id; // Lấy id của dòng
    const fieldName: any = event.colDef.field; // Tên trường
    const newValue = event.newValue; // Giá trị mới

    // Cập nhật mảng changedValues
    setChangedValues((prevChangedValues) => {
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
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
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });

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
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(mes("noChangesToSave"));
      return;
    }
    try {
      changedValues.map(async (row) => {
        const updateData: any = {
          ...row.data,
        };
        await updateWarningContainer(updateData);
        showSuccess(mes("successUpdate"));
      });
    } catch (error) {
      console.error("Error updating rows: ", error);
      showError(mes("errorUpdate"));
    }
  }, [editedRows, changedValues, mes]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteWarningContainer(data.id); // Xóa từng khách hàng dựa trên cusID
          }
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
        );
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerAlert-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div className="filter-container">
              <div style={{ width: "6%", alignContent: "center" }}>
                <CcheckBox
                  className="checkDate"
                  checked={createdAtCheck.createdAt}
                  onChange={() => handleDateChange("createdAt")}
                >
                  {t("createDate")}
                </CcheckBox>
              </div>
              <div style={{ width: "41%" }}>
                <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
                    className="input-field"
                    disabled={!createdAtCheck.createdAt} // Disable nếu không check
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
              </div>

              <div style={{ width: "21%" }}>
                <Form.Item name="cntrNo">
                  <CInputLabel label={t("containerNo")} />
                </Form.Item>
              </div>
              <div style={{ width: "21%" }}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("operator")}`}
                  />
                </Form.Item>
              </div>
              <div>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    width: "100%",
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                rowSelected,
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

export default ContainerAlert;
