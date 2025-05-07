/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrRfDtl } from "@/model/om/container_lanh/cntrRfDtl";
import { dtoRFConfig } from "@/model/om/container_lanh/RFConfig";
import {
  getReeferContMonitor,
  getRFConfig,
  updateReeferContMonitor,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Col,
  Form,
  InputNumber,
  message,
  Modal,
  Row,
  Switch,
} from "antd";
import dayjs from "dayjs";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface FormValues {
  oprCD?: string;
  cYard?: string;
  cBlock?: string;
  cArea?: string;
  cntrNo?: string;
  dailyCheckHour?: string;
  checkDate?: string;
  delivery: boolean;
}

function ReeferContainerMonitor() {
  const t = useTranslations("ReeferContainerMonitor");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrRfDtl[]>([]);
  const [rowData, setRowData] = useState<dtoCntrRfDtl[]>([]);
  const [hour, setHour] = useState<dtoRFConfig[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  // Fetch RFConfig data
  const fetchRFConfig = useCallback(async () => {
    try {
      const res = await getRFConfig();

      const sortedData = res.data.data.sort(
        (a: dtoRFConfig, b: dtoRFConfig) => {
          const timeA = a.dailyCheckTime ?? Number.POSITIVE_INFINITY;
          const timeB = b.dailyCheckTime ?? Number.POSITIVE_INFINITY;
          return timeA - timeB;
        }
      );

      setHour(sortedData);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);
  useEffect(() => {
    fetchRFConfig();
  }, [fetchRFConfig]);
  // Fetch Reefer Container Monitor data
  const fetchReeferContMonitor = useCallback(
    async (
      dateTime: string,
      isDelivery: boolean,
      oprCD?: string,
      cntrNo?: string,
      block?: Array<string>,
      area?: Array<string>
    ) => {
      try {
        const res = await getReeferContMonitor(
          dateTime,
          isDelivery,
          oprCD,
          cntrNo,
          block,
          area
        );
        setRowData(res.data);
        toast.success("Data fetched successfully");
      } catch (error: any) {
        toast.error(error.message);
      }
    },
    []
  );
  // Disable scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
      }, // Nested field example
      { field: "status", headerName: t("status"), editable: true },
      {
        field: "shipName",
        headerName: t("shipName"),
        editable: true,
      }, // Nested field example
      {
        field: "imVoy",
        headerName: t("imVoy"),
        editable: true,
      },
      {
        field: "exVoy",
        headerName: t("outVoy"),
        editable: true,
      },
      {
        field: "yardPos",
        headerName: t("yardPosition"),
        editable: true,
      },
      {
        field: "cmdCD",
        headerName: t("product"),
        editable: true,
      },
      { field: "temperature", headerName: t("setUpTem"), editable: true },
      {
        field: "rfTemperature",
        headerName: t("plugTem"),
        editable: true,
      }, // Nested field example
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        valueFormatter: (params) => {
          return moment(params.value).format("DD/MM/YYYY");
        },
      },
      {
        field: "engineStatus",
        headerName: t("comStatus"),
        editable: true,
      },
      {
        field: "cableStatus",
        headerName: t("plugStatus"),
        editable: true,
      },
      {
        field: "measuredVent",
        headerName: t("param"),
        editable: true,
      },
      { field: "ventUnit", headerName: t("unit"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );

  const onFinish = (values: FormValues) => {
    const checkDate = values.checkDate
      ? moment(values.checkDate).toISOString()
      : moment().toISOString();

    fetchReeferContMonitor(
      checkDate,
      values.delivery || false,
      values.oprCD,
      values.cntrNo,
      values.cBlock ? [values.cBlock] : undefined,
      values.cArea ? [values.cArea] : undefined
    );
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.cntrNo === event.data.cntrNo);
      if (existingRow) {
        return prev.map((row) =>
          row.cntrNo === event.data.cntrNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const validateRowData = useCallback(
    (data: dtoCntrRfDtl): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoCntrRfDtl;
        label: string;
      }> = [];

      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId)) {
          isValid = false;
          const errorMsg = `${label} không được để trống`;
          if (!errorMessages.includes(errorMsg)) {
            errorMessages.push(errorMsg);
          }
        }
      });

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );
      console.log({ editedRows });

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });
      console.log({ updatedRows });

      try {
        let allRowsToValidate: any[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (gridRef.current?.api && invalidRows.length > 0) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => getItemId(row) === getItemId(invalidRows[0])
            );
            if (firstInvalidRowIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(
                firstInvalidRowIndex,
                "middle"
              );
            }
          }

          return;
        }

        if (allRowsToValidate.length > 0) {
          await updateReeferContMonitor([
            {
              cntrRfDtlId: allRowsToValidate[0].cntrRfDtlId || 0,
              temperature: String(allRowsToValidate[0].temperature || ""),
              engineStatus: String(allRowsToValidate[0].engineStatus || ""),
              cableStatus: String(allRowsToValidate[0].cableStatus || ""),
              measureVent: String(allRowsToValidate[0].measuredVent || ""),
              ventUnit: String(allRowsToValidate[0].ventUnit || ""),
              note: String(allRowsToValidate[0].note || ""),
            },
          ]);
          toast.success(
            mes("success.customersUpdated", { count: allRowsToValidate.length })
          );
        }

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
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, mes, rowData, validateRowData]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrRfDtl[] = Array.from(
        { length: newRowsCount },
        () => ({
          cntrClass: null,
          cntrNo: null,
          isoSztp: null,
          cntrDetailMaster: { cusCD: null }, // Adjust for nested field
          status: null,
          vesselSchedule: {
            vessel: { shipCD: null }, // Nested vessel field
            imVoy: null,
            exVoy: null,
          },
          yardPosition: null,
          product: null,
          temperature: null,
          cntrRfDTL: {
            temperature: null,
            checkDate: new Date(),
            engineStatus: null,
            cableStatus: null,
            measuredVent: 0,
            ventUnit: null,
          },
          note: null,
          // Additional fields as required
        })
      );

      // Update the rowData state with the new rows added
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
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
            initialValues={{
              checkDate: dayjs(),
            }}
          >
            <div className="monitor-container">
              <div className="monitor-container__section1">
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="checkDate">
                      <CdatePicker
                        defaultValue={dayjs()}
                        label={t("selectDate")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="dailyCheckHour">
                      <Cselect
                        label={t("selectTime")}
                        style={{ width: "97%", height: "36px" }}
                        options={hour
                          .filter((item) => item.dailyCheckTime !== undefined)
                          .map((item) => ({
                            value: item.dailyCheckTime!,
                            label: item.dailyCheckTime!.toString(),
                          }))}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="oprCD">
                      <CoperatorSelect
                        isOpr
                        label={t("administrator")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={t("containerNo")}
                        style={{ width: "97%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
              <div className="monitor-container__section2">
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cBlock">
                      <CblockSelect
                        label="Block"
                        allowClear
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cArea">
                      <CareaSelect
                        label={t("area")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col
                    className="gutter-row"
                    span={24}
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "12px",
                    }}
                  >
                    <Form.Item name="delivery">
                      <Switch
                        checkedChildren="Delivery"
                        unCheckedChildren="Undelivery"
                        style={{ marginTop: "7px" }}
                        onChange={(value) => {
                          form.setFieldsValue({ delivery: value });
                        }}
                      />
                    </Form.Item>
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        marginLeft: "12px",
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                    >
                      {t("query")}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                // marginBottom: "12px",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            />
          </>
        }
      />
    </>
  );
}

export default ReeferContainerMonitor;
