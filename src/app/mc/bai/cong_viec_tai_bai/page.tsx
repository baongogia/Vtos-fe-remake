/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Modal, Form, Button, Row, Col, Divider, Typography } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import "@/app/globals.css";
import { deteleYardJob, getYardJob, updateYardJob } from "@/services/mc/api";
import { toast } from "react-toastify";
import { dtoYardJob } from "@/model/mc/bai/yardJob";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import moment from "moment";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import "./index.scss";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import BayWithBlockSelect from "@/components/basicUI/CapiSelect/BayWithBlockSelect";
import RowByBlockSelect from "@/components/basicUI/CapiSelect/RowbyBlockSelect";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";

const YardJob: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardJob");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const { Title } = Typography;
  const [applyToAll, setApplyToAll] = useState(false);
  const [rowData, setRowData] = useState<dtoYardJob[]>([]);
  const [filterTableForm] = Form.useForm();
  const [filterModalForm] = Form.useForm();
  const [blockSelect, setBlockSelect] = useState("");
  const [yardJobID, setYardJobID] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const cntrNo = filterTableForm.getFieldValue("cntrNo");
      const cYardJob = filterTableForm.getFieldValue("cYardJob");

      const searchFilter: any = [];
      if (cntrNo)
        searchFilter.push({
          key: "cntrNo",
          type: FilterOperationType.IContains,
          value: cntrNo,
        });
      if (cYardJob)
        searchFilter.push({
          key: "cYardJob",
          type: FilterOperationType.IContains,
          value: cYardJob,
        });
      const res = await getYardJob(searchFilter);
      const allData = res.data?.data; // Retrieve all data

      const filteredData = allData.filter(
        (item: any) =>
          (!cntrNo || (item.cntrNo || "").includes(cntrNo)) &&
          (!cYardJob || (item.cYardJob || "").includes(cYardJob))
      );
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [filterTableForm]);

  const handleCheckboxChange = (e: any) => {
    setApplyToAll(e.target.checked);
  };

  const handleYardEdit = useCallback(() => {
    setIsYardEditModalVisible(true);
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const onRowSelect = async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    console.log("Selected Rows:", selectedRows);

    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const code = rowData.cd;
    const ID = rowData.id;
    setYardJobID(ID);
    console.log("shipCD:", rowData.vesselSchedule.shipCD);

    if (code) {
      try {
        const responseShipSchedule = await getYardJob();
        const scheduleData = responseShipSchedule.data.data;

        const filteredData = scheduleData.filter(
          (item: any) => item.cd === code
        );

        if (filteredData.length > 0) {
          const matchedData = filteredData[0];
          console.log("matchedData: ", matchedData);

          filterModalForm.setFieldsValue({
            cBlock: matchedData.cBlock,
            cBay: matchedData.cBay,
            cRow: matchedData.cRow,
            cTier: matchedData.cTier,
            cArea: matchedData.cArea,
            ctractor: matchedData.ctractor,
            equPre: matchedData.equPre,
            applyToAll: matchedData.applyToAll,
          });
        } else {
          toast.warning("No matching data found for the selected row.");
        }
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        toast.error("Unable to fetch ship schedule data.");
      }
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber"), editable: false },
      { field: "cYardJob", headerName: t("jobType"), editable: false },
      { field: "shipCD", headerName: t("ship"), editable: false },
      { field: "equPre", headerName: t("forklift"), editable: false },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      { field: "cArea", headerName: t("area"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cFE", headerName: t("feStatus"), editable: false },
      {
        field: "cntrDetail.cmdWeight",
        headerName: t("cargoWeight"),
        editable: false,
      },
      { field: "cPOD", headerName: t("pod"), editable: false },
      {
        field: "createDate",
        headerName: t("creationDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "equDriver", headerName: t("driverName"), editable: false },
      { field: "cOldBlock", headerName: t("fromBlock"), editable: false },
      { field: "cOldBay", headerName: t("fromBay"), editable: false },
      { field: "cOldRow", headerName: t("fromRow"), editable: false },
      { field: "cOldTier", headerName: t("fromTier"), editable: false },
      { field: "cOldArea", headerName: t("fromArea"), editable: false },
      { field: "equ", headerName: t("wharf"), editable: false },
      { field: "ctractor", headerName: t("tugboat"), editable: false },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      { field: "cPOL", headerName: t("pol"), editable: false },
      { field: "cFPOD", headerName: t("fpod"), editable: false },
      {
        field: "cntrDetail.sealNo",
        headerName: t("sealNumber"),
        editable: false,
      },
      {
        field: "cntrDetail.sealNo1",
        headerName: t("sealNumber1"),
        editable: false,
      },
      {
        field: "cntrDetail.sealNo2",
        headerName: t("sealNumber2"),
        editable: false,
      },
      {
        field: "cntrDetail.status",
        headerName: t("containerStatus"),
        editable: false,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const handleSave = async () => {
    try {
      const formData = filterModalForm.getFieldsValue();
      // const vermassId = vermassID;
      // const cntrDetailId = cntrDetailID;
      if (yardJobID) {
        await updateYardJob(yardJobID, {
          ...formData,
          cBlock: formData.cBlock,
          cBay: formData.cBay,
          cRow: formData.cRow,
          cTier: formData.cTier,
          cArea: formData.cArea,
          ctractor: formData.ctractor,
          equPre: formData.equPre,
        });

        await toast.success(mes("success.updateInfor"));
      } else {
        toast.error(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      // const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        // for (const data of selectedData) {
        if (yardJobID) {
          // Xóa thông qua API nếu có id
          await deteleYardJob(yardJobID);
          fetchData();
        }
        // // Dù có id hay không, cũng xóa dòng khỏi rowData
        // const index = remainingRows.findIndex(
        //   (row) => row.cd === data.cd
        // );
        // if (index !== -1) {
        //   remainingRows.splice(index, 1);
        // }
        // }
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
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsYardEditModalVisible(false);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Yard edit modal */}
      <Modal
        visible={isYardEditModalVisible}
        footer={null}
        onCancel={handleModalCancel}
        width={600}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Title */}
          <p
            style={{ textAlign: "center", fontWeight: "500", fontSize: "25px" }}
          >
            {t("yardedit")}
          </p>
          {/* Form */}
          <Form
            form={filterModalForm}
            layout="vertical"
            style={{ width: "100%", overflow: "" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("containerPosition")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>

            <Row gutter={16}>
              <Col span={5}>
                <Form.Item name="cBlock">
                  <CblockSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("block")}`}
                    onChange={(value) => {
                      setBlockSelect(value);
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="cBay">
                  <BayWithBlockSelect
                    block={blockSelect}
                    label="Bay"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cRow">
                  <RowByBlockSelect
                    block={blockSelect}
                    label="Row"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cTier">
                  <CBayRowTierSelect
                    blockProp={blockSelect}
                    type="tier"
                    label="Tier"
                    style={{
                      width: "100%",
                      height: 36,
                      borderRadius: 12,
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cArea">
                  <CareaSelect
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                    }}
                    label={t("region")}
                  />
                </Form.Item>
              </Col>
            </Row>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("equipment")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="equPre">
                  <Cselect
                    label={t("forklift")}
                    style={{ width: "100%" }}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="ctractor">
                  <CEquipmentSelect
                    label={t("tugboat")}
                    style={{ width: "100%", height: "36px" }}
                    filterType="YT" // Chỉ hiển thị thiết bị có equType1 = "YT"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="equPre">
                  <CEquipmentSelect
                    label={t("changeForklift")}
                    style={{ width: "100%" }}
                    filterType="RS" // Chỉ hiển thị thiết bị có equType1 = "RS"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row>
              <Col style={{ textAlign: "right" }} span={24}>
                <Form.Item name="">
                  <CcheckBox
                    checked={applyToAll}
                    onChange={handleCheckboxChange}
                  >
                    <div className=""> {t("applyToAll")}</div>
                  </CcheckBox>
                </Form.Item>
              </Col>
            </Row>

            <Row
              style={{
                display: "flex",
                justifyContent: "right",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <Col span={4}>
                <Cbutton
                  style={{ width: "100%" }}
                  origin={{
                    bgcolor: "#B9E7F8",
                    color: "white",
                    hoverBgColor: "#128DBA",
                  }}
                  onClick={handleSave}
                >
                  {t("save")}
                </Cbutton>
              </Col>
              <Col span={4}>
                <Cbutton
                  origin={{
                    bgcolor: "#D83232",
                    color: "white",
                    hoverBgColor: "#D83232",
                  }}
                  style={{ width: "100%" }}
                  onClick={handleModalCancel}
                >
                  {t("cancel")}
                </Cbutton>
              </Col>
            </Row>
          </Form>
        </div>
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <div className="yardJob-area">
            <Form
              form={filterTableForm}
              onValuesChange={() => fetchData()}
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
              }}
              name="validateOnly"
              layout="vertical"
            >
              <div style={{ display: "flex", width: "50%", gap: "12px" }}>
                <Col className="gutter-row" style={{ width: "40%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("contnumber")}`} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "40%" }}>
                  <Form.Item name="cYardJob">
                    <CjobTypeSelect
                      label={`${t("jobType")}`}
                      style={{ height: "36px" }}
                    />
                  </Form.Item>
                </Col>
              </div>
              <div style={{ display: "flex", gap: "12px", width: "auto" }}>
                <Col className="gutter-row">
                  <Button
                    className="btn-add"
                    type="default"
                    style={{
                      width: "100%",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {t("yardmap")}
                  </Button>
                </Col>

                <Col className="gutter-row">
                  <Button
                    className="btn-add"
                    type="default"
                    style={{
                      width: "100%",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleYardEdit}
                  >
                    {t("yardedit")}
                  </Button>
                </Col>
                <Col className="gutter-row">
                  <Button
                    className="btn-delete"
                    type="default"
                    style={{
                      width: "100%",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#D83232",
                      border: "1px solid #D83232",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={deleteRow}
                  >
                    {t("canceljob")}
                  </Button>
                </Col>
                <Col className="gutter-row">
                  <Button
                    className="btn-save"
                    type="default"
                    style={{
                      width: "100%",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textAlign: "center",
                      backgroundColor: "white",
                      border: "1px solid #12825F",
                      color: "#12825F",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {t("success")}
                  </Button>
                </Col>
              </div>
            </Form>
          </div>
        }
        content2={
          <>
            <div
              style={{
                marginBottom: "12px",
              }}
            >
              {/* <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              /> */}
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={11}
              columnFlex={0}
              rowSelection="single"
              onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
            />
          </>
        }
      />
    </div>
  );
};

export default YardJob;
