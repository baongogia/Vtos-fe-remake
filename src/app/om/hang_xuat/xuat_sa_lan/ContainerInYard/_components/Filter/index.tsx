/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import Cselect from "@/components/basicUI/Cselect";
import { hangNoiNgoaiAllOptions } from "@/model/enumDropdown";
import { Button, Col, Form, Row } from "antd";
import {
  htvcOption,
  localSizeOption,
  methodOpiton,
  statusOption,
  tlhqOption,
} from "../../types/enum";
import { FilterProps, FormValues } from "./type";
import { useCallback, useEffect, useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import ContReport from "@/components/report/ContReport";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { useTranslations } from "next-intl";
import { SelectServices } from "@/services/Select/select.service";
import CcheckBox from "@/components/basicUI/CcheckBox";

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

function Filter({
  selectOption,
  shipData,
  onFilter,
  fullData,
  onOpenSearch,
  cntrNoList: cntrNoListProp,
}: FilterProps & { onOpenSearch?: () => void; cntrNoList?: string[] }) {
  const t = useTranslations("ContainerListChange");
  const [form] = Form.useForm<FormValues>();
  const [soCongVanOptions, setSoCongVanOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [bargeOptions, setBargeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [operatorOptions, setOperatorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [localCntrNoCount, setLocalCntrNoCount] = useState<number>(
    (cntrNoListProp && cntrNoListProp.length) || 0
  );
  const [createdAtCheck, setDateChecks] = useState({
    createdAt: false,
  });

  const toggleModal = () => {
    if (onOpenSearch) onOpenSearch();
  };

  const fetchFilter = useCallback(async (shipKey: string) => {
    const searchFilter: any = [];
    try {
      const resSoCongVan = await SelectServices.selectSoCongVan(
        searchFilter,
        shipKey
      );
      const soCongVanData = resSoCongVan.data.map((item: any) => ({
        label: item,
        value: item,
      }));
      setSoCongVanOptions(soCongVanData);

      const resBarge = await SelectServices.selectBarge(searchFilter);
      const bargeData = resBarge?.data?.data.map((item: any) => ({
        label: item.label,
        value: item.value,
      }));
      setBargeOptions(bargeData);

      const resOperator = await SelectServices.selectOprManifest(
        searchFilter,
        shipKey
      );
      const operatorData = resOperator?.data?.data.map((item: any) => ({
        label: item.label,
        value: item.value,
      }));
      setOperatorOptions(operatorData);
    } catch (error) {
      console.log("Error fetching filter data:", error);
    }
  }, []);

  useEffect(() => {
    fetchFilter(shipData?.shipKey || "");
  }, [shipData]);

  const onFinish = (values: FormValues) => {
    const payload = {
      ...values,
      cntrNoFilter:
        cntrNoListProp && cntrNoListProp.length ? cntrNoListProp : undefined,
    };
    onFilter?.(payload);
  };
  useEffect(() => {
    form.resetFields();
  }, [form, shipData]);

  useEffect(() => {
    const list = cntrNoListProp || [];
    setLocalCntrNoCount(list.length);
    // set field ẩn
    form.setFieldsValue({ cntrNoFilter: list });
    // submit form nếu có container (hoặc tuỳ bạn muốn submit luôn kể cả rỗng)
    // chỉ submit khimounted và khi parent thực sự thay đổi list
    if (form) {
      form.submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cntrNoListProp]);

  const normalizedFullData = fullData
    ? {
        ...fullData,
        totalWeight: parseNumber((fullData as any).totalWeight),
      }
    : fullData;

  const handleDateChange = (key: keyof typeof createdAtCheck) => {
    if (key === "createdAt") {
      const allSelected = !createdAtCheck.createdAt;
      setDateChecks({
        createdAt: allSelected,
      });
    }
  };

  useEffect(() => {
    if (!createdAtCheck.createdAt) {
      form.setFieldsValue({ terminalCD: undefined });
    }
  }, [createdAtCheck.createdAt, form]);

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
            <Form.Item name="blockList" style={{ margin: 0 }}>
              <Cselect
                label="Block"
                mode="multiple"
                allowClear
                options={selectOption.blockOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="areaList" style={{ margin: 0 }}>
              <Cselect
                label="Area"
                mode="multiple"
                allowClear
                options={selectOption.areaOptions}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="cjModeCD" style={{ margin: 0 }}>
              <Cselect label="Phương án" allowClear options={methodOpiton} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="oprCD" style={{ margin: 0 }}>
              <Cselect
                label="Hãng khai thác"
                options={operatorOptions}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="bargeCD" style={{ margin: 0 }}>
              <Cselect label="Sà lan" options={bargeOptions} allowClear />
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
            <Form.Item name="cTLHQ" style={{ margin: 0 }}>
              <Cselect label="TLHQ" options={tlhqOption} allowClear />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="cmStatus" style={{ margin: 0 }}>
              <Cselect label="Trạng thái" options={statusOption} allowClear />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="soCongVan" style={{ margin: 0 }}>
              <Cselect label="Số công văn" options={soCongVanOptions} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="isTruckBarge" style={{ margin: 0 }}>
              <Cselect label="Hình thức vận chuyển" options={htvcOption} />
            </Form.Item>
          </Col>
          <Col span={6} style={{ display: "flex", gap: "12px" }}>
            <Form.Item name="terminalCD" style={{ margin: 0, width: "100%" }}>
              <CInputLabel
                label="Cảng giao nhận"
                disabled={!createdAtCheck.createdAt}
              />
            </Form.Item>

            <CcheckBox
              checked={createdAtCheck.createdAt}
              onChange={() => handleDateChange("createdAt")}
            >
              {/* {t("unberthToBuoy")} */}
            </CcheckBox>
          </Col>
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Col>
              <ContReport
                fullData={normalizedFullData}
                hiddenItems={["20r", "40r", "45r"]}
              />
            </Col>
            <Col style={{ textAlign: "right", width: "max-content" }}>
              <div
                style={{
                  borderRadius: "4px",
                  fontWeight: "bold",
                  float: "left",
                  // backgroundColor: "white",
                }}
              >
                <Cbutton
                  origin={{
                    bgcolor: "#FFF",
                    color: "#5DC9EF",
                    hoverBgColor: "#5DC9EF",
                    hoverColor: "#fff",
                    border: "1px solid #5DC9EF",
                  }}
                  onClick={toggleModal}
                >
                  {t("searchCont")}
                </Cbutton>
                {/* <SearchContainer
                  isOpen={shipData?.shipKey ? isSearchContainerOpen : false}
                  onClose={() => setIsSearchContainerOpen(false)}
                  onSubmit={(data) => {
                    setCntrNoList(data);
                    setIsSearchContainerOpen(false);
                    form.submit();
                  }}
                /> */}
                <span
                  style={{
                    paddingLeft: "4px",
                    paddingRight: "12px",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    // backgroundColor: "white",
                    // color: "black",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  ({localCntrNoCount} cont)
                </span>
              </div>
              <Button htmlType="submit" className="btn-query" type="default">
                <AiOutlineLoading3Quarters size={20} />
                Truy vấn
              </Button>
            </Col>
          </div>
        </Row>
      </Form>
    </div>
  );
}

export default Filter;
