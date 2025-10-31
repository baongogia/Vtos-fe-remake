/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoHoldCont } from "@/model/cd/container/holdCont";
import { getTerminalHoldCont, updateTerminalHoldCont } from "@/services/cd/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import { RadioChangeEvent } from "antd/lib";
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
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  terHoldCHK: string;
  shipKey?: string;
  cntrNo?: string;
  cntrClassCD?: string;
  oprCD?: string;
}

interface ChangedValue {
  id: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}

const ContainerHoldAtPort: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerHoldAtPort");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoHoldCont[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoHoldCont[]>([]);
  const [value, setValue] = useState("");
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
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
      terHoldCHK: string = "all",
      shipKey?: string,
      cntrNo?: string,
      cntrClassCD?: string,
      oprCD?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKey,
          });
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (cntrClassCD) {
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClassCD,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        }
        const res = await getTerminalHoldCont(
          searchFilter,
          terHoldCHK !== undefined ? terHoldCHK : "all"
        );
        const allData = res.data.data;
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(res.data.data);
      } catch (error) {
        console.log(error);
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    fetchData(
      values.terHoldCHK,
      shipKey,
      values.cntrNo,
      values.cntrClassCD,
      values.oprCD
    );
  };

  const columnDefs = useMemo(
    () => [
      { field: "shipKey", headerName: t("shipKey"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      { field: "cntrNo", headerName: t("ctnNum"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "classMode.className", headerName: t("class"), editable: false },
      { field: "isoSztp", headerName: t("sizeISO"), editable: false },
      { field: "terHoldCHK", headerName: t("hold"), editable: true },
      {
        field: "terHoldDate",
        headerName: t("holdDate"),
        editable: true,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params: {
          value: string | number | Date | dayjs.Dayjs | null | undefined;
        }) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      { field: "terHoldReason", headerName: t("holdReason"), editable: true },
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

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const id = event.data.id; // Lấy id của dòng
    const fieldName: any = event.colDef.field; // Tên trường
    const newValue = event.newValue; // Giá trị mới

    // Cập nhật mảng changedValues
    setChangedValues((prevChangedValues) => {
      if (!id || newValue === null || newValue === "") {
        return prevChangedValues;
      }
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
        // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
        const updateData: any = {
          ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
        };
        await updateTerminalHoldCont(row.id, updateData);
      });
      showSuccess(mes("successUpdate"));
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerHoldAtPort-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrNo" style={{ margin: 0 }}>
                  <CInputLabel label={`${t("ctnNum")}`} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrClassCD" style={{ margin: 0 }}>
                  <CntrClassSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("ctnClass")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("operator")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item
                  name="terHoldCHK"
                  style={{ margin: 0 }}
                  className="checkbox-group"
                >
                  <Radio.Group
                    onChange={onChangeRadio}
                    value={value}
                    className="rows-gap"
                    defaultValue={"all"}
                  >
                    <CRadio value={"all"}>{t("jobChange.all")}</CRadio>
                    <CRadio value={"hold"}>{t("jobChange.hold")}</CRadio>
                    <CRadio value={"release"}>{t("jobChange.release")}</CRadio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={3}>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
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
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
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

export default ContainerHoldAtPort;
