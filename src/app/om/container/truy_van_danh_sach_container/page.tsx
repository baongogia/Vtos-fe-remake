/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import LayoutContent from "@/components/layoutContent";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
import Cinput from "@/components/basicUI/Cinput";
import { BiSearchAlt } from "react-icons/bi";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";

interface ContainerListQuery {
  Masid: number;
  stt: number;
  status: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  cargoWeight: number;
  vgm: number;
  weightGroup: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  owner: string;
  cargoType: string;
  cargoDescription: string;
  class: string;
  unno: string;
  temperature: number;
  notes: string;
  oogTop: number;
  oogLeft: number;
  oogRight: number;
  oogBack: number;
  oogFront: number;
  paymentTerms: string;
  unloadingInstructions: string;
}

// Declare valMasidation rules for fields
const ruleFields = {
  stt: Number,
  status: String,
  containerNumber: String,
  operator: String,
  size: String,
  isoSize: String,
  feType: String,
  cargoWeight: Number,
  vgm: Number,
  weightGroup: String,
  portOfLoading: String,
  dischargePort: String,
  destinationPort: String,
  owner: String,
  cargoType: String,
  cargoDescription: String,
  class: String,
  unno: String,
  temperature: Number,
  notes: String,
  oogTop: Number,
  oogLeft: Number,
  oogRight: Number,
  oogBack: Number,
  oogFront: Number,
  paymentTerms: String,
  unloadingInstructions: String,
};

const fieldConfig = generateFieldConfig(ruleFields);

const ContainerListQuery = () => {
  const t = useTranslations("ContainerListQuery");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);

  // Sample data
  const [data] = useState<ContainerListQuery[]>([
    {
      Masid: 1,
      stt: 1,
      status: "Available",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 15000,
      vgm: 16000,
      weightGroup: "Heavy",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      owner: "Company X",
      cargoType: "Hazardous",
      cargoDescription: "Chemical substances",
      class: "Class 1",
      unno: "UN1234",
      temperature: -5,
      notes: "Handle with care",
      oogTop: 0.5,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "30 days after delivery",
      unloadingInstructions: "Unload from the left side",
    },
    {
      Masid: 2,
      stt: 2,
      status: "In transit",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 12000,
      vgm: 12500,
      weightGroup: "Medium",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      owner: "Company Y",
      cargoType: "Perishable",
      cargoDescription: "Frozen seafood",
      class: "Class 2",
      unno: "UN5678",
      temperature: -18,
      notes: "Requires freezing",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Unload quickly to prevent thawing",
    },
    {
      Masid: 3,
      stt: 3,
      status: "Delivered",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 20000,
      vgm: 21000,
      weightGroup: "Heavy",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      owner: "Company Z",
      cargoType: "General cargo",
      cargoDescription: "Electronic goods",
      class: "Class 3",
      unno: "UN9012",
      temperature: 10,
      notes: "Keep in dry conditions",
      oogTop: 0.6,
      oogLeft: 0.3,
      oogRight: 0.2,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "Net 60",
      unloadingInstructions: "Use a forklift for unloading",
    },
    {
      Masid: 4,
      stt: 4,
      status: "Pending",
      containerNumber: "C004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 10000,
      vgm: 10500,
      weightGroup: "Light",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      owner: "Company W",
      cargoType: "Fragile",
      cargoDescription: "Glassware",
      class: "Class 4",
      unno: "UN3456",
      temperature: 20,
      notes: "Handle with extra care",
      oogTop: 0.1,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0,
      oogFront: 0,
      paymentTerms: "Upon receipt",
      unloadingInstructions: "Use soft lifting equipment",
    },
    {
      Masid: 5,
      stt: 5,
      status: "In storage",
      containerNumber: "C005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 18000,
      vgm: 19000,
      weightGroup: "Heavy",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      owner: "Company V",
      cargoType: "Textiles",
      cargoDescription: "Clothing materials",
      class: "Class 5",
      unno: "UN7890",
      temperature: 15,
      notes: "Keep dry",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0,
      oogFront: 0.2,
      paymentTerms: "Net 30",
      unloadingInstructions: "Standard unloading procedures",
    },
    {
      Masid: 6,
      stt: 6,
      status: "Available",
      containerNumber: "C006",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 13000,
      vgm: 13500,
      weightGroup: "Medium",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      owner: "Company U",
      cargoType: "Furniture",
      cargoDescription: "Office furniture",
      class: "Class 6",
      unno: "UN1357",
      temperature: 18,
      notes: "No special handling required",
      oogTop: 0.4,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.2,
      paymentTerms: "Net 45",
      unloadingInstructions: "Use pallet jacks for unloading",
    },
    {
      Masid: 7,
      stt: 7,
      status: "In transit",
      containerNumber: "C007",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 22000,
      vgm: 23000,
      weightGroup: "Heavy",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      owner: "Company T",
      cargoType: "Metals",
      cargoDescription: "Steel beams",
      class: "Class 7",
      unno: "UN2468",
      temperature: 25,
      notes: "Ensure protective cover",
      oogTop: 0,
      oogLeft: 0.1,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Use crane for unloading",
    },
    {
      Masid: 8,
      stt: 8,
      status: "Delivered",
      containerNumber: "C008",
      operator: "Operator H",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 14000,
      vgm: 14500,
      weightGroup: "Medium",
      portOfLoading: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      owner: "Company S",
      cargoType: "Food products",
      cargoDescription: "Canned goods",
      class: "Class 8",
      unno: "UN8642",
      temperature: 5,
      notes: "Keep at room temperature",
      oogTop: 0.2,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0,
      oogFront: 0.4,
      paymentTerms: "Net 60",
      unloadingInstructions: "Use dolly for unloading",
    },
    {
      Masid: 9,
      stt: 9,
      status: "Available",
      containerNumber: "C009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 16000,
      vgm: 17000,
      weightGroup: "Heavy",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      owner: "Company R",
      cargoType: "Automotive parts",
      cargoDescription: "Car engines",
      class: "Class 9",
      unno: "UN9753",
      temperature: 15,
      notes: "Secure tightly",
      oogTop: 0.3,
      oogLeft: 0.1,
      oogRight: 0.2,
      oogBack: 0.4,
      oogFront: 0.5,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Use specialized lifting equipment",
    },
    {
      Masid: 10,
      stt: 10,
      status: "In storage",
      containerNumber: "C010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 11000,
      vgm: 11500,
      weightGroup: "Light",
      portOfLoading: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      owner: "Company Q",
      cargoType: "Pharmaceuticals",
      cargoDescription: "Medical supplies",
      class: "Class 10",
      unno: "UN2469",
      temperature: 2,
      notes: "Maintain low temperature",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Upon delivery",
      unloadingInstructions: "Use refrigerated truck for unloading",
    },
  ]);

  const columns = [
    {
      title: "",
      dataIndex: "key",
      width: "60px",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
      sorter: (a: any, b: any) => a.key - b.key,
      fixed: true,
    },
    {
      title: <Checkbox />,
      width: "50px",
      dataIndex: "select",
      key: "select",
      render: () => <Checkbox />,
    },
    {
      title: t("stt"),
      dataIndex: "stt",
      key: "stt",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) => a.stt - b.stt,
      width: "100px",
    },
    {
      title: t("status"),
      dataIndex: "status",
      key: "status",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.status.localeCompare(b.status),
      width: "100px",
    },
    {
      title: t("containerNumber"),
      dataIndex: "containerNumber",
      key: "containerNumber",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.containerNumber.localeCompare(b.containerNumber),
      width: "150px",
    },
    {
      title: t("operator"),
      dataIndex: "operator",
      key: "operator",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.operator.localeCompare(b.operator),
      width: "150px",
    },
    {
      title: t("size"),
      dataIndex: "size",
      key: "size",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.size.localeCompare(b.size),
      width: "100px",
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.isoSize.localeCompare(b.isoSize),
      width: "100px",
    },
    {
      title: t("feType"),
      dataIndex: "feType",
      key: "feType",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.feType.localeCompare(b.feType),
      width: "100px",
    },
    {
      title: t("cargoWeight"),
      dataIndex: "cargoWeight",
      key: "cargoWeight",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.cargoWeight - b.cargoWeight,
      width: "150px",
    },
    {
      title: t("weightGroup"),
      dataIndex: "weightGroup",
      key: "weightGroup",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.weightGroup.localeCompare(b.weightGroup),
      width: "150px",
    },
    {
      title: t("portOfLoading"),
      dataIndex: "portOfLoading",
      key: "portOfLoading",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.portOfLoading.localeCompare(b.portOfLoading),
      width: "150px",
    },
    {
      title: t("dischargePort"),
      dataIndex: "dischargePort",
      key: "dischargePort",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.dischargePort.localeCompare(b.dischargePort),
      width: "150px",
    },
    {
      title: t("destinationPort"),
      dataIndex: "destinationPort",
      key: "destinationPort",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.destinationPort.localeCompare(b.destinationPort),
      width: "150px",
    },
    {
      title: t("owner"),
      dataIndex: "owner",
      key: "owner",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.owner.localeCompare(b.owner),
      width: "150px",
    },
    {
      title: t("cargoType"),
      dataIndex: "cargoType",
      key: "cargoType",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.cargoType.localeCompare(b.cargoType),
      width: "150px",
    },
    {
      title: t("cargoDescription"),
      dataIndex: "cargoDescription",
      key: "cargoDescription",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.cargoDescription.localeCompare(b.cargoDescription),
      width: "200px",
    },
    {
      title: t("class"),
      dataIndex: "class",
      key: "class",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.class.localeCompare(b.class),
      width: "100px",
    },
    {
      title: t("unno"),
      dataIndex: "unno",
      key: "unno",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.unno.localeCompare(b.unno),
      width: "100px",
    },
    {
      title: t("temperature"),
      dataIndex: "temperature",
      key: "temperature",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.temperature - b.temperature,
      width: "150px",
    },
    {
      title: t("notes"),
      dataIndex: "notes",
      key: "notes",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.notes.localeCompare(b.notes),
      width: "200px",
    },
    {
      title: t("oogTop"),
      dataIndex: "oogTop",
      key: "oogTop",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.oogTop - b.oogTop,
      width: "150px",
    },
    {
      title: t("oogLeft"),
      dataIndex: "oogLeft",
      key: "oogLeft",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.oogLeft - b.oogLeft,
      width: "150px",
    },
    {
      title: t("oogRight"),
      dataIndex: "oogRight",
      key: "oogRight",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.oogRight - b.oogRight,
      width: "150px",
    },
    {
      title: t("oogBack"),
      dataIndex: "oogBack",
      key: "oogBack",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.oogBack - b.oogBack,
      width: "150px",
    },
    {
      title: t("oogFront"),
      dataIndex: "oogFront",
      key: "oogFront",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.oogFront - b.oogFront,
      width: "150px",
    },
    {
      title: t("paymentTerms"),
      dataIndex: "paymentTerms",
      key: "paymentTerms",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.paymentTerms.localeCompare(b.paymentTerms),
      width: "200px",
    },
    {
      title: t("unloadingInstructions"),
      dataIndex: "unloadingInstructions",
      key: "unloadingInstructions",
      editable: true,
      sorter: (a: ContainerListQuery, b: ContainerListQuery) =>
        a.unloadingInstructions.localeCompare(b.unloadingInstructions),
      width: "200px",
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;
    return {
      ...restCol,
      onCell: (record: ContainerListQuery) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: typeof col.title === "string" ? col.title : "",
        fieldConfig,
        dropdownOptions: dropdownOptions || undefined,
      }),
    };
  });

  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
              layout="inline"
            >
              <div style={{ flexGrow: 0.5 }} className="">
                {/* Choose vessel */}
                <Form.Item>
                  <Cinput placeholder={`${t("chontau")}`} />
                </Form.Item>
                {/* Check bopx */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        gap: "6px",
                      }}
                    >
                      <div style={{ fontWeight: "500", marginTop: "6px" }}>
                        {t("Characteristics")}
                      </div>{" "}
                      {/* Tiêu đề cho nhóm 1 */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          gap: "8px",
                        }}
                      >
                        <CcheckBox>{t("All")}</CcheckBox>
                        <CcheckBox>{t("Dry")}</CcheckBox>
                        <CcheckBox>{t("Reffer")}</CcheckBox>
                        <CcheckBox>{t("Other")}</CcheckBox>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        gap: "6px",
                      }}
                    >
                      <div style={{ fontWeight: "500" }}>{t("size")}</div>{" "}
                      {/* Tiêu đề cho nhóm 2 */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          gap: "8px",
                        }}
                      >
                        <CcheckBox>{t("All")}</CcheckBox>
                        <CcheckBox>{"20'"}</CcheckBox>
                        <CcheckBox>{"40'"}</CcheckBox>
                        <CcheckBox>{"45'"}</CcheckBox>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="vertical-divider"></div>
              {/* Vessel */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flexGrow: 1,
                  gap: "12px",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }} className="">
                  Cảng
                </div>
                <Form.Item>
                  <Cselect placeholder={`${t("chontau")}`} />
                </Form.Item>
                <Form.Item>
                  <Cselect placeholder={`${t("chontau")}`} />
                </Form.Item>
                <Form.Item>
                  <Cselect placeholder={`${t("chontau")}`} />
                </Form.Item>
              </div>
              <div className="vertical-divider"></div>
              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }} className="">
                  Thông tin container
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("chontau")}`} />
                  </Form.Item>
                </div>
              </div>
            </Form>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                float: "right",
                marginTop: "12px",
                backgroundColor: "white",
                color: "#EFB008",
              }}
            >
              <BiSearchAlt size={20} /> Truy vấn
            </Button>
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <InputSearch placeholder={t("search")} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                <ActionButtons
                  onAdd={() => console.log("")}
                  onSave={() => console.log("")}
                  onDelete={() => console.log("")}
                />
              </div>
            </div>
            <Form form={form} component={false}>
              <Ctable
                components={{
                  body: {
                    cell: EditableCell,
                  },
                }}
                columns={columns}
                pageSize={14}
                dataSource={data}
                // onRowDoubleClick={onRowDoubleClick}
                rowKey="Masid"
              />
            </Form>
          </>
        }
      />
      <Modal
        title={t("addModalTitle")}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical">
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 50%", paddingRight: "8px" }}>
              <Form.Item
                name="quantity"
                label={t("quantity")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("quantity"),
                  },
                ]}
              >
                <Input type="number" />
              </Form.Item>
              <Form.Item
                name="containerNumber"
                label={t("containerNumber")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("containerNumber"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="size"
                label={t("size")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("size"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="feType"
                label={t("feType")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("feType"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="vgm"
                label={t("vgm")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("vgm"),
                  },
                ]}
              >
                <Input type="number" />
              </Form.Item>
              <Form.Item
                name="secondarySealNumber"
                label={t("secondarySealNumber")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("secondarySealNumber"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </div>
            <div style={{ flex: "1 1 50%", paddingLeft: "8px" }}>
              <Form.Item
                name="blNumber"
                label={t("blNumber")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("blNumber"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="operator"
                label={t("operator")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("operator"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="isoSize"
                label={t("isoSize")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("isoSize"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="cargoWeight"
                label={t("cargoWeight")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("cargoWeight"),
                  },
                ]}
              >
                <Input type="number" />
              </Form.Item>
              <Form.Item
                name="category"
                label={t("category")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("category"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="sealNumber"
                label={t("sealNumber")}
                className="antd-form__item"
                required={false}
                rules={[
                  {
                    required: true,
                    message: t("fillIn") + t("sealNumber"),
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </div>
          </div>
          <Form.Item
            name="portOfLoading"
            label={t("portOfLoading")}
            className="antd-form__item"
            required={false}
            rules={[
              {
                required: true,
                message: t("fillIn") + t("portOfLoading"),
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              <IoIosAddCircle size={20} /> {t("add")}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ContainerListQuery;
