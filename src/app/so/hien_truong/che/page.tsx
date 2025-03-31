/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useEffect, useState } from "react";
import { Button, Card, Col, Form, Input, Row, Segmented, Typography } from "antd";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputEquipment from "@/components/basicUI/CapiSelect/ChooseEquipment";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";

const mockData = {
  YARDJOB: [
    {
      CntrNo: "TUGE7539514",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      cFE: "E",
      CJMode_CD: "Nhập Tàu",
      CMDWeight: "20.00",
      ctractor: "CP6",
      cBlock: "A",
      cBay: "07",
      cRow: "04",
      cTier: "1",
      cYardJob: "DF",
    },
    {
      CntrNo: "CAIU8705690",
      OprID: "VLC",
      ISO_SZTP: "45G0",
      cFE: "E",
      CJMode_CD: "Cấp Rỗng",
      CMDWeight: "4.50",
      cBlock: "A",
      cBay: "42",
      cRow: "05",
      cTier: "4",
      cYardJob: "GO",
    },
    {
      CntrNo: "CAIU9112549",
      OprID: "VOC",
      ISO_SZTP: "45G0",
      cFE: "E",
      CJMode_CD: "Di dời",
      CMDWeight: "4.00",
      cBlock: "A",
      cBay: "42",
      cRow: "08",
      cTier: "1",
      cYardJob: "YO",
    },
  ],
};


const bayMapData = { row: "8", tier: "5" };

const containerData = {
  main: [
    {
      ID: "67538",
      CntrNo: "THUU2323233",
      Status: "E",
      cBlock: "A",
      cBay: "02",
      cRow: "03",
      cTier: "1",
      TruckNo: "GDTW5343"
    },
    {
      ID: "67551",
      CntrNo: "NHFY2424244",
      Status: "E",
      cBlock: "A",
      cBay: "01",
      cRow: "01",
      cTier: "2",
      TruckNo: "GDTW5343"
    }
  ]
};

interface ContainerData {
  ID: string;
  CntrNo: string;
  Status: string;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  TruckNo: string;
}


function CHE() {
  const [form] = Form.useForm();
  const t = useTranslations("CHE");
  const [yardJobs] = useState(mockData.YARDJOB);
  const [filteredJobs, setFilteredJobs] = useState(mockData.YARDJOB);
  const [equip, setEquip] = useState("");
  const [block, setBlock] = useState("");
  const [bay, setBay] = useState("");
  const [filteredData, setFilteredData] = useState<ContainerData[]>([]);

  console.log(filteredData);
  console.log(bayMapData);


  const handleSelectEquip = (selectedEquip: string) => {
    form.setFieldsValue({ equip: selectedEquip });
    setEquip(selectedEquip);
  };

  const handleSelectBlock = (selectedBlock: string) => {
    form.setFieldsValue({ block: selectedBlock });
    setBlock(selectedBlock);
  };

  const handleSelectBay = (selectedBay: string) => {
    form.setFieldsValue({ bay: selectedBay });
    setBay(selectedBay);
  };

  // Hàm lọc dữ liệu khi tìm kiếm
  const onFilterTextBoxChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchText = e.target.value.toLowerCase();
    const filtered = yardJobs.filter((job: any) =>
      job.CntrNo.toLowerCase().includes(searchText)
    );
    setFilteredJobs(filtered);
  };

  useEffect(() => {
    if (
      equip === "Thiết bị 1" &&
      block === "Block 1" &&
      bay === "Bay A"
    ) {
      setFilteredData(containerData.main);
    } else {
      setFilteredData([]);
    }
  }, []);


  return (
    <div className="cheArea">
      <LayoutContent
        layoutType={13}
        content1={
          <Form form={form}>
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                background: "#0056b3",
                padding: "10px",
                borderRadius: "8px",
              }}
              gutter={[12, 12]}
            >
              {/* Chọn thiết bị */}
              <Col span={6}>
                <Form.Item name="equipment" style={{ margin: 0, width: "100% !important" }}>
                  <InputEquipment onSelectEquip={handleSelectEquip} onSelectBlock={handleSelectBlock} onSelectBay={handleSelectBay} />
                </Form.Item>
              </Col>

              {/* Thông tin thiết bị */}
              <Col span={9}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "white",
                    padding: "5px 10px",
                    // background: "#1D4F71",
                    borderLeft: "1px solid #fff",
                    borderRight: "1px solid #fff",
                    width: "100%",
                    height: "36px",  // Đảm bảo full chiều cao
                    justifyContent: "space-between",
                  }}
                >
                  <button style={{ background: "lightblue", border: "none", padding: "5px", borderRadius: "4px" }}>{"<"}</button>
                  <div style={{ display: "flex", flexGrow: 1, justifyContent: "center", gap: "10px" }}>
                    <Form.Item name="block" style={{ margin: 0, flexGrow: 1 }}>
                      <Input defaultValue="Block..." style={{ width: "100%", textAlign: "center", fontStyle: "italic", borderRadius: "4px" }} />
                    </Form.Item>
                    <Form.Item name="bay" style={{ margin: 0, flexGrow: 1 }}>
                      <Input defaultValue="Bay..." style={{ width: "100%", textAlign: "center", fontWeight: "italic", borderRadius: "4px" }} />
                    </Form.Item>
                    <Form.Item name="area" style={{ margin: 0, flexGrow: 1 }}>
                      <Input defaultValue="Area..." style={{ width: "100%", textAlign: "center", fontStyle: "italic", borderRadius: "4px" }} />
                    </Form.Item>
                    <Form.Item name="cntrNo" style={{ margin: 0, flexGrow: 1 }}>
                      <Input defaultValue="Container NO..." style={{ width: "100%", textAlign: "center", fontStyle: "italic", borderRadius: "4px" }} />
                    </Form.Item>
                  </div>
                  <button style={{ background: "lightblue", border: "none", padding: "5px", borderRadius: "4px" }}>{">"}</button>
                </div>
              </Col>

              {/* Chọn thao tác bằng Segmented */}
              <Col span={7}>
                <Form.Item name="selection" style={{ margin: 0 }}>
                  <Segmented
                    options={["Tất cả", "Nhập tàu", "Xuất tàu", "Hạ bãi", "Xuất bãi", "Đảo chuyển"]}
                    style={{
                      background: "#0056b3",
                      border: "1px solid #fff",
                      borderRadius: "8px",
                      padding: "5px",
                      width: "100%",
                      textAlign: "center",
                      color: "#fff",
                    }}
                  />
                </Form.Item>
              </Col>

              {/* Nút truy vấn */}
              <Col span={2}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    width: "100%",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <Form form={form}>
            <Row gutter={[12, 12]}>
              {/* Ô tìm kiếm */}
              <Col span={24}>
                <InputSearch placeholder="Tìm kiếm..." onInput={onFilterTextBoxChanged} />
              </Col>

              {/* Danh sách công việc */}
              <Col span={24}>
                <Form.Item name="operationCode" style={{ margin: 0 }}>
                  {filteredJobs.map((job: any, index: any) => (
                    <Card
                      key={index}
                      style={{
                        marginBottom: 10,
                        display: "flex",
                        border: "1px solid #0056b3",
                        borderRadius: "4px",
                        width: "100%"
                      }}
                    >
                      <div
                        style={{
                          background: "#0056b3",
                          color: "white",
                          width: "30%",
                          padding: "10px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Typography.Title level={4} style={{ color: "white", margin: 0 }}>
                          {job.CntrNo.substring(0, 4)}
                        </Typography.Title>
                        <Typography.Text style={{ color: "white", fontSize: "18px" }}>
                          {job.CntrNo.substring(4)}
                        </Typography.Text>
                      </div>
                      <div style={{ background: "#e6f7ff", color: "black", width: "70%", padding: "10px" }}>
                        <Typography.Text>
                          {job.OprID} | {job.ISO_SZTP} | {job.cFE} | {job.CJMode_CD}
                        </Typography.Text>
                        <br />
                        <Typography.Text>
                          {job.CMDWeight} Tấn | {job.ctractor || "Không có xe kéo"}
                        </Typography.Text>
                        <br />
                        <Typography.Text>
                          Khu vực: {job.cBlock}-{job.cBay}-{job.cRow}-{job.cTier}
                        </Typography.Text>
                      </div>
                    </Card>
                  ))}
                </Form.Item>
              </Col>
            </Row>
          </Form>
        }
        content3={
          <>
            {/* SƠ ĐỒ */}
          </>
        }

      />
    </div>
  );
}

export default CHE;
