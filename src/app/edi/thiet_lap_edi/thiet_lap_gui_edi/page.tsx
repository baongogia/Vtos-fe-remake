/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import ComboButton from "@/components/comboButton";
import FilePreviewModal from "@/components/FilePreviewModal";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  activeEdiAuto,
  getEdiSystemConfig,
  getPartnersListById,
  updateEdiSendConfig,
  getEdiConfig,
  getPartnersList,
  sendMailEdi,
} from "@/services/edi/api";
import {
  Button,
  Checkbox,
  Col,
  Form,
  Input,
  message,
  Radio,
  Row,
  Tooltip,
  Modal,
} from "antd";
import Title from "antd/es/typography/Title";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FaCheck, FaFileAlt, FaPause, FaPlay } from "react-icons/fa";
import { FaEllipsis } from "react-icons/fa6";
import "./custom.scss";
import EdiConfigForm from "./ediConfigForm";
import SubmissionTable from "./submissionTable";
import { dtoEdiSendConfig } from "@/model/edi/sendConfig/sendConfig";
import { BsSendFill } from "react-icons/bs";
import dayjs from "dayjs";
import { FaChevronDown } from "react-icons/fa";
import Cbutton from "@/components/basicUI/Cbutton";
import { TbCancel } from "react-icons/tb";
import Cselect from "@/components/basicUI/Cselect";
import CRangePicker from "@/components/basicUI/CrangePicker";

type FileLike = {
  name: string;
  size: number;
  type: string;
  lastModified: number;
} | null;

interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  content?: string;
}

function EDISubmissionSetup() {
  const t = useTranslations("EDISubmissionSetup");
  const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");
  const [form] = Form.useForm();

  // Handle file picker
  const openNativeFilePicker = async (fieldKey: string) => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "*/*";
      input.onchange = () => {
        const file = input.files?.[0];
        if (file) {
          onFileChange(fieldKey, file);
        } else {
          message.info("Không có tệp nào được chọn");
        }
      };
      input.click();
    } catch (error) {
      console.error("openNativeFilePicker error", error);
      message.error("Không mở được hộp thoại chọn tệp");
    }
  };

  const onFileChange = (fieldKey: string, file: File) => {
    const msgKey = `file-read-${fieldKey}`;
    message.loading({ content: "Đang đọc tệp...", key: msgKey, duration: 0 });

    // Tạo fileInfo cơ bản trước
    const basicFileInfo: FileInfo = {
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      lastModified: new Date(file.lastModified),
    };

    // Nếu là file text hoặc XML, đọc nội dung
    if (
      file.type.startsWith("text/") ||
      file.type.includes("json") ||
      file.type.includes("xml") ||
      file.name.toLowerCase().endsWith(".xml") ||
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".json")
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc tệp văn bản",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được nội dung, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsText(file);
    }
    // Nếu là file hình ảnh, đọc dưới dạng DataURL
    else if (
      file.type.startsWith("image/") ||
      file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp)$/)
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc hình ảnh",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được hình ảnh, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsDataURL(file);
    }
    // Cho tất cả các file khác (PDF, DOC, v.v.)
    else {
      setCurrentFileInfo(basicFileInfo);
      setPendingFileField(fieldKey);
      setPreviewModalVisible(true);
      message.success({ content: "Đã chọn tệp", key: msgKey, duration: 1.5 });
    }
  };

  const handleConfirmFile = () => {
    if (currentFileInfo && pendingFileField) {
      setSelectedFiles((prev) => ({
        ...prev,
        [pendingFileField]: {
          name: currentFileInfo.name,
          size: currentFileInfo.size,
          type: currentFileInfo.type,
          lastModified: currentFileInfo.lastModified.getTime(),
        },
      }));
      message.success("Đã chọn tệp thành công");
    }
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };

  const handleCancelPreview = () => {
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };

  const [autoPlay, setAutoPlay] = useState(false);

  const [templateData, setTemplateData] = useState<any[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<Array<string>>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [activeRow, setActiveRow] = useState<any>(null); // Dòng đang được active để sửa
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  const [selectedTemplateIds, setSelectedTemplateIds] = useState<Array<string>>(
    []
  );
  const [activeMessageType, setActiveMessageType] = useState<string | null>(
    null
  );

  const [codecoTransit, setCodecoTransit] = useState<
    "all" | "transist" | "none"
  >("all");

  // Handle start/stop EDI auto
  const handleEdiAuto = async () => {
    const newAutoPlayState = !autoPlay;
    setAutoPlay(newAutoPlayState);
    try {
      await activeEdiAuto(newAutoPlayState);
      if (newAutoPlayState) {
        showSuccess(t("autoPlayOn"));
      } else {
        showWarning(t("autoPlayOff"));
      }
    } catch (error: any) {
      // Revert the state change if API call fails
      setAutoPlay(!newAutoPlayState);
      showError(error.response?.data?.message || error.message);
    }
  };

  // Handle send mail
  const [sendMailVisible, setSendMailVisible] = useState(false);
  const [sendMailForm] = Form.useForm();
  const [partners, setPartners] = useState<any[]>([]);
  const [modalTemplates, setModalTemplates] = useState<any[]>([]);

  const openSendMailModal = async () => {
    setSendMailVisible(true);
    sendMailForm.setFieldsValue({
      dateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
      templates: selectedTemplateIds,
    });
    try {
      const res = await getPartnersList();
      setPartners(res.data?.data || res.data || []);
      setModalTemplates(allTemplates);
    } catch (error: any) {
      showError(error.response?.data?.message || error.message);
    } finally {
    }
  };

  const handleSendMail = () => {
    openSendMailModal();
  };

  const handlePartnerChange = async (partnerId: string) => {
    const partner = partners.find((p) => String(p.id) === String(partnerId));
    if (partner) {
      const emailValue =
        partner.email || partner.ccEmail || partner?.mail || "";
      sendMailForm.setFieldsValue({ email: emailValue });
    }

    try {
      const resp = await getPartnersListById(partnerId);
      const detailedData = resp.data;
      const types: string[] = (detailedData?.ediOperatorSchedule || [])
        .map((s: any) => s?.messageType)
        .filter((mt: any) => typeof mt === "string" && mt.trim() !== "");
      const uniqueTypes = Array.from(new Set(types));

      if (uniqueTypes.length > 0) {
        const filtered = allTemplates.filter((tpl: any) =>
          uniqueTypes.includes(tpl.messageType)
        );
        setModalTemplates(filtered);

        // drop invalid selected values
        const currentSelected: string[] =
          sendMailForm.getFieldValue("templates") || [];
        const allowed = new Set(filtered.map((t: any) => t.id));
        const nextSelected = (currentSelected || []).filter((id) =>
          allowed.has(id)
        );
        sendMailForm.setFieldsValue({ templates: nextSelected });
      } else {
        setModalTemplates(allTemplates);
      }
    } catch {
      setModalTemplates(allTemplates);
    }
  };

  const handleConfirmSendMail = async () => {
    try {
      const values = await sendMailForm.validateFields();
      const [from, to] = values.dateRange || [];
      if (!from || !to) {
        showWarning("Vui lòng chọn khoảng thời gian");
        return;
      }

      const payload = {
        fromDate: dayjs(from).format("YYYY-MM-DD HH:mm:ss"),
        toDate: dayjs(to).format("YYYY-MM-DD HH:mm:ss"),
        partnerId: values.partnerId,
        email: values.email,
        templateIds: values.templates || [],
      };

      await sendMailEdi(payload);
      showSuccess(t("sendMail"));
      setSendMailVisible(false);
    } catch (error: any) {
      if (error?.errorFields) return;
      showError(error.response?.data?.message || error.message);
    }
  };

  // Handle fetch template
  const fetchTemplate = useCallback(async () => {
    try {
      const res = await getEdiSystemConfig();
      setTemplateData(res.data.data);
    } catch (error: any) {
      showError(error.response?.data || error.message);
    }
  }, []);

  // Handle fetch EDI config
  const fetchEdiConfig = useCallback(async () => {
    try {
      const res = await getEdiConfig();
      const configData = res.data;
      // Update autoPlay state based on isStartEdi from server
      setAutoPlay(configData.isStartEdi || false);
    } catch (error: any) {
      showError(error.response?.data?.message || error.message);
    }
  }, []);

  useEffect(() => {
    fetchTemplate();
    fetchEdiConfig();
  }, [fetchTemplate, fetchEdiConfig]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateIds((prevIds) => {
      const nextIds = prevIds.includes(templateId)
        ? prevIds.filter((id) => id !== templateId)
        : [...prevIds, templateId];

      // Map ids to names for the external array of names
      const idToName = new Map<string, string>();
      for (const tpl of templateData) {
        if (tpl?.id) {
          idToName.set(tpl.id, tpl.templateName);
        }
      }
      const nextNames = nextIds
        .map((id) => idToName.get(id))
        .filter((name): name is string => Boolean(name));
      setSelectedTemplates(nextNames);

      return nextIds;
    });
  };

  // Handle display templates
  const groupedTemplates = templateData.reduce((acc, template) => {
    const messageType = template.messageType || "Other";
    if (!acc[messageType]) {
      acc[messageType] = [];
    }
    acc[messageType].push(template);
    return acc;
  }, {} as Record<string, any[]>);

  const allTemplates = useMemo(() => {
    return Object.values(groupedTemplates).flat() as any[];
  }, [groupedTemplates]);

  const tabs = useMemo(() => {
    const entries = Object.entries(groupedTemplates)
      .filter(([, list]) => (list as any[]).length > 0)
      .map(([key, list]) => ({ key, count: (list as any[]).length }));
    return [{ key: t("allTab"), count: allTemplates.length }, ...entries];
  }, [groupedTemplates, allTemplates, t]);

  const activeTabIndex = useMemo(() => {
    if (!activeMessageType) return 0;
    const idx = tabs.findIndex((t) => t.key === activeMessageType);
    return idx === -1 ? 0 : idx;
  }, [activeMessageType, tabs]);

  useEffect(() => {
    if (tabs.length === 0) {
      setActiveMessageType(null);
      return;
    }
    if (!activeMessageType) {
      setActiveMessageType(t("allTab"));
      return;
    }
    if (activeMessageType && !tabs.some((t) => t.key === activeMessageType)) {
      setActiveMessageType(t("allTab"));
    }
  }, [tabs, activeMessageType, t]);

  const showCodecoOptions = useMemo(() => {
    return (activeMessageType || "").toLowerCase() === "codeco";
  }, [activeMessageType]);

  const isAllTabSelected = useMemo(() => {
    return activeMessageType === t("allTab");
  }, [activeMessageType, t]);

  const handleTemplateSelectAll = (tabKey: string) => {
    // Get current tab templates
    const currentTabTemplates =
      tabKey === t("allTab")
        ? allTemplates
        : (groupedTemplates[tabKey] as any[]) || [];

    const currentTabIds = currentTabTemplates.map((t) => t.id);
    const currentTabNames = currentTabTemplates.map((t) => t.templateName);
    const selectedInCurrentTab = selectedTemplateIds.filter((id) =>
      currentTabIds.includes(id)
    );

    if (selectedInCurrentTab.length === currentTabIds.length) {
      // Deselect all templates in current tab
      const newSelectedIds = selectedTemplateIds.filter(
        (id) => !currentTabIds.includes(id)
      );
      const newSelectedNames = selectedTemplates.filter(
        (name) => !currentTabNames.includes(name)
      );

      setSelectedTemplateIds(newSelectedIds);
      setSelectedTemplates(newSelectedNames);
    } else {
      // Select all templates in current tab
      const newSelectedIds = Array.from(
        new Set([...selectedTemplateIds, ...currentTabIds])
      );
      const newSelectedNames = Array.from(
        new Set([...selectedTemplates, ...currentTabNames])
      );

      setSelectedTemplateIds(newSelectedIds);
      setSelectedTemplates(newSelectedNames);
    }
  };

  const isTabAllSelected = (tabKey: string) => {
    // Get current tab templates
    const currentTabTemplates =
      tabKey === t("allTab")
        ? allTemplates
        : (groupedTemplates[tabKey] as any[]) || [];

    const currentTabIds = currentTabTemplates.map((t) => t.id);
    const selectedInCurrentTab = selectedTemplateIds.filter((id) =>
      currentTabIds.includes(id)
    );

    return (
      selectedInCurrentTab.length === currentTabIds.length &&
      currentTabIds.length > 0
    );
  };

  // Disable scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // Handle logic
  const handleRowClick = async (rowData: any) => {
    try {
      setActiveRow(rowData);
      const response = await getPartnersListById(rowData.id);
      const detailedData = response.data;

      form.setFieldsValue({
        ftpHost: detailedData?.ftpServer,
        ftpUsername: detailedData?.ftpUsername,
        ftpPassword: detailedData?.ftpPassword,
        passPhrase: detailedData?.passPhrase,
        folder: detailedData?.filePath,
        isSftp: detailedData?.isSftp,
        isPrivateKey: detailedData?.isPrivateKey,
        privateKeyDic: detailedData?.privateKeyDic,
      });

      // Tập hợp tất cả templateIds từ tất cả schedules
      const allTemplateIds: string[] = [];
      const allTemplateNames: string[] = [];

      if (
        detailedData.ediOperatorSchedule &&
        detailedData.ediOperatorSchedule.length > 0
      ) {
        detailedData.ediOperatorSchedule.forEach((schedule: any) => {
          if (
            schedule.ediOperatorScheduleDtls &&
            schedule.ediOperatorScheduleDtls.length > 0
          ) {
            schedule.ediOperatorScheduleDtls.forEach((dtl: any) => {
              if (
                dtl.ediTemplateId &&
                !allTemplateIds.includes(String(dtl.ediTemplateId))
              ) {
                allTemplateIds.push(String(dtl.ediTemplateId));

                // Tìm template name từ templateData hoặc từ ediTemplate
                const template = templateData.find(
                  (t) => t.id === String(dtl.ediTemplateId)
                );
                if (
                  template &&
                  !allTemplateNames.includes(template.templateName)
                ) {
                  allTemplateNames.push(template.templateName);
                } else if (
                  dtl.ediTemplate &&
                  !allTemplateNames.includes(dtl.ediTemplate.templateName)
                ) {
                  allTemplateNames.push(dtl.ediTemplate.templateName);
                }
              }
            });
          }
        });
      }

      setSelectedTemplateIds(allTemplateIds);
      setSelectedTemplates(allTemplateNames);
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };

  const handleSave = async () => {
    try {
      if (!activeRow) {
        showInfo("Vui lòng chọn một dòng để sửa");
        return;
      }
      const selectedTemplateData = templateData.filter((template) =>
        selectedTemplateIds.includes(template.id)
      );
      const templatesWithMissingMessageType = selectedTemplateData.filter(
        (template) => !template.messageType || template.messageType === ""
      );
      if (templatesWithMissingMessageType.length > 0) {
        console.error(
          "Templates with missing messageType:",
          templatesWithMissingMessageType
        );
      }

      // Chỉ xử lý active row thay vì tất cả selectedRows
      const payload: dtoEdiSendConfig[] = [activeRow].map((row) => {
        const { id, ...rowWithoutId } = row;
        // Xử lý ediOperatorSchedule cho từng dòng riêng biệt
        const updatedEdiOperatorSchedule =
          row.ediOperatorSchedule
            ?.filter((schedule: any) => {
              // Lọc bỏ các object rỗng hoặc không có id
              return (
                schedule && Object.keys(schedule).length > 0 && schedule.id
              );
            })
            .map((schedule: any) => {
              const { id: scheduleId, ...scheduleWithoutId } = schedule;
              const existingDtls = schedule.ediOperatorScheduleDtls || [];
              // Tạo danh sách dtls mới cho schedule
              const newDtls: any[] = [];
              // Thêm các template được chọn có cùng messageType
              selectedTemplateData.forEach((template: any) => {
                const templateMessageType = template.messageType;
                const scheduleMessageType =
                  schedule.messageType ||
                  (existingDtls.length > 0 &&
                    existingDtls[0].ediTemplate?.messageType);

                if (templateMessageType === scheduleMessageType) {
                  // Tìm dòng đã tồn tại với cùng ediTemplateId
                  const existingDtl = existingDtls.find(
                    (dtl: any) =>
                      String(dtl.ediTemplateId) === String(template.id)
                  );

                  if (existingDtl) {
                    // Tìm thấy dòng với cùng ediTemplateId
                    const dtlId =
                      existingDtl.id || existingDtl.ediOperatorScheduleDtlId;

                    if (dtlId && dtlId !== 0) {
                      // Có ID từ server - đây là dòng đã lưu trong DB
                      newDtls.push({
                        isDeleted: false,
                        ediOperatorScheduleDtlId: Number(dtlId),
                        ediTemplateId: Number(template.id),
                      });
                    } else {
                      // Không có ID - đây là dòng mới chưa lưu
                      newDtls.push({
                        isDeleted: false,
                        ediTemplateId: Number(template.id),
                      });
                    }
                  } else {
                    // Không tìm thấy dòng với cùng ediTemplateId - dòng hoàn toàn mới
                    newDtls.push({
                      isDeleted: false,
                      ediTemplateId: Number(template.id),
                    });
                  }
                }
              });

              existingDtls.forEach((dtl: any) => {
                if (!selectedTemplateIds.includes(String(dtl.ediTemplateId))) {
                  newDtls.push({
                    isDeleted: true,
                    ediOperatorScheduleDtlId: Number(
                      dtl.ediOperatorScheduleDtlId ||
                        dtl.id ||
                        dtl.ediOperatorScheduleId ||
                        0
                    ),
                    ediTemplateId: Number(dtl.ediTemplateId),
                  });
                }
              });

              const firstSelectedTemplate = selectedTemplateData.find(
                (template) => template.messageType === schedule.messageType
              );
              const scheduleMessageType =
                schedule.messageType ||
                firstSelectedTemplate?.messageType ||
                "";

              return {
                ...scheduleWithoutId,
                isDeleted: false,
                ediOperatorScheduleId: Number(scheduleId),
                operatorCode: schedule.operatorCode,
                messageType: scheduleMessageType,
                timeFrom: schedule.timeFrom,
                timeTo: schedule.timeTo,
                strSubject: schedule.strSubject,
                strBody: schedule.strBody,
                dateFormat: schedule.dateFormat,
                beginString: schedule.beginString,
                fileFormat: schedule.fileFormat,
                terminalCode: schedule.terminalCode,
                createdBy: schedule.createdBy,
                updatedBy: schedule.updatedBy,
                ediOperatorScheduleDtls: newDtls,
              };
            }) || [];

        if (selectedTemplateIds.length > 0) {
          const existingMessageTypes = (row.ediOperatorSchedule || []).map(
            (s: any) => s.messageType
          );
          const uniqueMessageTypes = Array.from(
            new Set(
              selectedTemplateData
                .map((t: any) => t.messageType)
                .filter((mt: any) => mt != null && mt !== "")
            )
          );
          const newMessageTypes = uniqueMessageTypes.filter(
            (messageType) => !existingMessageTypes.includes(messageType)
          );

          newMessageTypes.forEach((messageType) => {
            if (!messageType) {
              console.error(
                "Found null/undefined messageType in newMessageTypes:",
                newMessageTypes
              );
              return;
            }

            const templatesForMessageType = selectedTemplateData.filter(
              (t) => t.messageType === messageType
            );
            const newDtls = templatesForMessageType
              .filter(
                (template) =>
                  template.id &&
                  template.id !== null &&
                  template.id !== undefined
              )
              .map((template) => ({
                isDeleted: false,
                ediTemplateId: Number(template.id),
              }));

            // Chỉ tạo schedule mới nếu có templates hợp lệ
            if (newDtls.length > 0) {
              updatedEdiOperatorSchedule.push({
                isDeleted: false,
                ediOperatorScheduleId: 0,
                operatorCode: row.operatorCode,
                messageType: messageType,
                timeFrom: form.getFieldValue("timeFrom") || "00:00:00",
                timeTo: form.getFieldValue("timeTo") || "00:00:00",
                strSubject:
                  form.getFieldValue("strSubject") || `${messageType} Schedule`,
                strBody:
                  form.getFieldValue("strBody") ||
                  `Auto generated ${messageType} schedule`,
                dateFormat: form.getFieldValue("dateFormat") || "dd/mm/yyyy",
                beginString: form.getFieldValue("beginString") || "start",
                fileFormat: form.getFieldValue("fileFormat") || "xml",
                terminalCode: row.terminalCode,
                ediOperatorScheduleDtls: newDtls,
              });
            }
          });
        }

        // Validate that all schedules have messageType
        const validatedSchedules = updatedEdiOperatorSchedule.map(
          (schedule: any) => {
            if (!schedule.messageType) {
              console.error("Schedule missing messageType:", schedule);
              throw new Error(`Schedule is missing required messageType field`);
            }
            return schedule;
          }
        );

        return {
          ...rowWithoutId,
          unitKey: `${Date.now()}_${Math.random()}`,
          ediOperatorId: Number(id),
          ftpServer: form.getFieldValue("ftpHost") ?? "",
          ftpUsername: form.getFieldValue("ftpUsername"),
          ftpPassword: form.getFieldValue("ftpPassword"),
          isSftp: form.getFieldValue("isSftp") ?? false,
          isPrivateKey: form.getFieldValue("isPrivateKey") ?? false,
          privateKeyDic: form.getFieldValue("privateKeyDic") ?? "",
          passPhrase: form.getFieldValue("passPhrase") ?? "",
          filePath: form.getFieldValue("folder") ?? "",
          operatorCode: row.operatorCode,
          locationId: row.locationId,
          senderId: row.senderId,
          description: row.description,
          email: row.email,
          ccEmail: row.ccEmail,
          relatedString: row.relatedString,
          relatedDateFormat: row.relatedDateFormat,
          terminalCode: row.terminalCode,
          isAutoStart: row.isAutoStart,
          ediOperatorSchedule: validatedSchedules,
        };
      });

      await updateEdiSendConfig(payload);
      showSuccess("Cập nhật thông tin thành công");

      setRefreshTrigger((prev) => prev + 1);
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };

  const handleResetForm = () => {
    setSelectedRows([]);
    setActiveRow(null);
    setSelectedTemplateIds([]);
    setSelectedTemplates([]);
  };

  return (
    <div className="edi-submission-setup">
      <LayoutContent
        layoutType={113}
        option={{
          hideContent: 1,
          sizeAdjust: [1.2, 3],
        }}
        content1={<></>}
        content2={<EdiConfigForm />}
        content3={
          <Form form={form} layout="vertical">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                position: "relative",
              }}
            >
              {/* FTP Info */}
              <div
                style={{
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  marginTop: 16,
                }}
              >
                <Title level={5} className="card-title">
                  {t("ftpInfo")}
                </Title>
                <Row gutter={[8, 8]} wrap>
                  <Col span={4}>
                    <Form.Item
                      name="ftpHost"
                      className="custom-form-item"
                      style={{ marginBottom: 8 }}
                    >
                      <CInputLabel
                        label={t("ftpHost")}
                        style={{ width: "100%", maxWidth: "100%" }}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={8}>
                    <Row gutter={12}>
                      <Col xs={24} sm={12} md={12}>
                        <Form.Item
                          name="ftpUsername"
                          className="custom-form-item"
                          style={{ marginBottom: 8 }}
                        >
                          <CInputLabel
                            label={t("username")}
                            style={{ width: "100%", maxWidth: "100%" }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12}>
                        <Form.Item
                          name="ftpPassword"
                          className="custom-form-item"
                          style={{ marginBottom: 8 }}
                        >
                          <CInputLabel
                            label={t("password")}
                            style={{ width: "100%", maxWidth: "100%" }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Col>

                  <Col span={12}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        height: "36px",
                        width: "100%",
                      }}
                    >
                      <Form.Item
                        name="isPrivateKey"
                        valuePropName="checked"
                        style={{ margin: 0 }}
                      >
                        <Checkbox
                          className="custom-checkbox"
                          style={{ flexShrink: 0, cursor: "pointer" }}
                        >
                          {t("secretKey")}
                        </Checkbox>
                      </Form.Item>

                      <Form.Item
                        name="isSftp"
                        valuePropName="checked"
                        style={{ margin: 0 }}
                      >
                        <Checkbox
                          className="custom-checkbox"
                          style={{ fontWeight: 600, cursor: "pointer" }}
                        >
                          {t("sftp")}
                        </Checkbox>
                      </Form.Item>
                      <Form.Item
                        name="privateKeyDic"
                        className="custom-form-item"
                        style={{ margin: 0, flex: 1 }}
                      >
                        <Input
                          placeholder=""
                          style={{
                            flex: 1,
                            minWidth: 0,
                            maxWidth: "calc(100% - 120px)",
                            border: "1px solid #d9d9d9",
                          }}
                          disabled
                        />
                      </Form.Item>
                      <Button
                        type="primary"
                        icon={<FaEllipsis />}
                        onClick={() => openNativeFilePicker("secretKey")}
                        style={{ flexShrink: 0 }}
                      />
                    </div>
                  </Col>

                  <Col span={12}>
                    <Form.Item
                      name="passPhrase"
                      className="custom-form-item"
                      style={{ marginBottom: 8 }}
                    >
                      <CInputLabel
                        label={t("passPhrase")}
                        style={{ width: "100%", maxWidth: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="folder"
                      className="custom-form-item"
                      style={{ marginBottom: 8 }}
                    >
                      <CInputLabel
                        label={t("folder")}
                        style={{ width: "100%", maxWidth: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                  {/* <Col span={8}> */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                    }}
                    className="button-area"
                  >
                    <ComboButton
                      handleResetForm={handleResetForm}
                      handleSaveEdiConfig={handleSave}
                      hideCreateEDI={true}
                    />
                  </div>
                  {/* </Col> */}
                </Row>
              </div>
              {/* Template */}
              <div
                style={{
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Title level={5} className="card-title" style={{ margin: 0 }}>
                  {t("template")}
                </Title>

                <div
                  className="template-groups-container"
                  style={{
                    overflow: "auto",
                    minHeight: "24vh",
                    maxHeight: "24vh",
                  }}
                >
                  {showCodecoOptions && (
                    <div className="codeco-options">
                      <span className="codeco-label">{t("codecoLabel")}</span>
                      <Radio.Group
                        value={codecoTransit}
                        onChange={(e) => setCodecoTransit(e.target.value)}
                        size="small"
                      >
                        <Radio className="custom-radio" value="all">
                          {t("codeco.allTransit")}
                        </Radio>
                        <Radio className="custom-radio" value="transist">
                          {t("codeco.transit")}
                        </Radio>
                        <Radio className="custom-radio" value="none">
                          {t("codeco.noneTransit")}
                        </Radio>
                      </Radio.Group>
                    </div>
                  )}

                  <div className="template-tabs">
                    <div className="tabs">
                      {tabs.map((tab) => (
                        <div key={tab.key} className="tab-column">
                          <button
                            className={`tab ${
                              activeMessageType === tab.key ? "active" : ""
                            }`}
                            onClick={() =>
                              setActiveMessageType((prev) =>
                                prev === tab.key ? null : tab.key
                              )
                            }
                          >
                            <span className="tab-label">{tab.key}</span>
                            <span className="tab-count">{tab.count}</span>
                            <Tooltip title="Chọn tất cả">
                              <div
                                className="tab-select-all"
                                style={{
                                  position: "absolute",
                                  right: "8px",
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                  cursor: "pointer",
                                  padding: "4px",
                                  border: "1px solid #666",
                                  borderRadius: "50%",
                                  backgroundColor: isTabAllSelected(tab.key)
                                    ? "#1890ff"
                                    : "transparent",
                                  color: isTabAllSelected(tab.key)
                                    ? "white"
                                    : "#666",
                                  transition: "all 0.2s ease",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "20px",
                                  height: "20px",
                                  fontSize: "12px",
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTemplateSelectAll(tab.key);
                                }}
                              >
                                <FaCheck />
                              </div>
                            </Tooltip>
                          </button>

                          {activeMessageType === null && (
                            <div className="tab-list">
                              {(groupedTemplates[tab.key] as any[])?.map(
                                (item: any) => (
                                  <div
                                    key={item.id}
                                    className={`template-card ${
                                      selectedTemplateIds.includes(item.id)
                                        ? "selected"
                                        : ""
                                    }`}
                                    onClick={() =>
                                      handleTemplateSelect(item.id)
                                    }
                                  >
                                    <div className="template-card-content">
                                      <div className="template-icon">
                                        <FaFileAlt />
                                      </div>
                                      <div className="template-info">
                                        <span className="template-name">
                                          {item.templateName}
                                        </span>
                                        <span className="template-type">
                                          {item.messageType}
                                        </span>
                                      </div>
                                      <div className="selection-indicator">
                                        {selectedTemplateIds.includes(
                                          item.id
                                        ) && <FaCheck />}
                                      </div>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          )}

                          {activeMessageType === tab.key && null}
                        </div>
                      ))}
                      {tabs.length > 0 && activeMessageType && (
                        <div
                          className="tab-slider"
                          style={{
                            width: `${100 / tabs.length}%`,
                            transform: `translateX(${activeTabIndex * 100}%)`,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {activeMessageType && !isAllTabSelected && (
                    <Row
                      gutter={[8, 8]}
                      wrap
                      className="group-templates"
                      style={{ marginTop: 8 }}
                    >
                      {(
                        groupedTemplates[activeMessageType] as any[] | undefined
                      )?.map((item: any) => (
                        <Col span={8} key={item.id}>
                          <div
                            className={`template-card ${
                              selectedTemplateIds.includes(item.id)
                                ? "selected"
                                : ""
                            }`}
                            onClick={() => handleTemplateSelect(item.id)}
                          >
                            <div className="template-card-content">
                              <div className="template-icon">
                                <FaFileAlt />
                              </div>
                              <div className="template-info">
                                <span className="template-name">
                                  {item.templateName}
                                </span>
                                <span className="template-type">
                                  {item.messageType}
                                </span>
                              </div>
                              <div className="selection-indicator">
                                {selectedTemplateIds.includes(item.id) && (
                                  <FaCheck />
                                )}
                              </div>
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  )}

                  {isAllTabSelected && (
                    <Row
                      gutter={[8, 8]}
                      wrap
                      className="group-templates"
                      style={{ marginTop: 8 }}
                    >
                      {allTemplates.map((item: any) => (
                        <Col span={8} key={item.id}>
                          <div
                            className={`template-card ${
                              selectedTemplateIds.includes(item.id)
                                ? "selected"
                                : ""
                            }`}
                            onClick={() => handleTemplateSelect(item.id)}
                          >
                            <div className="template-card-content">
                              <div className="template-icon">
                                <FaFileAlt />
                              </div>
                              <div className="template-info">
                                <span className="template-name">
                                  {item.templateName}
                                </span>
                                <span className="template-type">
                                  {item.messageType}
                                </span>
                              </div>
                              <div className="selection-indicator">
                                {selectedTemplateIds.includes(item.id) && (
                                  <FaCheck />
                                )}
                              </div>
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  )}
                </div>
              </div>
              {/* Submission */}
              <div>
                <Title level={5} className="card-title">
                  {t("submission")}
                </Title>
                <div
                  style={{
                    position: "relative",
                    height: "100%",
                    display: "flex",
                    gap: 12,
                    flexDirection: "column",
                  }}
                >
                  <div className="play-button-container">
                    <Row gutter={12} wrap align="middle">
                      <Col xs={24} sm={4} md={2}>
                        <Tooltip title={t("autoSendEDI")}>
                          <div className="play-button" onClick={handleEdiAuto}>
                            {autoPlay ? (
                              <FaPause size={18} />
                            ) : (
                              <FaPlay size={18} />
                            )}
                          </div>
                        </Tooltip>
                      </Col>
                      <Col xs={24} sm={4} md={2}>
                        <Tooltip title={t("sendMail")}>
                          <div className="test-button" onClick={handleSendMail}>
                            <BsSendFill size={18} />
                          </div>
                        </Tooltip>
                      </Col>
                    </Row>
                  </div>

                  <div style={{ flex: 1, overflow: "auto" }}>
                    <SubmissionTable
                      selectedRows={selectedRows}
                      onSelectionChange={setSelectedRows}
                      refreshTrigger={refreshTrigger}
                      onRowClick={handleRowClick}
                      activeRow={activeRow}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Form>
        }
      />
      <FilePreviewModal
        visible={previewModalVisible}
        onCancel={handleCancelPreview}
        onConfirm={handleConfirmFile}
        fileInfo={currentFileInfo}
      />

      {/* Send mail modal */}
      <Modal
        open={sendMailVisible}
        onCancel={() => setSendMailVisible(false)}
        centered
        title={t("sendMail")}
        footer={null}
        width={720}
        // className="envelope-modal"
      >
        <div className="">
          <div className="">
            <Form form={sendMailForm} layout="vertical">
              <Row gutter={[12, 8]} wrap>
                <Col span={12}>
                  <Form.Item
                    name="dateRange"
                    style={{ marginBottom: 12 }}
                    rules={[
                      { required: true, message: "Chọn khoảng thời gian" },
                    ]}
                  >
                    <CRangePicker
                      style={{ width: "100%" }}
                      showTime={{ format: "HH:mm" }}
                      format="YYYY-MM-DD HH:mm"
                      label={["From date", "To date"]}
                      className="blue-picker"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="partnerId"
                    rules={[{ required: true, message: "Chọn OPR" }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Cselect
                      label="Chọn OPR"
                      suffixIcon={<FaChevronDown color="#1890ff" />}
                      onChange={handlePartnerChange}
                      allowClear
                      options={partners.map((p) => ({
                        label: `${p.operatorCode} `.trim(),
                        value: String(p.id),
                      }))}
                      showSearch
                      className="blue-input"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="templates"
                    rules={[{ required: true, message: "Chọn template" }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Cselect
                      mode="multiple"
                      label={t("template")}
                      suffixIcon={<FaChevronDown color="#1890ff" />}
                      options={(modalTemplates.length > 0
                        ? modalTemplates
                        : allTemplates
                      ).map((tpl: any) => ({
                        label: `${tpl.templateName} (${tpl.messageType})`,
                        value: tpl.id,
                      }))}
                      showSearch
                      className="blue-input"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="email"
                    rules={[
                      {
                        required: true,
                        type: "email",
                        message: "Email không hợp lệ",
                      },
                    ]}
                  >
                    <CInputLabel className="blue-text-input" label="Email" />
                  </Form.Item>
                </Col>
                <Col
                  span={24}
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 8,
                  }}
                >
                  <Cbutton
                    origin={{
                      bgcolor: "#ffffff",
                      hoverBgColor: "#961e15",
                      border: "1px solid #961e15",
                      color: "#961e15",
                      hoverColor: "#ffffff",
                    }}
                    icon={<TbCancel size={18} />}
                    onClick={() => setSendMailVisible(false)}
                  >
                    {t("cancel")}
                  </Cbutton>
                  <Cbutton
                    origin={{
                      bgcolor: "#ffffff",
                      hoverBgColor: "#005B8E",
                      border: "1px solid #005B8E",
                      color: "#005B8E",
                      hoverColor: "#ffffff",
                    }}
                    icon={<BsSendFill size={18} />}
                    onClick={handleConfirmSendMail}
                  >
                    {t("sendMail")}
                  </Cbutton>
                </Col>
              </Row>
            </Form>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EDISubmissionSetup;
