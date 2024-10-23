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
// import { toast } from "react-toastify";
import { AiOutlineExport, AiOutlineImport } from "react-icons/ai";
import Cinput from "@/components/basicUI/Cinput";
import { BiSearchAlt } from "react-icons/bi";
import Cselect from "@/components/basicUI/Cselect";

interface StowageBayPlan {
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
};

const fieldConfig = generateFieldConfig(ruleFields);
const StowageBayPlan = () => {
  const t = useTranslations("StowageBayPlan");
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  // const [editingRows, setEditingRows] = useState<number[]>([]);
  // const [selectedRows, setSelectedRows] = useState<number[]>([]);

  // Sample data
  const [data] = useState<StowageBayPlan[]>([
    {
      Masid: 1,
      quantity: 10,
      blNumber: "BL123456",
      containerNumber: "CONT001",
      operator: "Operator A",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 15000,
      vgm: 15100,
      category: "General",
      sealNumber: "SN001",
      secondarySealNumber: "SSN001",
      portOfLoading: "Port A",
    },
    {
      Masid: 2,
      quantity: 15,
      blNumber: "BL654321",
      containerNumber: "CONT002",
      operator: "Operator B",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 25000,
      vgm: 25100,
      category: "Dangerous Goods",
      sealNumber: "SN002",
      secondarySealNumber: "SSN002",
      portOfLoading: "Port B",
    },
    {
      Masid: 3,
      quantity: 5,
      blNumber: "BL789012",
      containerNumber: "CONT003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 12000,
      vgm: 12100,
      category: "Refrigerated",
      sealNumber: "SN003",
      secondarySealNumber: "SSN003",
      portOfLoading: "Port C",
    },
    {
      Masid: 4,
      quantity: 20,
      blNumber: "BL456789",
      containerNumber: "CONT004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 10000,
      vgm: 10200,
      category: "General",
      sealNumber: "SN004",
      secondarySealNumber: "SSN004",
      portOfLoading: "Port D",
    },
    {
      Masid: 5,
      quantity: 8,
      blNumber: "BL123789",
      containerNumber: "CONT005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 18000,
      vgm: 18150,
      category: "Hazardous",
      sealNumber: "SN005",
      secondarySealNumber: "SSN005",
      portOfLoading: "Port E",
    },
    {
      Masid: 6,
      quantity: 12,
      blNumber: "BL321654",
      containerNumber: "CONT006",
      operator: "Operator F",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 20000,
      vgm: 20100,
      category: "Refrigerated",
      sealNumber: "SN006",
      secondarySealNumber: "SSN006",
      portOfLoading: "Port F",
    },
    {
      Masid: 7,
      quantity: 25,
      blNumber: "BL654987",
      containerNumber: "CONT007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 12000,
      vgm: 12300,
      category: "General",
      sealNumber: "SN007",
      secondarySealNumber: "SSN007",
      portOfLoading: "Port G",
    },
    {
      Masid: 8,
      quantity: 30,
      blNumber: "BL789321",
      containerNumber: "CONT008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 35000,
      vgm: 35200,
      category: "Hazardous",
      sealNumber: "SN008",
      secondarySealNumber: "SSN008",
      portOfLoading: "Port H",
    },
    {
      Masid: 9,
      quantity: 18,
      blNumber: "BL123987",
      containerNumber: "CONT009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 22000,
      vgm: 22200,
      category: "Refrigerated",
      sealNumber: "SN009",
      secondarySealNumber: "SSN009",
      portOfLoading: "Port I",
    },
    {
      Masid: 10,
      quantity: 22,
      blNumber: "BL654123",
      containerNumber: "CONT010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 25000,
      vgm: 25150,
      category: "General",
      sealNumber: "SN010",
      secondarySealNumber: "SSN010",
      portOfLoading: "Port J",
    },
  ]);

  // const [rowForms, setRowForms] = useState<{ [key: number]: StowageBayPlan }>(
  //   {}
  // );
  // const isEditing = (record: StowageBayPlan) =>
  //   editingRows.includes(record.Masid);

  // const onRowDoubleClick = (record: StowageBayPlan) => {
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
  //     const updatedRows: StowageBayPlan[] = [];

  //     const updatedData = data.map((row) => {
  //       if (rowForms[row.Masid]) {
  //         const hasChanges = Object.keys(rowForms[row.Masid]).some(
  //           (key) =>
  //             rowForms[row.Masid][key as keyof StowageBayPlan] !==
  //             row[key as keyof StowageBayPlan]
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

  // const handleAdd = (values: StowageBayPlan) => {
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
      sorter: (a: StowageBayPlan, b: StowageBayPlan) => a.quantity - b.quantity,
      width: "100px",
    },
    {
      title: t("blNumber"),
      dataIndex: "blNumber",
      key: "blNumber",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.blNumber.localeCompare(b.blNumber),
      width: "100px",
    },
    {
      title: t("containerNumber"),
      dataIndex: "containerNumber",
      key: "containerNumber",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.containerNumber.localeCompare(b.containerNumber),
      width: "100px",
    },
    {
      title: t("operator"),
      dataIndex: "operator",
      key: "operator",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.operator.localeCompare(b.operator),
      width: "100px",
    },
    {
      title: t("size"),
      dataIndex: "size",
      key: "size",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.size.localeCompare(b.size),
      width: "100px",
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.isoSize.localeCompare(b.isoSize),
      width: "100px",
    },
    {
      title: t("feType"),
      dataIndex: "feType",
      key: "feType",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.feType.localeCompare(b.feType),
      width: "100px",
    },
    {
      title: t("cargoWeight"),
      dataIndex: "cargoWeight",
      key: "cargoWeight",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.cargoWeight - b.cargoWeight,
      width: "100px",
    },
    {
      title: t("vgm"),
      dataIndex: "vgm",
      key: "vgm",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) => a.vgm - b.vgm,
      width: "100px",
    },
    {
      title: t("category"),
      dataIndex: "category",
      key: "category",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.category.localeCompare(b.category),
      width: "100px",
    },
    {
      title: t("sealNumber"),
      dataIndex: "sealNumber",
      key: "sealNumber",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.sealNumber.localeCompare(b.sealNumber),
      width: "100px",
    },
    {
      title: t("secondarySealNumber"),
      dataIndex: "secondarySealNumber",
      key: "secondarySealNumber",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.secondarySealNumber.localeCompare(b.secondarySealNumber),
      width: "100px",
    },
    {
      title: t("portOfLoading"),
      dataIndex: "portOfLoading",
      key: "portOfLoading",
      editable: true,
      sorter: (a: StowageBayPlan, b: StowageBayPlan) =>
        a.portOfLoading.localeCompare(b.portOfLoading),
      width: "100px",
    },
  ].map((col) => {
    const { dropdownOptions, ...restCol } = col as any;
    return {
      ...restCol,
      onCell: (record: StowageBayPlan) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: typeof col.title === "string" ? col.title : "",
        // editing: isEditing(record),
        // onUpdateRow: (updatedRow: StowageBayPlan) => {
        //   setRowForms((prev) => {
        //     const previousRow = prev[record.Masid] || record;
        //     const mergedRow = {
        //       ...previousRow,
        //       [col.dataIndex as keyof StowageBayPlan]:
        //         updatedRow[col.dataIndex as keyof StowageBayPlan] ??
        //         previousRow[col.dataIndex as keyof StowageBayPlan],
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
          <div className="">
            <Form layout="inline">
              <Form.Item style={{ flexGrow: 1 }}>
                <Cinput placeholder={`${t("chontau")}`} />
              </Form.Item>
              <Form.Item style={{ flexGrow: 1 }}>
                <Cselect placeholder={`${t("kt")}`} />
              </Form.Item>
              <Form.Item style={{ flexGrow: 1 }}>
                <Cselect placeholder={`${t("protype")}`} />
              </Form.Item>
              <Form.Item style={{ flexGrow: 1 }}>
                <Cselect placeholder={`${t("target")}`} />
              </Form.Item>
              <Form.Item style={{ flexGrow: 1 }}>
                <Cselect placeholder={`${t("method")}`} />
              </Form.Item>
              <Button
                className="btn-query"
                type="default"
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
                <BiSearchAlt size={20} /> Truy vấn
              </Button>
            </Form>
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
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
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                >
                  <AiOutlineExport color="#EFB008" size={20} />{" "}
                  {t("exportExcel")}
                </Button>

                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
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

export default StowageBayPlan;
