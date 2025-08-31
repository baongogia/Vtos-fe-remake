/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback } from "react";
import { Card, Col, Form, Input, Row } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CDmgCodeSelect from "@/components/basicUI/CapiSelect/DmgCodeSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { useTranslations } from "next-intl";
import { ContainerInfoDetail } from "@/model/so/gate/containerInfo";
import type { CheckboxChangeEvent } from "antd/es/checkbox";

type Props = {
    containerDetailSelected: ContainerInfoDetail | undefined;
    setContainerDetailSelected: React.Dispatch<React.SetStateAction<ContainerInfoDetail | undefined>>;
    contStatusKey: number;
    getEPosition: (containerDetail: ContainerInfoDetail) => Promise<void>;
};

const CheckInfoCard: React.FC<Props> = ({ containerDetailSelected, setContainerDetailSelected, contStatusKey, getEPosition }) => {
    const t = useTranslations("Gate");

    
    const onChangeContCondition = useCallback(async (value: string) => {
        setContainerDetailSelected((prev) => {
            if (!prev) return prev;
            return { ...prev, contCondition: value };
        });
        
        if (containerDetailSelected?.cjModeCd === "TRAR" && value && containerDetailSelected) {
            await getEPosition({ ...containerDetailSelected, contCondition: value });
        }
    }, [containerDetailSelected, getEPosition, setContainerDetailSelected]);
    
    return (
        <Card className="card" title={t("checkInfo.checkInfo")}>
            <Row className="custom-row">
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                    <CInputLabel 
                        label={t("checkInfo.sealNumberHT")} 
                        name="sealNumberHT" 
                        type="number" 
                        value={containerDetailSelected?.sealNo || ""} 
                        key={`sealNo-${contStatusKey}`}
                        onChange={(e) => setContainerDetailSelected((prev) => {
                            if (!prev) return prev;
                            return { ...prev, sealNo: e.target.value };
                        })}
                    />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                    <CInputLabel 
                        label={t("checkInfo.sealNumberTT")} 
                        name="sealNumberTT" 
                        type="number" 
                        value={containerDetailSelected?.sealNo1 || ""}  
                        key={`sealNo1-${contStatusKey}`}
                        onChange={(e) => setContainerDetailSelected((prev) => {
                            if (!prev) return prev;
                            return { ...prev, sealNo1: e.target.value };
                        })}
                    />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                    <CInputLabel 
                        label={t("checkInfo.sealNumberKH")} 
                        name="sealNumberKH" 
                        type="number" 
                        value={containerDetailSelected?.sealNo2 || ""}  
                        key={`sealNo2-${contStatusKey}`}
                        onChange={(e) => setContainerDetailSelected((prev) => {
                            if (!prev) return prev;
                            return { ...prev, sealNo2: e.target.value };
                        })}
                    />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                    <CInputLabel label={t("checkInfo.containerWeight")} name="containerWeight" type="number" value={containerDetailSelected?.cmdWeight || ""} key={`cmdWeight-${contStatusKey}`}  />
                </Col>
            </Row>
            <Row className="custom-row">
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                    <Form.Item name="contCondition" style={{ marginBottom: 0, width: "100%" }}>
                        <CDmgCodeSelect
                            showSearch
                            key={contStatusKey}
                            style={{ width: "100%", height: 36 }}
                            valueMain={containerDetailSelected?.contCondition ?? ""}
                            onChange={onChangeContCondition}
                            label={t("checkInfo.containerStatus")}
                        />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                    <CInputLabel label={t("checkInfo.containerNotInYard")} name="containerNotInYard" key={`containerNotInYard-${contStatusKey}`} />
                </Col>
            </Row>
            <Row className="custom-row">
                <Col xs={24} sm={24} md={24} lg={24} className="custom-col">
                    <Input.TextArea
                        placeholder={t("checkInfo.notes")}
                        autoSize={{ minRows: 1.5, maxRows: 1.5 }}
                        style={{ width: "100%" }}
                        value={containerDetailSelected?.note || ""}
                        onChange={(e) => setContainerDetailSelected((prev) => {
                            if (!prev) return prev;
                            return { ...prev, note: e.target.value };
                        })}
                    />
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                    <CcheckBox 
                        checked={!!containerDetailSelected?.vgm} 
                        onChange={(e: CheckboxChangeEvent) => setContainerDetailSelected((prev: any) => {
                            if (!prev) return prev;
                            return { ...prev, vgm: e.target.checked};
                        })}
                    >
                        {t("checkInfo.vgm")}
                    </CcheckBox>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                    <CcheckBox 
                        checked={containerDetailSelected?.surveyChk} 
                        onChange={(e: CheckboxChangeEvent) => setContainerDetailSelected((prev: any) => {
                            if (!prev) return prev;
                            return { ...prev, surveyChk: e.target.checked };
                        })}
                    >
                        {t("checkInfo.inspection")}
                    </CcheckBox>
                </Col>
            </Row>
        </Card>
    );
};

export default CheckInfoCard;


