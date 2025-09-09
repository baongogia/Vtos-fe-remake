/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";

interface ContainerGridProps {
  isVisible: boolean;
  onSelectRows?: (selectedRows: ContainerData[]) => void;
  excludedIds?: string[];
  bookingNumber?: string | null | undefined;
  services?: ContainerData[]; // Add services prop
  currentContainerList?: ContainerData[]; // Thêm prop để kiểm tra container đã được thêm
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
  bookingNumber,
  services: externalServices,
  currentContainerList = [],
}) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const [services, setServices] = useState<ContainerData[]>([]);
  // Use external services if provided, otherwise fetch data
  useEffect(() => {
    if (externalServices) {
      setServices(externalServices);
    }
  }, [externalServices]);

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

      // Lọc ra những container đã được thêm vào containerList
      const alreadyAddedContainers = selectedRows.filter((row: any) => {
        return currentContainerList.some(
          (existingContainer) =>
            existingContainer.cntrNo === row.cntrNo ||
            (existingContainer as any).cntrDetailId ===
              (row as any).cntrDetailId
        );
      });

      if (alreadyAddedContainers.length > 0) {
        const alreadyAddedCntrNos = alreadyAddedContainers
          .map((item: any) => item.cntrNo)
          .join(", ");
        showWarning(
          `Các container [${alreadyAddedCntrNos}] đã được thêm vào danh sách!`
        );

        // Bỏ chọn những container đã được thêm
        gridRef.current.api.forEachNode((node) => {
          if (
            alreadyAddedContainers.some(
              (addedContainer: any) =>
                (addedContainer as any).cntrDetailId ===
                  (node.data as any).cntrDetailId ||
                addedContainer.cntrNo === node.data.cntrNo
            )
          ) {
            node.setSelected(false);
          }
        });

        // Chỉ trả về những container chưa được thêm
        const validSelectedRows = selectedRows.filter(
          (row: any) =>
            !alreadyAddedContainers.some(
              (addedContainer: any) =>
                (addedContainer as any).cntrDetailId ===
                  (row as any).cntrDetailId ||
                addedContainer.cntrNo === row.cntrNo
            )
        );

        onSelectRows(validSelectedRows);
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
        if (excludedIds.includes(node.data.cntrDetailId)) {
          node.setSelected(false);
        }
      });

      // Gọi onSelectRows sau khi cập nhật selection
      if (onSelectRows) {
        setTimeout(() => {
          const selectedRows = gridRef.current?.api.getSelectedRows() || [];
          onSelectRows(selectedRows);
        }, 0);
      }
    }
  }, [excludedIds, isVisible, onSelectRows]);

  // Tự động chọn các container có check = true
  useEffect(() => {
    if (isVisible && gridRef.current?.api && services.length > 0) {
      gridRef.current.api.forEachNode((node) => {
        // Chọn những dòng có checked = true và không nằm trong excludedIds
        if (
          node.data.checked === true &&
          !excludedIds.includes(node.data.cntrDetailId)
        ) {
          node.setSelected(true);
        }
      });

      // Gọi onSelectRows để cập nhật selectedContainers ở Filter
      if (onSelectRows) {
        setTimeout(() => {
          const selectedRows = gridRef.current?.api.getSelectedRows() || [];
          onSelectRows(selectedRows);
        }, 0);
      }
    }
  }, [isVisible, services, onSelectRows, excludedIds]);

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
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
