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
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
  bookingNumber,
  onLoadingChange,
  containerItems,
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
        type: FilterOperationType.Eq,
        value: bookingNumber.trim(),
      });
      const res = await getContainerDataBooking(searchFilter);
      const dataMain = res.data.data;
      // Xác định cấu trúc dữ liệu và lấy thông tin container
      let containerData: any;
      let cntrDetail: any[];

      if (Array.isArray(dataMain)) {
        containerData = dataMain[0];
        if (!containerData || !containerData.cntrDetail) {
          setServices([]);
          showWarning("Không tìm thấy thông tin container trong booking!");
          return;
        }
        cntrDetail = containerData.cntrDetail;
      } else {
        if (!dataMain || !dataMain.cntrDetail) {
          setServices([]);
          showWarning(
            "Không tìm thấy thông tin booking, vui lòng kiểm tra lại!"
          );
          return;
        }
        containerData = dataMain;
        cntrDetail = dataMain.cntrDetail;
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

      if (containerData.bookAmount - containerData.stackingAmount == 0) {
        setServices([]);
        showWarning(`Booking này đã hết số lượng đặt chỗ!`);
        return;
      }
      // So sánh expDate với ngày hiện tại
      const expDate = new Date(containerData.expDate);
      const now = new Date();
      const checkData = expDate > now ? false : true;
      if (!checkData) {
        showWarning("Số booking đã hết hạn, vui lòng kiểm tra lại!");
        setServices([]);
        return;
      }

      if (containerData.bookStatus === "C") {
        showWarning("Booking đã bị hủy, vui lòng kiểm tra lại!");
        setServices([]);
        return;
      }
      setServices(cntrDetail);
    } catch (error) {
      console.error("Error fetching container data:", error);
      setServices([]);
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  useEffect(() => {
    fetchContainerData();
  }, [bookingNumber]);

  const onFilterTextBoxChanged = () => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  };

  const onSelectionChanged = () => {
    if (gridRef.current?.api && onSelectRows) {
      const selectedRows = gridRef.current.api.getSelectedRows();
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
