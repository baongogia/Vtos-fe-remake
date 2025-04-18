/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  dtoRfOnOffCommand,
  UpdateRefeerOnOff,
} from "@/model/om/container_lanh/rfOnOffCommand";
import {
  deteleRefeerOnOff,
  getRefeerOnOff,
  updateRFOO,
} from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, RadioChangeEvent, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import dayjs from "dayjs";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
interface FormValues {
  cntrClassCD?: string;
  fromDate?: string;
  toDate?: string;
  cntrNo?: string;
  isChecked?: boolean;
  shipKeyFromForm?: string;
  unPlugged?: string;
}
interface UpdatedRow {
  id: string;
  updatedFields: { field: string; oldValue: any; newValue: any }[];
}
interface ChangedValue {
  id: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}

function PlugUnPlugReeferContainer() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("PlugUnPlugReeferContainer");
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };
  const [value, setValue] = useState();
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const [isChecked, setIsChecked] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoRfOnOffCommand[]>([]);
  // const [shipKey, setShipKey] = useState("");
  const [form] = Form.useForm();

  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      cntrClassCD?: string,
      fromDate?: string,
      toDate?: string,
      containerNo?: string,
      chkStore?: boolean,
      unPlugged?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (containerNo) {
          searchFilter.push({
            key: "cntrNo",
            type: "ilike",
            value: containerNo,
          });
        }
        if (unPlugged === "rbNotPlugin") {
          searchFilter.push({
            key: "datePlugIn",
            type: FilterOperationType.EqNull,
            value: null,
          });
        } else if (unPlugged === "rbNotCompleted") {
          searchFilter.push({
            key: "datePlugIn",
            type: FilterOperationType.EqNull,
            value: null,
          });
          searchFilter.push({
            key: "datePlugOut",
            type: FilterOperationType.EqNull,
            value: null,
          });
        } else if (unPlugged === "rbNotCorbCompletedmpleted") {
          searchFilter.push({
            key: "datePlugOut",
            type: FilterOperationType.EqNull,
            value: null,
          });
        }
        const queryParams: any[] = [searchFilter];
        if (chkStore) {
          queryParams.push(cntrClassCD);
          queryParams.push(chkStore);
        } else {
          queryParams.push(cntrClassCD);
          queryParams.push(false);
          queryParams.push(
            fromDate ? dayjs(fromDate).toISOString() : dayjs().toISOString()
          );
          queryParams.push(
            toDate ? dayjs(toDate).toISOString() : dayjs().toISOString()
          );
        }
        const res = await getRefeerOnOff(...queryParams);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const id = event.data.id; // Lấy id, giá trị mới và tên trường
    const fieldName: any = event.colDef.field;
    const newValue = event.newValue;
    setChangedValues((prevChangedValues) => {
      // Kiểm tra xem id đã có trong mảng chưa
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        // Nếu đã có, cập nhật giá trị của trường tương ứng trong phần data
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
        // Nếu chưa có, thêm một đối tượng mới vào mảng
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  // console.log({ changedValues }); // Kiểm tra mảng thay đổi

  // Effect to initialize client-side rendering
  useEffect(() => setIsClient(true), []);

  // // Effect to trigger data fetch when shipKey or searchTerm changes
  // useEffect(() => {
  //   if (shipKey) fetchData(searchTerm);
  // }, [shipKey, searchTerm, fetchData]);

  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  // Handle form submission

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      shipKeyFromForm,
      values.cntrClassCD,
      values.fromDate,
      values.toDate,
      values.cntrNo,
      isChecked,
      values.unPlugged
    );
  };

  // Trạng thái lưu trữ các dòng đã thay đổi
  const [updatedRows, setUpdatedRows] = useState<UpdatedRow[]>([]);
  const onSave = async () => {
    if (changedValues.length > 0) {
      try {
        // // Giả sử gọi API để lưu thay đổi
        // await Promise.all(
        //   updatedRows.map((row) => {
        //     // Gọi API cập nhật dữ liệu ở đây
        //     console.log("Đang lưu dòng:", row);
        //     // return updateRefeerOnOff(row.id, row);  // Cập nhật API nếu có
        //   })
        // );
        changedValues.map(async (row) => {
          console.log(row.data);
          // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
          const updateData: UpdateRefeerOnOff = {
            ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
            datePlugIn: row.data.cCam === "false" ? null : row.data.datePlugIn,
            datePlugOut:
              row.data.cRut === "false" ? null : row.data.datePlugOut,
          };
          await updateRFOO(row.id, updateData); // Đảm bảo await trong hàm async
        });
        toast.success(mes("success.update", { count: updatedRows.length }));

        // Xóa danh sách dòng đã thay đổi sau khi lưu
        setUpdatedRows([]);
      } catch (error: any) {
        toast.error(error);
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCode", headerName: t("shipNo"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "huong", headerName: t("direction"), editable: false },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: true,
      },
      { field: "oprCode", headerName: t("operator"), editable: true },
      { field: "localSztp", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      {
        field: "status",
        headerName: t("status"),
        editable: false,
        valueGetter: (params) => {
          console.log(params); // Kiểm tra giá trị của params
          const status = params.data.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
      },
      {
        field: "yardLocation",
        headerName: t("yardPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      {
        field: "shipLocation",
        headerName: t("shipPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cvBay, cvRow, cvTier } = params.data;
          return [cvBay, cvRow, cvTier].filter(Boolean).join("-");
        },
      },
      { field: "temperature", headerName: t("setUpTem"), editable: false },
      {
        field: "vent",
        headerName: t("param"),
        editable: true,
        cellEditor: "agNumberCellEditor",
        cellEditorParams: {
          min: 0,
          max: 100,
        },
      },
      { field: "ventUnit", headerName: t("unit"), editable: true },
      {
        field: "dateIn",
        headerName: t("yardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
        },
      },
      {
        field: "cCam",
        headerName: t("plug"),
        editable: true,
        valueSetter: (params: any) => {
          const { data } = params;
          const oldValue = data[params.colDef.field]; // Giá trị cũ của cột đang được chỉnh sửa
          const newValue = params.newValue;

          if (newValue !== oldValue) {
            // Nếu giá trị thay đổi, cập nhật giá trị và ngày liên quan
            if (params.colDef.field === "cCam") {
              data.cCam = newValue;
              if (newValue) {
                data.datePlugIn = moment().toISOString(); // Gán ngày hiện tại vào datePlugIn
              } else {
                data.datePlugIn = null; // Nếu bỏ tick, set datePlugIn thành null
              }
            }

            // Cập nhật lại giá trị trong rowData
            setRowData((prevRowData) => {
              const updatedRowData = [...prevRowData];
              const rowIndex = updatedRowData.findIndex(
                (row) => row.id === data.id
              );
              if (rowIndex !== -1) {
                updatedRowData[rowIndex] = { ...data }; // Cập nhật dòng dữ liệu đã thay đổi
              }
              return updatedRowData;
            });

            // Thêm dòng đã thay đổi vào updatedRows
            setUpdatedRows((prevUpdatedRows) => {
              const rowIndex = prevUpdatedRows.findIndex(
                (row) => row.id === data.id
              );
              if (rowIndex === -1) {
                // Nếu dòng chưa tồn tại trong updatedRows, thêm mới
                return [
                  ...prevUpdatedRows,
                  {
                    id: data.id,
                    updatedFields: [
                      { field: params.colDef.field, oldValue, newValue },
                      {
                        field: "datePlugIn",
                        oldValue: oldValue === "cCam" ? data.datePlugIn : null,
                        newValue: data.datePlugIn,
                      },
                    ],
                  },
                ];
              } else {
                // Nếu dòng đã tồn tại, cập nhật các trường đã thay đổi
                const updatedFields = [
                  ...prevUpdatedRows[rowIndex].updatedFields,
                ];
                const fieldIndex = updatedFields.findIndex(
                  (field) => field.field === params.colDef.field
                );

                if (fieldIndex === -1) {
                  updatedFields.push({
                    field: params.colDef.field,
                    oldValue,
                    newValue,
                  });
                } else {
                  updatedFields[fieldIndex] = {
                    field: params.colDef.field,
                    oldValue,
                    newValue,
                  };
                }

                // Thêm hoặc cập nhật datePlugIn
                const dateFieldIndex = updatedFields.findIndex(
                  (field) => field.field === "datePlugIn"
                );
                if (dateFieldIndex === -1) {
                  updatedFields.push({
                    field: "datePlugIn",
                    oldValue: oldValue === "cCam" ? data.datePlugIn : null,
                    newValue: data.datePlugIn,
                  });
                } else {
                  updatedFields[dateFieldIndex] = {
                    field: "datePlugIn",
                    oldValue: oldValue === "cCam" ? data.datePlugIn : null,
                    newValue: data.datePlugIn,
                  };
                }

                const updatedRows = [...prevUpdatedRows];
                updatedRows[rowIndex] = { id: data.id, updatedFields };
                return updatedRows;
              }
            });

            // Kiểm tra nếu params.node tồn tại trước khi gọi refreshCells
            if (params.node) {
              params.api.refreshCells({ rowNodes: [params.node] });
            }

            return true; // Trả về true để xác nhận thay đổi
          }

          return false; // Trả về false nếu không có thay đổi
        },
      },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "chuongCam",
        headerName: t("plugDirection"),
        editable: true,
      },
      { field: "inTemp", headerName: t("plugTem"), editable: true },

      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "cRut",
        headerName: t("plugOut"),
        editable: true,
        valueSetter: (params: any) => {
          const { data } = params;
          const oldValue = data[params.colDef.field]; // Giá trị cũ của cột đang được chỉnh sửa
          const newValue = params.newValue;

          if (newValue !== oldValue) {
            // Nếu giá trị thay đổi, cập nhật giá trị và ngày liên quan
            if (params.colDef.field === "cRut") {
              data.cRut = newValue;
              if (newValue) {
                data.datePlugOut = moment().toISOString(); // Gán ngày hiện tại vào datePlugOut
              } else {
                data.datePlugOut = null; // Nếu bỏ tick, set datePlugOut thành null
              }
            }

            // Cập nhật lại giá trị trong rowData
            setRowData((prevRowData) => {
              const updatedRowData = [...prevRowData];
              const rowIndex = updatedRowData.findIndex(
                (row) => row.id === data.id
              );
              if (rowIndex !== -1) {
                updatedRowData[rowIndex] = { ...data }; // Cập nhật dòng dữ liệu đã thay đổi
              }
              return updatedRowData;
            });

            // Thêm dòng đã thay đổi vào updatedRows
            setUpdatedRows((prevUpdatedRows) => {
              const rowIndex = prevUpdatedRows.findIndex(
                (row) => row.id === data.id
              );
              if (rowIndex === -1) {
                // Nếu dòng chưa tồn tại trong updatedRows, thêm mới
                return [
                  ...prevUpdatedRows,
                  {
                    id: data.id,
                    updatedFields: [
                      { field: params.colDef.field, oldValue, newValue },
                      {
                        field: "datePlugOut",
                        oldValue: oldValue === "cRut" ? data.datePlugOut : null,
                        newValue: data.datePlugOut,
                      },
                    ],
                  },
                ];
              } else {
                // Nếu dòng đã tồn tại, cập nhật các trường đã thay đổi
                const updatedFields = [
                  ...prevUpdatedRows[rowIndex].updatedFields,
                ];
                const fieldIndex = updatedFields.findIndex(
                  (field) => field.field === params.colDef.field
                );

                if (fieldIndex === -1) {
                  updatedFields.push({
                    field: params.colDef.field,
                    oldValue,
                    newValue,
                  });
                } else {
                  updatedFields[fieldIndex] = {
                    field: params.colDef.field,
                    oldValue,
                    newValue,
                  };
                }

                // Thêm hoặc cập nhật datePlugOut
                const dateFieldIndex = updatedFields.findIndex(
                  (field) => field.field === "datePlugOut"
                );
                if (dateFieldIndex === -1) {
                  updatedFields.push({
                    field: "datePlugOut",
                    oldValue: oldValue === "cRut" ? data.datePlugOut : null,
                    newValue: data.datePlugOut,
                  });
                } else {
                  updatedFields[dateFieldIndex] = {
                    field: "datePlugOut",
                    oldValue: oldValue === "cRut" ? data.datePlugOut : null,
                    newValue: data.datePlugOut,
                  };
                }

                const updatedRows = [...prevUpdatedRows];
                updatedRows[rowIndex] = { id: data.id, updatedFields };
                return updatedRows;
              }
            });

            // Kiểm tra nếu params.node tồn tại trước khi gọi refreshCells
            if (params.node) {
              params.api.refreshCells({ rowNodes: [params.node] });
            }

            return true; // Trả về true để xác nhận thay đổi
          }

          return false; // Trả về false nếu không có thay đổi
        },
      },
      {
        field: "datePlugOut",
        headerName: t("plugOutDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "chuongRut",
        headerName: t("plugOutDirection"),
        editable: true,
      },
      { field: "outTemp", headerName: t("plugOutTem"), editable: true },

      {
        field: "fDate",
        headerName: t("usageDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "cntrDetail.cusCD", headerName: t("customer"), editable: false },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: true,
      },
      { field: "paymentChk", headerName: t("payment"), editable: true },
      { field: "draftInvNo", headerName: t("fareNote"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        await Promise.all(
          selectedData.map((data) => deteleRefeerOnOff(data.id))
        );
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.code === row.code)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [fetchData, mes, rowData]);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
            initialValues={{
              fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
              toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
            }}
          >
            <div className="plug-container">
              <div className="plug-container__section1">
                <section className="first-left">
                  <Row className="row-gap-left">
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="shipKey">
                        <InputShip onSelectShip={handleSelectShip} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item name="cntrClassCD">
                        <Cselect
                          label={t("cntrClass")}
                          style={{ width: "100%", height: "36px" }}
                          defaultValue={null}
                          options={[
                            { value: null, label: "*" },
                            { value: 1, label: "Nhập" },
                            { value: 2, label: "Xuất" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
                <section className="first-right">
                  <Row className="row-gap-right">
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name="fromDate"
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const endDate = getFieldValue("datePlugOut");
                              if (
                                !value ||
                                !endDate ||
                                value.isBefore(endDate)
                              ) {
                                return Promise.resolve();
                              }
                              return Promise.reject(
                                new Error("Ngày vào không thể lớn hơn ngày ra")
                              );
                            },
                          }),
                        ]}
                      >
                        <CdatePicker
                          label="Từ ngày"
                          placeholder="date"
                          showTime
                          style={{ width: "100%", height: "36px" }}
                          format="YYYY-MM-DD  HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item
                        name="toDate"
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const startDate = getFieldValue("datePlugIn");
                              if (
                                !value ||
                                !startDate ||
                                value.isAfter(startDate)
                              ) {
                                return Promise.resolve();
                              }
                              return Promise.reject(
                                new Error("Ngày ra không thể bé hơn ngày vào")
                              );
                            },
                          }),
                        ]}
                      >
                        <CdatePicker
                          placeholder="date"
                          label="Đến ngày"
                          showTime
                          style={{ width: "100%", height: "36px" }}
                          format="YYYY-MM-DD HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
              </div>
              <div className="plug-container__section2">
                <h4>{t("plugStatus")}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={24}>
                    <Form.Item name="unPlugged">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="rows-gap"
                        defaultValue={null}
                      >
                        <CRadio value={null}>{t("all")}</CRadio>
                        <CRadio value={"rbNotPlugin"}>{t("unPlugged")}</CRadio>
                        <CRadio value={"rbNotCompleted"}>
                          {t("notUnplugged")}
                        </CRadio>
                        <CRadio value={"rbCompleted"}>
                          {t("notPluggedIn")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                </Row>

                <Row style={{ marginTop: "12px" }}>
                  <Col className="gutter-row" span={10}>
                    <Form.Item name="isCheck" valuePropName="checked">
                      <CcheckBox checked={isChecked} onChange={onChange}>
                        {t("getList")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={12} style={{ marginTop: "12px" }}>
                  <Col className="gutter-row" span={17}>
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={t("containerNo")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={7}>
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                    >
                      {t("query")}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons onDelete={deleteRow} onSave={onSave} />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
            />
          </>
        }
      />
    </div>
  );
}

export default PlugUnPlugReeferContainer;
