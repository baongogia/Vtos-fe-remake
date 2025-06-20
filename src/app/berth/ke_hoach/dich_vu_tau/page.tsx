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
import { dtoVesselService } from "@/model/berth/ke_hoach/vesselService";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  deleteService,
  getService,
  getSolution,
  updateService,
} from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import { getModeTable } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
// import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { addNoticeVesselServiceDtl } from "@/services/ca/api";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import moment from "moment";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { getItemId } from "@/utils/client/validationHelpers";
import { ChangedValue } from "@/model/dtoUpdate";

function TrainService() {
  const t = useTranslations("TrainService");
  const mes = useTranslations("HandleNotion");
  const [noticeVesselServiceCD, setNoticeVesselServiceCD] = useState("");
  const [shipKey, setShipKey] = useState("");
  const [dichvutauCD, setDichvutauCD] = useState("");
  const [serviceForm] = Form.useForm();
  const [shipInforForm] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [ship, setShip] = useState<dtoVesselService>();
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  // const [selectedValue, setSelectedValue] = useState<string>("");
  const [rowData, setRowData] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [selectedSolution, setSelectedSolution] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [editedRows, setEditedRows] = useState<dtoVesselService[]>([]);
  console.log(" TrainService ~ editedRows:", editedRows);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  console.log(" TrainService ~ changedValues:", changedValues);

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

  // const fetchOptions = useCallback(
  //   async (selectedValue: string) => {
  //     try {
  //       const searchFilter: any = [];
  //       if (selectedValue)
  //         searchFilter.push({
  //           key: "cjModeName",
  //           type: FilterOperationType.IContains,
  //           value: selectedValue,
  //         });
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   },
  //   [selectedValue]
  // );

  // useEffect(() => {
  //   fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  // }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  const fetchDataCus = useCallback(
    async (shipKey?: string, cjModeCD?: string) => {
      try {
        const searchFilter: any = [
          { key: "shipKey", type: "ilike", value: shipKey },
        ];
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
            setShipKey(formattedShip.shipKey);
            setDichvutauCD(formattedShip.id);
            const resSolution = await getSolution(
              formattedShip.noticeVesselServiceCD
            );
            setRowData(resSolution.data.data);
          } else {
            toast.error(mes("error.undefineCtn"));
          }
        } else {
          toast.error(mes("error.serverInfor"));
        }
        console.log("noticeVesselServiceCD" + noticeVesselServiceCD);
        console.log("shipKey" + shipKey);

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
      const { newValue } = event;
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field;

      if (fieldName === "cjModeName") {
        const isValidOption = methodOptions.includes(newValue);
        if (!isValidOption) {
          toast.warning("Invalid solution. Please select a valid option.");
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
          setRowData((prev) =>
            prev.map((row) =>
              row.id === id ? { ...row, cjModeSL: event.oldValue } : row
            )
          );
          return;
        }
      }

      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );
        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...event.data,
              [fieldName]: newValue,
            },
            id: id,
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { ...event.data, [fieldName]: newValue } },
          ];
        }
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [rowData, methodOptions]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("solution"),
        field: "cjModeName",
        sortable: true,
        editable: (params: any) => !params.data.id,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
          onValueChange: (newValue: string, params: any) => {
            params.node.setDataValue("cjModeName", newValue); // cập nhật đúng hàng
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
    [t, methodOptions]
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

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteService(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  useEffect(() => {
    if (ship && shipInforForm) {
      shipInforForm.setFieldsValue(ship); // Đồng bộ dữ liệu từ `ship` vào form
      console.log("Ship info updated in form:", ship); // Debug thông tin ship
    }
  }, [ship, shipInforForm]);

  const onSave = useCallback(async () => {
    const newRows = rowData.filter((row) => row.isNew); // Lấy các dòng mới
    const formValues = serviceForm.getFieldsValue();
    const { roiCauRaPhao, filterDateRange } = formValues;

    // Chuyển đổi từ filterDateRange thành định dạng Date nếu có
    let fromDate = undefined;
    let toDate = undefined;
    if (filterDateRange && filterDateRange[0] && filterDateRange[1]) {
      fromDate = filterDateRange[0].toISOString();
      toDate = filterDateRange[1].toISOString();
    }
    const roiCauRaPhaoBoolean = !!roiCauRaPhao;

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

      // Xử lý lưu (PUT)
      const formData = serviceForm.getFieldsValue();
      // await updateService(dichvutauCD, dto); // Lấy id của dòng đầu tiên để update (hoặc có thể xử lý riêng nếu cần)

      await updateService(dichvutauCD, {
        ...formData,
        shipKey: shipKey,
        roiCauRaPhao: roiCauRaPhaoBoolean,
        note: formData.note,
        fromDate: formData.fromDate,
        toDate: formData.toDate,
      });

      // Định dạng ngày
      const formattedFromDate = moment(fromDate).format("DD/MM/YYYY"); // Định dạng thành DD/MM/YYYY
      const formattedToDate = moment(toDate).format("DD/MM/YYYY"); // Định dạng thành DD/MM/YYYY

      // Hiển thị thông báo thành công
      if (roiCauRaPhaoBoolean && fromDate && toDate) {
        toast.success(
          `Đã đăng ký rời tàu ra phao từ ngày ${formattedFromDate} tới ${formattedToDate}`
        );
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
  }, [rowData, mes, fetchDataCus, serviceForm, dichvutauCD]);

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
          title="newRowsCount"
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
                  paddingBottom: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                  }}
                >
                  <Col span={8}>
                    <Form.Item name="shipKey" style={{ width: "100%" }}>
                      <InputShip
                        onSelectShip={(selectedShip: dtoVesselSchedule) => {
                          handleSelectShip(selectedShip);
                          // serviceForm.setFieldsValue({ shipKey: selectedShip.shipKey }); // Đảm bảo form nhận giá trị
                        }}
                      />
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
                        width: "100%",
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

                <div className="cont1">
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                    }}
                  >
                    {/* <div style={{ width: "30%" }}>
                      <Form.Item name="solution">
                        <CSolutionSelect
                          style={{ width: "100%", height: "36px" }}
                          label={t("solution")} />
                      </Form.Item>
                    </div> */}
                    <div style={{ width: "28%", alignContent: "center" }}>
                      <Form.Item name="roiCauRaPhao" valuePropName="checked">
                        <CcheckBox
                          checked={createdAtCheck.createdAt}
                          onChange={() => handleDateChange("createdAt")}
                        >
                          {t("unberthToBuoy")}
                        </CcheckBox>
                      </Form.Item>
                    </div>
                    <div style={{ width: "63%" }}>
                      <Form.Item
                        name="filterDateRange"
                        style={{ width: "100%" }}
                      >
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
                      onDelete={deleteRow}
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
