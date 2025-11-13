import React from "react";
import { Col, Form, Button, FormInstance } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";

type Props = {
  filterTableForm: FormInstance;
  onShowBayMap: () => void;
  onYardEdit: () => void;
  onDeleteRow: () => void;
  onSuccess: () => void;
  t: (k: string) => string;
};

const YardJobToolbar: React.FC<Props> = ({
  filterTableForm,
  onShowBayMap,
  onYardEdit,
  onDeleteRow,
  onSuccess,
  t,
}) => {
  return (
    <div className="yardJob-area">
      <Form form={filterTableForm} name="validateOnly" layout="vertical">
        <div className="filter-area">
          <div style={{ display: "flex", width: "50%", gap: "12px" }}>
            <Col className="gutter-row filter-field">
              <Form.Item name="cntrNo">
                <CInputLabel
                  label={`${t("contnumber")}`}
                  style={{ height: "36px" }}
                />
              </Form.Item>
            </Col>
            <Col className="gutter-row filter-field">
              <Form.Item name="cYardJob">
                <CjobTypeSelect
                  label={`${t("jobType")}`}
                  style={{ height: "36px" }}
                />
              </Form.Item>
            </Col>
          </div>
          <div className="btns-area">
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
                onClick={onShowBayMap}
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
                onClick={onYardEdit}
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
                onClick={onDeleteRow}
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
                onClick={onSuccess}
              >
                {t("success")}
              </Button>
            </Col>
          </div>
        </div>
      </Form>
    </div>
  );
};

export default YardJobToolbar;
