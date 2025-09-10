"use client";
import React, { useEffect, useRef, useState } from "react";
import { Card, Select, Input, Typography } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import LayoutContent from "@/components/layoutContent";
import { getEdiSystemConfig } from "@/services/edi/api";
import TemplateDetails from "./TemplateDetails";
import TemplateList from "./TemplateList";
const { Option } = Select;
const { TextArea } = Input;
const { Title } = Typography;

interface TemplateData {
  key?: string;
  id?: number;
  templateName: string;
}

interface TemplateDetailRow {
  key: string;
  unitKey: string;
  id: string;
  rowName: string;
  rowType: string;
  orderNo: number;
  valueExpress: string;
}

interface EdiTemplateApiItem {
  id?: number;
  templateName?: string;
  messageType?: string;
  queryContent?: string;
  ediTemplateDtls?: Array<{
    id?: string | number;
    rowType?: string;
    rowName?: string;
    orderNo?: number;
    valueExpress?: string;
  }>;
  ediTemplate?: {
    templateName?: string;
  };
}

const CauHinhEDI: React.FC = () => {
  const t = useTranslations("EDIConfig");
  const [selectedMessage, setSelectedMessage] = useState<string>("");
  const [queryContent, setQueryContent] = useState<string>("");
  const [templateData, setTemplateData] = useState<TemplateData[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState<boolean>(false);
  const [currentTemplateName, setCurrentTemplateName] = useState<string>("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [detailRows, setDetailRows] = useState<TemplateDetailRow[]>([]);
  const [fullTemplateData, setFullTemplateData] = useState<
    EdiTemplateApiItem[]
  >([]);

  const options = [
    { value: "BAPLIE", label: "BAPLIE" },
    { value: "CODECO", label: "CODECO" },
    { value: "COARRI", label: "COARRI" },
    { value: "DYNAMY", label: "DYNAMY" },
    { value: "STIFF", label: "STIFF" },
    { value: "DESTIM", label: "DESTIM" },
    { value: "BOOKING", label: "BOOKING" },
  ];

  const fetchTemplates = async (messageType: string, preferredId?: string) => {
    if (!messageType) {
      setTemplateData([]);
      setQueryContent("");
      setDetailRows([]);
      setFullTemplateData([]);
      return;
    }
    try {
      setIsLoadingTemplates(true);
      const response = await getEdiSystemConfig(["messageType"], [messageType]);
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : response?.data || [];
      const mapped: TemplateData[] = list.map(
        (item: EdiTemplateApiItem, index: number) => ({
          key: String(item?.id ?? index),
          id: item?.id ?? index + 1,
          templateName:
            item?.ediTemplate?.templateName || item?.templateName || "",
        })
      );
      setTemplateData(mapped);
      setFullTemplateData(list);
      // Keep preferred selected template if it still exists; otherwise fallback to first
      const hasPreferred = preferredId
        ? list.some(
            (it: EdiTemplateApiItem) => String(it?.id ?? "") === preferredId
          )
        : false;
      const target: EdiTemplateApiItem | undefined = hasPreferred
        ? list.find(
            (it: EdiTemplateApiItem) => String(it?.id ?? "") === preferredId
          )
        : list[0];

      setCurrentTemplateName(
        target?.ediTemplate?.templateName || target?.templateName || ""
      );
      setSelectedTemplateId(target?.id ? String(target.id) : "");
      setQueryContent(target?.queryContent || "");
      const details = (target?.ediTemplateDtls || []).map((d, idx) => ({
        key: String(d?.id ?? idx),
        unitKey: String(d?.id ?? idx),
        id: String(d?.id ?? idx),
        rowName: d?.rowName || "",
        rowType: d?.rowType || "",
        orderNo: d?.orderNo ?? 0,
        valueExpress: d?.valueExpress || "",
      }));
      setDetailRows(details);
    } catch (error) {
      setTemplateData([]);
      setQueryContent("");
      setDetailRows([]);
      setSelectedTemplateId("");
      setFullTemplateData([]);
      // eslint-disable-next-line no-console
      console.error("Failed to fetch EDI templates:", error);
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const onRowClicked = (params: {
    data: { id?: number; templateName: string };
  }) => {
    const templateId = params?.data?.id;
    const templateName = params?.data?.templateName;
    setSelectedTemplateId(templateId ? String(templateId) : "");
    setCurrentTemplateName(templateName || "");

    // Tìm template tương ứng trong dữ liệu đã lưu trữ để lấy ediTemplateDtls và queryContent
    const selectedTemplate = fullTemplateData.find(
      (item: EdiTemplateApiItem) =>
        item?.id === templateId ||
        (item?.ediTemplate?.templateName || item?.templateName) === templateName
    );

    if (selectedTemplate) {
      setQueryContent(selectedTemplate?.queryContent || "");
      const details = (selectedTemplate?.ediTemplateDtls || []).map(
        (d, idx) => ({
          key: String(d?.id ?? idx),
          unitKey: String(d?.id ?? idx),
          id: String(d?.id ?? idx),
          rowName: d?.rowName || "",
          rowType: d?.rowType || "",
          orderNo: d?.orderNo ?? 0,
          valueExpress: d?.valueExpress || "",
        })
      );
      setDetailRows(details);
    }
  };

  useEffect(() => {
    fetchTemplates(selectedMessage);
  }, [selectedMessage]);

  const detailsRef = useRef<{ save: () => void } | null>(null);

  return (
    <div className="cau-hinh-edi-container">
      <LayoutContent
        layoutType={2}
        option={{
          sizeAdjust: [2.5, 7.5],
          floatButton: false,
        }}
        content1={
          <div className="left-panel-content">
            {/* Dropdown Section */}
            <Card className="dropdown-card" size="small">
              <Title level={5} className="card-title">
                {t("messageId")}
              </Title>
              <Select
                value={selectedMessage}
                onChange={setSelectedMessage}
                style={{
                  width: "100%",
                  boxShadow: "0 1px 1px 0 rgba(0, 0, 0, 0.1)",
                  borderRadius: 8,
                }}
                placeholder={t("messageId")}
                size="middle"
              >
                {options.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Card>

            {/* Table Master Section */}
            <TemplateList
              templateData={templateData}
              setTemplateData={setTemplateData}
              isLoadingTemplates={isLoadingTemplates}
              messageType={selectedMessage}
              onRowClicked={onRowClicked}
              queryContent={queryContent}
              onDataChanged={() => {
                if (selectedMessage) {
                  fetchTemplates(selectedMessage, selectedTemplateId);
                }
              }}
            />
          </div>
        }
        content2={
          <div className="right-panel-content">
            <div className="query-section" style={{ marginBottom: "12px" }}>
              <Title level={5} className="card-title">
                {t("queryContent")}
              </Title>
              <TextArea
                value={queryContent}
                onChange={(e) => setQueryContent(e.target.value)}
                onBlur={() => detailsRef.current?.save()}
                placeholder={t("enterQueryContent")}
                rows={3}
                className="query-textarea"
              />
            </div>

            {/* Table Details Section */}
            <div className="table-details-section">
              <div className="details-table-wrapper">
                <TemplateDetails
                  ref={detailsRef}
                  initialRows={detailRows}
                  enableSelfFetch={false}
                  templateId={selectedTemplateId}
                  templateName={currentTemplateName}
                  messageType={selectedMessage}
                  queryContent={queryContent}
                  onQueryContentChange={setQueryContent}
                  onDataChanged={() => {
                    if (selectedMessage) {
                      fetchTemplates(selectedMessage, selectedTemplateId);
                    }
                  }}
                />
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default CauHinhEDI;
