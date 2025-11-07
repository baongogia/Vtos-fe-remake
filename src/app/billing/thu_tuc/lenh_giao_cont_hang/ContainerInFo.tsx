/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { getContainerData, getContainerWithSoCv } from "@/services/billing/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";

interface ContainerGridProps {
  isVisible: boolean;
  onSelectRows?: (selectedRows: ContainerData[]) => void;
  excludedIds?: string[];
  blBk?: string | null | undefined;
  onLoadingChange?: (loading: boolean) => void;
  containerItems?: ContainerData;
  giaoContHangXuat?: boolean; // Thêm prop để xác định nhập hay xuất
  refreshKey?: number;
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
  blBk,
  onLoadingChange,
  containerItems,
  giaoContHangXuat = false,
  refreshKey,
}) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const [services, setServices] = useState<ContainerData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContainerData = async () => {
    if (!blBk?.trim()) {
      setServices([]);
      return;
    }

    try {
      setLoading(true);
      onLoadingChange?.(true);
      const searchFilter: any = [];

      searchFilter.push({
        key: giaoContHangXuat ? "soCongVan" : "blNo",
        type: FilterOperationType.EqString,
        value: String(blBk?.trim()),
      });
      let res;
      if (giaoContHangXuat) {
        res = await getContainerWithSoCv(searchFilter, giaoContHangXuat);
      } else {
        res = await getContainerData(searchFilter, giaoContHangXuat);
      }

      if (res.data.data.length === 0) {
        setServices([]);
        showWarning(
          giaoContHangXuat
            ? `Số số công văn [${
                blBk?.trim() ?? ""
              }] không đủ điều kiện làm lệnh!`
            : `Số vận đơn [${blBk?.trim() ?? ""}] không đủ điều kiện làm lệnh!`
        );
        return;
      }
      if (res.data.data) {
        //kiểm tra nếu tất cả các res.data.data điều có terHoldCHK = 1 thì return
        const allChecked = res.data.data.every(
          (item: any) => item.terHoldCHK === true
        );
        if (allChecked) {
          setServices([]);
          showWarning(
            giaoContHangXuat
              ? `Toàn bộ container thuộc số công văn [${
                  blBk?.trim() ?? ""
                }] đang bị giữ tại Cảng!`
              : `Toàn bộ container thuộc số vận đơn [${
                  blBk?.trim() ?? ""
                }] đang bị giữ tại Cảng!`
          );
          return;
        }
      }
      setServices(res.data.data || []);
    } catch (error: any) {
      showWarning(`${error.response?.data?.message || error.message}`);
      console.error(
        "Error fetching container data:",
        error.response?.data?.message
      );
      setServices([]);
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  useEffect(() => {
    if (isVisible) {
      fetchContainerData();
    }
  }, [blBk, giaoContHangXuat, isVisible, refreshKey]);

  const onFilterTextBoxChanged = () => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  };

  const onSelectionChanged = () => {
    if (gridRef.current?.api && onSelectRows) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      console.log("selectedRows", selectedRows);
      // Nếu container chưa thanh lý hải quan (cTLHQ != '1') và không phải container nội địa (IsLocal != 'L'):
      const notClearedContainers = selectedRows.filter(
        (item: any) => item.cTLHQ !== "1" && item.isLocal !== "L"
      );
      if (notClearedContainers.length > 0) {
        //lấy số cntr của item cuối
        const lastCntrNo =
          selectedRows.length > 0
            ? selectedRows[selectedRows.length - 1].cntrNo
            : "";
        showWarning(`Số container [${lastCntrNo}] chưa thanh lý hải quan!`);
        //mở modal comfirm
        Modal.confirm({
          title: "Xác nhận",
          content: `Container [${lastCntrNo}] chưa thanh lý hải quan. Bạn có muốn tiếp tục?`,
          okText: "Tiếp tục",
          cancelText: "Hủy",
          onOk() {
            onSelectRows(selectedRows);
            return Promise.resolve();
          },
          onCancel() {},
        });
      }
      onSelectRows(selectedRows);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        headerName: "",
        editable: false,
        checkboxSelection: true,
        headerCheckboxSelection: true,
        headerClass: "ag-header-checkbox",
        filter: false,
        width: 60,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
      {
        headerName: t("containerGrid.containerNumber"),
        field: "cntrNo",
        width: 200,
        editable: false,
      },
      {
        headerName: t("containerGrid.operator"),
        field: "oprCd",
        width: 150,
        editable: false,
      },
      {
        headerName: t("containerGrid.size"),
        field: "localSztp",
        width: 150,
        editable: false,
      },
      {
        headerName: t("containerGrid.yardPosition"),
        field: "viTriBai",
        width: 160,
        editable: false,
      },
      {
        field: "cTlhq",
        headerName: t("containerGrid.customsSettlement"),
        valueFormatter: (params) => {
          const value = params.data.cTlhq;
          return value === "0" ? "Chưa thanh lý" : "Đã thanh lý";
        },
        editable: false,
        filter: true,
      },
      {
        headerName: t("containerGrid.localForeign"),
        field: "isLocal",
        width: 160,
        editable: false,
        valueFormatter: (params) => {
          if (params.value === "L") {
            return t("containerGrid.local");
          } else if (params.value === "F") {
            return t("containerGrid.foreign");
          }
          return "";
        },
      },
    ],
    [t]
  );

  useEffect(() => {
    if (isVisible && gridRef.current?.api && excludedIds.length > 0) {
      gridRef.current.api.forEachNode((node) => {
        if (excludedIds.includes(node.data.id)) {
          node.setSelected(false);
        }
      });

      if (onSelectRows) {
        const selectedRows = gridRef.current.api.getSelectedRows();
        onSelectRows(selectedRows);
      }
    }
  }, [excludedIds, isVisible, onSelectRows]);

  // Khi containerItems thay đổi, nếu chưa có thì thêm vào, nếu có thì chỉ check lên (và luôn check)
  useEffect(() => {
    if (isVisible && containerItems) {
      setServices((prev) => {
        // Nếu đã có trong services thì không thêm nữa
        if (prev.some((item) => item.id === containerItems.id)) return prev;
        // Thêm vào đầu danh sách để dễ thấy, trạng thái check sẽ được xử lý ở useEffect dưới
        return [{ ...containerItems, checked: true }, ...prev];
      });
    }
  }, [containerItems, isVisible]);

  // Khi containerItems thay đổi hoặc services thay đổi, check dòng tương ứng (luôn check nếu có)
  useEffect(() => {
    if (
      isVisible &&
      gridRef.current?.api &&
      containerItems &&
      services.length > 0
    ) {
      gridRef.current.api.forEachNode((node) => {
        if (node.data.id === containerItems.id) {
          node.setSelected(true);
        }
      });
      // Gọi onSelectRows để cập nhật selectedContainers ở Filter
      if (onSelectRows) {
        const selectedRows = gridRef.current.api.getSelectedRows();
        // Đảm bảo containerItems nằm trong selectedRows
        if (!selectedRows.some((item) => item.id === containerItems.id)) {
          onSelectRows([...selectedRows, containerItems]);
        } else {
          onSelectRows(selectedRows);
        }
      }
    }
  }, [containerItems, isVisible, services, onSelectRows]);

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={loading}
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      showActionButtons={false}
      maxRowsVisible={5}
      columnFlex={0}
      showSearch
      onSelectionChanged={onSelectionChanged}
      inputSearchProps={{
        id: "filter-text-box",
        onInput: onFilterTextBoxChanged,
      }}
    />
  );
};

export default ContainerGrid;
