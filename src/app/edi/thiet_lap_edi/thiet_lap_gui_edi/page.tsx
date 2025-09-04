"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Row, Col, Input, Radio, Checkbox, Divider, Button, Tabs } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FaPlay } from "react-icons/fa";
import "./custom.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { FaEllipsis } from "react-icons/fa6";
import Cinput from "@/components/basicUI/Cinput";

function EDISubmissionSetup() {
  const t = useTranslations("EDISubmissionSetup");
  const [transitOption, setTransitOption] = useState<string | null>(null);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Row, Column data
  const rowData = [
    {
      selected: true,
      customerCode: "SML",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
  ];

  const columnDefs = [
    {
      headerName: t("select"),
      field: "selected",
      width: 100,
      flex: 0.8,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
    },
    {
      headerName: t("customerCode"),
      field: "customerCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ccMail"),
      field: "ccMail",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("partnerType"),
      field: "partnerType",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];
  // Tabs items
  const items = [
    {
      key: "1",
      label: "Email",
      children: (
        <Row gutter={[12, 20]} wrap>
          <Col span={24}>
            <h3>{t("emailInfo")}</h3>
          </Col>
          <Col span={24}>
            <CInputLabel label={t("name")} />
          </Col>
          <Col span={24}>
            <CInputLabel label={t("emailAddress")} />
          </Col>

          <Col span={24}>
            <h3>{t("serverInfo")}</h3>
          </Col>
          <Col span={12}>
            <CInputLabel label={t("mailServer")} />
          </Col>
          <Col span={8}>
            <CInputLabel label={t("port")} />
          </Col>
          <Col style={{ display: "flex", alignItems: "center" }} span={4}>
            <Checkbox className="custom-checkbox"> {t("ssl")}</Checkbox>
          </Col>

          <Col span={24}>
            <h3>{t("loginInfo")}</h3>
          </Col>

          <Col span={12}>
            <CInputLabel label={t("username")} />
          </Col>
          <Col span={12}>
            <CInputLabel label={t("password")} />
          </Col>

          <Col span={24}>
            <Checkbox className="custom-checkbox" style={{ marginTop: "8px" }}>
              {t("secureLogin")}
            </Checkbox>
          </Col>

          <Col span={24}>
            <CInputLabel label={t("subject")} />
          </Col>
          <Col span={24}>
            <CInputLabel label={t("body")} />
          </Col>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
              marginRight: 6,
              gap: 12,
            }}
            className=""
          >
            <Cbutton
              style={{
                textTransform: "uppercase",
                letterSpacing: "1px",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
            >
              {t("reset")}
            </Cbutton>
            <Cbutton
              style={{
                display: "flex",
                textTransform: "uppercase",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
            >
              {t("save")}
            </Cbutton>
          </div>
        </Row>
      ),
    },
    {
      key: "2",
      label: "FTP",
      children: (
        <Row gutter={[12, 20]} wrap>
          <Col span={24}>
            <h3>{t("ftpInfo")}</h3>
          </Col>
          <Col span={24}>
            <CInputLabel label={t("ftpHost")} />
          </Col>

          <Col span={24}>
            <h3>{t("loginInfo")}</h3>
          </Col>

          <Col span={12}>
            <CInputLabel label={t("username")} />
          </Col>
          <Col span={12}>
            <CInputLabel label={t("password")} />
          </Col>

          <Col span={24}>
            <Radio.Group>
              <Radio
                className="custom-radio"
                style={{ fontWeight: 600 }}
                value="sftp"
              >
                {t("sftp")}
              </Radio>
            </Radio.Group>
          </Col>

          <Col span={24}>
            <Row
              style={{ display: "flex", alignItems: "center" }}
              gutter={[12, 12]}
              wrap
            >
              <Checkbox className="custom-checkbox">{t("secretKey")}</Checkbox>
              <Input
                placeholder=""
                style={{
                  marginLeft: "8px",
                  flex: 1,
                  backgroundColor: "#f5f5f5",
                  border: "1px solid #d9d9d9",
                }}
                disabled
              />
              <Button
                type="primary"
                icon={<FaEllipsis />}
                style={{ marginLeft: "8px" }}
              />
            </Row>
          </Col>

          <Col span={24}>
            <CInputLabel label={t("passPhrase")} />
          </Col>
          <Col span={24}>
            <CInputLabel label={t("folder")} />
          </Col>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
              marginRight: 6,
              gap: 12,
            }}
            className=""
          >
            <Cbutton
              style={{
                textTransform: "uppercase",
                letterSpacing: "1px",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
            >
              {t("reset")}
            </Cbutton>
            <Cbutton
              style={{
                display: "flex",
                textTransform: "uppercase",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
            >
              {t("save")}
            </Cbutton>
          </div>
        </Row>
      ),
    },
  ];

  return (
    <LayoutContent
      layoutType={7}
      content1={
        <Row gutter={[12, 12]} wrap>
          {/* Select */}
          <Col xs={24} sm={24} md={8}>
            <Row gutter={[12, 12]} wrap>
              <Col span={24}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label={t("resendInterval")}
                />
              </Col>
              <Col span={24}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label={t("startTime")}
                />
              </Col>
              <Col xs={24} sm={24} md={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label={t("delayMinutes")}
                />
              </Col>
              <Col xs={24} sm={24} md={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label={t("extraFile")}
                />
              </Col>
            </Row>
          </Col>
          {/* Divider */}
          <Col className="gutter-row" span={0.5}>
            <Divider
              type="vertical"
              style={{
                height: "100%",
                margin: 0,
              }}
            />
          </Col>
          {/* Radio and select */}
          <Col xs={24} sm={24} md={10}>
            <Row style={{ marginBottom: "8px" }} gutter={[12, 12]} wrap>
              <Col span={24}>
                <Radio.Group>
                  <Radio
                    style={{ marginBottom: 6 }}
                    className="custom-radio"
                    value="timePoint"
                  >
                    {t("queryByTimePoint")}
                  </Radio>
                  <Radio className="custom-radio" value="gateIn">
                    {t("queryByGateIn")}
                  </Radio>
                </Radio.Group>
                <div style={{ marginTop: "8px" }}>
                  <Checkbox className="custom-checkbox">
                    {t("queryGateIn")}
                  </Checkbox>
                </div>
              </Col>
            </Row>

            <Row
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              gutter={[12, 12]}
              wrap
            >
              <Col xs={16} sm={16} md={16}>
                <div style={{ textWrap: "nowrap" }}>{t("tallyTime")}</div>
              </Col>

              <Col xs={8} sm={8} md={8}>
                <Input
                  placeholder="*"
                  addonAfter={t("minutes")}
                  style={{
                    width: "100%",
                    backgroundColor: "#e6f7ff",
                    borderRadius: 4,
                  }}
                />
              </Col>
            </Row>
          </Col>
          {/* Divider */}
          <Col className="gutter-row" span={0.5}>
            <Divider
              type="vertical"
              style={{
                height: "100%",
                margin: 0,
              }}
            />
          </Col>
          {/* Checkbox */}
          <Col
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
            xs={24}
            sm={24}
            md={5}
          >
            <Checkbox className="custom-checkbox" value="timePoint">
              {t("sendEDIByCycle")}
            </Checkbox>
            <Checkbox
              className="custom-checkbox"
              style={{ marginTop: 8, textWrap: "nowrap" }}
              value="gateIn"
            >
              {t("sendEDIByInterval")}
            </Checkbox>
          </Col>
        </Row>
      }
      content2={
        <>
          <Row style={{ padding: 8 }} gutter={[12, 12]} wrap>
            <Col xs={24} sm={12} md={6}>
              <Row gutter={[12, 12]} wrap>
                <div
                  style={{ marginBottom: "8px", textTransform: "uppercase" }}
                >
                  {t("containerTitle")}
                </div>
                <Radio.Group
                  value={transitOption}
                  onChange={(e) =>
                    setTransitOption((prev) =>
                      prev === e.target.value ? null : e.target.value
                    )
                  }
                >
                  <Radio className="custom-radio" value="typeFile">
                    {t("eachTypeFile")}
                  </Radio>
                  <Radio className="custom-radio" value="allFiles">
                    {t("allInOneFile")}
                  </Radio>
                </Radio.Group>

                <Divider style={{ margin: 0 }} />
                <Checkbox className="custom-checkbox">
                  {t("sendForwardFile")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("sendEmptyCODECO")}
                </Checkbox>
              </Row>
            </Col>
            {/* Divider */}
            <Col xs={0} sm={0} md={1} style={{ minWidth: 8 }}>
              <Divider type="vertical" style={{ margin: 0, height: "100%" }} />
            </Col>
            {/* CODECO Options */}
            <Col xs={24} sm={12} md={6}>
              <Row gutter={[12, 12]} wrap>
                <Checkbox className="custom-checkbox">
                  {t("allCODECOCY")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("allCODEShipside")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("allCODECOFile")}
                </Checkbox>
                <Col style={{ padding: 0 }} span={24}>
                  <Checkbox className="custom-checkbox">
                    {t("loading")}
                  </Checkbox>
                </Col>
                <Checkbox className="custom-checkbox">
                  {t("discharge")}
                </Checkbox>
              </Row>
            </Col>

            {/* Additional operations */}
            <Col xs={24} sm={12} md={5}>
              <Row gutter={[12, 12]} wrap>
                <Checkbox className="custom-checkbox">{t("stuffing")}</Checkbox>
                <Col style={{ padding: 0 }} span={24}>
                  <Checkbox className="custom-checkbox">
                    {t("unstuffing")}
                  </Checkbox>
                </Col>
                <Checkbox className="custom-checkbox">
                  {t("deliverGate")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("emptyPropose")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("containerRepair")}
                </Checkbox>
              </Row>
            </Col>

            <Col xs={24} sm={12} md={5}>
              <Row gutter={[12, 12]} wrap>
                <Col style={{ padding: 0 }} span={24}>
                  <Checkbox className="custom-checkbox">
                    {t("emptyGate")}
                  </Checkbox>
                </Col>
                <Checkbox className="custom-checkbox">
                  {t("fullExportGate")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("emptyShipGate")}
                </Checkbox>
                <Checkbox className="custom-checkbox">
                  {t("fullExportShipGate")}
                </Checkbox>
              </Row>
            </Col>
          </Row>
        </>
      }
      content3={
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Row gutter={12} wrap align="middle">
            <Col xs={24} sm={12} md={6}>
              <Cinput style={{ width: "100%", height: 38 }} placeholder="*" />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Cinput style={{ width: "100%", height: 38 }} placeholder="*" />
            </Col>
            <Col xs={24} sm={4} md={2} style={{ minWidth: 48 }}>
              <div
                style={{
                  backgroundColor: "#5DC9EF",
                  height: 38,
                  width: "100%",
                  borderRadius: 8,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                }}
              >
                <FaPlay />
              </div>
            </Col>
            <Col xs={24} sm={24} md={10}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    height: 38,
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </div>
            </Col>
          </Row>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={1}
            gridRef={React.createRef()}
            showSearch={false}
            showActionButtons={true}
            actionButtonsProps={{}}
          />
        </div>
      }
      content4={
        <>
          <Tabs className="custom-tabs" defaultActiveKey="1" items={items} />
        </>
      }
    />
  );
}

export default EDISubmissionSetup;
