/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTableContainerInYardColumns } from "./columnTable";
import { ContainerListProps } from "./prop";
import { useTranslations } from "next-intl";
import { getContainerYard, updateContainerYard } from "@/services/om/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";

function ContainerList({ shipData, form, setFullData }: ContainerListProps) {
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const mes = useTranslations("HandleNotion");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const originalDataRef = useRef<any[]>([]);

  const fetchData = useCallback(async (
    shipKey: string,
    contSize?: string[],
    cargoType?: string[],
    cntrNoFilter?: string[],
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getContainerYard(
        searchFilter,
        shipKey,
        contSize,
        cargoType,
        cntrNoFilter
      );
      const data = res.data?.data?.data;
      setRowData(data);
      setFullData(res.data.sumCont);
      originalDataRef.current = data.map((d: any) => ({ ...d }));

      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.message);
    }
  }, [mes]);

  useEffect(() => {
    fetchData(shipData?.shipKey, form?.localSize, form?.cargoType)
  }, [form])


  const itemErrorsFromRedux = useSelector(selectAllItemErrors);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        const hasErrors = errorMessages.length > 0;
        return {
          ...row,
          errorMessages: errorMessages,
          isError: hasErrors,
          isSaved: !hasErrors,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const columnDefs: ColDef[] = useMemo(
    () => getTableContainerInYardColumns(),
    []
  );

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const buildPayloadFromRow = (rowData: any) => {
    return {
      cntrDetailId: Number(rowData.cntrDetailId ?? rowData.id ?? 0),
      soCongVan: rowData.soCongVan ?? rowData.soCV ?? "",
      soCongVanNoiBo: rowData.soCongVanNoiBo ?? rowData.soCongVanNoiBo ?? "",
      isXuatNeo: Boolean(rowData.isXuatNeo ?? rowData.xuatNeo ?? false),
      hasComparedSaLan: Boolean(rowData.hasComparedSaLan ?? rowData.hasComparedSaLan ?? false),
      terminalCD: rowData.terminalCD ?? rowData.terminal ?? "",
      transistCD: rowData.transistCD ?? rowData.transitCD ?? rowData.transist ?? "",
    };
  };
  const onSave = useCallback(async () => {
    try {
      // so sánh 2 object bằng stringify sau khi loại bỏ các trường trạng thái không quan trọng
      const stripMeta = (r: any) => {
        if (!r) return r;
        const {
          ...rest
        } = r;
        return rest;
      };

      // Lấy current rows từ state rowData
      const currentRows = rowData ?? [];

      // Lấy original từ ref
      const originalRows = originalDataRef.current ?? [];

      // build a map original by id (cntrDetailId hoặc id)
      const origMap = new Map<string, any>();
      originalRows.forEach((o: any) => {
        const key = String(o.cntrDetailId ?? o.id ?? "");
        origMap.set(key, stripMeta(o));
      });

      // tìm các row đã thay đổi: so sánh stripped current vs stripped original
      const rowsToSave: any[] = [];
      currentRows.forEach((cur) => {
        const key = String(cur.cntrDetailId ?? cur.id ?? "");
        const orig = origMap.get(key);
        const strippedCur = stripMeta(cur);

        // nếu không có bản gốc => coi là mới/đã sửa (nếu muốn ignore new rows, thêm logic)
        const isDifferent =
          !orig || JSON.stringify(orig) !== JSON.stringify(strippedCur);

        if (isDifferent) {
          rowsToSave.push(cur);
        }
      });

      // Nếu không có dòng nào thay đổi => return (không show message theo yêu cầu)
      if (!rowsToSave || rowsToSave.length === 0) {
        return;
      }

      // Build payload theo spec cho mỗi dòng đã thay đổi
      const payload = rowsToSave.map((r: any) => buildPayloadFromRow(r));

      // Gọi API update
      const erro = await updateContainerYard(payload);

      // xử lý response giống như trước: nếu không lỗi => success + refresh
      if (!erro?.data || erro.data.length <= 0) {
        showSuccess(mes("success.updateInfor"));
        fetchData(shipData?.shipKey, form?.localSize, form?.cargoType);
        return;
      }

      // nếu có lỗi: cập nhật rowData để hiển thị errorMessages theo response
      const updateErrorCount = erro.data.length;
      setRowData((prevRowData) =>
        prevRowData.map((row) => {
          const errorItem = erro.data.find(
            (errItem: any) =>
              String(errItem.id) === String(row.cntrDetailId) ||
              String(errItem.id) === String(row.id)
          );

          return errorItem
            ? {
              ...row,
              isError: true,
              isSaved: false,
              errorMessages: errorItem.message ?? errorItem.messages ?? errorItem,
            }
            : {
              ...row,
              isError: false,
              isSaved: true,
              errorMessages: [],
            };
        })
      );

      showWarning(mes("error.updateInfor", { error: updateErrorCount }));
    } catch (error: any) {
      showError(
        mes("error.updateInfor", {
          error: error?.response?.data?.message ?? error?.message ?? error,
        })
      );
    }
  }, [mes, form, shipData, fetchData, rowData]);

  return (
    <div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onSelectionChanged={onSelectionChanged}
        maxRowsVisible={15}
        columnFlex={0}
        gridRef={gridRef}
        showSearch={true}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          hideDelete: true,
          hideDivider: true,
          onSave: onSave,
          rowSelected,
        }}
      />
    </div>
  );
}

export default ContainerList;
