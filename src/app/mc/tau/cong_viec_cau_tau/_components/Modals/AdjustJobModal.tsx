/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cmodal from "@/components/basicUI/Cmodal";
import Cselect from "@/components/basicUI/Cselect";
import { SelectOption } from "@/model/select";
import { Divider, Form, Input } from "antd";
// CheckboxChangeEvent removed — migrated checkbox to Form.Item
import React from "react";
import { dtoCraneJob, FormValuesAdjust } from "../../types";

type Props = {
  visible: boolean;
  onSave: (values: any) => void;
  onCancel: () => void;
  t?: (k: string) => string;
  truckTypeOptions?: SelectOption[];
  rowSelected?: dtoCraneJob;
  shipKey?: string;
  loading: boolean;
};

const AdjustJobModal: React.FC<Props> = ({
  visible,
  onSave,
  onCancel,
  t,
  rowSelected,
  truckTypeOptions,
  shipKey,
  loading,
}) => {
  const [form] = Form.useForm<FormValuesAdjust>();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (visible) {
      form.setFieldsValue({
        cMaLoaiPT2: rowSelected?.cMaLoaiPT1,
        isChangeAll: false,
        sealNo: rowSelected?.sealNo,
        sealNo1: rowSelected?.sealNo1,
        sealNo2: rowSelected?.sealNo2,
        remark: rowSelected?.remark,
        id: rowSelected?.id,
        shipKey: shipKey,
      });
    } else {
      form.resetFields();
    }
  }, [visible, rowSelected, form, shipKey]);

  return (
    <Cmodal
      className="shipJob__modal"
      open={visible}
      title={
        <p className="hearderModal">{t ? t("adjustJobTitle") : "Adjust Job"}</p>
      }
      width={800}
      onOk={() => form.submit()}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "right",
            gap: "5px",
          }}
        >
          <Cbutton
            className="ant-btn ant-btn-primary"
            origin={{
              bgcolor: "white",
              color: "#198803ff",
              hoverBgColor: "#198803ff",
              hoverColor: "#fff",
              border: "1px solid #198803ff",
            }}
            loading={loading}
            onClick={() => form.submit()}
          >
            {t ? t("save") : "Save"}
          </Cbutton>
          <Cbutton
            className="ant-btn ant-btn-danger"
            origin={{
              bgcolor: "white",
              color: "rgba(235, 11, 11, 1)",
              hoverBgColor: "rgba(235, 11, 11, 1)",
              hoverColor: "#fff",
              border: "1px solid  rgba(235, 11, 11, 1)",
            }}
            onClick={() => {
              form.resetFields();
              onCancel();
            }}
          >
            {t ? t("cancel") : "Cancel"}
          </Cbutton>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => {
          console.log("AdjustJobModal submit", values);
          onSave(values);
        }}
      >
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          {t ? t("trailer") : "Trailer"}
        </Divider>
        <div className="xekeo">
          <Form.Item name="cMaLoaiPT2">
            <Cselect
              placeholder={t ? t("trailerInfo") : "Trailer info"}
              showSearch
              style={{ width: 200 }}
              options={truckTypeOptions}
            />
          </Form.Item>
          <Form.Item name="isChangeAll" valuePropName="checked">
            <CcheckBox className="my-custom-checkbox">
              {t ? t("changeAll") : "Change all"}
            </CcheckBox>
          </Form.Item>
        </div>

        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          {t ? t("sealNo") : "Seal No"}
        </Divider>
        <div className="xekeo">
          <Form.Item name="sealNo" style={{ marginRight: 8 }}>
            <Input
              placeholder={t ? t("sealNo") : "Seal No"}
              style={{ width: 200 }}
            />
          </Form.Item>
          <Form.Item name="sealNo1" style={{ marginRight: 8 }}>
            <Input placeholder="Seal No1" style={{ width: 200 }} />
          </Form.Item>
          <Form.Item name="sealNo2">
            <Input placeholder="Seal No2" style={{ width: 200 }} />
          </Form.Item>
        </div>

        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          {t ? t("notes") : "Notes"}
        </Divider>
        <Form.Item name="remark">
          <Input.TextArea
            rows={4}
            style={{ color: "#999", fontSize: "16px" }}
          />
        </Form.Item>
        <Form.Item hidden name="id"></Form.Item>
        <Form.Item hidden name="shipKey"></Form.Item>
      </Form>
    </Cmodal>
  );
};

export default AdjustJobModal;
