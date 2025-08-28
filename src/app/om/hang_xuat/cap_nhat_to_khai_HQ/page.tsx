/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportDtlSelect from "@/components/basicUI/CapiSelect/PortDtlSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoTkhq } from "@/model/om/hang_xuat/tkhq";
import { getTKHQ, updateTKHQ } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Checkbox, Form } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface FormValues {
  shipKeyFromForm?: string;
  cntrSize?: string[];
  cntrProperty?: string[];
  portCD?: string;
  pod?: string;
  fpol?: string;
  cntrNo?: string;
  cBlock?: string;
  class?: string;
  oprCD?: string;
  isLocal?: string;
  cmStatus?: string;
  status?: string;
  cArea?: string;
  cargoTypeCD?: string;
}

interface UpdatedRow {
  id: string;
  updatedFields: { field: string; oldValue: any; newValue: any }[];
}

const CustomsDeclarationUpdate: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoTkhq[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("CustomsDeclarationUpdate");
  const options = ["20", "40", "45"];
  const contPropertyOp = [
    { value: "dry", label: t("characteristics.dry") },
    { value: "reefer", label: t("characteristics.reefer") },
    { value: "other", label: t("characteristics.other") },
  ];
  const options2 = contPropertyOp.map(item => item.value);
  const defaultCheckedValues = ["All", ...options];
  const defaultCheckedValues2 = ["All", ...options2];
  const [checkedValues, setCheckedValues] =
    useState<string[]>(defaultCheckedValues);
  const [checkedValues2, setCheckedValues2] = useState<string[]>(
    defaultCheckedValues2
  );
  const [form] = Form.useForm();
  const handleCheckboxChange = (values: string[]) => {
    if (values.includes("All")) {
      setCheckedValues(["All", ...options]);
    } else {
      setCheckedValues(values);
    }
  };
  const handleCheckboxChange2 = (values: string[]) => {
    if (values.includes("All")) {
      setCheckedValues2(["All", ...options]);
    } else {
      setCheckedValues2(values);
    }
  };

  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      cntrSize?: string[],
      cntrProperty?: string[],
      portCD?: string,
      pod?: string,
      fpol?: string,
      cntrNo?: string,
      cBlock?: string,
      direction?: string,
      oprCD?: string,
      isLocal?: string,
      cmStatus?: string,
      status?: string,
      cArea?: string,
      cargoTypeCD?: string
    ) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        // Loại bỏ "All" ra khỏi checkedValues
        const cntrSizes = cntrSize?.filter((value) => value !== "All");
        const cntrPropertys = cntrProperty?.filter((value) => value !== "All");
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (portCD)
          searchFilter.push({
            key: "portCD",
            type: FilterOperationType.IContains,
            value: portCD,
          });
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (fpol)
          searchFilter.push({
            key: "fpol",
            type: FilterOperationType.IContains,
            value: fpol,
          });
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          });
        if (direction)
          searchFilter.push({
            key: "class",
            type: FilterOperationType.IContains,
            value: direction,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (isLocal)
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        if (cmStatus)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cmStatus,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.IContains,
            value: cArea,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        const res = await getTKHQ(searchFilter, cntrSizes, cntrPropertys);
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      shipKeyFromForm,
      checkedValues,
      checkedValues2,
      values.portCD,
      values.pod,
      values.fpol,
      values.cntrNo,
      values.cBlock,
      values.class,
      values.oprCD,
      values.isLocal,
      values.cmStatus,
      values.status,
      values.cArea,
      values.cargoTypeCD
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
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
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
  // Trạng thái lưu trữ các dòng đã thay đổi
  const [updatedRows, setUpdatedRows] = useState<UpdatedRow[]>([]);
  const onSave = async () => {
    if (changedValues.length > 0) {
      try {
        // // Giả sử gọi API để lưu thay đổi
        // await Promise.all(
        //   updatedRows.map((row) => {
        //     // Gọi API cập nhật dữ liệu ở đây
        //     console.log("Đang lưu dòng:", row);
        //     // return updateRefeerOnOff(row.id, row);  // Cập nhật API nếu có
        //   })
        // );
        changedValues.map(async (row) => {
          // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
          const updateData = {
            ...row.data,
          };
          await updateTKHQ(row.id, updateData); // Đảm bảo await trong hàm async
        });
        showSuccess(t("successUpdate", { count: updatedRows.length }));

        // Xóa danh sách dòng đã thay đổi sau khi lưu
        setUpdatedRows([]);
      } catch (error: any) {
        showError(error);
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  };
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "tkhnNo",
        headerName: t("hqDeclaration"),
        editable: true,
      },
      {
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "class", headerName: t("direction"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      {
        field: "cmStatus",
        headerName: t("containerStatus"),
        editable: false,
      },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      { field: "cArea", headerName: t("region"), editable: false },
      {
        field: "portCD",
        headerName: t("portOfLoading"),
        editable: false,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fpol",
        headerName: t("destinationPort"),
        editable: false,
      },
      { field: "dateIn", headerName: t("entryDate"), editable: false },
      { field: "dateOut", headerName: t("exitDate"), editable: false },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
      { field: "vgm", headerName: t("vgm"), editable: false },
      {
        field: "bookingNo",
        headerName: t("bookingNumber"),
        editable: false,
      },
      { field: "billOfLading", headerName: t("billOfLading"), editable: false },
      { field: "sealNo", headerName: t("sealNumber"), editable: false },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: false,
      },
      { field: "dMethodCD", headerName: t("planCode"), editable: false },
      { field: "cusCD", headerName: t("owner"), editable: false },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: false },
      {
        field: "cargoType.description",
        headerName: t("goodsDescription"),
        editable: false,
      },
      { field: "class", headerName: t("class"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "vent", headerName: t("vent"), editable: false },
      { field: "ventUnit", headerName: t("ventUnit"), editable: false },
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: false,
      },
      { field: "note", headerName: t("notes"), editable: false },
      { field: "transistCD", headerName: t("transitPort"), editable: false },
      { field: "terminalCD", headerName: t("deliveryPort"), editable: false },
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
              }}
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <div style={{ flexGrow: 0.4 }} className="">
                <Form.Item style={{ width: "100%" }} name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <Form.Item name="cntrSize">
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                      }}
                    >
                      <Checkbox.Group
                        value={checkedValues}
                        defaultValue={defaultCheckedValues}
                        onChange={handleCheckboxChange}
                      >
                        <Checkbox value="All" style={{ marginRight: "20px" }}>
                          {t("characteristics.all")}
                        </Checkbox>
                        {options.map((option) => (
                          <Checkbox
                            key={option}
                            value={option}
                            disabled={checkedValues.includes("All")}
                            style={{ marginRight: "20px" }}
                          >
                            {option}
                          </Checkbox>
                        ))}
                      </Checkbox.Group>
                    </div>
                  </Form.Item>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <Form.Item name="cntrProperty">
                        <div
                          style={{
                            display: "flex",
                            gap: "12px",
                          }}
                        >
                          <Checkbox.Group
                            value={checkedValues2}
                            defaultValue={defaultCheckedValues2}
                            onChange={handleCheckboxChange2}
                          >
                            <Checkbox
                              value="All"
                              style={{ marginRight: "20px" }}
                            >
                              {t("characteristics.all")}
                            </Checkbox>
                            {contPropertyOp.map((option) => (
                              <Checkbox
                                key={option.value}
                                value={option.value}
                                disabled={checkedValues2.includes("All")}
                                style={{ marginRight: "20px" }}
                              >
                                {option.label}
                              </Checkbox>
                            ))}
                          </Checkbox.Group>
                        </div>
                      </Form.Item>
                    </div>
                  </div>
                </div>
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item name="portCD" style={{ width: "100%" }}>
                  <CPortSelect label={`${t("portOfLoading")}`} />
                </Form.Item>
                <Form.Item
                  name="pod"
                  style={{
                    width: "100%",
                  }}
                >
                  <CportDtlSelect label={t("dischargePort")} />
                </Form.Item>
                <Form.Item name="fpol" style={{ width: "100%" }}>
                  <CportFpodSelect label={`${t("destinationPort")}`} />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                  <Form.Item name="status">
                    <Cselect
                      label={`${t("feType")}`}
                      options={[
                        { value: "F", label: t("full") },
                        { value: "E", label: t("empty") },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect label={`${t("enterblock")}`} />
                  </Form.Item>
                  <Form.Item name="isLocal">
                    <Cselect
                      label={`${t("domesticOrForeign")}`}
                      options={[
                        { value: "L", label: t("domestic") },
                        { value: "F", label: t("foreign") },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect label={`${t("Region")}`} />
                  </Form.Item>
                  <Form.Item name="cntrClassCD">
                    <CntrClassSelect label={`${t("enterdirection")}`} />
                  </Form.Item>
                  <Form.Item name="cmStatus">
                    <CStateModeSelect label={`${t("status")}`} />
                  </Form.Item>
                  <Form.Item name="cargoTypeCD">
                    <CcargoTypeSelect label={`${t("cargoType")}`} />
                  </Form.Item>
                </div>
              </div>

              <Button
                htmlType="submit"
                className="btn-query"
                type="default"
                style={{
                  padding: "12px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  float: "right",
                  backgroundColor: "white",
                  color: "#EFB008",
                  marginTop: "12px",
                  marginRight: "14px",
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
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
              maxRowsVisible={8.5}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                hideDivider: true,
                onSave: onSave,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default CustomsDeclarationUpdate;
