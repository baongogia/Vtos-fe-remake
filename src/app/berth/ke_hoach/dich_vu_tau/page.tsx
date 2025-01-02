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
import { getService, updateService } from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Modal, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import { getModeTable } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { ColDef } from "@ag-grid-community/core";
import { dtoNoticeVesselServiceDtl } from "@/model/ca/noticeVesselServiceDtl/noticeVesselServiceDtl";
import { addNoticeVesselServiceDtl } from "@/services/ca/api";

function TrainService() {
  const t = useTranslations("TrainService");
  const mes = useTranslations("HandleNotion");
  const [noticeVesselServiceCD, setNoticeVesselServiceCD] = useState("");
  const [serviceForm] = Form.useForm();
  const [shipInforForm] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [ship, setShip] = useState<dtoVesselService>();
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [rowData, setRowData] = useState<any[]>([]);
  // const [editedRows, setEditedRows] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  // const [selectedSolution, setSelectedSolution] = useState<dtoVesselSchedule>();
  // const [selectedShip, setSelectedShip] = useState<dtoVesselSchedule>();
  // const [validationErrors, setValidationErrors] = useState<string[]>([]);
  // const [rowStatus, setRowStatus] = useState<
  //   Map<string, { isSaved: boolean; isError: boolean }>
  // >(new Map());
  const [editedRows, setEditedRows] = useState<dtoNoticeVesselServiceDtl[]>([]); // Track các dòng đã được chỉnh sửa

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
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"), { toastId: "selectShipFirst" });
        return;
      }
      try {
        const searchFilter: any = [{ key: "shipKey", type: "ilike", value: shipKey }];
        if (cjModeCD) {
          searchFilter.push({
            key: "cjModeName",
            type: FilterOperationType.IContains,
            value: cjModeCD,
          });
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
          } else {
            toast.error(mes("error.undefineCtn"));
          }
        } else {
          toast.error(mes("error.serverInfor"));
        }
        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching customer data");
      }
    },
    [mes]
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

  // const [rowData, setRowData] = useState<any[]>([]);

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
      // Cập nhật vào state formValues
      // setFormValues({ shipKey });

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
      const newRows: dtoNoticeVesselServiceDtl[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          noticeVesselServiceCD: noticeVesselServiceCD,
          cjModeName: "",
          cjModeSL: 1,
          cjModeCD: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, noticeVesselServiceCD, mes]);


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
    if (editedRows.length > 0) {
      // // Loại bỏ các bản ghi trùng lặp trong editedRows (chỉ giữ bản ghi cuối cùng theo code)
      // const uniqueEditedRows = editedRows.reduce((acc, row) => {
      //   const exists = acc.some((r) => r.noticeVesselServiceCD === row.noticeVesselServiceCD);
      //   if (!exists) acc.push(row);
      //   return acc;
      // }, [] as dtoNoticeVesselServiceDtl[]);
  
      // // Kiểm tra trùng lặp với rowDataTemp
      // const duplicateRows = uniqueEditedRows.filter((row) =>
      //   rowDataTemp.some(
      //     (existingRow) =>
      //       existingRow.noticeVesselServiceCD === row.noticeVesselServiceCD &&
      //       !row.id && // Nếu không có id, tức là bản ghi mới
      //       existingRow !== row
      //   )
      // );
  
      // if (duplicateRows.length > 0) {
      //   setValidationErrors(
      //     duplicateRows.map((row) => mes("duplicateID", { id: row.noticeVesselServiceCD }))
      //   );
      //   toast.error(mes("error.duplicateIDs"));
      //   return;
      // }
  
      // Phân loại dòng mới và dòng cập nhật
      const newRows = uniqueEditedRows.filter((row) => !row.id); // Bản ghi mới không có id
      const updatedRows = uniqueEditedRows.filter((row) => row.id); // Bản ghi có id
  
      try {
        // Xử lý thêm mới (POST)
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const postData = {
                noticeVesselServiceCD: row.noticeVesselServiceCD,
                cjModeName: row.cjModeName,
                cjModeSL: row.cjModeSL,
                cjModeCD: row.cjModeCD,
              };
              await addNoticeVesselServiceDtl(postData); // Gọi API POST
            })
          );
          toast.success(mes("success.newRowsAdded", { count: newRows.length }));
        }
  
        // Xử lý cập nhật (PUT)
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row) => {
              const putData = {
                id: row.id,
                noticeVesselServiceCD: row.noticeVesselServiceCD,
                shipKey: row.shipKey,
                nationCD: row.nationCD,
                tName: row.tName,
                agency: row.agency,
                eta: row.eta,
                nLoa: row.nLoa,
                nGrt: row.nGrt,
                nDwt: row.nDwt,
                atwd: row.atwd,
                atwl: row.atwl,
                atcd: row.atcd,
                atcl: row.atcl,
                cjModeName: row.cjModeName,
                cjModeSL: row.cjModeSL,
                cjModeCD: row.cjModeCD,
              };
              await updateService(row.id, putData); // Gọi API PUT
            })
          );
          toast.success(mes("success.rowsUpdated", { count: updatedRows.length }));
        }
  
        // Cập nhật state rowData sau khi lưu thành công
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            uniqueEditedRows.some((editedRow) => editedRow.noticeVesselServiceCD === row.noticeVesselServiceCD)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
  
        // Reset state sau khi xử lý xong
        setEditedRows([]);
        setValidationErrors([]);
        fetchDataCus(); // Làm mới dữ liệu
        console.log(postData);
        
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, mes, fetchDataCus]);
  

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
                  gap: 12,
                  paddingBottom: 12,
                }}
                className=""
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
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
                        marginLeft: 25,
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleQuery}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Col>
                </div>
                <div style={{ width: "100%" }}>
                  <h4>{t("services")}</h4>
                </div>

                <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ width: "42%", display: "flex", gap: "12px", alignItems: "center" }}>
                    <div style={{ width: "31%", alignContent: "center" }}>
                      <CcheckBox
                        checked={createdAtCheck.createdAt}
                        onChange={() => handleDateChange("createdAt")}
                      >
                        {t("unberthToBuoy")}
                      </CcheckBox>
                    </div>
                    <div style={{ width: "69%" }}>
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
                      rowSelected={0}
                    />
                  </div>
                </div>

                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  maxRowsVisible={10}
                  columnFlex={1}
                  gridRef={gridRef}
                />
                <TextArea
                  showCount
                  maxLength={200}
                  placeholder={t("notes")}
                  style={{ height: 210, resize: "none" }}
                />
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
                      {/* <div
                      style={{
                        fontWeight: 600,
                        display: "flex",
                        justifyContent: "flex-end",
                        width: "100%",
                        paddingRight: 6,
                        gap: 12,
                      }}
                    >
                      <Button
                        htmlType="submit"
                        // onClick={handleSave}
                        // disabled={!isFormValid}
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          padding: 16,
                          height: 36,
                          color: "white",
                          backgroundColor: "#5DC9EF",
                        }}
                      >
                        <IoMdSave size={20} />
                        {t("save")}
                      </Button>
                      <Button
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          padding: 16,
                          height: 36,
                          color: "white",
                          backgroundColor: "#D83232",
                        }}
                      >
                        <BiTrash size={20} />
                        {t("delete")}
                      </Button>
                    </div> */}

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
