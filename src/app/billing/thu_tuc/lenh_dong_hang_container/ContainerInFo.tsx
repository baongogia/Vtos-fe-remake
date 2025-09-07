/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { getContainerDataBooking } from "@/services/billing/apti";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";

interface ContainerGridProps {
  isVisible: boolean;
  onSelectRows?: (selectedRows: ContainerData[]) => void;
  excludedIds?: string[];
  bookingNumber?: string | null | undefined;
  onLoadingChange?: (loading: boolean) => void;
  containerItems?: ContainerData;
  refreshKey?: number;
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
  bookingNumber,
  onLoadingChange,
  containerItems,
  refreshKey,
}) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const [services, setServices] = useState<ContainerData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContainerData = async () => {
    if (!bookingNumber?.trim()) {
      setServices([]);
      return;
    }

    try {
      setLoading(true);
      onLoadingChange?.(true);
      const searchFilter: any = [];
      searchFilter.push({
        key: "bookingNo",
        type: FilterOperationType.EqString,
        value: bookingNumber.trim(),
      });
      const res = await getContainerDataBooking(searchFilter);
      const dataMain = res.data.data[0];
      const cntrDetail = res.data.data[0]?.cntrDetail;

      if (dataMain) {
        if (!dataMain || !cntrDetail) {
          setServices([]);
          showWarning("Không tìm thấy thông tin container trong booking!");
          return;
        }
      } else {
        if (!dataMain || !cntrDetail) {
          setServices([]);
          showWarning(
            "Không tìm thấy thông tin booking, vui lòng kiểm tra lại!"
          );
          return;
        }
      }

      // Kiểm tra cntrDetail
      if (!cntrDetail || cntrDetail.length === 0) {
        console.warn("No cntrDetail found");
        setServices([]);
        showWarning("Không tìm thấy thông tin container trong booking!");
        return;
      }

      // Kiểm tra terHoldCHK
      const allChecked = cntrDetail.every(
        (item: any) => item.terHoldCHK === true
      );
      if (allChecked) {
        setServices([]);
        showWarning(
          `Toàn bộ container thuộc booking [${
            bookingNumber?.trim() ?? ""
          }] đang bị giữ tại Cảng!`
        );
        return;
      }

      if (dataMain.bookAmount - dataMain.stackingAmount == 0) {
        setServices([]);
        showWarning(`Booking này đã hết số lượng đặt chỗ!`);
        return;
      }
      const now = new Date().toISOString();

      const checkData = dataMain.expDate < now ? false : true;
      if (!checkData) {
        showWarning("Số booking đã hết hạn, vui lòng kiểm tra lại!");
        setServices([]);
        return;
      }

      if (dataMain.bookStatus === "C") {
        showWarning("Booking đã bị hủy, vui lòng kiểm tra lại!");
        setServices([]);
        return;
      }
      setServices(cntrDetail);
    } catch (error: any) {
      showWarning(`${error.response?.data?.message || error.message}`);
      console.error(
        "Error fetching container data:",
        error.response?.data?.message
      );
      console.error("Error fetching container data:", error);
      setServices([]);
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  useEffect(() => {
    fetchContainerData();
  }, [bookingNumber, refreshKey]);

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

      // Kiểm tra nếu có bất kỳ container nào bị giữ tại cảng
      const holdContainers = selectedRows.filter(
        (item: any) => item.terHoldCHK === true
      );
      if (holdContainers.length > 0) {
        setServices([]);
        if (holdContainers.length === 1) {
          showWarning(
            `Container [${holdContainers[0].cntrNo}] thuộc booking [${
              bookingNumber?.trim() ?? ""
            }] đang bị giữ tại Cảng!`
          );
        } else {
          const cntrNos = holdContainers
            .map((item: any) => item.cntrNo)
            .join(", ");
          showWarning(
            `Các container [${cntrNos}] thuộc booking [${
              bookingNumber?.trim() ?? ""
            }] đang bị giữ tại Cảng!`
          );
        }
        return;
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
        width: 200,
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
