/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { dtoEmptyToExport } from "@/model/om/hang_xuat/emptyToExport";
import { getEmptyToExport, updateEmptyToExport } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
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

const EmptyContTransVesselExport: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoEmptyToExport[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("EmptyContTransVesselExport");
  const [form] = Form.useForm();
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<dtoEmptyToExport[]>([]);

  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };

  const fetchData = useCallback(
    async (shipKeyFromForm?: string, cntrNo?: string[]) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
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
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }

        const res = await getEmptyToExport(searchFilter);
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

  useEffect(() => setIsClient(true), []);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprID", headerName: t("Operator"), editable: true },
      { field: "localSztp", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      {
        field: "status",
        headerName: t("status"),
        editable: true,
      },
      {
        field: "portCd",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fpod",
        headerName: t("finalPort"),
        editable: true,
      },
    ],
    [t]
  );

  const onFinish = () => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(shipKeyFromForm, cntrNo);
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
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
    setIsClient(true);
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      showSuccess(t("selectrowdel"));
    } else {
      showWarning(t("norowdel"));
    }
  }, [rowData, t]);

  const updateSelectedRows = useCallback(async () => {
    if (selectedRows.length === 0) {
      showWarning(mes("warning.noRowsSelect"));
      return;
    }

    try {
      const updatePromises = selectedRows.map((row) => {
        const { shipKey, cntrNo, yCntrNo } = row;
        return updateEmptyToExport({ shipKey, cntrNo, yCntrNo });
      });

      await Promise.all(updatePromises);
      showSuccess(mes("success.rowsUpdated"));
    } catch (error: any) {
      showError(error.response?.data || "Error updating rows");
    }
  }, [selectedRows, t]);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes) {
      const selectedData = selectedNodes.map((node) => node.data);
      setSelectedRows(selectedData);
    }
  }, []);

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
          <div style={{ position: "relative" }}>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div style={{ flexGrow: 0.1 }} className="">
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </div>

                <div style={{ display: "flex", alignItems: "center" }}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      height: "36px",
                      padding: "0 12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      transform: "translateX(-230px)",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </div>
              </div>
            </Form>
            <div
              style={{ position: "absolute", right: 12}}
              className=""
            >
              <Cbutton
                className="btn-add"
                style={{ height: "36px", padding: "0 12px" }}
                origin={{
                  bgcolor: "#FFF",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#fff",
                  border: "1px solid gray",
                }}
                onClick={toggleModal}
              >
                {t("searchCont")}
              </Cbutton>
              <SearchContainer
                isOpen={isSearchContainerOpen}
                onClose={() => setIsSearchContainerOpen(false)}
                onSubmit={(data) => {
                  setCntrNo(data);
                  setIsSearchContainerOpen(false);
                  form.submit();
                }}
              />
              <span
                style={{
                  paddingLeft: "4px",
                  paddingRight: "12px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "black",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                ({cntrNo.length} cont)
              </span>
            </div>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={1}
              onSelectionChanged={onSelectionChanged}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                onDelete: deleteRow,
                onSave: updateSelectedRows,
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

export default EmptyContTransVesselExport;
