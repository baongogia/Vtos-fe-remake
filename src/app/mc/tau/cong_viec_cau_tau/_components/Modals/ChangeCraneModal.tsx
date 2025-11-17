/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Cmodal from "@/components/basicUI/Cmodal";
import { Divider, Form } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { FaExchangeAlt } from "react-icons/fa";
import { SelectOption } from "@/model/select";
import Cselect from "@/components/basicUI/Cselect";
import {
  dtoCraneJob,
  FormValuesChange,
} from "@/app/mc/tau/cong_viec_cau_tau/types";
import Cbutton from "@/components/basicUI/Cbutton";

type Props = {
  visible: boolean;
  onSave: (values: FormValuesChange) => void;
  onCancel: () => void;
  t?: (k: string) => string;
  quayCraneOptions: SelectOption[];
  rowSelected?: dtoCraneJob | null;
  loadingChange?: boolean;
};

const ChangeCraneModal: React.FC<Props> = ({
  visible,
  onSave,
  onCancel,
  t,
  quayCraneOptions,
  rowSelected,
  loadingChange,
}) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (visible) {
      form.setFieldsValue({
        cMaLoaiPT1: rowSelected?.cMaLoaiPT1,
        id: rowSelected?.id,
      });
    } else {
      form.resetFields();
    }
  }, [visible, rowSelected, form]);

  const handleFinish = (values: any) => {
    onSave(values);
  };

  return (
    <Cmodal
      className="shipJob__modal"
      open={visible}
      title={
        <p className="hearderModal">{t ? t("changeCrane") : "Change Crane"}</p>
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
            loading={loadingChange}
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
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Divider
          style={{ borderColor: "#808080", color: "#5DC9EF" }}
          orientation="left"
          orientationMargin="0"
        >
          Cẩu tàu
        </Divider>

        <div className="xekeo">
          <Form.Item name="cMaLoaiPT1">
            <CInputLabel label={t ? t("crane") : "Crane"} disabled />
          </Form.Item>
          <FaExchangeAlt size={50} style={{ color: "#5DC9EF" }} />
          <Form.Item
            name="cMaLoaiPT1New"
            rules={[
              {
                required: true,
                message: t ? t("changeCrane") : "Please select crane",
              },
            ]}
          >
            <Cselect
              options={quayCraneOptions}
              allowClear={false}
              placeholder={t ? t("changeCrane") : "Change to"}
              style={{ minWidth: 240 }}
            />
          </Form.Item>
        </div>
        <Form.Item hidden name="id"></Form.Item>
      </Form>
    </Cmodal>
  );
};

export default ChangeCraneModal;
