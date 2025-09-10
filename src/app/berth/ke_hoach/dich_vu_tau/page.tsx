/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoVesselService } from "@/model/berth/ke_hoach/vesselService";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  // deleteService,
  getService,
  // getSolution,
  updateService,
} from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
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
import { getModeTable } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
// import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import {
  addNoticeVesselServiceDtl,
  updateNoticeVesselServiceDtl,
  deleteNoticeVesselServiceDtl,
  getNoticeVesselServiceDtl,
} from "@/services/ca/api";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import dayjs from "dayjs";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { getItemId } from "@/utils/client/validationHelpers";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { store } from "@/lib/store";
import { useSelector } from "react-redux";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";

function TrainService() {
  const t = useTranslations("TrainService");
  const mes = useTranslations("HandleNotion");
  const [noticeVesselServiceCD, setNoticeVesselServiceCD] = useState("");
  const [shipKey, setShipKey] = useState("");
  const [dichvutauCD, setDichvutauCD] = useState("");
  const [serviceForm] = Form.useForm();
  const [shipInforForm] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [ship, setShip] = useState<dtoVesselService>();
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  // const [selectedValue, setSelectedValue] = useState<string>("");
  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedSolution, setSelectedSolution] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [editedRows, setEditedRows] = useState<dtoVesselService[]>([]);
  console.log(" TrainService ~ editedRows:", editedRows);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  console.log(" TrainService ~ changedValues:", changedValues);

  // Add validation hooks (giống danh_sach_bitt)
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const fetchAllOptions = useCallback(async () => {
    try {
      const solu = await getModeTable();
      const solus = solu.data.data.map((item: any) => item.cjModeName);
      const enhancedPod = ["", ...solus];
      setMethodOptions(enhancedPod);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // const fetchOptions = useCallback(
  //   async (selectedValue: string) => {
  //     try {
  //       const searchFilter: any = [];
  //       if (selectedValue)
  //         searchFilter.push({
  //           key: "cjModeName",
  //           type: FilterOperationType.IContains,
  //           value: selectedValue,
  //         });
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   },
  //   [selectedValue]
  // );

  // useEffect(() => {
  //   fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  // }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  const fetchDataCus = useCallback(
    async (shipKey?: string, cjModeCD?: string) => {
      try {
        const searchFilter: any = [
          { key: "shipKey", type: "ilike", value: shipKey },
        ];
        if (cjModeCD) {
          searchFilter.push({
            key: "cjModeName",
            type: FilterOperationType.IContains,
            value: cjModeCD,
          });
          setSelectedSolution(cjModeCD);
        }
        const res = await getService(shipKey);
        if (res.data) {
          const data = res.data;
          if (!Array.isArray(data)) {
            const formattedShip = {
              id: data?.id,
              noticeVesselServiceCD: data?.noticeVesselServiceCD,
              shipKey: data?.shipKey,
              nationCD: data?.nationCD,
              tName: data?.tName,
              agency: data?.agency || "",
              eta: data?.eta || "",
              nLoa: data?.nLoa || "",
              nGrt: data?.nGrt || "",
              nDwt: data?.nDwt || "",
              atwd: data?.atwd || "",
              atwl: data?.atwl || "",
              atcd: data?.atcd || "",
              atcl: data?.atcl || "",
            };
            setShip(formattedShip);
            setNoticeVesselServiceCD(formattedShip.noticeVesselServiceCD);
            setShipKey(formattedShip.shipKey);
            setDichvutauCD(formattedShip.id);
            const resSolution = await getNoticeVesselServiceDtl();
            setRowData(resSolution.data.data || resSolution.data);
          } else {
            showError(mes("error.undefineCtn"));
          }
        } else {
          showError(mes("error.serverInfor"));
        }
        console.log("noticeVesselServiceCD" + noticeVesselServiceCD);
        console.log("shipKey" + shipKey);

        fetchAllOptions();
      } catch (error: any) {
        showError(error.response?.data || "Error fetching customer data");
      }
    },
    [mes]
  );

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  // Validation function (giống danh_sach_bitt)
  const validateRowData = useCallback(
    (data: any): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{ field: string; label: string }> = [
        { field: "cjModeName", label: t("solution") },
        { field: "cjModeSL", label: t("quantity") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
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
  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      setChangedValues((prevChangedValues) => {
        if (!id || event.data.unitKey) {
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
            { id: id, data: { [fieldName]: newValue } },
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("solution"),
        headerClass: "header-with-asterisk",
        field: "cjModeName",
        sortable: true,
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
          onValueChange: (newValue: string, params: any) => {
            params.node.setDataValue("cjModeName", newValue); // cập nhật đúng hàng
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cjModeName", params);
        },
      },
      {
        headerName: t("quantity"),
        headerClass: "header-with-asterisk",
        field: "cjModeSL",
        sortable: true,
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cjModeSL", params);
        },
      },
    ],
    [t, methodOptions]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    serviceForm.setFieldsValue({ shipKey: selectedShip.shipKey });
    shipInforForm.setFieldsValue(selectedShip); // Đồng bộ cả form shipInforForm
  };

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

  const handleQuery = () => {
    // Lấy giá trị cntrNo từ form
    const shipKey = serviceForm.getFieldValue("shipKey");

    if (shipKey) {
      // Gọi API hoặc logic xử lý với giá trị shipKey
      fetchDataCus(shipKey, noticeVesselServiceCD);
      console.log(shipInforForm);
    } else {
      showWarning(mes("warning.selectShipFirst"));
    }
  };

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            noticeVesselServiceCD: noticeVesselServiceCD,
            cjModeName: "",
            cjModeSL: 0,
            cjModeCD: selectedSolution,
          });
        }
        setRowData((prev) => [...newRows, ...prev]); // Thêm dòng mới vào dữ liệu hiện tại
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [noticeVesselServiceCD, mes, selectedSolution]
  );

  // Xử lý khi nhấn Cancel trên Modal

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id && !data.unitKey) {
            await deleteNoticeVesselServiceDtl(data.id);
          }

          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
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

  useEffect(() => {
    if (ship && shipInforForm) {
      shipInforForm.setFieldsValue(ship); // Đồng bộ dữ liệu từ `ship` vào form
    }
  }, [ship, shipInforForm]);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const newRows = editedRows.filter(
        (row) => (row as any).unitKey !== undefined
      );

      const formValues = serviceForm.getFieldsValue();
      const { roiCauRaPhao, filterDateRange } = formValues;

      // Chuyển đổi từ filterDateRange thành định dạng Date nếu có
      let fromDate = undefined;
      let toDate = undefined;
      if (filterDateRange && filterDateRange[0] && filterDateRange[1]) {
        fromDate = filterDateRange[0].toISOString();
        toDate = filterDateRange[1].toISOString();
      }
      const roiCauRaPhaoBoolean = !!roiCauRaPhao;

      try {
        let allRowsToValidate: any[] = [];
        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (changedValues.length > 0) {
          const updatedRows = editedRows.filter((row) =>
            changedValues.some((change) => change.id === (row as any).id)
          );
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) =>
                  (invalidRow.unitKey &&
                    invalidRow.unitKey === (row as any).unitKey) ||
                  (invalidRow.id && invalidRow.id === (row as any).id)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (
            gridRef.current &&
            gridRef.current.api &&
            invalidRows.length > 0
          ) {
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

        if (newRows.length > 0) {
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as any;
              // Xóa unitKey trước khi gửi API
              delete filteredRow.unitKey;
              await addNoticeVesselServiceDtl(filteredRow);
            })
          );

          showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
        }

        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data,
              };
              await updateNoticeVesselServiceDtl(row.id, updateData);
            })
          );
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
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
        setChangedValues([]);
        store.dispatch(clearAllItemErrors());

        await updateService(dichvutauCD, {
          ...formValues,
          shipKey: shipKey,
          roiCauRaPhao: roiCauRaPhaoBoolean,
          note: formValues.note,
          fromDate: formValues.fromDate,
          toDate: formValues.toDate,
        });

        // Định dạng ngày
        const formattedFromDate = dayjs(fromDate).format("DD/MM/YYYY"); // Định dạng thành DD/MM/YYYY
        const formattedToDate = dayjs(toDate).format("DD/MM/YYYY"); // Định dạng thành DD/MM/YYYY

        // Hiển thị thông báo thành công
        if (roiCauRaPhaoBoolean && fromDate && toDate) {
          showSuccess(
            `Đã đăng ký rời tàu ra phao từ ngày ${formattedFromDate} tới ${formattedToDate}`
          );
        }

        fetchDataCus(); // Làm mới dữ liệu từ API
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    rowData,
    mes,
    fetchDataCus,
    serviceForm,
    dichvutauCD,
    changedValues,
    shipKey,
    editedRows,
    validateRowData,
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const buttonProps = {
    return: (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Form.Item name="roiCauRaPhao" valuePropName="checked">
            <CcheckBox
              checked={createdAtCheck.createdAt}
              onChange={() => handleDateChange("createdAt")}
            >
              {t("unberthToBuoy")}
            </CcheckBox>
          </Form.Item>
          <Form.Item name="filterDateRange" style={{ marginBottom: 0 }}>
            <CRangePicker
              label={[t("fromDate"), t("toDate")]}
              placeholder={["", ""]}
              className="input-field"
              disabled={!createdAtCheck.createdAt}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  const fromDate = dates[0].toISOString();
                  const toDate = dates[1].toISOString();
                  serviceForm.setFieldsValue({
                    fromDate,
                    toDate,
                  });
                }
              }}
            />
          </Form.Item>
        </div>
        <div style={{ minWidth: 70, flex: 1 }} />
      </div>
    ),
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="trainService-area">
      <Form
        form={serviceForm}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
        initialValues={{ shipKey: "" }}
      >
        <LayoutContent
          layoutType={2}
          content1={
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  paddingBottom: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                  }}
                >
                  <Col span={8}>
                    <Form.Item name="shipKey" style={{ width: "100%" }}>
                      <InputShip
                        onSelectShip={(selectedShip: dtoVesselSchedule) => {
                          handleSelectShip(selectedShip);
                          // serviceForm.setFieldsValue({ shipKey: selectedShip.shipKey }); // Đảm bảo form nhận giá trị
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={3}>
                    <Button
                      className="btn-query"
                      htmlType="submit"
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
                      onClick={handleQuery}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Col>
                </div>
                <div style={{ width: "100%", marginBottom: "12px" }}>
                  <h4>{t("services")}</h4>
                </div>
                <div className="cont1">
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                    }}
                  >
                    {/* <div style={{ width: "30%" }}>
                      <Form.Item name="solution">
                        <CSolutionSelect
                          style={{ width: "100%", height: 36 }}
                          label={t("solution")} />
                      </Form.Item>
                    </div> */}
                  </div>
                </div>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  onCellValueChanged={onCellValueChanged}
                  onSelectionChanged={onSelectionChanged}
                  maxRowsVisible={10}
                  columnFlex={1}
                  gridRef={gridRef}
                  showSearch={false}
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
                    showAddRowsModal: true,
                    modalInitialCount: 1,
                    buttonProps: buttonProps,
                    onModalOk: handleModalOk,
                  }}
                />

                <Form.Item name="note">
                  <CTextAreaLabel
                    label={t("notes")}
                    // defaultValue="Initial value"
                    rows={4}
                    onChange={(e) => console.log(e.target.value)}
                  />
                </Form.Item>
              </div>
            </>
          }
          content2={
            <>
              <Form
                form={shipInforForm}
                name="validateOnly"
                layout="vertical"
                className="antd-form"
                initialValues={{}}
              >
                {(ship ? [ship] : [{}]).slice(0, 1).map((item, index) => (
                  <>
                    <Row gutter={[12, 24]} key={index}>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <h4>{t("shipInfo")}</h4>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nationCD">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("nation")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("departurePort")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="tName">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("destinationPort")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="agency">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("shipAgent")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="eta">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("ETAp/s")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nLoa">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("LOA")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nGrt">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("GRT")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nDwt">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("DWT")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atwd">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TImport")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atwl">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TExport")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atcd">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TImportLoad")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atcl">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TExportLoad")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </>
                ))}
              </Form>
            </>
          }
        />
      </Form>
    </div>
  );
}

export default TrainService;
