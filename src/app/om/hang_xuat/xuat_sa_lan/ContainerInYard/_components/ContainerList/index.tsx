/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { getContainerYard, updateContainerYard } from "@/services/om/api";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { notification } from "antd";
import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useSelector } from "react-redux";
import { getTableContainerInYardColumns } from "./columnTable";
import { ContainerInYardRef, ContainerListProps } from "./prop";

const ContainerList = forwardRef<ContainerInYardRef, ContainerListProps>(
  (props, ref) => {
    const { shipData, form, setFullData } = props;
    const gridRef = useRef<AgGridReact>(null);
    const [rowData, setRowData] = useState<any[]>([]);
    const mes = useTranslations("HandleNotion");
    const [rowSelected, setRowSelected] = useState<number>(0);
    const originalDataRef = useRef<any[]>([]);
    const t = useTranslations("ContainerShippingList");
    const fetchData = useCallback(
      async (shipKey: string, formParam?: any) => {
        if (!shipKey) {
          setRowData([]);
          setFullData({});
          showWarning(mes("pleaseSelectShip"));
          return;
        }
        try {
          const searchFilter: any = [];
          const param = {
            ...(formParam?.localSize ? { contSize: formParam.localSize } : {}),
            ...(formParam?.cargoType ? { cargoType: formParam.cargoType } : {}),
            ...(formParam?.blockList ? { blockList: formParam.blockList } : {}),
            ...(formParam?.areaList ? { areaList: formParam.areaList } : {}),
            ...(formParam?.cntrNoFilter
              ? { cntrNoFilter: formParam.cntrNoFilter }
              : {}),
            ...(formParam?.cjModeCD ? { cjModeCD: formParam.cjModeCD } : {}),
            ...(formParam?.oprCD ? { oprCD: formParam.oprCD } : {}),
            ...(formParam?.bargeCD ? { bargeCD: formParam.bargeCD } : {}),
            ...(formParam?.isLocal ? { isLocal: formParam.isLocal } : {}),
            ...(formParam?.cTLHQ ? { cTLHQ: formParam.cTLHQ } : {}),
            ...(formParam?.cmStatus ? { cmStatus: formParam.cmStatus } : {}),
            ...(formParam?.soCongVan ? { soCongVan: formParam.soCongVan } : {}),
            ...(formParam?.isTruckBarge
              ? { isTruckBarge: formParam.isTruckBarge }
              : {}),
          };
          const res = await getContainerYard(searchFilter, shipKey, param);
          const data = res.data?.data?.data || [];
          setRowData(
            data.map((d: any) => ({ ...d, terminalCD: shipData?.terminalCD }))
          );
          setFullData(res.data?.sumCont || {});
          originalDataRef.current = data.map((d: any) => ({ ...d }));

          if (data.length === 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        } catch (error: any) {
          showError(error.message);
        }
      },
      [mes, setFullData, shipData?.terminalCD]
    );

    // expose fetchData to parent via ref
    useImperativeHandle(ref, () => ({
      onQuery(shipKey, form) {
        fetchData(shipKey || "", form);
      },
    }));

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
      () => getTableContainerInYardColumns(t),
      [t]
    );

    const handleCellValueChanged = useCallback((params: any) => {
      const updated = params.data;
      setRowData((prev) =>
        prev.map((r) => {
          const id = String(r.cntrDetailId ?? r.id ?? "");
          const updId = String(updated.cntrDetailId ?? updated.id ?? "");
          return id === updId ? updated : r;
        })
      );
    }, []);

    const onSelectionChanged = useCallback(() => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);

    // --- helper: lấy object chỉ gồm các field được phép cập nhật (dùng để so sánh & payload)
    const pickAllowedFields = (row: any, terminalValue?: string) => {
      const idRaw = row?.cntrDetailId ?? row?.id ?? undefined;
      const idVal =
        typeof idRaw === "number"
          ? idRaw
          : idRaw != null
          ? Number(idRaw)
          : undefined;

      return {
        // luôn là number
        cntrDetailId: idVal,
        soCongVan: row?.soCongVan ?? null,
        soCongVanNoiBo: row?.soCongVanNoiBo ?? null,
        isXuatNeo: typeof row?.isXuatNeo !== "undefined" ? row.isXuatNeo : null,
        hasComparedSaLan:
          typeof row?.hasComparedSaLan !== "undefined"
            ? row.hasComparedSaLan
            : null,
        terminalCD:
          typeof terminalValue !== "undefined"
            ? terminalValue
            : row?.terminalCD ?? row?.terminal ?? null,
        transistCD: row?.transistCD ?? null,
      };
    };

    const onSave = useCallback(async () => {
      // 0) commit tất cả edit đang mở để đảm bảo node.data đã cập nhật
      try {
        gridRef.current?.api?.stopEditing();
      } catch (err) {
        // không fatal
        // eslint-disable-next-line no-console
        console.warn("stopEditing error:", err);
      }

      // 1) Lấy tất cả rows hiện tại từ grid (sau khi stopEditing)
      const currentRows: any[] = [];
      gridRef.current?.api.forEachNode((node) => {
        if (node.data) currentRows.push(node.data);
      });

      // 2) Lấy original để so sánh
      const originalRows = originalDataRef.current ?? [];

      // 3) Map original (pick allowed fields) - dùng để so sánh diff (KHÔNG resolve terminal từ form)
      const origMap = new Map<string, any>();
      originalRows.forEach((o: any) => {
        const key = String(o.cntrDetailId ?? o.id ?? "");
        origMap.set(key, pickAllowedFields(o));
      });

      // 4) Tìm rows thực sự thay đổi — so sánh chỉ dựa trên giá trị trên row hiện tại
      const rowsToSave: any[] = [];
      for (const cur of currentRows) {
        const key = String(cur.cntrDetailId ?? cur.id ?? "");
        const origPicked = origMap.get(key);
        const curPickedForDiff = pickAllowedFields(cur);
        const isDifferent =
          !origPicked ||
          JSON.stringify(origPicked) !== JSON.stringify(curPickedForDiff);
        if (isDifferent) rowsToSave.push(cur);
      }

      // 5) Nếu không có rows thay đổi -> thoát
      if (!rowsToSave || rowsToSave.length === 0) return;

      // 6) Terminal từ Filter (Filter gửi xuống parent via prop 'form')
      const terminalFromFilter = form?.terminalCD ?? undefined;

      // 7) Build payload chỉ cho rowsToSave, áp rule terminal: nếu row không có dateOut -> lấy từ form (nếu cần)
      const rowsPayloadReady: any[] = [];
      for (const row of rowsToSave) {
        const hasDateOut =
          !!row?.dateOut ||
          !!row?.date_out ||
          !!row?.dateOutAt ||
          !!row?.date_out_at ||
          !!row?.dateOutTime;

        const terminalFromRow = row?.terminalCD ?? row?.terminal ?? null;
        const terminalResolved = hasDateOut
          ? terminalFromRow
          : terminalFromFilter ?? terminalFromRow ?? null;

        // Nếu row không có dateOut và terminal vẫn trống -> báo lỗi và abort
        if (
          !hasDateOut &&
          (!terminalResolved || String(terminalResolved).trim() === "")
        ) {
          notification.error({
            message: "Lỗi",
            description:
              "Vui lòng cung cấp Cảng giao nhận (terminalCD) trong filter cho các hàng chưa có dateOut trước khi lưu.",
            duration: 4,
          });
          return;
        }

        // build payload item (lưu các field cho backend) -- đảm bảo cntrDetailId là number
        const picked = pickAllowedFields(row, terminalResolved);
        rowsPayloadReady.push({
          ...picked,
        });
      }

      // 8) Gọi API
      try {
        const erro = await updateContainerYard(rowsPayloadReady);

        if (!erro?.data || erro.data.length <= 0) {
          showSuccess(mes("success.updateInfor"));
          // refresh data sau khi update thành công
          fetchData(shipData?.shipKey, form);
          return;
        }

        // xử lý lỗi: gán messages cho hàng tương ứng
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
                  message: errorItem.message ?? errorItem.messages ?? errorItem,
                }
              : {
                  ...row,
                  isError: false,
                  isSaved: true,
                  message: [],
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
    }, [mes, form, shipData, fetchData]);

    return (
      <div>
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          onSelectionChanged={onSelectionChanged}
          onCellValueChanged={handleCellValueChanged}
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
);

ContainerList.displayName = "ContainerList";

export default ContainerList;
