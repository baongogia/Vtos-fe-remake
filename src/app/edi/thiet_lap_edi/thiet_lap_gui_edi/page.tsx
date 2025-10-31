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
  Row,
  Tooltip,
  Modal,
} from "antd";
import Title from "antd/es/typography/Title";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaPlay, FaStop } from "react-icons/fa";
import { FaEllipsis, FaRegCircleCheck } from "react-icons/fa6";
import "./custom.scss";
import EdiConfigForm from "./components/ediConfigForm";
import SubmissionTable from "./components/submissionTable";
import { dtoEdiSendConfig } from "@/model/edi/sendConfig/sendConfig";
import { BsSendFill } from "react-icons/bs";
import dayjs from "dayjs";
import { FaChevronDown } from "react-icons/fa";
import Cbutton from "@/components/basicUI/Cbutton";
import { TbCancel } from "react-icons/tb";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Cselect from "@/components/basicUI/Cselect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import TemplateList from "./components/templateList";

interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  content?: string;
}

function EDISubmissionSetup() {
  const t = useTranslations("EDISubmissionSetup");
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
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

    // Lưu file gốc
    setPendingFile(file);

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
    if (pendingFile && pendingFileField) {
      setSelectedFiles((prev) => ({
        ...prev,
        [pendingFileField]: pendingFile,
      }));
      message.success("Đã chọn tệp thành công");
    }
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
    setPendingFile(null);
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
  const [pendingRowData, setPendingRowData] = useState<any>(null); // Dữ liệu dòng đang chờ chuyển
  const [confirmModalVisible, setConfirmModalVisible] =
    useState<boolean>(false); // Modal xác nhận
  const [originalFormData, setOriginalFormData] = useState<any>(null); // Dữ liệu gốc của form

  const [selectedTemplateIds, setSelectedTemplateIds] = useState<Array<string>>(
    []
  );
  const [activeMessageType, setActiveMessageType] = useState<string | null>(
    null
  );

  const [codecoTransit, setCodecoTransit] = useState<
    "all" | "transist" | "none"
  >("all");

  const [inOutFilters, setInOutFilters] = useState<
    Record<string, "IO" | "I" | "O">
  >({});
  const getTabFilter = useCallback(
    (tabKey: string): "IO" | "I" | "O" => inOutFilters[tabKey] || "IO",
    [inOutFilters]
  );
  const setTabFilter = useCallback((tabKey: string, val: "IO" | "I" | "O") => {
    setInOutFilters((prev) => ({ ...prev, [tabKey]: val }));
  }, []);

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
  const [isPartnerSelected, setIsPartnerSelected] = useState(false);
  const [lastSelectedPartnerId, setLastSelectedPartnerId] = useState<
    string | null
  >(null);
  const [isSendingMail, setIsSendingMail] = useState(false);

  const openSendMailModal = async () => {
    setSendMailVisible(true);
    sendMailForm.setFieldsValue({
      dateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
      templates: [],
    });
    try {
      const res = await getPartnersList();
      const partnersData = res.data?.data || res.data || [];
      setPartners(partnersData);

      const defaultPartnerId = lastSelectedPartnerId;

      if (defaultPartnerId) {
        // Prefill partner and email only from last selected
        const partner = partnersData.find(
          (p: any) => String(p.operatorCode) === String(defaultPartnerId)
        );
        const emailValue =
          partner?.email || partner?.ccEmail || partner?.mail || "";
        sendMailForm.setFieldsValue({
          partnerId: defaultPartnerId,
          email: emailValue,
        });
        setIsPartnerSelected(Boolean(partner));

        try {
          const resp = await getPartnersListById(partner?.id ?? "");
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
            setModalTemplates([]);
          }
        } catch {
          setModalTemplates([]);
        }
      } else {
        setIsPartnerSelected(false);
        setModalTemplates([]);
      }
    } catch (error: any) {
      showError(error.response?.data?.message || error.message);
    } finally {
    }
  };

  const handleSendMail = () => {
    openSendMailModal();
  };

  const handlePartnerChange = async (partnerId: string) => {
    setLastSelectedPartnerId(partnerId);
    setIsPartnerSelected(Boolean(partnerId));
    const partner = partners.find(
      (p) => String(p.operatorCode) === String(partnerId)
    );

    if (!partnerId || !partner) {
      setModalTemplates([]);
      sendMailForm.setFieldsValue({ email: "", templates: [] });
      return;
    }

    const emailValue = partner.email || partner.ccEmail || partner?.mail || "";
    sendMailForm.setFieldsValue({ email: emailValue });

    try {
      const resp = await getPartnersListById(partner?.id ?? "");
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
        setModalTemplates([]);
      }
    } catch {
      setModalTemplates([]);
    }
  };

  const handleConfirmSendMail = async () => {
    try {
      if (isSendingMail) return;
      setIsSendingMail(true);
      const values = await sendMailForm.validateFields();
      console.log("values", values);
      const [from, to] = values.dateRange || [];
      if (!from || !to) {
        showWarning("Vui lòng chọn khoảng thời gian");
        setIsSendingMail(false);
        return;
      }

      const payload = {
        // Use native toISOString which already converts local datetime to UTC
        fromDate: dayjs(from).toDate().toISOString(),
        toDate: dayjs(to).toDate().toISOString(),
        operatorCode: values.partnerId,
        email: values.email,
        ediTemplateId: values.templates || [],
      };

      const res = await sendMailEdi(payload);
      const result = res?.data ?? res ?? {};
      const isSendEmail = Boolean(result.isSendEmail);
      const isSendFTP = Boolean(result.isSendFTP);

      if (isSendEmail && isSendFTP) {
        showSuccess(t("sendBothSuccess"));
      } else {
        const messages: string[] = [];
        if (!isSendEmail) messages.push(t("sendEmailFailed"));
        if (!isSendFTP) messages.push(t("sendFTPFailed"));
        showError(messages.join(". "));
      }

      setSendMailVisible(false);
    } catch (error: any) {
      if (error?.errorFields) return;
      showError(error.response?.data?.message || error.message);
    } finally {
      setIsSendingMail(false);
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

  // Hàm chuẩn hóa giá trị để so sánh
  const normalizeValue = (value: any) => {
    if (value === null || value === undefined) return "";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") return String(value);
    return String(value);
  };

  // Hàm kiểm tra thay đổi dữ liệu
  const checkForChanges = useCallback(() => {
    if (!activeRow || !originalFormData) return false;

    const formValues = form.getFieldsValue();

    // Kiểm tra các trường FTP
    const ftpFields = [
      "ftpHost",
      "ftpPort",
      "ftpUsername",
      "ftpPassword",
      "passPhrase",
      "folder",
      "isSftp",
      "isPrivateKey",
      "privateKeyDic",
    ];

    for (const field of ftpFields) {
      const currentValue = formValues[field];
      const originalValue = originalFormData[field];

      // Chuẩn hóa giá trị để so sánh
      const normalizedCurrent = normalizeValue(currentValue);
      const normalizedOriginal = normalizeValue(originalValue);

      if (normalizedCurrent !== normalizedOriginal) {
        return true;
      }
    }

    // Kiểm tra thay đổi template
    const currentTemplateIds = selectedTemplateIds.sort();
    const originalTemplateIds = (originalFormData.templateIds || []).sort();

    if (
      JSON.stringify(currentTemplateIds) !== JSON.stringify(originalTemplateIds)
    ) {
      return true;
    }

    return false;
  }, [activeRow, selectedTemplateIds, form, originalFormData]);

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

  const filterByInOut = useCallback(
    (list: any[], tabKey: string) => {
      const tabFilter = getTabFilter(tabKey);
      if (tabFilter === "IO") return list;
      return (list || []).filter((t: any) => {
        const v = (t?.isInOut ?? "IO").toString();
        return v.includes(tabFilter);
      });
    },
    [getTabFilter]
  );

  const filteredGroupedTemplates = useMemo(() => {
    const res: Record<string, any[]> = {};
    Object.entries(groupedTemplates).forEach(([k, v]) => {
      // Only apply filter to the currently active tab; others remain unfiltered
      if (activeMessageType && activeMessageType === k) {
        res[k] = filterByInOut(v as any[], k);
      } else {
        res[k] = v as any[];
      }
    });
    return res;
  }, [groupedTemplates, filterByInOut, activeMessageType]);

  const filteredAllTemplates = useMemo(() => {
    // Apply filter only if "All" tab is the active tab; otherwise show all
    const isAllActive = activeMessageType === t("allTab");
    if (!isAllActive) {
      return Object.values(groupedTemplates).flat() as any[];
    }
    const allFilter = getTabFilter(t("allTab"));
    if (allFilter === "IO") {
      return Object.values(groupedTemplates).flat() as any[];
    }
    return (Object.values(groupedTemplates).flat() as any[]).filter(
      (tpl: any) => {
        const v = (tpl?.isInOut ?? "IO").toString();
        return v.includes(allFilter);
      }
    );
  }, [groupedTemplates, activeMessageType, t, getTabFilter]);

  const tabs = useMemo(() => {
    const messageTypes = Object.keys(groupedTemplates);
    const entries = messageTypes.map((key) => ({
      key,
      count: (filteredGroupedTemplates[key] as any[])?.length || 0,
    }));
    return [
      { key: t("allTab"), count: filteredAllTemplates.length },
      ...entries,
    ];
  }, [groupedTemplates, filteredGroupedTemplates, filteredAllTemplates, t]);

  const activeTabIndex = useMemo(() => {
    if (!activeMessageType) return 0;
    const idx = tabs.findIndex((t) => t.key === activeMessageType);
    return idx === -1 ? 0 : idx;
  }, [activeMessageType, tabs]);

  const didInitRef = useRef(false);
  useEffect(() => {
    const availableTypes = Object.keys(groupedTemplates);

    // First-time init only
    if (!didInitRef.current) {
      if (tabs.length > 0 && !activeMessageType) {
        setActiveMessageType(t("allTab"));
      }
      didInitRef.current = true;
      return;
    }

    // If selected type no longer exists at all, fallback to All
    if (
      activeMessageType &&
      activeMessageType !== t("allTab") &&
      !availableTypes.includes(activeMessageType)
    ) {
      setActiveMessageType(t("allTab"));
    }
  }, [tabs, activeMessageType, t, groupedTemplates]);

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
        ? filteredAllTemplates
        : (filteredGroupedTemplates[tabKey] as any[]) || [];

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
        ? filteredAllTemplates
        : (filteredGroupedTemplates[tabKey] as any[]) || [];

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
    // Nếu click vào cùng một dòng thì không làm gì
    if (activeRow && activeRow.id === rowData.id) {
      return;
    }

    // Kiểm tra nếu có thay đổi chưa lưu
    if (activeRow && checkForChanges()) {
      setPendingRowData(rowData);
      setConfirmModalVisible(true);
      return;
    }

    // Nếu không có thay đổi, chuyển dòng bình thường
    await switchToRowDirectly(rowData);
  };

  // Hàm chuyển dòng trực tiếp (không kiểm tra thay đổi)
  const switchToRowDirectly = async (rowData: any) => {
    try {
      setActiveRow(rowData);
      const response = await getPartnersListById(rowData.id);
      const detailedData = response.data;

      // Clear FTP-related fields first to avoid stale values from previous row
      form.setFieldsValue({
        ftpHost: "",
        ftpPort: undefined,
        ftpUsername: "",
        ftpPassword: "",
        passPhrase: "",
        folder: "",
        isSftp: false,
        isPrivateKey: false,
        privateKeyDic: "",
      });

      // Clear selected files
      setSelectedFiles({});

      // Then apply values from the selected row
      form.setFieldsValue({
        ftpHost: detailedData?.ftpServer ?? "",
        ftpPort: detailedData?.ftpPort ?? "",
        ftpUsername: detailedData?.ftpUsername ?? "",
        ftpPassword: detailedData?.ftpPassword ?? "",
        passPhrase: detailedData?.passPhrase ?? "",
        folder: detailedData?.filePath ?? "",
        isSftp: detailedData?.isSftp ?? false,
        isPrivateKey: detailedData?.isPrivateKey ?? false,
        privateKeyDic: detailedData?.privateKeyDic ?? "",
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

      // Lưu dữ liệu gốc của form để so sánh sau này
      const originalData = {
        ftpHost: detailedData?.ftpServer ?? "",
        ftpPort: detailedData?.ftpPort ?? "",
        ftpUsername: detailedData?.ftpUsername ?? "",
        ftpPassword: detailedData?.ftpPassword ?? "",
        passPhrase: detailedData?.passPhrase ?? "",
        folder: detailedData?.filePath ?? "",
        isSftp: detailedData?.isSftp ?? false,
        isPrivateKey: detailedData?.isPrivateKey ?? false,
        privateKeyDic: detailedData?.privateKeyDic ?? "",
        templateIds: allTemplateIds,
      };
      setOriginalFormData(originalData);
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
          ftpUsername: form.getFieldValue("ftpUsername") ?? "",
          ftpPassword: form.getFieldValue("ftpPassword") ?? "",
          ftpPort: Number(form.getFieldValue("ftpPort")),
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
      await updateEdiSendConfig(payload, selectedFiles.secretKey);
      showSuccess("Cập nhật thông tin thành công");
      setRefreshTrigger((prev) => prev + 1);
      // Cập nhật lại dữ liệu gốc sau khi lưu thành công để không hiện modal xác nhận
      const newOriginalData = {
        ftpHost: form.getFieldValue("ftpHost") ?? "",
        ftpPort: form.getFieldValue("ftpPort") ?? "",
        ftpUsername: form.getFieldValue("ftpUsername") ?? "",
        ftpPassword: form.getFieldValue("ftpPassword") ?? "",
        passPhrase: form.getFieldValue("passPhrase") ?? "",
        folder: form.getFieldValue("folder") ?? "",
        isSftp: form.getFieldValue("isSftp") ?? false,
        isPrivateKey: form.getFieldValue("isPrivateKey") ?? false,
        privateKeyDic: form.getFieldValue("privateKeyDic") ?? "",
        templateIds: [...selectedTemplateIds],
      };
      setOriginalFormData(newOriginalData);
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

  // Hàm xử lý khi người dùng chọn lưu thay đổi
  const handleConfirmSave = async () => {
    try {
      setConfirmModalVisible(false);
      await handleSave();
      if (pendingRowData) {
        await switchToRowDirectly(pendingRowData);
        setPendingRowData(null);
      }
    } catch {
      // Nếu lưu thất bại, hiện lại modal
      setConfirmModalVisible(true);
    }
  };

  // Hàm xử lý khi người dùng chọn không lưu thay đổi
  const handleConfirmDiscard = () => {
    setConfirmModalVisible(false);
    if (pendingRowData) {
      switchToRowDirectly(pendingRowData);
      setPendingRowData(null);
    }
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
          <Form form={form} layout="vertical" autoComplete="off">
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
                            autoComplete="off"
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
                            type="password"
                            style={{ width: "100%", maxWidth: "100%" }}
                            autoComplete="new-password"
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Col>

                  <Col span={12}>
                    <Row gutter={12}>
                      <Col xs={24} sm={12} md={6}>
                        <Form.Item
                          name="ftpPort"
                          className="custom-form-item"
                          style={{ marginBottom: 8 }}
                        >
                          <CInputLabel
                            label={t("port")}
                            style={{ width: "100%", maxWidth: "100%" }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={3}>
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
                      </Col>
                      <Col xs={24} sm={12} md={15}>
                        <Form.Item
                          name="folder"
                          className="custom-form-item"
                          style={{ marginBottom: 8 }}
                        >
                          <CInputLabel
                            label={t("folder")}
                            style={{ width: "100%", flex: 1 }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Col>

                  <Col span={12}>
                    <Row gutter={12}>
                      <Col xs={24} sm={12} md={5}>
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
                      </Col>
                      <Col xs={24} sm={12} md={19}>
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
                        name="privateKeyDic"
                        className="custom-form-item"
                        style={{ margin: 0, flex: 1 }}
                      >
                        <Input
                          placeholder="Chọn file private key"
                          value={selectedFiles.secretKey?.name || ""}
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
              <TemplateList
                t={t}
                showCodecoOptions={showCodecoOptions}
                codecoTransit={codecoTransit}
                setCodecoTransit={setCodecoTransit}
                tabs={tabs}
                activeMessageType={activeMessageType}
                setActiveMessageType={setActiveMessageType}
                isTabAllSelected={isTabAllSelected}
                handleTemplateSelectAll={handleTemplateSelectAll}
                groupedTemplates={filteredGroupedTemplates as any}
                selectedTemplateIds={selectedTemplateIds}
                handleTemplateSelect={handleTemplateSelect}
                activeTabIndex={activeTabIndex}
                isAllTabSelected={isAllTabSelected}
                allTemplates={filteredAllTemplates as any}
                inOutFilters={inOutFilters}
                setTabInOutFilter={setTabFilter}
              />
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
                        <Tooltip
                          title={
                            autoPlay ? t("autoSendEDIOff") : t("autoSendEDI")
                          }
                        >
                          <div className="play-button" onClick={handleEdiAuto}>
                            {autoPlay ? (
                              <FaStop size={18} />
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
                      label={[t("fromDate"), t("toDate")]}
                      className="blue-picker"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="partnerId"
                    rules={[{ required: true, message: `${t("chooseOPR")}` }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Cselect
                      label={t("chooseOPR")}
                      suffixIcon={<FaChevronDown color="#1890ff" />}
                      onChange={handlePartnerChange}
                      allowClear
                      options={partners.map((p) => ({
                        label: `${p.operatorCode} `.trim(),
                        value: `${p.operatorCode} `.trim(),
                      }))}
                      showSearch
                      className="blue-input"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="templates"
                    rules={[
                      { required: true, message: `${t("chooseTemplate")}` },
                    ]}
                    style={{ marginBottom: 12 }}
                  >
                    <Cselect
                      mode="multiple"
                      label={t("template")}
                      suffixIcon={<FaChevronDown color="#1890ff" />}
                      maxTagCount="responsive"
                      options={(modalTemplates.length > 0
                        ? modalTemplates
                        : []
                      ).map((tpl: any) => ({
                        label: `${tpl.templateName} (${tpl.messageType})`,
                        value: tpl.id,
                      }))}
                      showSearch
                      className="templates-select"
                      disabled={!isPartnerSelected}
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
                        message: `${t("invalidEmail")}`,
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
                    icon={
                      isSendingMail ? (
                        <AiOutlineLoading3Quarters className="spin" size={18} />
                      ) : (
                        <BsSendFill size={18} />
                      )
                    }
                    onClick={handleConfirmSendMail}
                    disabled={isSendingMail}
                  >
                    {t("sendMail")}
                  </Cbutton>
                </Col>
              </Row>
            </Form>
          </div>
        </div>
      </Modal>
      {/* Modal xác nhận thay đổi chưa lưu */}
      <Modal
        open={confirmModalVisible}
        onCancel={handleConfirmDiscard}
        centered
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <div
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                backgroundColor: "#faad14",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "12px",
                fontWeight: "bold",
              }}
            >
              !
            </div>
            <span style={{ fontSize: "16px", fontWeight: "600" }}>
              Xác nhận thay đổi
            </span>
          </div>
        }
        footer={null}
        width={420}
      >
        <div
          style={{
            padding: "20px 0 16px 0",
            borderBottom: "1px solid #f0f0f0",
            marginBottom: "20px",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "15px",
              lineHeight: "1.6",
              textAlign: "center",
            }}
          >
            {t("confirmChange")}
          </p>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "end",
            gap: "12px",
            paddingTop: "8px",
          }}
        >
          <Cbutton
            icon={<TbCancel size={18} />}
            style={{
              display: "flex",
              textTransform: "uppercase",
              justifyContent: "center",
              alignItems: "center",
              padding: "0 24px",
            }}
            origin={{
              color: "#961e15",
              border: "1px solid #961e15",
              bgcolor: "#ffffff",
              hoverBgColor: "#961e15",
            }}
            onClick={handleConfirmDiscard}
          >
            {t("cancel")}
          </Cbutton>
          <Cbutton
            icon={<FaRegCircleCheck size={18} />}
            style={{
              display: "flex",
              textTransform: "uppercase",
              justifyContent: "center",
              alignItems: "center",
              padding: "0 24px",
            }}
            origin={{
              color: "#106754",
              border: "1px solid #106754",
              bgcolor: "#ffffff",
              hoverBgColor: "#106754",
            }}
            onClick={handleConfirmSave}
          >
            {t("save")}
          </Cbutton>
        </div>
      </Modal>
    </div>
  );
}

export default EDISubmissionSetup;
