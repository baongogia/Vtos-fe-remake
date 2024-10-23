/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import EditableCell from "@/components/editableCell";
import LayoutContent from "@/components/layoutContent";
import generateFieldConfig from "@/utils/client/validationEditCell";
import { Button, Checkbox, Form, Input, Modal, Radio } from "antd";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { IoIosAddCircle } from "react-icons/io";
// import { toast } from "react-toastify";
import { AiOutlineImport } from "react-icons/ai";
import Cinput from "@/components/basicUI/Cinput";
import { BiSearchAlt } from "react-icons/bi";
import Cselect from "@/components/basicUI/Cselect";

interface Reconcile {
  Masid: number;
  quantity: number;
  blNumber: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  cargoWeight: number;
  vgm: number;
  category: string;
  sealNumber: string;
  secondarySealNumber: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  direction: string;
  gnMethod: string;
  plan: string;
  cargoType: string;
  domesticOrForeign: string;
  class: string;
  union: string;
  temperature: number;
  transitPort: string;
}

// Declare valMasidation rules for fields
const ruleFields = {
  quantity: Number,
  blNumber: String,
  containerNumber: String,
  operator: String,
  size: String,
  isoSize: String,
  feType: String,
  cargoWeight: Number,
  vgm: Number,
  category: String,
  sealNumber: String,
  secondarySealNumber: String,
  portOfLoading: String,
  dischargePort: String,
  destinationPort: String,
  direction: String,
  gnMethod: String,
  plan: String,
  cargoType: String,
  domesticOrForeign: String,
  class: String,
  union: String,
  temperature: String,
  transitPort: String,
};

const fieldConfig = generateFieldConfig(ruleFields);
const Reconcile = () => {
  const t = useTranslations("Reconcile");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  // const [editingRows, setEditingRows] = useState<number[]>([]);
  // const [selectedRows, setSelectedRows] = useState<number[]>([]);

  // Sample data
  const [data] = useState<Reconcile[]>([
    {
      Masid: 1,
      quantity: 100,
      blNumber: "BL001",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 20000,
      vgm: 21000,
      category: "General",
      sealNumber: "SN001",
      secondarySealNumber: "SSN001",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      direction: "North",
      gnMethod: "Air",
      plan: "Plan A",
      cargoType: "Hazardous",
      domesticOrForeign: "Domestic",
      class: "Class 1",
      union: "Union A",
      temperature: -5,
      transitPort: "Port D",
    },
    {
      Masid: 2,
      quantity: 200,
      blNumber: "BL002",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 15000,
      vgm: 15200,
      category: "Frozen",
      sealNumber: "SN002",
      secondarySealNumber: "SSN002",
      portOfLoading: "Port E",
      dischargePort: "Port F",
      destinationPort: "Port G",
      direction: "South",
      gnMethod: "Sea",
      plan: "Plan B",
      cargoType: "Perishable",
      domesticOrForeign: "Foreign",
      class: "Class 2",
      union: "Union B",
      temperature: -10,
      transitPort: "Port H",
    },
    {
      Masid: 3,
      quantity: 50,
      blNumber: "BL003",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 10000,
      vgm: 10500,
      category: "General",
      sealNumber: "SN003",
      secondarySealNumber: "SSN003",
      portOfLoading: "Port I",
      dischargePort: "Port J",
      destinationPort: "Port K",
      direction: "East",
      gnMethod: "Land",
      plan: "Plan C",
      cargoType: "General Cargo",
      domesticOrForeign: "Domestic",
      class: "Class 3",
      union: "Union C",
      temperature: 0,
      transitPort: "Port L",
    },
    {
      Masid: 4,
      quantity: 75,
      blNumber: "BL004",
      containerNumber: "C004",
      operator: "Operator D",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 18000,
      vgm: 18500,
      category: "Frozen",
      sealNumber: "SN004",
      secondarySealNumber: "SSN004",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      direction: "West",
      gnMethod: "Air",
      plan: "Plan D",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 4",
      union: "Union D",
      temperature: -20,
      transitPort: "Port P",
    },
    {
      Masid: 5,
      quantity: 120,
      blNumber: "BL005",
      containerNumber: "C005",
      operator: "Operator E",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 22000,
      vgm: 22500,
      category: "General",
      sealNumber: "SN005",
      secondarySealNumber: "SSN005",
      portOfLoading: "Port Q",
      dischargePort: "Port R",
      destinationPort: "Port S",
      direction: "North",
      gnMethod: "Sea",
      plan: "Plan E",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 5",
      union: "Union E",
      temperature: -15,
      transitPort: "Port T",
    },
    {
      Masid: 6,
      quantity: 80,
      blNumber: "BL006",
      containerNumber: "C006",
      operator: "Operator F",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 14000,
      vgm: 14200,
      category: "Frozen",
      sealNumber: "SN006",
      secondarySealNumber: "SSN006",
      portOfLoading: "Port U",
      dischargePort: "Port V",
      destinationPort: "Port W",
      direction: "South",
      gnMethod: "Land",
      plan: "Plan F",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 6",
      union: "Union F",
      temperature: -8,
      transitPort: "Port X",
    },
    {
      Masid: 7,
      quantity: 110,
      blNumber: "BL007",
      containerNumber: "C007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 17000,
      vgm: 17500,
      category: "General",
      sealNumber: "SN007",
      secondarySealNumber: "SSN007",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      direction: "East",
      gnMethod: "Air",
      plan: "Plan G",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 7",
      union: "Union G",
      temperature: 5,
      transitPort: "Port AB",
    },
    {
      Masid: 8,
      quantity: 90,
      blNumber: "BL008",
      containerNumber: "C008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 16000,
      vgm: 16500,
      category: "Frozen",
      sealNumber: "SN008",
      secondarySealNumber: "SSN008",
      portOfLoading: "Port AC",
      dischargePort: "Port AD",
      destinationPort: "Port AE",
      direction: "West",
      gnMethod: "Sea",
      plan: "Plan H",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 8",
      union: "Union H",
      temperature: -12,
      transitPort: "Port AF",
    },
    {
      Masid: 9,
      quantity: 60,
      blNumber: "BL009",
      containerNumber: "C009",
      operator: "Operator I",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 13000,
      vgm: 13500,
      category: "General",
      sealNumber: "SN009",
      secondarySealNumber: "SSN009",
      portOfLoading: "Port AG",
      dischargePort: "Port AH",
      destinationPort: "Port AI",
      direction: "North",
      gnMethod: "Land",
      plan: "Plan I",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 9",
      union: "Union I",
      temperature: 2,
      transitPort: "Port AJ",
    },
    {
      Masid: 10,
      quantity: 130,
      blNumber: "BL010",
      containerNumber: "C010",
      operator: "Operator J",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 24000,
      vgm: 24500,
      category: "Frozen",
      sealNumber: "SN010",
      secondarySealNumber: "SSN010",
      portOfLoading: "Port AK",
      dischargePort: "Port AL",
      destinationPort: "Port AM",
      direction: "South",
      gnMethod: "Air",
      plan: "Plan J",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 10",
      union: "Union J",
      temperature: -7,
      transitPort: "Port AN",
    },
  ]);

  // const [rowForms, setRowForms] = useState<{ [key: number]: Reconcile }>({});
  // const isEditing = (record: Reconcile) => editingRows.includes(record.Masid);

  // const onRowDoubleClick = (record: Reconcile) => {
  //   if (!isEditing(record)) {
  //     setEditingRows([...editingRows, record.Masid]);
  //     setRowForms((prev) => ({
  //       ...prev,
  //       [record.Masid]: { ...record },
  //     }));
  //   }
  // };

  // const saveAll = () => {
  //   try {
  //     const updatedRows: Reconcile[] = [];

  //     const updatedData = data.map((row) => {
  //       if (rowForms[row.Masid]) {
  //         const hasChanges = Object.keys(rowForms[row.Masid]).some(
  //           (key) =>
  //             rowForms[row.Masid][key as keyof Reconcile] !==
  //             row[key as keyof Reconcile]
  //         );

  //         if (hasChanges) {
  //           updatedRows.push(rowForms[row.Masid]);
  //           return { ...rowForms[row.Masid] };
  //         }
  //       }
  //       return row;
  //     });

  //     setData(updatedData);

  //     if (updatedRows.length > 0) {
  //       console.log("Updated rows:", updatedRows);
  //     } else {
  //       console.log("No rows updated.");
  //     }

  //     setEditingRows([]);
  //     setRowForms({});
  //   } catch (errInfo) {
  //     console.log("Save failed:", errInfo);
  //   }
  // };

  // const handleDelete = () => {
  //   const newData = data.filter((item) => !selectedRows.includes(item.Masid));
  //   setData(newData);
  //   setSelectedRows([]);
  // };

  // const handleAdd = (values: Reconcile) => {
  //   const newData = {
  //     ...values,
  //     Masid: data.length + 1,
  //   };
  //   toast.success("Thêm thành công");
  //   setData([...data, newData]);
  //   setModalVisible(false);
  //   form.resetFields();
  // };

  // const handleSelect = (Masid: number) => {
  //   const updatedSelectedRows = selectedRows.includes(Masid)
  //     ? selectedRows.filter((selectedMasid) => selectedMasid !== Masid)
  //     : [...selectedRows, Masid];
  //   setSelectedRows(updatedSelectedRows);
  // };

  // const handleSelectAll = (checked: boolean) => {
  //   if (checked) {
  //     setSelectedRows(data.map((row) => row.Masid));
  //   } else {
  //     setSelectedRows([]);
  //   }
  // };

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
      title: (
        <Checkbox
        // checked={selectedRows.length === data.length}
        // indeterminate={
        //   selectedRows.length > 0 && selectedRows.length < data.length
        // }
        // onChange={(e) => handleSelectAll(e.target.checked)}
        />
      ),
      width: "50px",
      dataIndex: "select",
      key: "select",
      render: () => (
        <Checkbox
        // checked={selectedRows.includes(record.Masid)}
        // onChange={() => handleSelect(record.Masid)}
        />
      ),
    },
    {
      title: t("quantity"),
      dataIndex: "quantity",
      key: "quantity",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.quantity - b.quantity,
      width: "100px",
    },
    {
      title: t("blNumber"),
      dataIndex: "blNumber",
      key: "blNumber",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.blNumber.localeCompare(b.blNumber),
      width: "100px",
    },
    {
      title: t("containerNumber"),
      dataIndex: "containerNumber",
      key: "containerNumber",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.containerNumber.localeCompare(b.containerNumber),
      width: "100px",
    },
    {
      title: t("operator"),
      dataIndex: "operator",
      key: "operator",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.operator.localeCompare(b.operator),
      width: "100px",
    },
    {
      title: t("size"),
      dataIndex: "size",
      key: "size",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.size.localeCompare(b.size),
      width: "100px",
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.isoSize.localeCompare(b.isoSize),
      width: "100px",
    },
    {
      title: t("feType"),
      dataIndex: "feType",
      key: "feType",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.feType.localeCompare(b.feType),
      width: "100px",
    },
    {
      title: t("cargoWeight"),
      dataIndex: "cargoWeight",
      key: "cargoWeight",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.cargoWeight - b.cargoWeight,
      width: "100px",
    },
    {
      title: t("vgm"),
      dataIndex: "vgm",
      key: "vgm",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.vgm - b.vgm,
      width: "100px",
    },
    {
      title: t("category"),
      dataIndex: "category",
      key: "category",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.category.localeCompare(b.category),
      width: "100px",
    },
    {
      title: t("sealNumber"),
      dataIndex: "sealNumber",
      key: "sealNumber",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.sealNumber.localeCompare(b.sealNumber),
      width: "100px",
    },
    {
      title: t("secondarySealNumber"),
      dataIndex: "secondarySealNumber",
      key: "secondarySealNumber",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.secondarySealNumber.localeCompare(b.secondarySealNumber),
      width: "100px",
    },
    {
      title: t("portOfLoading"),
      dataIndex: "portOfLoading",
      key: "portOfLoading",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.portOfLoading.localeCompare(b.portOfLoading),
      width: "100px",
    },
    {
      title: t("dischargePort"),
      dataIndex: "dischargePort",
      key: "dischargePort",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.dischargePort.localeCompare(b.dischargePort),
      width: "100px",
    },
    {
      title: t("destinationPort"),
      dataIndex: "destinationPort",
      key: "destinationPort",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.destinationPort.localeCompare(b.destinationPort),
      width: "100px",
    },
    {
      title: t("direction"),
      dataIndex: "direction",
      key: "direction",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.direction.localeCompare(b.direction),
      width: "100px",
    },
    {
      title: t("gnMethod"),
      dataIndex: "gnMethod",
      key: "gnMethod",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.gnMethod.localeCompare(b.gnMethod),
      width: "100px",
    },
    {
      title: t("plan"),
      dataIndex: "plan",
      key: "plan",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.plan.localeCompare(b.plan),
      width: "100px",
    },
    {
      title: t("cargoType"),
      dataIndex: "cargoType",
      key: "cargoType",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.cargoType.localeCompare(b.cargoType),
      width: "100px",
    },
    {
      title: t("domesticOrForeign"),
      dataIndex: "domesticOrForeign",
      key: "domesticOrForeign",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.domesticOrForeign.localeCompare(b.domesticOrForeign),
      width: "100px",
    },
    {
      title: t("class"),
      dataIndex: "class",
      key: "class",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.class.localeCompare(b.class),
      width: "100px",
    },
    {
      title: t("union"),
      dataIndex: "union",
      key: "union",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.union.localeCompare(b.union),
      width: "100px",
    },
    {
      title: t("temperature"),
      dataIndex: "temperature",
      key: "temperature",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) => a.temperature - b.temperature,
      width: "100px",
    },
    {
      title: t("transitPort"),
      dataIndex: "transitPort",
      key: "transitPort",
      editable: true,
      sorter: (a: Reconcile, b: Reconcile) =>
        a.transitPort.localeCompare(b.transitPort),
      width: "100px",
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;
    return {
      ...restCol,
      onCell: (record: Reconcile) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: typeof col.title === "string" ? col.title : "",
        // editing: isEditing(record),
        // onUpdateRow: (updatedRow: Reconcile) => {
        //   setRowForms((prev) => {
        //     const previousRow = prev[record.Masid] || record;
        //     const mergedRow = {
        //       ...previousRow,
        //       [col.dataIndex as keyof Reconcile]:
        //         updatedRow[col.dataIndex as keyof Reconcile] ??
        //         previousRow[col.dataIndex as keyof Reconcile],
        //     };
        //     return {
        //       ...prev,
        //       [record.Masid]: mergedRow,
        //     };
        //   });
        // },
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
          <Form
            style={{ display: "flex", alignItems: "center" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 1 }}>
              <Cinput placeholder={`${t("chontau")}`} />
            </Form.Item>

            <div>
              <Form.Item
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "20px",
                }}
              >
                <Radio.Group
                  style={{ display: "flex", gap: "12px", alignItems: "center" }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Radio value={1}>{t("all")}</Radio>
                    <Radio value={4}>{t("all")}</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={2}>{t("fit")}</Radio>
                    <Radio value={5}>Manifest</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={3}>{t("nofit")}</Radio>
                    <Radio value={6}>SBP</Radio>
                  </div>
                </Radio.Group>
              </Form.Item>
            </div>

            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect placeholder={`${t("operator")}`} />
            </Form.Item>
            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect placeholder={`${t("full/empty")}`} />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <BiSearchAlt size={20} /> Truy vấn
            </Button>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {t("checkall")}
            </Button>
          </Form>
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
                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    marginLeft: "10px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                >
                  <AiOutlineImport color="#39BF2D" size={20} />{" "}
                  {t("importExcel")}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>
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

export default Reconcile;
