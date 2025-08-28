/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReeferList } from "@/model/om/container_lanh/reeferList";
import { getReeferList, updateReeferList } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, InputNumber, Modal, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { ChangedValue } from "@/model/dtoUpdate";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { store } from "@/lib/store";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { showError, showSuccess } from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
interface FormValues {
  isStore?: boolean;
  shipKey?: string;
  cntrClass?: string;
  oprCD?: string;
  huongCam?: string;
  cmStatus?: string;
}

function ReeferList() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ReeferList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoReeferList[]>([]);
  const [isStore, setIsStore] = useState(false);
  const [form] = Form.useForm();
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsStore(e.target.checked);
  };
  const [rowData, setRowData] = useState<dtoReeferList[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const [duplicateChzGroup, setDuplicateChzGroup] = useState<string[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [isRFValue, setIsRFValue] = useState(false);
  const collectErrorMessagesForItem = useCollectErrorMessagesForItem(itemErrorsFromRedux);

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
  const fetchData = useCallback(
    async (
      isStore?: boolean,
      shipKey?: string,
      cntrClass?: string,
      oprCD?: string,
      huongCam?: string,
      cmStatus?: string
    ) => {
      try {
        const res = await getReeferList(
          isStore,
          shipKey,
          cntrClass,
          oprCD,
          huongCam,
          cmStatus
        );
        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    fetchData(
      isStore,
      shipKey,
      values.cntrClass,
      values.oprCD,
      values.huongCam,
      values.cmStatus
    );
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach(row => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const isRF = event.data.isRF;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(fieldName, newValue, true, fieldName, "string", itemId, mes);
      setIsRFValue(isRF);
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
        // Detect duplicates by cusCDacross all rows
        const allChzGroup = rowData.map((row) => row.cntrNo);
        const duplicates = allChzGroup.filter(
          (id, index) => allChzGroup.indexOf(id) !== index
        );

        // Update duplicateChzGroup with only duplicate IDs
        setDuplicateChzGroup(Array.from(new Set(duplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node], // Chỉ làm mới dòng đã chỉnh sửa
          });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoReeferList): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoReeferList;
        label: string;
      }> = [{ field: "cntrNo", label: t("containerNo") }];

      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId, mes)) {
          isValid = false;
        }
      });

      // Update rowData with validation result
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipNo"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      { field: "cntrClassCD", headerName: t("direction"), editable: true },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        cellEditorParams: { maxLength: 11 },
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          if (duplicateChzGroup.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
        },
      },
      { field: "cmStatus", headerName: t("status"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      {
        field: "viTriBai",
        headerName: t("yardPosition"),
        editable: true,
        // valueGetter: (params: any) => {
        //   const { cBlock, cBay, cRow, cTier } = params.data;
        //   return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        // },
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("fe"), editable: true },
      { field: "temperature", headerName: t("tempe"), editable: true },
      { field: "datePlugIn", headerName: t("dateOut"), editable: true },
      { field: "inTemp", headerName: t("temPlug"), editable: true },
      {
        field: "datePlugOut",
        headerName: t("unplugDate"),
        editable: true,
      },
      { field: "outTemp", headerName: t("temUnplug"), editable: true },
      {
        field: "checkDate",
        headerName: t("testDate"),
        editable: true,
      },
      {
        field: "cNhietDoKiemTra",
        headerName: t("testTem"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      {
        field: "isRF",
        headerName: "IsRF",
        editable: true,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isRF", params);
        },
      },
    ],
    [t, duplicateChzGroup, itemErrorCellStyle]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateChzGroup.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });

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

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          const payload = {
            containers: changedValues.map((row: any) => ({
              cntrDetailId: row.id,
              isRF: isRFValue,
              note: row.data.note,
            })),
          };
          await updateReeferList(payload);
          showSuccess(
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
        setDuplicateChzGroup([]);
        setChangedValues([]);
        fetchData();
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
      // } else {
      //   toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    changedValues,
    duplicateChzGroup,
    mes,
    fetchData,
    rowData,
    validateRowData,
    isRFValue,
  ]);

  const handleModalOk = useCallback(() => {}, []);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

  const deleteRow = useCallback(() => {}, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null; // Prevent server-side rendering
  }

  return (
    <div>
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
          >
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
              }}
              gutter={12}
            >
              <Col
                className="gutter-row"
                span={2}
                style={{ textAlign: "center" }}
              >
                <CcheckBox checked={isStore} onChange={onChange}>
                  {t("saveyard")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="shipKey">
                  <InputShip
                    disabled={isStore ? true : false}
                    onSelectShip={handleSelectShip}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrClass">
                  <CntrClassSelect
                    label={t("shipBrand")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cmStatus">
                  <Cselect
                    label={t("shipStatus")}
                    style={{ width: "100%", height: "36px" }}
                    allowClear
                    options={[
                      { value: null, label: "*" },
                      { value: "R", label: "Reserved" },
                      { value: "B", label: "Baplie Reserved" },
                      { value: "S", label: "Stacking" },
                      { value: "O", label: "Outgoing" },
                      { value: "I", label: "Incoming" },
                      { value: "D", label: "Delivery" },
                      { value: "Z", label: "Remashalling" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    isOpr
                    label={t("operator")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="huongCam">
                  <Cselect
                    label={t("plugDirection")}
                    style={{ width: "100%", height: "36px" }}
                    allowClear
                    options={[
                      { value: null, label: "*" },
                      { value: "VC", label: "Gate In" },
                      { value: "DT", label: "Discharging" },
                      { value: "HC", label: "Shift Plug In" },
                      { value: "SI", label: "Stuffing Plug In" },
                      { value: "PI", label: "PTI Plugin" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2} md={24} lg={2}>
                <Button
                  className="query-button"
                  htmlType="submit"
                  icon={<AiOutlineLoading3Quarters />}
                  style={{
                    // padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    width: "100%",
                    height: "36px",
                  }}
                >
                  {t("query")}
                </Button>
              </Col>
            </Row>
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
            ></div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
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
                showAddRowsModal: true,
                modalInitialCount: 1,
                // buttonProps: buttonProps,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferList;
