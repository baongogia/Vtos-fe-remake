/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio, Col } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { toast } from "react-toastify";
import { getListContainerExport } from "@/services/om/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";

// Định nghĩa interface Reconcile
interface FormValues {
  shipKeyFromForm?: string;
  matchOption?: string;
  option?: string;
  oprCD?: string;
  status?: string;
}
const Reconcile: React.FC = () => {
  const t = useTranslations("Reconcile");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  // Fetch data
  const fetchDataCus = useCallback(
    async (
      shipKeyFromForm?: string,
      matchOption?: string,
      option?: string,
      oprCD?: string,
      status?: string
    ) => {
      if (!shipKeyFromForm) {
        return;
      }
      try {
        const searchFilter: any = [];

        const res = await getListContainerExport(
          searchFilter,
          matchOption || "all_match",
          option || "all_list",
          shipKeyFromForm,
          oprCD || "",
          status || ""
        );

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response.data || "Lỗi khi tải dữ liệu.");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const matchOption = form.getFieldValue("matchOption");
    const option = form.getFieldValue("option");
    if (!shipKeyFromForm) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    fetchDataCus(
      shipKeyFromForm,
      matchOption,
      option,
      values.oprCD,
      values.status
    );
  };

  const matchOption = form.getFieldValue("matchOption");
  const option = form.getFieldValue("option");

  const handleSelectShip = (selectedShip: any) => {
    if (selectedShip && selectedShip.shipKey) {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    } else {
      toast.warning(mes("warning.selectShipFirst"));
    }
  };

  const checkFieldEquality = useCallback(
    (rowData: any, field1: string, field2: string): boolean => {
      // So sánh hai trường trong dòng
      const value1 = rowData[field1];
      const value2 = rowData[field2];

      return value1 === value2; // Kiểm tra nếu giá trị của hai trường giống nhau
    },
    []
  );

  const applyTextColor = useCallback(
    (
      params: any,
      field1: string,
      field2: string,
      matchOption: string,
      option: string
    ) => {
      const rowData = params.node.data; // Lấy dữ liệu dòng hiện tại
      const isMatched = checkFieldEquality(rowData, field1, field2); // Kiểm tra nếu hai trường khớp

      // Dựa trên matchOption và option, quyết định màu sắc chữ cho ô
      if (matchOption === "all_match" && option === "all_list") {
        return { color: isMatched ? "green" : "red" };
      } else if (matchOption === "matched" && option === "all_list") {
        return isMatched ? { color: "green" } : { color: "red" };
      } else if (matchOption === "unmatched" && option === "all_list") {
        return !isMatched ? { color: "red" } : { color: "green" };
      } else if (
        matchOption === "all_match" &&
        (option === "manifest" || option === "spb")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      } else if (
        (matchOption === "matched" || matchOption === "unmatched") &&
        (option === "manifest" || option === "spb")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      }

      return null;
    },
    [checkFieldEquality]
  );
  // ColumnDefs
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hasCompared",
        headerName: t("reconcile"),
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      {
        editable: false,
        field: "mCntrNo",
        headerName: t("cntrNo"),
        cellEditorParams: {
          maxLength: 11,
        },
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrNo",
            "cCntrNo",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mOprID",
        headerName: t("operator"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mOprID",
            "cOprID",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mLocalSZPT",
        headerName: t("size"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mLocalSZPT",
            "cLocalSZPT",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mISO_SZTP",
        headerName: t("isoSize"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mISO_SZTP",
            "cISO_SZTP",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mStatus",
        headerName: t("status"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mStatus",
            "cStatus",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mCMDWeight",
        headerName: t("cargoWeight"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCMDWeight",
            "cCMDWeight",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mcCangXD",
        headerName: t("cCangXD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mcCangXD",
            "cPort_CD",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mPOD",
        headerName: t("pod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mPOD", "cPOD", matchOption, option);
        },
      },
      {
        editable: false,
        field: "mFPOD",
        headerName: t("fpod"),
        cellStyle: (params) => {
          return applyTextColor(params, "mFPOD", "cFPOD", matchOption, option);
        },
      },
      {
        editable: false,
        field: "mCntrClass",
        headerName: t("cntrClass"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCntrClass",
            "cCntrClass",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mDMethod_CD",
        headerName: t("dMethodCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mDMethod_CD",
            "cDMethod_CD",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mCJMode_CD",
        headerName: t("cjModeCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCJMode_CD",
            "cCJMode_CD",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mCARGO_TYPE",
        headerName: t("cargoType"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCARGO_TYPE",
            "cCARGO_TYPE",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mIsLocal",
        headerName: t("isLocal"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mIsLocal",
            "cIsLocal",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mCLASS",
        headerName: "CLASS",
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mCLASS",
            "cCLASS",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mUNNO",
        headerName: "UNNO",
        cellStyle: (params) => {
          return applyTextColor(params, "mUNNO", "cUNNO", matchOption, option);
        },
      },
      {
        editable: false,
        field: "mTemperature",
        headerName: t("temperature"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTemperature",
            "cTemperature",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "mTransist",
        headerName: t("transistCD"),
        cellStyle: (params) => {
          return applyTextColor(
            params,
            "mTransist",
            "cTransist",
            matchOption,
            option
          );
        },
      },
      {
        editable: false,
        field: "cCntrNo",
        headerName: t("cntrNo"),
        cellEditorParams: {
          maxLength: 11,
        },
      },
      {
        editable: false,
        field: "cOprID",
        headerName: t("operator"),
      },
      {
        editable: false,
        field: "cLocalSZPT",
        headerName: t("size"),
      },
      {
        editable: false,
        field: "cISO_SZTP",
        headerName: t("isoSize"),
      },
      {
        editable: false,
        field: "cStatus",
        headerName: t("status"),
      },
      {
        editable: false,
        field: "cCMDWeight",
        headerName: t("cmdWeight"),
      },
      {
        editable: false,
        field: "cPort_CD",
        headerName: t("cCangXD"),
      },
      {
        editable: false,
        field: "cPOD",
        headerName: t("pod"),
      },
      {
        editable: false,
        field: "cFPOD",
        headerName: t("fpod"),
      },
      {
        editable: false,
        field: "cCntrClass",
        headerName: t("cntrClass"),
      },
      {
        editable: false,
        field: "cDMethod_CD",
        headerName: t("dMethodCD"),
      },
      {
        editable: false,
        field: "cCJMode_CD",
        headerName: t("cjModeCD"),
      },
      {
        editable: false,
        field: "cCARGO_TYPE",
        headerName: t("cargoType"),
      },
      {
        editable: false,
        field: "cIsLocal",
        headerName: t("isLocal"),
      },
      {
        editable: false,
        field: "cCLASS",
        headerName: "CLASS",
      },
      {
        editable: false,
        field: "cUNNO",
        headerName: "UNNO",
      },
      {
        editable: false,
        field: "cTemperature",
        headerName: t("temperature"),
      },
      {
        editable: false,
        field: "cTransist",
        headerName: t("transistCD"),
      },
      // Another
      // editable:false,
      // fields
      // { field: "cTerm", headerName: t("cTerm") },
      // { field: "cbo_cIsLocal", headerName: t("cbo_cIsLocal") },
      // { field: "cbo_cCARGO_TYPE", headerName: t("cbo_cCARGO_TYPE") },
      // { field: "cbo_cCJMode_CD", headerName: t("cbo_cCJMode_CD") },
      // { field: "cbo_cDMethod_CD", headerName: t("cbo_cDMethod_CD") },
      // { field: "cbo_cCntrClass", headerName: t("cbo_cCntrClass") },
      // { field: "cbo_mTransist", headerName: t("cbo_mTransist") },
      // { field: "cbo_mIsLocal", headerName: t("cbo_mIsLocal") },
      // { field: "cbo_mCARGO_TYPE", headerName: t("cbo_mCARGO_TYPE") },
      // { field: "mTerm", headerName: t("term") },
      // { field: "cbo_mCntrClass", headerName: t("cbo_mCntrClass") },
      // { field: "cbo_mDMethod_CD", headerName: t("cbo_mDMethod_CD") },
      // { field: "cbo_mCJMode_CD", headerName: t("cbo_mCJMode_CD") },
      // { field: "cbo_cTransist", headerName: t("cbo_cTransist") },
      // { field: "mrowguid", headerName: t("mrowguid") },
      // { field: "crowguid", headerName: t("crowguid") },
      // { field: "mSealNo", headerName: t("mSealNo") },
      // { field: "mSealNo1", headerName: t("mSealNo1") },
      // { field: "mSealNo2", headerName: t("mSealNo2") },
      // { field: "mHIns_CD", headerName: t("mHIns_CD") },
      // { field: "mBLNo", headerName: t("mBLNo") },
      // { field: "cCMStatus", headerName: t("cCMStatus") },
    ],
    [t, matchOption, option, applyTextColor]
  );
  // Search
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            layout="inline"
            style={{ display: "flex", alignItems: "center" }}
          >
            {/* Choose Ship */}
            <Form.Item name="shipKey" style={{ flexGrow: 1 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>
            {/* Radio check box  */}
            <Form.Item
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "20px",
              }}
            >
              <Col span={24}>
                <Form.Item name="matchOption" initialValue="all_match">
                  <Radio.Group>
                    <Radio value="all_match">{t("all")}</Radio>
                    <Radio value="matched">{t("fit")}</Radio>
                    <Radio value="unmatched">{t("nofit")}</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="option" initialValue="all_list">
                  <Radio.Group>
                    <Radio value="all_list">{t("all")}</Radio>
                    <Radio value="spb">SBP</Radio>
                    <Radio style={{ marginLeft: 7 }} value="manifest">
                      Manifest
                    </Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Form.Item>

            <Form.Item name="oprCD" style={{ flexGrow: 1, flexShrink: 0 }}>
              <CoperatorSelect
                isOpr
                style={{ minWidth: "100px", height: "36px" }}
                label={`${t("operator")}`}
              />
            </Form.Item>

            <Form.Item name="status" style={{ flexGrow: 1, flexShrink: 0 }}>
              <Cselect
                style={{ minWidth: "100px", height: "36px" }}
                label={`${t("full/empty")}`}
                options={[
                  { value: "F", label: "Full" },
                  { value: "E", label: "Empty" },
                ]}
              />
            </Form.Item>
            {/* Button */}
            <Button
              className="btn-query"
              type="default"
              htmlType="submit"
              style={{
                padding: "24px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>

            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                const updatedData = rowData.map((row) => ({
                  ...row,
                  hasCompared: true,
                }));
                setRowData(updatedData);
              }}
            >
              {t("checkall")}
            </Button>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                marginBottom: 12,
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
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

export default Reconcile;
