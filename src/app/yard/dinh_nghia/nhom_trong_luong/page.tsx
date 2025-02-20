/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { getVessel } from "@/services/om/api";
import { getWeightGrouping } from "@/services/yard/api";
import { Col, Input, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./index.scss";
import { toast } from "react-toastify";
import { debounce } from "lodash";

export default function WeightGrouping() {
  const t = useTranslations("WeightGrouping");
  const [selectedSize, setSelectedSize] = useState<"20" | "40">("20");
  const [trip, setTrip] = useState<{ value: string; label: string }[]>([]);
  const [vessel, setVessel] = useState<{ value: string; label: string }[]>([]);
  const [weights, setWeights] = useState({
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

    const newWeights = {
      ...prevWeights,
      [category]: {
        ...prevWeights[category],
        [field]: value,
      },
    };

    // Validation rules for each category
    switch (category) {
      case "superLight":
        if (field === "to" && value <= newWeights.superLight.from) {
          toast.error("Giá trị 'Đến' của Siêu nhẹ phải lớn hơn giá trị 'Từ'");
          setInvalidFields((prev) => ({
            ...prev,
            superLight: { ...prev.superLight, to: true },
          }));
          setWeights((prev) => ({
            ...prev,
            superLight: { ...prev.superLight, to: 0 },
          }));
          return false;
        }
        break;

      case "light":
        if (field === "from" && value <= newWeights.superLight.to) {
          toast.error(
            "Giá trị 'Từ' của Nhẹ phải lớn hơn giá trị 'Đến' của Siêu nhẹ"
          );
          setInvalidFields((prev) => ({
            ...prev,
            light: { ...prev.light, from: true },
          }));
          setWeights((prev) => ({
            ...prev,
            light: { ...prev.light, from: 0 },
          }));
          return false;
        }
        if (field === "to" && value <= newWeights.light.from) {
          toast.error("Giá trị 'Đến' của Nhẹ phải lớn hơn giá trị 'Từ'");
          setInvalidFields((prev) => ({
            ...prev,
            light: { ...prev.light, to: true },
          }));
          setWeights((prev) => ({
            ...prev,
            light: { ...prev.light, to: 0 },
          }));
          return false;
        }
        break;

      case "medium":
        if (field === "from" && value <= newWeights.light.to) {
          toast.error(
            "Giá trị 'Từ' của Trung bình phải lớn hơn giá trị 'Đến' của Nhẹ"
          );
          setInvalidFields((prev) => ({
            ...prev,
            medium: { ...prev.medium, from: true },
          }));
          setWeights((prev) => ({
            ...prev,
            medium: { ...prev.medium, from: 0 },
          }));
          return false;
        }
        if (field === "to" && value <= newWeights.medium.from) {
          toast.error("Giá trị 'Đến' của Trung bình phải lớn hơn giá trị 'Từ'");
          setInvalidFields((prev) => ({
            ...prev,
            medium: { ...prev.medium, to: true },
          }));
          setWeights((prev) => ({
            ...prev,
            medium: { ...prev.medium, to: 0 },
          }));
          return false;
        }
        break;

      case "heavy":
        if (field === "from" && value <= newWeights.medium.to) {
          toast.error(
            "Giá trị 'Từ' của Nặng phải lớn hơn giá trị 'Đến' của Trung bình"
          );
          setInvalidFields((prev) => ({
            ...prev,
            heavy: { ...prev.heavy, from: true },
          }));
          setWeights((prev) => ({
            ...prev,
            heavy: { ...prev.heavy, from: 0 },
          }));
          return false;
        }
        if (field === "to" && value <= newWeights.heavy.from) {
          toast.error("Giá trị 'Đến' của Nặng phải lớn hơn giá trị 'Từ'");
          setInvalidFields((prev) => ({
            ...prev,
            heavy: { ...prev.heavy, to: true },
          }));
          setWeights((prev) => ({
            ...prev,
            heavy: { ...prev.heavy, to: 0 },
          }));
          return false;
        }
        break;

      case "superHeavy":
        if (field === "from" && value <= newWeights.heavy.to) {
          toast.error(
            "Giá trị 'Từ' của Siêu nặng phải lớn hơn giá trị 'Đến' của Nặng"
          );
          setInvalidFields((prev) => ({
            ...prev,
            superHeavy: { ...prev.superHeavy, from: true },
          }));
          setWeights((prev) => ({
            ...prev,
            superHeavy: { ...prev.superHeavy, from: 0 },
          }));
          return false;
        }
        break;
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
        }
      },
      300
    ), // 300ms delay
    [weights] // Dependencies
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
  const pick = (
    title: string | number,
    backgroundColor: string,
    haveBoder: boolean,
    onChange?: (value: string) => void,
    category?: keyof typeof weights,
    field?: "from" | "to"
  ) => {
    const isText = typeof title === "string" && isNaN(Number(title));
    const isInvalid = category && field && invalidFields[category][field];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isText && onChange) {
        onChange(e.target.value);
        // Clear any previous pending debounced calls when typing
        debouncedHandleWeightChange.flush();
      }
    };

    return (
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
            ? "1px solid #ccc"
            : "none",
        }}
        className="center-input-number"
        readOnly={isText}
      />
    );
  };
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={10}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("journey")}
              showSearch
              options={[{ value: "", label: "*" }, ...trip]}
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
              onClick={() => setSelectedSize("20")}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "50%",
                height: 37,
                backgroundColor: selectedSize === "20" ? "#5DC9EF" : "#fff",
                borderTopLeftRadius: 8,
                borderBottomLeftRadius: 8,
                display: "flex",
                fontWeight: 600,
                justifyContent: "center",
                alignItems: "center",
                color: selectedSize === "20" ? "#fff" : "#ccc",
              }}
              className=""
            >
              {"20'"}
            </div>
            <div
              onClick={() => setSelectedSize("40")}
              style={{
                position: "absolute",
                top: 0,
                right: "0",
                width: "50%",
                height: 36,
                backgroundColor: selectedSize === "40" ? "#5DC9EF" : "#fff",
                borderTopRightRadius: 8,
                borderBottomRightRadius: 8,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: 600,
                color: selectedSize === "40" ? "#fff" : "#ccc",
              }}
            >
              {"40'"}
            </div>
          </Col>
          <Col span={10}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("vessel")}
              options={[{ value: "", label: "*" }, ...vessel]}
              showSearch
            />
          </Col>

          <Col span={6}>{pick(`${t("weight_tons")}`, "#B9E7F8", false)}</Col>
          <Col span={9}>{pick(`${t("from")}`, "#B9E7F8", false)}</Col>
          <Col span={9}>{pick(`${t("to")}`, "#B9E7F8", false)}</Col>

          <Col span={6}>{pick(`${t("super_light")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>
            {pick(
              `${weights.superLight.from}`,
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("superLight", "from", value);
              },
              "superLight",
              "from"
            )}
          </Col>
          <Col span={9}>
            {pick(
              `${weights.superLight.to}`,
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("superLight", "to", value);
              },
              "superLight",
              "to"
            )}
          </Col>

          <Col span={6}>{pick(`${t("light")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>
            {pick(
              `${weights.light.from}`,
              "#FFFFFF",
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
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("light", "to", value);
              },
              "light",
              "to"
            )}
          </Col>

          <Col span={6}>{pick(`${t("medium")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>
            {pick(
              `${weights.medium.from}`,
              "#FFFFFF",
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
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("medium", "to", value);
              },
              "medium",
              "to"
            )}
          </Col>

          <Col span={6}>{pick(`${t("heavy")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>
            {pick(
              `${weights.heavy.from}`,
              "#FFFFFF",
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
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("heavy", "to", value);
              },
              "heavy",
              "to"
            )}
          </Col>

          <Col span={6}>{pick(`${t("super_heavy")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>
            {" "}
            {pick(
              `${weights.superHeavy.from}`,
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("superHeavy", "from", value);
              },
              "superHeavy",
              "from"
            )}
          </Col>
          <Col span={9}>
            {pick(
              `${weights.superHeavy.to}`,
              "#FFFFFF",
              true,
              (value) => {
                debouncedHandleWeightChange("superHeavy", "to", value);
              },
              "superHeavy",
              "to"
            )}
          </Col>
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
              style={{
                textTransform: "uppercase",
                letterSpacing: "1px",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
            >
              {t("reset")}
            </Cbutton>
          </div>
        </Row>
      }
    />
  );
}
