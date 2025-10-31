import React from "react";
import Title from "antd/es/typography/Title";
import { Row, Col, Radio, Tooltip, Dropdown } from "antd";
import { FaCheck, FaFileAlt } from "react-icons/fa";
import { FaFilter } from "react-icons/fa6";

type TemplateItem = {
  id: string;
  templateName: string;
  messageType?: string;
};

interface TemplateListProps {
  t: (key: string) => string;
  showCodecoOptions: boolean;
  codecoTransit: "all" | "transist" | "none";
  setCodecoTransit: (val: "all" | "transist" | "none") => void;
  tabs: Array<{ key: string; count: number }>;
  activeMessageType: string | null;
  setActiveMessageType: (
    updater: ((prev: string | null) => string | null) | string | null
  ) => void;
  isTabAllSelected: (tabKey: string) => boolean;
  handleTemplateSelectAll: (tabKey: string) => void;
  groupedTemplates: Record<string, TemplateItem[]>;
  selectedTemplateIds: string[];
  handleTemplateSelect: (id: string) => void;
  activeTabIndex: number;
  isAllTabSelected: boolean;
  allTemplates: TemplateItem[];
  inOutFilters: Record<string, "IO" | "I" | "O">;
  setTabInOutFilter: (tabKey: string, val: "IO" | "I" | "O") => void;
}

function TemplateList(props: TemplateListProps) {
  const {
    t,
    showCodecoOptions,
    codecoTransit,
    setCodecoTransit,
    tabs,
    activeMessageType,
    setActiveMessageType,
    isTabAllSelected,
    handleTemplateSelectAll,
    groupedTemplates,
    selectedTemplateIds,
    handleTemplateSelect,
    activeTabIndex,
    isAllTabSelected,
    allTemplates,
    inOutFilters,
    setTabInOutFilter,
  } = props;

  return (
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
                  onClick={() => setActiveMessageType(tab.key)}
                >
                  <span className="tab-label">{tab.key}</span>
                  <span className="tab-count">{tab.count}</span>
                  <div
                    style={{
                      position: "absolute",
                      right: "8px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      display: "flex",
                      gap: "6px",
                      alignItems: "center",
                    }}
                  >
                    <Dropdown
                      menu={{
                        items: [
                          { key: "IO", label: "All (IO)" },
                          { key: "I", label: "In (I)" },
                          { key: "O", label: "Out (O)" },
                        ],
                        onClick: ({ key }) => {
                          setTabInOutFilter(tab.key, key as "IO" | "I" | "O");
                        },
                      }}
                      trigger={["click"]}
                    >
                      <Tooltip
                        title={`Filter: ${inOutFilters[tab.key] || "IO"}`}
                      >
                        <div
                          className="tab-filter"
                          style={{
                            cursor: "pointer",
                            padding: "4px",
                            border: "1px solid #666",
                            borderRadius: "50%",
                            backgroundColor: "transparent",
                            color: "#666",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "20px",
                            height: "20px",
                            fontSize: "12px",
                            position: "relative",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FaFilter />
                          {(inOutFilters[tab.key] || "IO") !== "IO" && (
                            <span
                              style={{
                                position: "absolute",
                                right: -2,
                                top: -2,
                                width: 12,
                                height: 12,
                                borderRadius: "50%",
                                background: "#1890ff",
                                color: "#fff",
                                fontSize: 9,
                                lineHeight: "12px",
                                textAlign: "center",
                                fontWeight: 700,
                                textTransform: "lowercase",
                              }}
                            >
                              {inOutFilters[tab.key] === "I" ? "i" : "o"}
                            </span>
                          )}
                        </div>
                      </Tooltip>
                    </Dropdown>
                    <Tooltip title="Chọn tất cả">
                      <div
                        className="tab-select-all"
                        style={{
                          cursor: "pointer",
                          padding: "4px",
                          border: "1px solid #666",
                          borderRadius: "50%",
                          backgroundColor: isTabAllSelected(tab.key)
                            ? "#1890ff"
                            : "transparent",
                          color: isTabAllSelected(tab.key) ? "white" : "#666",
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
                  </div>
                </button>

                {activeMessageType === null && (
                  <div className="tab-list">
                    {groupedTemplates[tab.key]?.map((item) => (
                      <div
                        key={item.id}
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
                    ))}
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
            {groupedTemplates[activeMessageType]?.map((item) => (
              <Col span={8} key={item.id}>
                <div
                  className={`template-card ${
                    selectedTemplateIds.includes(item.id) ? "selected" : ""
                  }`}
                  onClick={() => handleTemplateSelect(item.id)}
                >
                  <div className="template-card-content">
                    <div className="template-icon">
                      <FaFileAlt />
                    </div>
                    <div className="template-info">
                      <span className="template-name">{item.templateName}</span>
                      <span className="template-type">{item.messageType}</span>
                    </div>
                    <div className="selection-indicator">
                      {selectedTemplateIds.includes(item.id) && <FaCheck />}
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
            {allTemplates.map((item) => (
              <Col span={8} key={item.id}>
                <div
                  className={`template-card ${
                    selectedTemplateIds.includes(item.id) ? "selected" : ""
                  }`}
                  onClick={() => handleTemplateSelect(item.id)}
                >
                  <div className="template-card-content">
                    <div className="template-icon">
                      <FaFileAlt />
                    </div>
                    <div className="template-info">
                      <span className="template-name">{item.templateName}</span>
                      <span className="template-type">{item.messageType}</span>
                    </div>
                    <div className="selection-indicator">
                      {selectedTemplateIds.includes(item.id) && <FaCheck />}
                    </div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}

export default TemplateList;
