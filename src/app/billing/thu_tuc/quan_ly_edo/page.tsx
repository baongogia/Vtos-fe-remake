/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import "./index.scss";
import { useCallback, useMemo, useRef, useState } from "react";
import { Button, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getEDOManagement } from "@/services/billing/apti";
import { showError} from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { getItemId, useHasItemFieldError, useItemErrorCellStyle } from "@/utils/client/validationHelpers";
import { useSelector } from "react-redux";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { ChangedValue } from "@/model/dtoUpdate";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { AgGridReact } from "@ag-grid-community/react";

interface FormValues {
  startDate: dayjs.Dayjs | null;
  endDate: dayjs.Dayjs | null;
  oprCode?: string;
  cntrNo?: string;
}

export default function EDOManagement() {
  const [form] = Form.useForm();
  const t = useTranslations("EDOManagement");
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [total, setTotal] = useState(0);
  const mes = useTranslations("HandleNotion");
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [currentPage, setCurrentPage] = useState(1);
  const [params, setParams] = useState<string | undefined>(undefined);
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);

  console.log(changedValues);
  console.log(editedRows);


  const fetchDataCus = useCallback(
    async (
      currentPage: number,
      pageSize: number,
      startDate?: dayjs.Dayjs | null,
      endDate?: dayjs.Dayjs | null,
      params?: string,
      oprCD?: string,
      cntrNo?: string,
    ) => {
      setLoading(true);
      let offset = currentPage - 1;
      if (offset <= 0) {
        offset = 0;
      } else {
        offset = (currentPage - 1) * pageSize;
      }
      try {
        const searchFilter: any = [];
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });

        const toUtcStartOfDay = (d: dayjs.Dayjs) =>
          new Date(Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)).toISOString();
        const fromDate = startDate ? toUtcStartOfDay(startDate) : "";
        const toDate = endDate ? toUtcStartOfDay(endDate) : "";
        const res = await getEDOManagement(
          searchFilter,
          fromDate,
          toDate,
          params
        );
        const allData = res.data.data;
        setTotal(res.data.count);
        setRowData(allData);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        showError(mes("error.serverInfor"));
      } finally {
        setLoading(false);
      }
    },
    [t]
  );

  const onFinish = (values: FormValues) => {
    fetchDataCus(
      currentPage,
      pageSize,
      startDate,
      endDate,
      params,
      values.oprCode,
      values.cntrNo
        );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "bookStatus", headerName: t("status"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      {
        field: "expDate",
        headerName: t("expDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "oprCD", headerName: t("oprCD"), editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      { field: "localSztp", headerName: t("localSztp"), editable: true },
      { field: "isoSztp", headerName: t("isoSztp"), editable: true },
      { field: "bookAmount", headerName: t("quantityRegis"), editable: true },
      { field: "stackingAmount", headerName: t("quantityIssued"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cusName", headerName: t("owner"), editable: false },
      { field: "note", headerName: t("note"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "shipVoy", headerName: t("shipVoy"), editable: true },
      { field: "pol", headerName: t("pol"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      { field: "cmdCode", headerName: t("cargo"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "dgCd", headerName: t("dgCD"), editable: true },
      { field: "createdBy", headerName: t("createdBy"), editable: false },
      // { field: "isAssignCntr", headerName: "isAssignCntr", hide: true },
    ],
    [t, itemErrorCellStyle]
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(fieldName, newValue, true, fieldName, "string", itemId, mes);
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues: any) => {
        if (!id) return prevChangedValues;

        const existingItemIndex = prevChangedValues.findIndex(
          (item: any) => item.id === id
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
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [rowData]
  );

   const onSelectionChanged = useCallback(() => {
      // Cập nhật số lượng dòng được chọn
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);

    const onSave = useCallback(async () => {
          // if (editedRows.length > 0) {
          //   try {
          //     if (changedValues.length > 0) {
          //       await Promise.all(
          //         changedValues.map(async (row: any) => {
          //           // Lấy dữ liệu gốc hiện tại từ rowData (nếu có) và merge với phần changed
          //           const original = rowData.find((r) => r.id === row.id) || {};
          //           const merged = { ...original, ...(row.data || {}) };
        
          //           // Chuẩn hóa bookingContainers từ merged
          //           const bookingContainers = (merged.bookingContainers || []).map((b: any) => ({
          //             // cntrDetailId: typeof b.cntrDetailId === "number" ? b.cntrDetailId : Number(b.cntrDetailId) || b.cntrDetailId,
          //             cntrDetailId: String(b.cntrDetailId) ?? "",
          //             assignedCont: b.assignedCont ?? b.cntrNo ?? "",
          //             isAddCont: b.isAddCont,
          //           }));
        
          //           // chuẩn hóa expDate -> ISO nếu có
          //           let expDateIso: string | null = null;
          //           if (merged.expDate) {
          //             const d = new Date(merged.expDate);
          //             if (!Number.isNaN(d.getTime())) expDateIso = d.toISOString();
          //           }
        
          //           // Build payload theo yêu cầu
          //           const payload: any = {
          //             bookingNo: merged.bookingNo ?? "",
          //             bookingContainers,
          //             expDate: expDateIso,
          //             oprCD: merged.oprCD ?? "",
          //             localSztp: merged.localSztp ?? "",
          //             isoSztp: merged.isoSztp ?? "",
          //             bookAmount: Number(merged.bookAmount) || 0,
          //             cargoType: merged.cargoType ?? "",
          //             shipName: merged.shipName ?? merged.vesselName ?? "",
          //             note: merged.note ?? "",
          //             vesselName: merged.vesselName ?? "",
          //             shipVoy: merged.shipVoy ?? "",
          //             pol: merged.pol ?? "",
          //             pod: merged.pod ?? "",
          //             fpod: merged.fpod ?? "",
          //             cmdCD: merged.cmdCode ?? merged.cmdCD ?? "",
          //             temperature: merged.temperature ?? "",
          //             dgCD: merged.dgCd ?? merged.dgCD ?? "",
          //           };
        
          //           // Gọi API update với payload đã format
          //           await updateEDOManagement(row.id, payload);
          //         })
          //       );
        
          //       showSuccess(mes("success.customersUpdated", { count: changedValues.length }));
          //     }
        
          //     // Sau khi save: cập nhật trạng thái UI giống trước
          //     setRowData((prevRowData) =>
          //       prevRowData.map((row) =>
          //         editedRows.some((editedRow) => getItemId(editedRow) === getItemId(row))
          //           ? { ...row, isError: false, isSaved: true }
          //           : row
          //       )
          //     );
          //     setEditedRows([]);
          //     setChangedValues([]);
          //     await fetchDataCus(
          //       currentPage,
          // pageSize,
          // startDate,
          // endDate,
          //       params,
          //       form.getFieldValue("oprCode"),
          //       form.getFieldValue("cntrNo"),
          //     );
          //     store.dispatch(clearAllItemErrors());
          //   } catch (error: any) {
          //     const errorMessage = error.response?.data?.message || error.message || "Unknown error";
          //     showError(mes("save.error", { error: errorMessage }));
          //   }
          // } else {
          //   showInfo(mes("info.noChanges"));
          // }
        }, [
          // editedRows,
          // mes,
          // changedValues,
          // fetchDataCus,
          // params,
          // rowData,
          // currentPage,
          // endDate,
          // startDate,
          // form,
          // pageSize,
        ]);

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          currentPage,
          paginationSize,
          startDate,
          endDate,
          undefined,
        );
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus(
        currentPage,
        paginationSize,
        startDate,
        endDate,
        params,
      );
    },
    []
  );

  return (
    <div className="edo-management-area">
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Form form={form} onFinish={onFinish} className="form-container">
            <Row gutter={[12, 16]}>

              <Col span={6}>
                <Form.Item
                  name="dateRange"
                //   rules={!selectedTemplate ? [{ required: true, message: `${t("ngayBatDau")} / ${t("ngayKetThuc")} ${t("required")}` }] : []}
                >
                  <CRangePicker
                    placeholder={[t("ngayBatDau"), t("ngayKetThuc")]}
                    style={{ width: "100%", height: "36px" }}
                    format={"DD/MM/YYYY HH:mm:ss"}
                    value={startDate && endDate ? [startDate, endDate] : null}
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="oprCode">
                  <Cselect
                    allowClear
                    label={t("mauBieuCuocLabel")}
                    // value={selectedTemplate}
                    // onChange={handleTemplateChange}
                    style={{ width: "100%", height: "36px" }}
                  // options={templateOptions}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="cntrNo">
                  <CInputLabel
                    label={t("cntrNoSearch")}
                    style={{ width: "100%", height: 36 }}
                  // value={reference}
                  // onChange={(e) => setReference(e.target.value)}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item>
                  <Button
                    className="query-btn"
                    type="primary"
                    style={{
                      padding: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      height: "36px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                    }}
                    htmlType="submit"
                  >
                    <AiOutlineLoading3Quarters
                      size={20}
                      className="loading-icon"
                    />
                    {t("truyVan")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
            onSelectionChanged={onSelectionChanged}
            onQuicksearch={handleQuicksearch}
            // onFillChanges={fillChangesHandler}
            gridRef={gridRef}
            maxRowsVisible={11.5}
            loading={loading}
            pagination={true}
            total={total}
            paginationPageSize={pageSize}
            onChangePage={(currentPage, pageSize) => {
              setCurrentPage(currentPage);
              setPageSize(pageSize);
              fetchDataCus(
                currentPage,
                pageSize,
                startDate,
                endDate,
                params,
                form.getFieldValue("oprCode"),
                form.getFieldValue("cntrNo"),
              );
            }}
            showSearch={true}
            showActionButtons={true}
            actionButtonsProps={{
              onSave: onSave,
              // onDelete: deleteRow,
              // onModalOk: handleModalOk,
              rowSelected,
              showAddRowsModal: true,
              modalInitialCount: 1,
            }}
          />
        </>
      }
    />
    </div>
  );
}
