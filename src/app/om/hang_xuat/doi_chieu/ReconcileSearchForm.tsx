/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SearchContainer from "@/components/SearchContainer";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { Button, Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoIosSave } from "react-icons/io";

interface FormValues {
  shipKey?: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
  matchOption?: string;
  option?: string;
}

interface ReconcileSearchFormProps {
  form: any;
  onFinish: (values: FormValues) => void;
  cntrNo: string[];
  setCntrNo: (cntrNo: string[]) => void;
  handleCheckAll: () => void;
  handleCheckAllVGM: () => void;
}

const ReconcileSearchForm: React.FC<ReconcileSearchFormProps> = ({
  form,
  onFinish,
  cntrNo,
  setCntrNo,
  handleCheckAll,
  handleCheckAllVGM,
}) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("OMReconcile");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };

  return (
    <Form
      style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      form={form}
      onFinish={onFinish}
    >
      <Row gutter={12}>
        <Col className="gutter-row" span={5}>
          <Form.Item name="shipKey" style={{ margin: 0 }}>
            <InputShip onSelectShip={handleSelectShip} />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={5}>
          <Form.Item style={{ margin: 0 }} name="oprCD">
            <CoperatorSelect
              isOpr={true}
              label={t("kt")}
              style={{ width: "100%", height: "36px" }}
            />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={5}>
          <Form.Item style={{ margin: 0 }} name="status">
            <Cselect
              style={{ width: "100%", height: "36px" }}
              label={`${t("full/empty")}`}
              options={[
                { label: "", value: null },
                { label: "Full", value: "F" },
                { label: "Empty", value: "E" },
              ]}
            />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={4}>
          <Form.Item
            name="matchOption"
            style={{ margin: 0 }}
            initialValue="all_match"
          >
            <Radio.Group>
              <Radio value="all_match">{t("all")}</Radio>
              <Radio value="matched">{t("fit")}</Radio>
              <Radio value="unmatched">{t("nofit")}</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={5}>
          <Form.Item
            name="option"
            style={{ margin: 0 }}
            initialValue="all_list"
          >
            <Radio.Group>
              <Radio value="all_list">{t("all")}</Radio>
              <Radio value="loadingList">{t("exportlist")}</Radio>
              <Radio value="inYard">{t("inyard")}</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}></Row>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
        className=""
      >
        <div style={{ display: "flex", gap: "12px" }}>
          <Cbutton
            className="btn-add"
            origin={{
              bgcolor: "#FFF",
              color: "#5DC9EF",
              hoverBgColor: "#5DC9EF",
              hoverColor: "#fff",
              border: "1px solid gray",
            }}
            onClick={toggleModal}
          >
            {mes("searchCont")}
          </Cbutton>
          <SearchContainer
            isOpen={isSearchContainerOpen}
            onClose={() => setIsSearchContainerOpen(false)}
            onSubmit={(data) => {
              setCntrNo(data);
              setIsSearchContainerOpen(false);
              form.submit();
            }}
          />
          <span
            style={{
              paddingTop: "7px",
              paddingLeft: "4px",
              paddingRight: "12px",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "white",
              color: "black",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            ({cntrNo.length} cont)
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <Button
            className="btn-query"
            type="default"
            htmlType="submit"
            style={{
              padding: "12px",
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
          <Button
            className="btn-query"
            type="default"
            style={{
              paddingLeft: "24px",
              paddingRight: "24px",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "#5DC9EF",
              color: "white",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            onClick={handleCheckAllVGM}
          >
            <IoIosSave size={20} />
            {t("checkallvgm")}
          </Button>
          <Button
            className="btn-query"
            type="default"
            style={{
              paddingLeft: "24px",
              paddingRight: "24px",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "#5DC9EF",
              color: "white",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            onClick={handleCheckAll}
          >
            <IoIosSave size={20} />
            {t("checkall")}
          </Button>
        </div>
      </div>
    </Form>
  );
};

export default ReconcileSearchForm;
