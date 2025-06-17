/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoGateMonitor } from "@/model/om/hang_xuat/gateMonitor";
import { getGateMonitor2, updateGateMonitor } from "@/services/om/api";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, Modal, Row } from "antd";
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

const FastVesselTransfer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoGateMonitor[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("FastVesselTransfer");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [editedRows, setEditedRows] = useState<dtoGateMonitor[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const fetchData = useCallback(
    async (shipKeyFromForm?: string) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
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

        const res = await getGateMonitor2(searchFilter);
        const data = res.data.data;
        setRowData(data);
        if (data.length <= 0) {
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

  useEffect(() => setIsClient(true), []);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = () => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(shipKeyFromForm);
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
    const onCellValueChanged = useCallback(
      (event: CellValueChangedEvent) => {
        const { newValue } = event;
        const id = event.data.id; // Lấy id của dòng
        const itemId = getItemId(event.data);
        const fieldName: any = event.colDef.field; // Tên trường
        // Cập nhật mảng changedValues
        setChangedValues((prevChangedValues) => {
          if (!id) {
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
            return [
              ...prevChangedValues,
              { id, data: { [fieldName]: newValue } },
            ];
          }
        });
        setEditedRows((prev) => {
          const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
          updatedRows.push({ ...event.data, [fieldName]: newValue });
          
          if (gridRef.current && gridRef.current.api) {
            gridRef.current.api.refreshCells({
              force: true,
              rowNodes: [event.node], // Chỉ làm mới dòng đã chỉnh sửa
            });
          }
          return updatedRows;
        });
      },
      []
    );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "select",
        headerName: t("select"),
        editable: true,
        maxWidth: 120,
        cellStyle: { display: "flex", justifyContent: "center" },
        cellRenderer: "agCheckboxCellRenderer",
        cellEditor: "agCheckboxCellEditor",
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      {
        field: "status",
        headerName: t("containerStatus"),
        editable: false,
      },
      {
        field: "cCangXD",
        headerName: t("portOfLoading"),
        editable: false,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: false,
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "shipKey", headerName: t("vesselCode"), editable: false },
      { field: "cntrDetail.shipYear", headerName: t("year"), editable: false },
      { field: "cntrDetail.shipVoy", headerName: t("voyage"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      { field: "cntrDetail.localSztp", headerName: t("size"), editable: false },
      {
        field: "cntrDetail.isoSztp",
        headerName: t("isoSize"),
        editable: false,
      },
      {
        field: "cntrDetail.cmStatus",
        headerName: t("containerStatus"),
        editable: false,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

    // Save data
    const onSave = useCallback(async () => {
      if (editedRows.length > 0) {
        
        try {
          
          // Xử lý cập nhật các hàng đã có
          if (changedValues.length > 0) {
            await Promise.all(
              changedValues.map(async (row: any) => {
                const updateData: any = {
                  ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
                };
                await updateGateMonitor(row.id, updateData);
              })
            );
            toast.success(
              mes("success.customersUpdated", { count: changedValues.length })
            );
          }
  
          // Sau khi lưu thành công, đặt lại cờ cho các dòng
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some(
                (editedRow) => getItemId(editedRow) === getItemId(row)
              )
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
          setEditedRows([]);
          setChangedValues([]);
          fetchData();
          store.dispatch(clearAllItemErrors());
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          toast.error(mes("error.processingRows", { error: errorMessage }));
        }
      } else {
        toast.info(mes("info.noChanges"));
      }
    }, [editedRows, mes, changedValues, rowData]);
  

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal title={t("rowadd")} visible={isModalVisible}>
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
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div className="">
              <Row
                style={{ display: "flex", justifyContent: "space-between" }}
                gutter={12}
              >
                <Col className="gutter-row" span={7}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>

                <div style={{ display: "flex", gap: "12px" }} className="">
                  <Button
                    htmlType="submit"
                    className="button-query"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                    }}
                  >
                    {t("truyvan")}
                  </Button>
                </div>
              </Row>
            </div>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                // marginBottom: 12,
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
              hideAdd={true}
              hideDelete={true}
              hideDivider={true}
              onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default FastVesselTransfer;
