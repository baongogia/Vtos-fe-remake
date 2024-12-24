/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import {
  addCntrThru,
  deleteCntrThru,
  getCntrThru,
  updateCntrThru,
} from "@/services/om/api";
import {
  getAreaTable,
  getBlockBayRowTier,
  getCargoTypeTable,
  getFPODTable,
  getMethodTable,
  getModeTable,
  getOPR,
  getPODTable,
  getPORTCDTable,
} from "@/services/selectTableApi";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, InputNumber, Modal } from "antd";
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

const TransitContainer: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TransitContainer");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrThru[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrThru[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrThru[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  // const [blockValueChange, setBlockValueChange] = useState("");
  // const [localSZTPValueChange, setlocalSZTPValueChange] = useState<string>("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const gridRef = useRef<AgGridReact>(null);
  const [shipKey, setShipKey] = useState<string>("");
  const [form] = Form.useForm();
  const [fe] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [cBlockOptions, setcBlockOptions] = useState<string[]>([]);
  const [cBayOptions, setCBayOptions] = useState<string[]>([]);
  const [cRowOptions, setCRowOptions] = useState<string[]>([]);
  const [cTierOptions, setCTierOptions] = useState<string[]>([]);
  const [cAreaOptions, setCAreaOptions] = useState<string[]>([]);
  // console.log(blockValueChange, localSZTPValueChange);

  const fetchAllOptions = useCallback(async () => {
    try {
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...options];
      setOprOptions(enhancedOptions);

      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      const enhancedPort = ["", ...ports];
      setPortCDOptions(enhancedPort);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      const enhancedPod = ["", ...pods];
      setPodOptions(enhancedPod);

      const fPod = await getFPODTable();
      const fPods = fPod.data.map((item: any) => item.portCD);
      const enhancedfPod = ["", ...fPods];
      setFPodOptions(enhancedfPod);

      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      const enhancedCargoTypess = [{ value: null, lable: "" }, ...cargoTypes];
      setCargoOptions(enhancedCargoTypess);
      const mode = await getModeTable();
      const modes = mode.data.data.map((item: any) => ({
        label: item.cjModeName, // Hiển thị tên
        value: item.cjModeCD, // Lưu mã
      }));
      const enhancedModes = [{ value: null, lable: "" }, ...modes];
      setModeOptions(enhancedModes);
      const method = await getMethodTable();
      const methods = method.data.data.map((item: any) => ({
        label: item.mapaName, // Hiển thị tên
        value: item.mapaCode, // Lưu mã
      }));
      const enhancedMethods = [{ value: null, lable: "" }, ...methods];
      setMethodOptions(enhancedMethods);
      const cBlock = await getBlockBayRowTier();
      setcBlockOptions(cBlock.data.data.map((item: any) => item.block));
      const cBay = await getBlockBayRowTier();
      setCBayOptions(cBay.data.data.map((item: any) => item.mxbay));
      const cRow = await getBlockBayRowTier();
      setCRowOptions(cRow.data.data.map((item: any) => item.mxrow));
      const cTier = await getBlockBayRowTier();
      setCTierOptions(cTier.data.data.map((item: any) => item.mxtier));
      const cArea = await getAreaTable();
      setCAreaOptions(cArea.data.data.map((item: any) => item.area));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  // Fetch data with search term
  const fetchDataCus = useCallback(async () => {
    if (!shipKey) {
      if (!toast.isActive("selectShipFirst")) {
        toast.warning(mes("warning.selectShipFirst"), {
          toastId: "selectShipFirst",
        });
      }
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
      const res = await getCntrThru(searchFilter);
      const allData = res.data.data;
      setrowDataTemp(allData);
      setRowData(allData);
      fetchAllOptions();
      if (allData.length <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [shipKey, mes, fetchAllOptions]);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setShipKey(selectedShip.shipKey);
  };

  const validateRowData = useCallback(
    (data: dtoCntrThru): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo || "") || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("containerNumber"), data.cntrNo, true)) {
        newErrors.push("cntrNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo || "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cntrNo === data.cntrNo
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
              }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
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
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.code !== event.data.code);
        updatedRows.push(event.data);

        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.code);
        const duplicates = allCusIDs
          .filter((id, index) => allCusIDs.indexOf(id) !== index)
          .map(String); // Ensure duplicates are strings

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "position",
        headerName: t("position"),
        editable: false,
        valueGetter: (params) => {
          const { cVBay, cVRow, cVTier } = params.data;
          if (cVBay && cVRow && cVTier) {
            return `${cVBay} - ${cVRow} - ${cVTier}`.trim();
          } else {
            return "";
          }
        },
      },
      {
        field: "cntrNo" + (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditorParams: {
          maxLength: 11,
        },
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        headerName: t("containerNumber"),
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
        field: "localSzpt",
        headerName: t("size"),
        editable: true,
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      {
        field: "status",
        headerName: t("feType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fe.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "portCD",
        headerName: t("portOfLoading"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      { field: "cusCD", headerName: t("owner"), editable: true },
      {
        field: "cjModeCD",
        headerName: t("planCode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodCD",
        headerName: t("ptgn"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "cWeight", headerName: t("cargoWeight"), editable: true },
      {
        field: "cargoTypeCD",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "class", headerName: "Class", editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "shiftTime", headerName: t("shifting"), editable: true },
      { field: "cVBayNext", headerName: t("newPosition"), editable: true },
      {
        field: "tractor",
        headerName: t("towingVehicle"),
        editable: true,
      },
      {
        field: "cBlock",
        headerName: "Block",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cBlockOptions,
          onChange: (event: any) => {
            console.log("Dropdown value changed:", event.target.value);
          },
        },
      },
      {
        field: "cBay",
        headerName: "Bay",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cBayOptions,
        },
      },
      {
        field: "cRow",
        headerName: "Row",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cRowOptions,
        },
      },
      {
        field: "cTier",
        headerName: "Tier",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cTierOptions,
        },
      },
      {
        field: "cArea",
        headerName: t("region"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cAreaOptions,
        },
      },
      { field: "term", headerName: t("tag"), editable: true },
      { field: "note", headerName: t("notes"), editable: true },
    ],
    [
      t,
      cAreaOptions,
      cBayOptions,
      cBlockOptions,
      cRowOptions,
      cTierOptions,
      duplicateCusIDs,
      validationErrors,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      modeOptions,
      methodOptions,
      fe,
      oprOptions,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);
  console.log({ changedValues });

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.code === row.code);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrThru[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) => existingRow.code === row.code && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        console.log("Duplicate rows:", duplicateRows);
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.code }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.code === row.code)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.code === row.code
        );
        if (isUpdated && !updatedRowIds.has(row.cntrNo || "")) {
          updatedRowIds.add(row.cntrNo || "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));

          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return;
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== "")
              ) as dtoCntrThru;
              await addCntrThru(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }
        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCntrThru(row.id, updateData);
            })
          );
          setChangedValues([]);
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.shipKey === row.shipKey)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowDataTemp,
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrThru[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipKey: shipKey,
          shipCD: "BDMR",
          cmdCD: "HH01",
          cntrClass: "1",
          cntrNo: "",
          oprCD: "",
          localSzpt: "",
          isoSztp: "",
          status: "",
          sealNo: "",
          portCD: "",
          pod: "",
          fpod: "",
          cusCD: "",
          cjModeCD: "",
          dMethodCD: "",
          cWeight: "",
          cargoTypeCD: "",
          temperature: "",
          unno: "",
          class: "",
          oogTop: "0",
          oogLeft: "0",
          oogRight: "0",
          oogBack: "0",
          oogFront: "0",
          shiftTime: "",
          cVBayNext: "",
          tractor: "",
          cBlock: "",
          cBay: "",
          cRow: "",
          cTier: "",
          cArea: "",
          term: "",
          note: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, shipKey]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteCntrThru(data.id); // Xóa từng khách hàng dựa trên cusID
          }
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, fetchDataCus]);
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
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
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
            style={{ display: "flex", justifyContent: "space-between" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 0.15 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>

            <Button
              className="btn-query"
              htmlType="submit"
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
              onClick={() => {
                fetchDataCus();
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                >
                  {t("print")}
                </Button>

                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>
                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </div>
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

export default TransitContainer;
