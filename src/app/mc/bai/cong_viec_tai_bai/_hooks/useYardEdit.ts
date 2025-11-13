/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef, useEffect } from "react";
import { FormInstance } from "antd";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { updateYardJob } from "@/services/mc/api";
import { OriginalLocation, YardEditFormValues } from "../types";

export const useYardEdit = (
  gridRef: React.RefObject<any>,
  filterModalForm: FormInstance<YardEditFormValues>,
  mes: any,
  t: any,
  fetchData: (
    cntrNo?: string,
    cYardJob?: string,
    options?: { suppressToast?: boolean }
  ) => Promise<void>,
  form: FormInstance
) => {
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const [applyToAll, setApplyToAll] = useState(false);
  const [blockSelect, setBlockSelect] = useState("");
  const [yardJobID, setYardJobID] = useState("");
  const [selectedSztp, setSelectedSztp] = useState("");
  const [areaChanged, setAreaChanged] = useState(false);

  const originalLocationRef = useRef<OriginalLocation | null>(null);

  const handleYardEdit = useCallback(() => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    if (selectedRows && selectedRows.length > 0) {
      setIsYardEditModalVisible(true);
    } else {
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [gridRef, mes]);

  const handleCheckboxChange = useCallback((e: any) => {
    setApplyToAll(e.target.checked);
  }, []);

  const handleLocationFieldChange = useCallback(() => {
    filterModalForm.setFieldsValue({ cArea: undefined });
    originalLocationRef.current = null;
    setAreaChanged(false);
  }, [filterModalForm]);

  const handleBlockChange = useCallback(
    (value: string) => {
      setBlockSelect(value);
      filterModalForm.setFieldsValue({
        cBay: undefined,
        cRow: undefined,
        cTier: undefined,
      });
      handleLocationFieldChange();
    },
    [handleLocationFieldChange, filterModalForm]
  );

  const handleAreaChange = useCallback(
    (value?: string) => {
      const currentBlock = filterModalForm.getFieldValue("cBlock");
      const currentBay = filterModalForm.getFieldValue("cBay");
      const currentRow = filterModalForm.getFieldValue("cRow");
      const currentTier = filterModalForm.getFieldValue("cTier");

      if (value) {
        if (!originalLocationRef.current) {
          originalLocationRef.current = {
            cBlock: currentBlock ?? null,
            cBay: currentBay ?? null,
            cRow: currentRow ?? null,
            cTier: currentTier ?? null,
          };
        }

        if (currentBlock || currentBay || currentRow || currentTier) {
          filterModalForm.setFieldsValue({
            cBlock: undefined,
            cBay: undefined,
            cRow: undefined,
            cTier: undefined,
          });
          setBlockSelect("");
          setAreaChanged(true);
        }
      } else {
        if (areaChanged && originalLocationRef.current) {
          filterModalForm.setFieldsValue({
            cBlock: originalLocationRef.current.cBlock ?? undefined,
            cBay: originalLocationRef.current.cBay ?? undefined,
            cRow: originalLocationRef.current.cRow ?? undefined,
            cTier: originalLocationRef.current.cTier ?? undefined,
          });
          setBlockSelect(originalLocationRef.current.cBlock ?? "");
        }
        originalLocationRef.current = null;
        setAreaChanged(false);
      }
    },
    [filterModalForm, areaChanged]
  );

  const handleSave = useCallback(async () => {
    try {
      const formData = filterModalForm.getFieldsValue();
      if (
        (!formData.cBlock ||
          !formData.cBay ||
          !formData.cRow ||
          !formData.cTier) &&
        !formData.cArea
      ) {
        showError(t("pleaseEnterLocation"));
        return;
      }
      if (yardJobID) {
        const payload: any = {
          cBlock: formData.cArea ? null : formData.cBlock ?? null,
          cBay: formData.cArea ? null : formData.cBay ?? null,
          cRow: formData.cArea ? null : formData.cRow ?? null,
          cTier: formData.cArea ? null : formData.cTier ?? null,
          cArea: formData.cArea ?? null,
          ctractor: formData.ctractor,
          equPre: formData.equPre,
        };

        await updateYardJob(yardJobID, payload);
        showSuccess(mes("success.updateInfor"));
        originalLocationRef.current = null;
        setAreaChanged(false);
        setIsYardEditModalVisible(false);
        const values = form.getFieldsValue();
        await fetchData(values.cntrNo, values.cYardJob, {
          suppressToast: true,
        });
      } else {
        showError(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      showError(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  }, [filterModalForm, yardJobID, t, mes, fetchData, form]);

  const handleModalCancel = useCallback(() => {
    if (areaChanged && originalLocationRef.current) {
      filterModalForm.setFieldsValue({
        cBlock: originalLocationRef.current.cBlock ?? undefined,
        cBay: originalLocationRef.current.cBay ?? undefined,
        cRow: originalLocationRef.current.cRow ?? undefined,
        cTier: originalLocationRef.current.cTier ?? undefined,
        cArea: undefined,
      });
      setBlockSelect(originalLocationRef.current.cBlock ?? "");
    }
    originalLocationRef.current = null;
    setAreaChanged(false);
    setIsYardEditModalVisible(false);
  }, [areaChanged, filterModalForm]);

  useEffect(() => {
    if (isYardEditModalVisible) {
      const selectedRows = gridRef.current?.api.getSelectedRows();
      if (selectedRows && selectedRows.length > 0) {
        const rowData = selectedRows[0];
        const sztp =
          rowData.isoSztp ||
          rowData.cntrDetail?.localSztp ||
          rowData.cntrDetail?.isoSztp ||
          "";
        setSelectedSztp(sztp);
        setBlockSelect(rowData.cBlock || "");
        setYardJobID(rowData.id);

        filterModalForm.setFieldsValue({
          cBlock: rowData.cBlock,
          cBay: rowData.cBay,
          cRow: rowData.cRow,
          cTier: rowData.cTier,
          cArea: rowData.cArea,
          ctractor: rowData.ctractor,
          equPre: rowData.equPre,
        });

        originalLocationRef.current = {
          cBlock: rowData.cBlock ?? null,
          cBay: rowData.cBay ?? null,
          cRow: rowData.cRow ?? null,
          cTier: rowData.cTier ?? null,
        };
        setAreaChanged(false);
      } else {
        originalLocationRef.current = null;
        setAreaChanged(false);
      }
    }
  }, [isYardEditModalVisible, filterModalForm, gridRef]);

  return {
    isYardEditModalVisible,
    applyToAll,
    blockSelect,
    selectedSztp,
    handleYardEdit,
    handleCheckboxChange,
    handleBlockChange,
    handleLocationFieldChange,
    handleAreaChange,
    handleSave,
    handleModalCancel,
  };
};
