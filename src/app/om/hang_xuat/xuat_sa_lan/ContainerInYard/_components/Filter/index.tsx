/* eslint-disable @typescript-eslint/no-explicit-any */
import Cselect from "@/components/basicUI/Cselect";
import { hangNoiNgoaiAllOptions } from "@/model/enumDropdown";
import { Button, Col, Form, Row } from "antd";
import { useSelectOpr } from "../../hooks/useSelectOpr";
import {
  htvcOption,
  localSizeOption,
  methodOpiton,
  statusOption,
  tlhqOption,
} from "../../types/enum";
import { FilterProps, FormValues } from "./type";
import { useEffect } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import ContReport from "@/components/report/ContReport";
import "./index.scss";

const parseNumber = (value: any): number => {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    // loại bỏ tất cả ký tự không phải số, dấu trừ, dấu chấm
    // xử lý chuỗi có dấu phân nghìn như "18,500" hay "18.500"
    const cleaned = value.replace(/[^\d.-]/g, "");
    const parsed = Number(cleaned);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};


function Filter({ selectOption, shipData, onFilter, fullData }: FilterProps) {
  const [form] = Form.useForm<FormValues>();
  const { oprOptions, loading } = useSelectOpr(shipData?.shipKey ?? null);

  const onFinish = (values: FormValues) => {
    onFilter?.(values);
  };
  useEffect(() => {
    form.resetFields();
  }, [form, shipData]);

const normalizedFullData = fullData
  ? {
      ...fullData,
      totalWeight: parseNumber((fullData as any).totalWeight),
    }
  : fullData;


  return (
    <div className="filter-container">
      <Form form={form} onFinish={onFinish} className="from-quey">
        <Row gutter={[12, 12]}>
          <Col span={6}>
            <Form.Item name="localSize" style={{ margin: 0 }}>
              <Cselect
                label="Kích cỡ"
                mode="multiple"
                allowClear
                options={localSizeOption}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="cargoType" style={{ margin: 0 }}>
              <Cselect
                label="Loại hàng"
                mode="multiple"
                allowClear
                options={selectOption.cargoOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="block" style={{ margin: 0 }}>
              <Cselect
                label="Block"
                mode="multiple"
                allowClear
                options={selectOption.blockOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="area" style={{ margin: 0 }}>
              <Cselect
                label="Area"
                mode="multiple"
                allowClear
                options={selectOption.areaOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="method" style={{ margin: 0 }}>
              <Cselect label="Phương án" allowClear options={methodOpiton} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="oprCd" style={{ margin: 0 }}>
              <Cselect
                label="Hãng khai thác"
                allowClear
                options={oprOptions || []}
                loading={loading}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="brage" style={{ margin: 0 }}>
              <Cselect label="Sà lan" options={[]} allowClear />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="isLocal" style={{ margin: 0 }}>
              <Cselect
                label="Hàng nội/ngoại"
                allowClear
                options={hangNoiNgoaiAllOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="tlhq" style={{ margin: 0 }}>
              <Cselect label="TLHQ" options={tlhqOption} allowClear />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="status" style={{ margin: 0 }}>
              <Cselect label="Trạng thái" options={statusOption} allowClear />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="soCV" style={{ margin: 0 }}>
              <Cselect label="Số công văn" options={[]} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="htvc" style={{ margin: 0 }}>
              <Cselect label="Hình thức vận chuyển" options={htvcOption} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="port" style={{ margin: 0 }}>
              <CInputLabel label="Cảng giao nhận" disabled />
            </Form.Item>
          </Col>
          <Col span={21}>
            <ContReport
              fullData={normalizedFullData}
              hiddenItems={["20r", "40r", "45r"]}
            />
          </Col>
          <Col span={3} style={{ textAlign: "right" }}>
            <Button htmlType="submit" className="btn-query" type="default">
              <AiOutlineLoading3Quarters size={20} />
              Try vấn
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
}

export default Filter;
