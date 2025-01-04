/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoUpdateVesselService, dtoVesselService } from "@/model/berth/ke_hoach/vesselService";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { getService, getSolution, updateService } from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import { getModeTable } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { dtoNoticeVesselServiceDtl } from "@/model/ca/noticeVesselServiceDtl/noticeVesselServiceDtl";
import { addNoticeVesselServiceDtl } from "@/services/ca/api";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { ChangedValue } from "@/model/dtoUpdate";

function TrainService() {
  const t = useTranslations("TrainService");
  const mes = useTranslations("HandleNotion");
  const [noticeVesselServiceCD, setNoticeVesselServiceCD] = useState("");
  const [dichVuTauID, setDichVuTauID] = useState("");
  const [serviceForm] = Form.useForm();
  const [shipInforForm] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [ship, setShip] = useState<dtoVesselService>();
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [rowData, setRowData] = useState<any[]>([]);
  // const [editedRows, setEditedRows] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [selectedSolution, setSelectedSolution] = useState("");
  // const [selectedShip, setSelectedShip] = useState<dtoVesselSchedule>();
  // const [validationErrors, setValidationErrors] = useState<string[]>([]);
  // const [rowStatus, setRowStatus] = useState<
  //   Map<string, { isSaved: boolean; isError: boolean }>
  // >(new Map());
  const [editedRows, setEditedRows] = useState<dtoNoticeVesselServiceDtl[]>([]); // Track các dòng đã được chỉnh sửa
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowSelected, setRowSelected] = useState<number>(0);
  // const [RCBCheckbox, setRCBCheckbox] = useState(false);

  const fetchAllOptions = useCallback(async () => {
    try {
      const solu = await getModeTable();
      const solus = solu.data.data.map((item: any) => item.cjModeName);
      const enhancedPod = ["", ...solus];
      setMethodOptions(enhancedPod);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchOptions = useCallback(
    async (selectedValue: string) => {
      try {
        const searchFilter: any = [];
        if (selectedValue)
          searchFilter.push({
            key: "cjModeName",
            type: FilterOperationType.IContains,
            value: selectedValue,
          });
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    [selectedValue]
  );

  useEffect(() => {
    fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  const fetchDataCus = useCallback(
    async (shipKey?: string, cjModeCD?: string) => {
      // if (!shipKey) {
      //   toast.warning(mes("warning.selectShipFirst"), { toastId: "selectShipFirst" });
      //   return;
      // }
      try {
        const searchFilter: any = [{ key: "shipKey", type: "ilike", value: shipKey }];
        if (cjModeCD) {
          searchFilter.push({
            key: "cjModeName",
            type: FilterOperationType.IContains,
            value: cjModeCD,
          });
          setSelectedSolution(cjModeCD);
        }
        const res = await getService(shipKey);
        if (res.data) {
          const data = res.data;
          if (!Array.isArray(data)) {
            const formattedShip = {
              id: data?.id,
              noticeVesselServiceCD: data?.noticeVesselServiceCD,
              shipKey: data?.shipKey,
              nationCD: data?.nationCD,
              tName: data?.tName,
              agency: data?.agency || "",
              eta: data?.eta || "",
              nLoa: data?.nLoa || "",
              nGrt: data?.nGrt || "",
              nDwt: data?.nDwt || "",
              atwd: data?.atwd || "",
              atwl: data?.atwl || "",
              atcd: data?.atcd || "",
              atcl: data?.atcl || "",
            };
            setShip(formattedShip);
            setNoticeVesselServiceCD(formattedShip.noticeVesselServiceCD);
            setDichVuTauID(formattedShip.id);
            const resSolution = await getSolution(formattedShip.noticeVesselServiceCD);
            setRowData(resSolution.data.data);
          } else {
            toast.error(mes("error.undefineCtn"));
          }
        } else {
          toast.error(mes("error.serverInfor"));
        }
        console.log(noticeVesselServiceCD);


        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching customer data");
      }
    },
    [mes]
  );

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { id } = event.data; // Lấy id của dòng
      const fieldName: string = event.colDef.field || ""; // Tên trường
      const newValue = event.newValue; // Giá trị mới

      // Kiểm tra giá trị mới dựa trên cột
      if (fieldName === "cjModeName") {
        const isValidOption = methodOptions.includes(newValue);
        if (!isValidOption) {
          toast.warning("Invalid solution. Please select a valid option.");
          // Khôi phục giá trị cũ nếu không hợp lệ
          setRowData((prev) =>
            prev.map((row) =>
              row.id === id ? { ...row, cjModeName: event.oldValue } : row
            )
          );
          return;
        }

        const isDuplicate = rowData.some(
          (row) => row.cjModeName === newValue && row.id !== id
        );
        if (isDuplicate) {
          toast.warning("Solution is duplicated. Please choose a unique one.");
          // Khôi phục giá trị cũ nếu trùng lặp
          setRowData((prev) =>
            prev.map((row) =>
              row.id === id ? { ...row, cjModeName: event.oldValue } : row
            )
          );
          return;
        }
      }

      if (fieldName === "cjModeSL") {
        if (isNaN(newValue) || newValue < 0) {
          toast.warning("Quantity must be a valid positive number.");
          // Khôi phục giá trị cũ nếu không hợp lệ
          setRowData((prev) =>
            prev.map((row) =>
              row.id === id ? { ...row, cjModeSL: event.oldValue } : row
            )
          );
          return;
        }
      }

      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id || newValue === null || newValue === "") {
          return prevChangedValues;
        }
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );

        if (existingItemIndex !== -1) {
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
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });

      // Cập nhật mảng editedRows
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.cjModeCD !== event.data.id);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });

      // Cập nhật dữ liệu trên rowData
      setRowData((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, [fieldName]: newValue } : row
        )
      );
    },
    [methodOptions, rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("solution"),
        field: "cjModeName",
        sortable: true,
        editable: (params: any) => !params.data.id,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
          onValueChange: (newValue: string) => {
            setSelectedValue(newValue);
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        filter: true,
      },
      {
        headerName: t("quantity"),
        field: "cjModeSL",
        sortable: true,
        editable: true,
        filter: true,
      },
    ],
    [
      t,
      methodOptions,
    ]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    serviceForm.setFieldsValue({ shipKey: selectedShip.shipKey });
    shipInforForm.setFieldsValue(selectedShip); // Đồng bộ cả form shipInforForm
  };

  // const handleSelectSolution = (selectedSolution: dtoNoticeVesselServiceDtl) => {
  //   serviceForm.setFieldsValue({ shipKey: selectedSolution.shipKey });
  //   setSelectedSolution(selectedSolution);
  //   };

  const [createdAtCheck, setDateChecks] = useState({
    createdAt: false,
  });

  const handleDateChange = (key: keyof typeof createdAtCheck) => {
    if (key === "createdAt") {
      const allSelected = !createdAtCheck.createdAt;
      setDateChecks({
        createdAt: allSelected,
      });
    }
  };

  const handleQuery = () => {
    // Lấy giá trị cntrNo từ form
    const shipKey = serviceForm.getFieldValue("shipKey");

    if (shipKey) {
      // Gọi API hoặc logic xử lý với giá trị shipKey
      fetchDataCus(shipKey, noticeVesselServiceCD);
      console.log(shipInforForm);

    } else {
      toast.error("Please enter container number");
    }
  };

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: any[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          noticeVesselServiceCD: noticeVesselServiceCD,
          cjModeName: "",
          cjModeSL: 0,
          cjModeCD: selectedSolution,
          isNew: true, // Đánh dấu là dòng mới
        });
      }
      setRowData((prev) => [...newRows, ...prev]); // Thêm dòng mới vào dữ liệu hiện tại
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, noticeVesselServiceCD, mes, selectedSolution]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  useEffect(() => {
    if (ship && shipInforForm) {
      shipInforForm.setFieldsValue(ship); // Đồng bộ dữ liệu từ `ship` vào form
      console.log("Ship info updated in form:", ship); // Debug thông tin ship
    }
  }, [ship, shipInforForm]);

  const onSave = useCallback(async () => {
    const newRows = rowData.filter((row) => row.isNew); // Lấy các dòng mới
    const updatedRows = rowData.filter((row) =>
      editedRows.some((editedRow) => editedRow.noticeVesselServiceCD === row.id)
    ); // Lấy các dòng đã chỉnh sửa

    const roiCauRaPhao = serviceForm.getFieldValue("roiCauRaPhao"); // Lấy giá trị checkbox roiCauRaPhao
    const fromDate = serviceForm.getFieldValue("fromDate"); // Lấy giá trị từ ngày
    const toDate = serviceForm.getFieldValue("toDate"); // Lấy giá trị đến ngày
    const note = serviceForm.getFieldValue("note"); // Lấy ghi chú

    try {
      // Xử lý thêm mới (POST)
      if (newRows.length > 0) {
        await Promise.all(
          newRows.map(async (row) => {
            const filteredRow = { ...row }; // Tạo bản sao
            delete filteredRow.isNew; // Xóa thuộc tính isNew
            await addNoticeVesselServiceDtl(filteredRow); // API thêm mới
          })
        );
        toast.success(mes("success.addedRows", { count: newRows.length }));
      }

      // Xử lý cập nhật (PUT)
      if (updatedRows.length > 0) {
        await Promise.all(
          updatedRows.map(async (row) => {
            const updatedData = changedValues.find((val) => val.id === row.id);
            if (updatedData) {
              const dataToUpdate: dtoUpdateVesselService = {
                shipKey: serviceForm.getFieldValue("shipKey") || "", // Cung cấp shipKey nếu không có trong updatedData
                note,
                roiCauRaPhao,
                fromDate: fromDate ? new Date(fromDate) : undefined, // Đảm bảo từ ngày là đối tượng Date
                toDate: toDate ? new Date(toDate) : undefined, // Đảm bảo đến ngày là đối tượng Date
              };

              await updateService(row.id, dataToUpdate); // Cập nhật dịch vụ
            }
          })
        );
        toast.success(mes("success.updatedRows", { count: updatedRows.length }));
      }

      // Gửi yêu cầu cập nhật với các giá trị từ form
      const updateData: dtoUpdateVesselService = {
        shipKey: serviceForm.getFieldValue("shipKey"), // Lấy shipKey từ form
        note,
        roiCauRaPhao,
        fromDate: fromDate ? new Date(fromDate) : undefined, // Đảm bảo từ ngày là đối tượng Date
        toDate: toDate ? new Date(toDate) : undefined, // Đảm bảo đến ngày là đối tượng Date
      };

      // Giả sử bạn có API cập nhật thông tin này
      await updateService(dichVuTauID, updateData); // API để cập nhật thông tin

      // Hiển thị thông báo thành công
      if (roiCauRaPhao && fromDate && toDate) {
        toast.success(`Đã đăng ký rời tàu ra phao từ ngày ${fromDate} tới ${toDate}`);
      }

      // Làm mới dữ liệu sau khi lưu
      setRowData((prevRowData) =>
        prevRowData.map((row) => ({
          ...row,
          isNew: false, // Xóa trạng thái isNew sau khi lưu
        }))
      );
      fetchDataCus(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(mes("error.saveChanges", { error: error.message }));
    }
  }, [rowData, mes, fetchDataCus, changedValues, editedRows, serviceForm]);


  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="trainService-area">
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <Form
        form={serviceForm}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
        initialValues={{ shipKey: "" }}
      >
        <LayoutContent
          layoutType={2}
          content1={
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  // gap: 12,
                  paddingBottom: 12,
                }}
                className=""
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                  <Col span={8}>
                    <Form.Item name="shipKey" style={{ width: "100%" }}>
                      <InputShip onSelectShip={(selectedShip: dtoVesselSchedule) => {
                        handleSelectShip(selectedShip);
                        serviceForm.setFieldsValue({ shipKey: selectedShip.shipKey }); // Đảm bảo form nhận giá trị
                      }} />
                    </Form.Item>
                  </Col>
                  <Col span={3}>
                    <Button
                      className="btn-query"
                      htmlType="submit"
                      style={{
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%"
                      }}
                      onClick={handleQuery}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Col>
                </div>
                <div style={{ width: "100%", marginBottom: "12px" }}>
                  <h4>{t("services")}</h4>
                </div>

                <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    <div style={{ width: "30%" }}>
                      <Form.Item name="solution">
                        <CSolutionSelect
                          style={{ width: "100%", height: "36px" }}
                          label={t("solution")} />
                      </Form.Item>
                    </div>
                    <div style={{ width: "26%", alignContent: "center" }}>
                      <Form.Item name="roiCauRaPhao">
                        <CcheckBox
                          checked={createdAtCheck.createdAt}
                          onChange={() => handleDateChange("createdAt")}
                        >
                          {t("unberthToBuoy")}
                        </CcheckBox>
                      </Form.Item>
                    </div>
                    <div style={{ width: "44%" }}>
                      <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                        <CRangePicker
                          placeholder={[t("fromDate"), t("toDate")]}
                          className="input-field"
                          disabled={!createdAtCheck.createdAt} // Disable nếu không check
                          onChange={(dates) => {
                            if (dates && dates[0] && dates[1]) {
                              // Lấy giá trị fromDate và toDate dưới dạng ISO string
                              const fromDate = dates[0].toISOString();
                              const toDate = dates[1].toISOString();
                              // Cập nhật lại giá trị form với ngày đã chuyển đổi
                              serviceForm.setFieldsValue({
                                fromDate,
                                toDate,
                              });
                            }
                          }}
                        />
                      </Form.Item>
                    </div>
                  </div>
                  <div>
                    <ActionButtons
                      onAdd={addRow}
                      onDelete={() => console.log("Delete")}
                      onSave={onSave}
                      rowSelected={rowSelected}
                    />
                  </div>
                </div>

                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  onCellValueChanged={onCellValueChanged}
                  onSelectionChanged={onSelectionChanged}
                  maxRowsVisible={10}
                  columnFlex={1}
                  gridRef={gridRef}
                />

                <Form.Item name="note">
                  <CTextAreaLabel
                    label={t("notes")}
                    // defaultValue="Initial value"
                    rows={4}
                    onChange={(e) => console.log(e.target.value)}
                  />
                </Form.Item>
              </div>
            </>
          }
          content2={
            <>
              <Form
                form={shipInforForm}
                name="validateOnly"
                layout="vertical"
                className="antd-form"
                initialValues={{}}
              >
                {(ship ? [ship] : [{}]).slice(0, 1).map((item, index) => (
                  <>
                    <Row gutter={[12, 24]} key={index}>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <h4>{t("shipInfo")}</h4>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nationCD">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("nation")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("departurePort")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="tName">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("destinationPort")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="agency">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("shipAgent")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="eta">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("ETAp/s")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nLoa">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("LOA")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nGrt">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("GRT")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} style={{ fontWeight: 600 }}>
                        <Form.Item name="nDwt">
                          <CInputLabel
                            style={{ width: "100%", height: 36 }}
                            label={t("DWT")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atwd">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TImport")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atwl">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TExport")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atcd">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TImportLoad")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12} style={{ fontWeight: 600 }}>
                        <Form.Item name="atcl">
                          <CdatePicker
                            format="YYYY-MM-DD HH:mm:ss"
                            style={{ width: "100%", height: 36 }}
                            label={t("D&TExportLoad")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </>
                ))}
              </Form>
            </>
          }
        />
      </Form>
    </div>
  );
}

export default TrainService;
