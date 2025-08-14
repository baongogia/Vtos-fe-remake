import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col } from 'antd';
import CInputLabel from '@/components/basicUI/CInputLabel';
import { ContainerData } from '@/model/billing/containerData';
import { useTranslations } from 'next-intl';

interface CargoTypeModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (data: Partial<ContainerData>) => void;
  cargoType: string;
  initialData?: Partial<ContainerData>;
}

const CargoTypeModal: React.FC<CargoTypeModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  cargoType,
  initialData = {}
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const t = useTranslations("UnloadCont");

  useEffect(() => {
    if (visible && initialData) {
      form.setFieldsValue(initialData);
    }
  }, [visible, initialData, form]);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      onConfirm(values);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  const renderFields = () => {
    switch (cargoType) {
      case 'DG': // DANGEROUS
        return (
          <Row gutter={[16, 8]}>
            <Col span={12}>
              <Form.Item name="class" rules={[{ required: true, message: t("warning.Required", { fields: t("class") }) }]}>
                <CInputLabel label={t("class")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unno" rules={[{ required: true, message: t("warning.Required", { fields: t("unno") }) }]}>
                <CInputLabel label={t("unno")} />
              </Form.Item>
            </Col>
          </Row>
        );

      case 'OG': // OOG
        return (
          <>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Form.Item name="oogTop" rules={[{ required: true, message: t("warning.Required", { fields: t("oogTop") }) }]}>
                  <CInputLabel label={t("oogTop")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogLeft" rules={[{ required: true, message: t("warning.Required", { fields: t("oogLeft") }) }]}>
                  <CInputLabel label={t("oogLeft")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogRight" rules={[{ required: true, message: t("warning.Required", { fields: t("oogRight") }) }]}>
                  <CInputLabel label={t("oogRight")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Form.Item name="oogBack" rules={[{ required: true, message: t("warning.Required", { fields: t("oogBack") }) }]}>
                  <CInputLabel label={t("oogBack")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogFront" rules={[{ required: true, message: t("warning.Required", { fields: t("oogFront") }) }]}>
                  <CInputLabel label={t("oogFront")} />
                </Form.Item>
              </Col>
            </Row>
          </>
        );

      case 'OD': // OOG & DG
        return (
          <>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Form.Item name="class" rules={[{ required: true, message: t("warning.Required", { fields: t("class") }) }]}>
                  <CInputLabel label={t("class")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="unno" rules={[{ required: true, message: t("warning.Required", { fields: t("unno") }) }]}>
                  <CInputLabel label={t("unno")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Form.Item name="oogTop" rules={[{ required: true, message: t("warning.Required", { fields: t("oogTop") }) }]}>
                  <CInputLabel label={t("oogTop")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogLeft" rules={[{ required: true, message: t("warning.Required", { fields: t("oogLeft") }) }]}>
                  <CInputLabel label={t("oogLeft")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogRight" rules={[{ required: true, message: t("warning.Required", { fields: t("oogRight") }) }]}>
                  <CInputLabel label={t("oogRight")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Form.Item name="oogBack" rules={[{ required: true, message: t("warning.Required", { fields: t("oogBack") }) }]}>
                  <CInputLabel label={t("oogBack")} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="oogFront" rules={[{ required: true, message: t("warning.Required", { fields: t("oogFront") }) }]}>
                  <CInputLabel label={t("oogFront")} />
                </Form.Item>
              </Col>
            </Row>
          </>
        );

      case 'DR': // REEFER & DG
        return (
          <>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Form.Item name="temperature" rules={[{ required: true, message: t("warning.Required", { fields: t("temperature") }) }]}>
                  <CInputLabel label={t("temperature")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="vent" rules={[{ required: true, message: t("warning.Required", { fields: t("vent") }) }]}>
                  <CInputLabel label={t("vent")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Form.Item name="ventUnit" rules={[{ required: true, message: t("warning.Required", { fields: t("ventUnit") }) }]}>
                  <CInputLabel label={t("ventUnit")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="class" rules={[{ required: true, message: t("warning.Required", { fields: t("class") }) }]}>
                  <CInputLabel label={t("class")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Form.Item name="unno" rules={[{ required: true, message: t("warning.Required", { fields: t("unno") }) }]}>
                  <CInputLabel label={t("unno")} />
                </Form.Item>
              </Col>
            </Row>
          </>
        );

      case 'RF': // REEFER
        return (
          <>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Form.Item name="temperature" rules={[{ required: true, message: t("warning.Required", { fields: t("temperature") }) }]}>
                  <CInputLabel label={t("temperature")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="vent" rules={[{ required: true, message: t("warning.Required", { fields: t("vent") }) }]}>
                  <CInputLabel label={t("vent")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Form.Item name="ventUnit" rules={[{ required: true, message: t("warning.Required", { fields: t("ventUnit") }) }]}>
                  <CInputLabel label={t("ventUnit")} />
                </Form.Item>
              </Col>
            </Row>
          </>
        );

      default:
        return null;
    }
  };
  return (
    <Modal
      title={t("cargoTypeDetail")}
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          {t("cancel")}
        </Button>,
        <Button key="confirm" type="primary" loading={loading} onClick={handleConfirm}>
          {t("ok")}
        </Button>,
      ]}
      width={600}
      className="cargo-type-modal"
    >
      <Form form={form} layout="vertical">
        {renderFields()}
      </Form>
    </Modal>
  );
};

export default CargoTypeModal;
