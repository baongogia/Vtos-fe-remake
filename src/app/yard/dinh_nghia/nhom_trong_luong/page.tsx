/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { getVessel } from "@/services/om/api";
import {
  getWeightGroup,
  getWeightGrouping,
  updateWeightGroup,
} from "@/services/yard/api";
import { Col, Input, Row, Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import "./index.scss";
import { toast } from "react-toastify";
import { debounce } from "lodash";
import { WeightGroupData } from "@/model/yard/dinh-dang/weightGroupData";

export default function WeightGrouping() {
  const t = useTranslations("WeightGrouping");
  const [form] = Form.useForm();
  const [selectedSize, setSelectedSize] = useState<boolean>(true);
  const [trip, setTrip] = useState<{ value: string; label: string }[]>([]);
  const [tripCD, setTripCD] = useState<string>("*");
  const [vesselCD, setVesselCD] = useState<string>("*");
  const [vessel, setVessel] = useState<{ value: string; label: string }[]>([]);
  const [weights, setWeights] = useState({
    superLight: { from: 0, to: 0 },
    light: { from: 0, to: 0 },
    medium: { from: 0, to: 0 },
    heavy: { from: 0, to: 0 },
    superHeavy: { from: 0, to: 999999 },
  });
  const [defaultWeights] = useState<typeof weights>({
    superLight: { from: 0, to: 0 },
    light: { from: 0, to: 0 },
    medium: { from: 0, to: 0 },
    heavy: { from: 0, to: 0 },
    superHeavy: { from: 0, to: 999999 },
  });

  const [invalidFields, setInvalidFields] = useState<{
    [key in keyof typeof weights]: { from: boolean; to: boolean };
  }>({
    superLight: { from: false, to: false },
    light: { from: false, to: false },
    medium: { from: false, to: false },
    heavy: { from: false, to: false },
    superHeavy: { from: false, to: false },
  });

  const [changedValues, setChangedValues] = useState<Partial<WeightGroupData>>(
    {}
  );

  const validateWeightInput = (
    category: keyof typeof weights,
    field: "from" | "to",
    value: number,
    prevWeights: typeof weights
  ): boolean => {
    // Reset invalid state for this field
    setInvalidFields((prev) => ({
      ...prev,
      [category]: { ...prev[category], [field]: false },
    }));
    // First check: Validate within the same category (from <= to)
    if (
      field === "from" &&
      value > prevWeights[category].to &&
      category !== "superHeavy"
    ) {
      toast.error(
        `Giá trị 'Từ' phải nhỏ hơn hoặc bằng giá trị 'Đến' trong cùng nhóm`
      );
      setInvalidFields((prev) => ({
        ...prev,
        [category]: { ...prev[category], from: true },
      }));
      setWeights((prev) => ({
        ...prev,
        [category]: { ...prev[category], from: 0 },
      }));
      return false;
    }

    if (
      field === "to" &&
      value < prevWeights[category].from &&
      category !== "superLight"
    ) {
      toast.error(
        `Giá trị 'Đến' phải lớn hơn hoặc bằng giá trị 'Từ' trong cùng nhóm`
      );
      setInvalidFields((prev) => ({
        ...prev,
        [category]: { ...prev[category], to: true },
      }));
      setWeights((prev) => ({
        ...prev,
        [category]: { ...prev[category], to: 0 },
      }));
      return false;
    }
    return true;
  };

  // Create debounced version of handleWeightChange
  const debouncedHandleWeightChange = React.useCallback(
    debounce(
      (category: keyof typeof weights, field: "from" | "to", value: string) => {
        const numValue = Number(value) || 0;

        if (validateWeightInput(category, field, numValue, weights)) {
          setWeights((prev) => ({
            ...prev,
            [category]: {
              ...prev[category],
              [field]: numValue,
            },
          }));

          // Map the category and field to the corresponding WeightGroupData field
          const getFieldName = () => {
            if (selectedSize) {
              // For 20' container
              switch (category) {
                case "superLight":
                  return field === "to" ? "sLight20To" : null;
                case "light":
                  return field === "from" ? "light20From" : "light20To";
                case "medium":
                  return field === "from" ? "mid20From" : "mid20To";
                case "heavy":
                  return field === "from" ? "heavy20From" : "heavy20To";
                case "superHeavy":
                  return field === "from" ? "sHeavy20From" : null;
                default:
                  return null;
              }
            } else {
              // For 40' container
              switch (category) {
                case "superLight":
                  return field === "to" ? "sLight40To" : null;
                case "light":
                  return field === "from" ? "light40From" : "light40To";
                case "medium":
                  return field === "from" ? "mid40From" : "mid40To";
                case "heavy":
                  return field === "from" ? "heavy40From" : "heavy40To";
                case "superHeavy":
                  return field === "from" ? "sHeavy40From" : null;
                default:
                  return null;
              }
            }
          };

          const fieldName = getFieldName();
          if (fieldName) {
            setChangedValues((prev) => ({
              ...prev,
              [fieldName]: value,
            }));
          }
        }
      },
      300
    ),
    [weights, selectedSize]
  );

  const getOptions = async () => {
    const trip = await getWeightGrouping();
    setTrip(
      trip.data.map((item: any) => {
        return { value: item.laneCD, label: item.laneCD };
      })
    );
    const vessel = await getVessel();
    setVessel(
      vessel.data.data.map((item: any) => {
        return { value: item.shipCD, label: item.shipName };
      })
    );
  };
  React.useEffect(() => {
    getOptions();
  }, []);

  //   React.useEffect(() => {
  //     const initializeForm = async () => {
  //       try {
  //         if (!tripCD) return; // Don't fetch if no trip is selected

  //         const response = await getWeightGroup(tripCD, selectedSize, vesselCD);
  //         const data: WeightGroupData = response.data;

  //         // Kiểm tra nếu data không tồn tại hoặc là một object rỗng
  // if (!data) {
  //   // If data is empty, set default values
  //   setWeights(defaultWeights);
  //   return;
  // }

  //           // Update both form and weights state
  //         if (selectedSize) {
  //           const values = {
  //             sLight20To: data.sLight20To || "0",
  //             light20From: data.light20From || "0",
  //             light20To: data.light20To || "0",
  //             mid20From: data.mid20From || "0",
  //             mid20To: data.mid20To || "0",
  //             heavy20From: data.heavy20From || "0",
  //             heavy20To: data.heavy20To || "0",
  //             sHeavy20From: data.sHeavy20From || "0",
  //           };
  //           form.setFieldsValue(values);

  //           // Update weights state
  //           setWeights({
  //             superLight: { from: 0, to: Number(data.sLight20To) || 0 },
  //             light: {
  //               from: Number(data.light20From) || 0,
  //               to: Number(data.light20To) || 0,
  //             },
  //             medium: {
  //               from: Number(data.mid20From) || 0,
  //               to: Number(data.mid20To) || 0,
  //             },
  //             heavy: {
  //               from: Number(data.heavy20From) || 0,
  //               to: Number(data.heavy20To) || 0,
  //             },
  //             superHeavy: { from: Number(data.sHeavy20From) || 0, to: 999999 },
  //           });
  //         } else {
  //           const values = {
  //             sLight40To: data.sLight40To,
  //             light40From: data.light40From,
  //             light40To: data.light40To,
  //             mid40From: data.mid40From,
  //             mid40To: data.mid40To,
  //             heavy40From: data.heavy40From,
  //             heavy40To: data.heavy40To,
  //             sHeavy40From: data.sHeavy40From,
  //           };
  //           form.setFieldsValue(values);

  //           // Update weights state for 40' container
  //           setWeights({
  //             superLight: { from: 0, to: Number(data.sLight40To) || 0 },
  //             light: {
  //               from: Number(data.light40From) || 0,
  //               to: Number(data.light40To) || 0,
  //             },
  //             medium: {
  //               from: Number(data.mid40From) || 0,
  //               to: Number(data.mid40To) || 0,
  //             },
  //             heavy: {
  //               from: Number(data.heavy40From) || 0,
  //               to: Number(data.heavy40To) || 0,
  //             },
  //             superHeavy: { from: Number(data.sHeavy40From) || 0, to: 999999 },
  //           });
  //         };
  //         // }

  //       } catch (error) {
  //         console.error("Failed to initialize form:", error);
  //       }
  //     };

  //     initializeForm();
  //   }, [selectedSize, tripCD, form,vesselCD]);

  React.useEffect(() => {
    const initializeForm = async () => {
      try {
        if (!tripCD) return; // Đảm bảo có tripCD trước khi fetch

        const response = await getWeightGroup(tripCD, selectedSize, vesselCD);
        const data: WeightGroupData = response.data;

        if (data && Object.keys(data).length > 0) {
          // Nếu có dữ liệu, cập nhật form và state bình thường
          const values = selectedSize
            ? {
                sLight20To: data.sLight20To || "0",
                light20From: data.light20From || "0",
                light20To: data.light20To || "0",
                mid20From: data.mid20From || "0",
                mid20To: data.mid20To || "0",
                heavy20From: data.heavy20From || "0",
                heavy20To: data.heavy20To || "0",
                sHeavy20From: data.sHeavy20From || "0",
              }
            : {
                sLight40To: data.sLight40To || "0",
                light40From: data.light40From || "0",
                light40To: data.light40To || "0",
                mid40From: data.mid40From || "0",
                mid40To: data.mid40To || "0",
                heavy40From: data.heavy40From || "0",
                heavy40To: data.heavy40To || "0",
                sHeavy40From: data.sHeavy40From || "0",
              };

          form.setFieldsValue(values);

          setWeights(
            selectedSize
              ? {
                  superLight: { from: 0, to: Number(data.sLight20To) || 0 },
                  light: {
                    from: Number(data.light20From) || 0,
                    to: Number(data.light20To) || 0,
                  },
                  medium: {
                    from: Number(data.mid20From) || 0,
                    to: Number(data.mid20To) || 0,
                  },
                  heavy: {
                    from: Number(data.heavy20From) || 0,
                    to: Number(data.heavy20To) || 0,
                  },
                  superHeavy: {
                    from: Number(data.sHeavy20From) || 0,
                    to: 999999,
                  },
                }
              : {
                  superLight: { from: 0, to: Number(data.sLight40To) || 0 },
                  light: {
                    from: Number(data.light40From) || 0,
                    to: Number(data.light40To) || 0,
                  },
                  medium: {
                    from: Number(data.mid40From) || 0,
                    to: Number(data.mid40To) || 0,
                  },
                  heavy: {
                    from: Number(data.heavy40From) || 0,
                    to: Number(data.heavy40To) || 0,
                  },
                  superHeavy: {
                    from: Number(data.sHeavy40From) || 0,
                    to: 999999,
                  },
                }
          );
        }
      } catch (error: any) {
        console.error("Failed to initialize form:", error);

        // Kiểm tra nếu lỗi là 404 (không tìm thấy dữ liệu)
        if (error?.response?.status === 404) {
          console.warn("Không tìm thấy dữ liệu, reset form về mặc định");

          // Lưu lại các giá trị quan trọng trước khi reset
          const currentValues = {
            tripCD: form.getFieldValue("tripCD") || "*",
            size: form.getFieldValue("size") || (selectedSize ? "20'" : "40'"),
            vesselCD: form.getFieldValue("vesselCD") || "*",
          };

          // Reset toàn bộ form
          form.resetFields();

          // Đặt lại các giá trị quan trọng
          form.setFieldsValue(currentValues);

          // Reset trọng số về mặc định (tất cả về 0)
          setWeights(defaultWeights);
        }
      }
    };

    initializeForm();
  }, [selectedSize, tripCD, vesselCD]);

  const pick = (
    title: string | number,
    backgroundColor: string,
    haveBoder: boolean,
    onChange?: (value: string) => void,
    category?: keyof typeof weights,
    field?: "from" | "to",
    name?: string // Add name prop for Form.Item
  ) => {
    const isText = typeof title === "string" && isNaN(Number(title));
    const isInvalid = category && field && invalidFields[category][field];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isText && onChange) {
        onChange(e.target.value);
        if (name) {
          form.setFieldValue(name, e.target.value);
        }
        debouncedHandleWeightChange.flush();
      }
    };

    const input = (
      <Input
        type={isText ? "text" : "number"}
        value={title}
        onChange={handleChange}
        style={{
          width: "100%",
          height: 36,
          paddingTop: 5,
          borderRadius: 8,
          backgroundColor: isInvalid ? "#FFF1F0" : backgroundColor,
          fontWeight: 600,
          textAlign: "center",
          border: isInvalid
            ? "1px solid #FF4D4F"
            : haveBoder
            ? "1px solid #6d7372"
            : "none",
        }}
        className="center-input-number"
        readOnly={isText}
      />
    );

    // Return simple input for titles/labels
    if (isText) {
      return input;
    }

    // Wrap input with Form.Item if name is provided
    return name ? (
      <Form.Item
        name={name}
        style={{ marginBottom: 0 }}
        validateStatus={isInvalid ? "error" : ""}
      >
        {input}
      </Form.Item>
    ) : (
      input
    );
  };

  const handleSaveChange = async () => {
    try {
      if (tripCD === "*") {
        toast.error("Vui lòng chọn chuyến");
        return;
      }
      await updateWeightGroup(tripCD, vesselCD, changedValues);
      toast.success("Lưu thành công");
      setChangedValues({});
      // Call API to save changes
    } catch (error) {
      console.error("Failed to save changes:", error);
    }
  };
  useEffect(() => {
    if (Object.keys(changedValues).length > 0) {
      Modal.confirm({
        title: "Xác nhận",
        content:
          "Bạn có muốn lưu thay đổi trước khi chuyển đổi kích thước container không?",
        okText: "Lưu",
        cancelText: "Không lưu",
        onOk: async () => {
          try {
            await handleSaveChange();
            setChangedValues({}); // Clear changed values after saving
          } catch (error) {
            console.error("Failed to save changes:", error);
          }
        },
        onCancel: () => {
          setChangedValues({}); // Clear changed values without saving
        },
      });
    }
  }, [selectedSize]);

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <Form form={form} layout="vertical">
          <Row gutter={[12, 12]}>
            <Col span={10}>
              <Cselect
                style={{ width: "100%", height: 36, borderRadius: 8 }}
                label={t("journey")}
                onChange={(value) => setTripCD(value || "*")}
                showSearch
                allowClear={false}
                defaultValue={"*"}
                options={[{ value: "*", label: "*" }, ...trip]}
              />
            </Col>

            <Col
              style={{
                position: "relative",
                borderRadius: 8,
                boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.3)",
                cursor: "pointer",
              }}
              span={4}
            >
              <div
                onClick={() => setSelectedSize(true)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "50%",
                  height: 37,
                  backgroundColor: selectedSize
                    ? "#5DC9EF"
                    : "var(--background-color)",
                  borderTopLeftRadius: 8,
                  borderBottomLeftRadius: 8,
                  display: "flex",
                  fontWeight: 600,
                  justifyContent: "center",
                  alignItems: "center",
                  color: selectedSize ? "var(--background-color)" : "#6d7372",
                  padding: "0px",
                }}
              >
                {"20'"}
              </div>
              <div
                onClick={() => setSelectedSize(false)}
                style={{
                  position: "absolute",
                  top: 0,
                  right: "0",
                  width: "50%",
                  height: 36,
                  backgroundColor:
                    selectedSize === false
                      ? "#5DC9EF"
                      : "var(--background-color)",
                  borderTopRightRadius: 8,
                  borderBottomRightRadius: 8,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontWeight: 600,
                  color:
                    selectedSize === false
                      ? "var(--background-color)"
                      : "#6d7372",
                }}
              >
                {"40'"}
              </div>
            </Col>

            <Col span={10}>
              <Cselect
                defaultValue={"*"}
                onChange={(value) => setVesselCD(value || "*")}
                style={{ width: "100%", height: 36, borderRadius: 8 }}
                label={t("vessel")}
                options={[{ value: "*", label: "*" }, ...vessel]}
                showSearch
              />
            </Col>

            <Col span={6}>{pick(`${t("weight_tons")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>{pick(`${t("from")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>{pick(`${t("to")}`, "#5DC9EF", false)}</Col>

            <Col span={6}>{pick(`${t("super_light")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>{pick(`${0}`, "#cecece", false)}</Col>
            <Col span={9}>
              {pick(
                `${weights.superLight.to}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("superLight", "to", value);
                },
                "superLight",
                "to"
              )}
            </Col>

            <Col span={6}>{pick(`${t("light")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>
              {pick(
                `${weights.light.from}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("light", "from", value);
                },
                "light",
                "from"
              )}
            </Col>
            <Col span={9}>
              {pick(
                `${weights.light.to}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("light", "to", value);
                },
                "light",
                "to"
              )}
            </Col>

            <Col span={6}>{pick(`${t("medium")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>
              {pick(
                `${weights.medium.from}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("medium", "from", value);
                },
                "medium",
                "from"
              )}
            </Col>
            <Col span={9}>
              {pick(
                `${weights.medium.to}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("medium", "to", value);
                },
                "medium",
                "to"
              )}
            </Col>

            <Col span={6}>{pick(`${t("heavy")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>
              {pick(
                `${weights.heavy.from}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("heavy", "from", value);
                },
                "heavy",
                "from"
              )}
            </Col>
            <Col span={9}>
              {pick(
                `${weights.heavy.to}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("heavy", "to", value);
                },
                "heavy",
                "to"
              )}
            </Col>

            <Col span={6}>{pick(`${t("super_heavy")}`, "#5DC9EF", false)}</Col>
            <Col span={9}>
              {" "}
              {pick(
                `${weights.superHeavy.from}`,
                "",
                true,
                (value) => {
                  debouncedHandleWeightChange("superHeavy", "from", value);
                },
                "superHeavy",
                "from"
              )}
            </Col>
            <Col span={9}>{pick(`${999999}`, "#cecece", false)}</Col>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                marginRight: 6,
              }}
              className=""
            >
              <Cbutton
                disabled={
                  Object.keys(changedValues).length === 0 || tripCD === "*"
                }
                onClick={handleSaveChange}
                style={{
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  padding: "0 24px",
                }}
                origin={{
                  bgcolor: "#FFF",
                  border: "2px solid #C",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                }}
              >
                {t("save")}
              </Cbutton>
            </div>
          </Row>
        </Form>
      }
    />
  );
}
