/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Divider, Form, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoVGMInforUpdate } from "@/model/om/container/vermassInfoCommand";
import {
  getVGMInforUpdate,
  updateVGMInforUpdate,
} from "@/services/om/api";
import TextArea from "antd/es/input/TextArea";
import { toast } from "react-toastify";
import dayjs from "dayjs";

// interface FormValues {
//   cntrNo?: string;
// }

const UpdateVGMInfor = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UpdateVGMInfor");
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  const [container, setContainer] = useState<dtoVGMInforUpdate | undefined>();
  const [vermassID, setVermassID] = useState("");
  const [cntrDetailID, setCntrDetailID] = useState("");
  const [cntrDetailCD, setCntrDetailCD ] = useState("");
  const [cntrClassCD , setCntrClassCD  ] = useState("");
  const [vgm, setVGM] = useState(false);
  // const [formValues, setFormValues] = useState<FormValues>({});

  const fetchDataCus = useCallback(
    async (
      cntrNo?: string,
    ) => {
      try {
        const searchFilter: any = [];
        const queryParams: any[] = [searchFilter];
        if (cntrNo !== undefined) {
          queryParams.push(cntrNo);
        }
        const responseContainer = await getVGMInforUpdate(
          ...queryParams
        );
        console.log({ responseContainer });

        if (responseContainer.data) {
          const data = responseContainer.data;
          if (!Array.isArray(data)) {
            const formattedContainer = {
              vermassInfoId: data?.vermassInfoId,  // Ensure safe access using optional chaining
              cntrDetailId: data?.cntrDetailId,
              cntrDetailCD : data?.cntrDetailCD ,
              pod: data?.pod || "",
              localSZTP: data?.localSZTP || "",
              shipCD: data?.shipCD || "",
              shipYear: data?.shipYear || "",
              shipVoy: data?.shipVoy || "",
              cntrClass: data?.cntrClass || "",
              cntrClassCD: data?.cntrClassCD ,
              isoSZTP: data?.isoSZTP || "",
              imVoy: data?.imVoy || "",
              exVoy: data?.exVoy || "",
              status: data?.status || "",
              sealNo: data?.sealNo || "",
              sealNo1: data?.sealNo1 || "",
              etb: data?.etb || "",
              etd: data?.etd || "",
              atw: data?.atw || "",
              atc: data?.atc || "",
              cmdWeight: data?.cmdWeight || "",
              vgm: data?.vgm || false,
              refNo: data?.refNo || "",
              staffCD: data?.staffCD || "",
              companyName: data?.companyName || "",
              weighDate: data?.weighDate || dayjs,
              weighMethod: data?.weighMethod || "",
              address: data?.address || "",
              city: data?.city || "",
              country: data?.country || "",
              remark: data?.remark || "",
            };

            setContainer(formattedContainer);
            form.setFieldsValue(formattedContainer);
            setVermassID(data?.vermassInfoId || null);  // Safe access
            setCntrDetailID(data?.cntrDetailId || null);  // Safe access
            setCntrDetailCD(data?.cntrDetailCD  || null);  // Safe access
            setCntrClassCD(data?.cntrClassCD  || null);  // Safe access
            setVGM(data?.vgm || false);  // Safe access
          } else {
            toast.error(mes("error.undefineCtn"));
          }
        } else {
          toast.error(mes("error.serverInfor"));
        }
        console.log(vermassID);

      } catch (error: any) {
        toast.error(error.response?.data || mes("error.uploadData"));
      }
    },
    []
  );

  const [containerNumber, setContainerNumber] = useState<string>("");

  useEffect(() => {
    const setFormValues = async () => {
      // Lấy giá trị `cntrNo` từ form
      const currentCntrNo = form.getFieldValue("cntrNo");
      setContainerNumber(currentCntrNo);
      console.log(currentCntrNo);

      // Kiểm tra nếu `container` có dữ liệu
      if (container) {
        form.resetFields(); // Reset form trước khi set giá trị mới

        // Gán dữ liệu từ `container` vào form
        await form.setFieldsValue({
          ...container,
        });
      }
    };

    setFormValues();
  }, [container, form]);


  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(false);
    setIsFormValid(!hasErrors && isTouched);
  };

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
    setVGM(e.target.checked); // Cập nhật trạng thái vgm
  };

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      // const vermassId = vermassID; 
      // const cntrDetailId = cntrDetailID;
      if (vermassID) {
        await updateVGMInforUpdate(vermassID, {
          ...formData,
          cntrDetailId: cntrDetailID,
          cntrDetailCD: cntrDetailCD,
          cntrClass: cntrClassCD,
          vgm: vgm,
          cmdWeight: formData.cmdWeight,
          refNo: formData.refNo,
          staffCD: formData.staffCD,
          companyName: formData.companyName,
          weighDate: formData.weighDate,
          weighMethod: formData.weighMethod,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          remark: formData.remark,
        });

        await
          toast.success(mes("success.updateInfor"));
      } else {
        toast.error(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleQuery = () => {
    // Lấy giá trị cntrNo từ form
    const cntrNo = form.getFieldValue("cntrNo");

    if (cntrNo) {
      // Cập nhật vào state formValues
      // setFormValues({ cntrNo });

      // Gọi API hoặc logic xử lý với giá trị cntrNo
      fetchDataCus(cntrNo);
    } else {
      toast.error("Please enter container number");
    }
  };

  return (
    <>
      <Form
        form={form}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
        onValuesChange={handleFormChange}
      >
        <section className="antd-form__keyShip">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Form.Item
              className="antd-form__item"
              required={false}
              id="cntrNo"
              name="cntrNo"
              rules={[{ required: true, message: mes("error.enterCtnNo") }]}
            >
              <CInputLabel
                label={t("ctnNo")}
                value="cntrNo"
                defaultValue={containerNumber}
              />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "18px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
              }}
              onClick={handleQuery}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
          </div>
        </section>

        {/* Fields section */}
        <section>
          {(container ? [container] : [{}]).slice(0, 1).map((item, index) => (
            <>
              <Row gutter={24} key={index}>
                <Col className="px-3" span={24}>
                  <Divider
                    style={{ borderColor: "#808080" }}
                    orientation="left"
                    orientationMargin="0"
                  >
                    {t("ctnInfor")}
                  </Divider>
                  <Row gutter={25}>
                    {/* First row */}
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="pod"
                        name="pod"
                      >
                        <CInputLabel label={t("operator")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="localSZTP"
                        name="localSZTP"
                      >
                        <CInputLabel label={t("internalCode")} disabled />
                      </Form.Item>
                    </Col>
                    <Col
                      span={8}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "0px",
                      }}
                    >
                      <Col>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="shipCD"
                          name="shipCD"
                        >
                          <CInputLabel label={t("ship")} disabled />
                        </Form.Item>
                      </Col>
                      <Col>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="shipYear"
                          name="shipYear"
                        >
                          <CInputLabel label={t("year")} disabled />
                        </Form.Item>
                      </Col>
                      <Col>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="shipVoy"
                          name="shipVoy"
                        >
                          <CInputLabel label={t("voyage")} disabled />
                        </Form.Item>
                      </Col>
                    </Col>

                    {/* Second row */}
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="cntrClass"
                        name="cntrClass"
                      >
                        <CInputLabel label={t("direction")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="isoSZTP"
                        name="isoSZTP"
                      >
                        <CInputLabel label={t("size")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="imVoy"
                        name="imVoy"
                      >
                        <CInputLabel label={t("importVoyage")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="exVoy"
                        name="exVoy"
                      >
                        <CInputLabel label={t("exportVoyage")} disabled />
                      </Form.Item>
                    </Col>

                    {/* Third row */}
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="status"
                        name="status"
                      >
                        <CInputLabel label={t("status")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="sealNo"
                        name="sealNo"
                      >
                        <CInputLabel label={t("sealNum")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="etb"
                        name="etb"
                      >
                        <CdatePicker
                          label="ETB"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                          disabled
                        />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="etd"
                        name="etd"
                      >
                        <CdatePicker
                          label="ETD"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                          disabled
                        />
                      </Form.Item>
                    </Col>

                    {/* Four row */}
                    <Col
                      span={8}
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Col
                        style={{
                          display: "flex",
                          alignItems: "center",
                          width: "80%",
                          padding: "0px",
                        }}
                      >
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmdWeight"
                          name="cmdWeight"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("weight"),
                            },
                            {
                              pattern: /^[0-9]*\.?[0-9]+$/,  // Regex for numeric input, including decimal numbers
                              message: t("pleaseEnterAValidNumber"),  // Custom error message for invalid input
                            },
                          ]}
                          style={{ width: "100%" }}
                        >
                          <CInputLabel
                            label={t("weight")}
                            style={{ width: "100%" }}
                            type="number"  // This helps restrict the input to numbers
                          />
                        </Form.Item>
                      </Col>
                      <Col span={2}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="vgm"
                          name="vgm"
                          style={{ width: "100%" }}
                        >
                          <CcheckBox
                            onChange={onChange}
                            checked={vgm}
                          >
                            VGM
                          </CcheckBox>
                        </Form.Item>
                        {/* </div> */}
                      </Col>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="sealNo1"
                        name="sealNo1"
                      >
                        <CInputLabel label={t("sealNum1")} disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="atw"
                        name="atw"
                      >
                        <CdatePicker
                          label="ATW"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                          disabled
                        />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="atc"
                        name="atc"
                      >
                        <CdatePicker
                          label="ATC"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                          disabled
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col className="px-3" span={24}>
                  <Divider
                    style={{ borderColor: "#808080" }}
                    orientation="left"
                    orientationMargin="0"
                  >
                    {t("cargoWeightInfor")}
                  </Divider>
                  <Row gutter={25} key={index}>
                    {/* First row */}
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="refNo"
                        name="refNo"
                        // rules={[
                        //   {
                        //     required: true,
                        //     message: t("fillIn") + t("documentNum"),
                        //   },
                        // ]}
                      >
                        <CInputLabel label={t("documentNum")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="staffCD"
                        name="staffCD"
                        rules={[
                          {
                            required: true,
                            message:
                              t("fillIn") + t("weighingOperator"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("weighingOperator")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="companyName"
                        name="companyName"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("company"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("company")} />
                      </Form.Item>
                    </Col>

                    {/* Second row */}
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weighDate"
                        name="weighDate"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("documentDate"),
                          },
                        ]}
                      >
                        <CdatePicker
                          //  value={null}
                          format="YYYY-MM-DD HH:mm:ss"
                          placeholder={t("documentDate")}
                          style={{
                            width: "100%",
                            height: "36px",
                            borderRadius: 8,
                          }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weighMethod"
                        name="weighMethod"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("method"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("method")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="address"
                        name="address"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("address"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("address")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}></Col>
                    <Col span={8}></Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="country"
                        name="country"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("nation"),
                          },
                        ]}
                      >
                        <CInputLabel 
                        label={t("nation")}
                         />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="city"
                        name="city"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("city"),
                          },
                        ]}
                      >
                        <CInputLabel 
                        label={t("city")} 
                        />
                      </Form.Item>
                    </Col>

                    {/* Third row */}
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="remark"
                        name="remark"
                      >
                        <TextArea
                          rows={4}
                          placeholder={t("note")}
                          style={{ color: "#999", fontSize: "16px" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                </Col>
              </Row>
            </>
          )
          )}
        </section>

        <div className="antd-form__save">
          <Button
            // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
            onClick={handleSave}
            htmlType="submit"
            disabled={!isFormValid}
          >
            <span>
              <SaveOutlined />
            </span>
            {t("save")}
          </Button>
        </div>
      </Form>
    </>
  );
};

export default UpdateVGMInfor;