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
import {
  Modal,
  Form,
  Button,
  Row,
  Col,
  Divider,
  Typography,
} from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import "@/app/globals.css";
import { getYardJob } from "@/services/mc/api";
import { toast } from "react-toastify";
import { dtoYardJob } from "@/model/mc/bai/yardJob";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import moment from "moment";

interface FormValues {
  cntrNo?: string;
  cYardJob?: string;
}

const YardJob: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardJob");
  const [isClient, setIsClient] = useState(false);
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const { Title } = Typography;
  const [applyToAll, setApplyToAll] = useState(false);
  const [rowData, setRowData] = useState<dtoYardJob[]>([]);
  const [filterTableForm] = Form.useForm();
  const [filterModalForm] = Form.useForm();
  const [blockOptions, setBlockOptions] = useState<{ value: string; label: string }[]>([]);
  const [bayOptions, setBayOptions] = useState<{ value: string; label: string }[]>([]);
  // const [blockSelect, setBlockSelect] = useState("");
  // const [tractorOptions, setTractorOptions] = useState<{ value: string; label: string }[]>([]);
  const [tractorSelect, setTractorSelect] = useState("");
  const [rowOptions, setRowOptions] = useState<{ value: string; label: string }[]>([]);
  const [tierOptions, setTierOptions] = useState<{ value: string; label: string }[]>([]);
  const [areaOptions, setAreaOptions] = useState<{ value: string; label: string }[]>([]);

  const fetchData = useCallback(
    async (
      cntrNo?: string,
      cYardJob?: string
    ) => {
      try {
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
        setRowData(allData);

        // Extract unique block options
        const uniqueBlocks = Array.from(new Set<string>(allData.map((item: any) => item.cBlock))).map((block) => ({
          value: block.toString(),
          label: block.toString(),
        }));
        
    setBlockOptions(uniqueBlocks);

      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    []
  );

  useEffect(() => {
    fetchData();
  }, []);

  const onFinish = (values: FormValues) => {
    // const cntrNo = values.cntrNo;
    // const shipVoy = values.shipVoy;
    fetchData(values.cntrNo, values.cYardJob);
  };

  const handleCheckboxChange = (e: any) => {
    setApplyToAll(e.target.checked);
  };

  const handleYardEdit = useCallback(() => {
    setIsYardEditModalVisible(true);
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
    console.log("cd:", code);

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
            ctractor: matchedData.ctractor || tractorSelect,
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

  const handleBlockChange = (selectedBlock: string) => {
    // setBlockSelect(selectedBlock);
  
    // Lọc các giá trị bay, row, tier, area từ dữ liệu
    const filteredData = rowData.filter((item) => item.cBlock === selectedBlock);
  
    // Lấy bay options
    const uniqueBays = Array.from(new Set<string>(filteredData.map((item: any) => item.cBay))).map((bay) => ({
      value: bay.toString(),
      label: bay.toString(),
    }));
    setBayOptions(uniqueBays);
  
    // Tương tự cho row, tier, area
    const uniqueRows = Array.from(new Set<string>(filteredData.map((item: any) => item.cRow))).map((row) => ({
      value: row.toString(),
      label: row.toString(),
    }));
  
    const uniqueTiers = Array.from(new Set<string>(filteredData.map((item: any) => item.cTier))).map((tier) => ({
      value: tier.toString(),
      label: tier.toString(),
    }));
  
    const uniqueAreas = Array.from(new Set<string>(filteredData.map((item: any) => item.cArea))).map((area) => ({
      value: area.toString(),
      label: area.toString(),
    }));
  
    // Cập nhật state
    setBayOptions(uniqueBays);
    setRowOptions(uniqueRows);
    setTierOptions(uniqueTiers);
    setAreaOptions(uniqueAreas);

    filterModalForm.setFieldsValue({
      cBay: null, // Reset giá trị đã chọn
      cRow: null,
      cTier: null,
      cArea: null,
    });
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
      { field: "cntrDetail.cmdWeight", headerName: t("cargoWeight"), editable: false },
      { field: "cPOD", headerName: t("pod"), editable: false },
      {
        field: "createDate", headerName: t("creationDate"), editable: false,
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
      { field: "cntrDetail.sealNo", headerName: t("sealNumber"), editable: false },
      { field: "cntrDetail.sealNo1", headerName: t("sealNumber1"), editable: false },
      { field: "cntrDetail.sealNo2", headerName: t("sealNumber2"), editable: false },
      {
        field: "cntrDetail.status",
        headerName: t("containerStatus"),
        editable: false,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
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
          <Form form={filterModalForm} layout="vertical" style={{ width: "100%", overflow: "" }}>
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
                  {/* <Cselect placeholder="Block" />   */}
                  {/* <CblockSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("block")}`}
                    onChange={(value) => {
                      setBlockSelect(value);
                      filterModalForm.setFieldsValue({ cBlock: value });
                    }}
                  /> */}
                  <Cselect
                    label="block"
                    options={blockOptions}
                    onChange={(value) => handleBlockChange(value)}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="cBay">
                  <Cselect
                    label="Bay"
                    options={bayOptions}
                    // onChange={(value) => {
                    //   filterModalForm.setFieldsValue({ cBay: value }); // Cập nhật form khi thay đổi
                    // }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cRow">
                  <Cselect
                    label="Row"
                    options={rowOptions}
                    // onChange={(value) => {
                    //   filterModalForm.setFieldsValue({ cRow: value }); // Cập nhật form khi thay đổi
                    // }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cTier">
                  <Cselect
                    label={"Tier"}
                    options={tierOptions}
                    // onChange={(value) => {
                    //   filterModalForm.setFieldsValue({ cTier: value }); // Cập nhật form khi thay đổi
                    // }}
                  />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="cArea">
                  <Cselect
                    label={t("area")}
                    style={{ width: "100%", height: "36px" }}
                    options={areaOptions}
                    // onChange={(value) => {
                    //   filterModalForm.setFieldsValue({ cArea: value }); // Cập nhật form khi thay đổi
                    // }}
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
                  <Cselect
                    label={t("tugboat")}
                    style={{ width: "100%" }}
                    // options={tractorOptions}
                    onChange={(value) => {
                      setTractorSelect(value);
                      filterModalForm.setFieldsValue({ ctractor: value });
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="equPre">
                  <Cselect
                    label={t("changeForklift")}
                    style={{ width: "100%" }}
                    options={[
                      { value: "DC", label: "DC" },
                      { value: "E69", label: "E69" },
                      { value: "HA1", label: "HA1" },
                      { value: "HA10", label: "HA10" },
                      { value: "HA11", label: "HA11" },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row>
              <Col style={{ textAlign: "right" }} span={24}>
                <Form.Item name="">
                  <CcheckBox checked={applyToAll} onChange={handleCheckboxChange}>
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
                  onClick={handleModalCancel}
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
          <div className="">
            <Form
              form={filterTableForm}
              onFinish={onFinish}
              style={{
                display: "flex",
                width: "100%",
              }}
              layout="inline"
            >
              <Col className="gutter-row" span={6}>
                <Form.Item name="cntrNo">
                  <CInputLabel label={`${t("contnumber")}`} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={6}>
                <Form.Item name="cYardJob">
                  <CInputLabel
                    label={`${t("jobType")}`}
                  />
                </Form.Item>
              </Col>
              <div style={{ display: "flex", gap: "12px", width: "auto" }}>
                <Col>
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      width: "100%",
                      height: 41,
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>

                <Col className="gutter-row">
                  <Button
                    className="btn-add"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "20px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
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
                      padding: "20px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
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
                      padding: "20px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "white",
                      color: "#D83232",
                      border: "1px solid #D83232",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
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
                      padding: "20px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      textAlign: "center",
                      backgroundColor: "white",
                      border: "1px solid #12825F",
                      color: "#12825F",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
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
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={10}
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
