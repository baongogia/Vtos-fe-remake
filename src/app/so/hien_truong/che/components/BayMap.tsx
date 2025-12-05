/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { notification } from "antd";
import { useTranslations } from "next-intl";
import { ContainerData } from "@/model/containerData";

interface PendingDrop {
  cTier: string;
  cRow: string;
  cBay?: string;
}

interface BayMapProps {
  tier: string;
  row: string;
  containerOnByBay: ContainerData[];
  bay: string;
  pendingDrop?: PendingDrop | null;
  selectedContainer?: ContainerData | null;
  actionType?: string | null;
  filteredJobs?: any;
  onContainerSelect?: (container: ContainerData | null) => void;
  onPendingDropChange?: (pendingDrop: PendingDrop | null) => void;
  onActionTypeChange?: (
    actionType: "DROP" | "REPOSITION" | "REPOSITION_TO_BLOCK_BAY" | null
  ) => void;
  onCompleteModalOpen?: (modalData: { open: boolean; job: any }) => void;
  // Prop cho job LO - mở modal chọn xe đầu kéo
  onTractorModalOpen?: (modalData: { open: boolean; job: any }) => void;
  onBayCellClick?: (
    tierIndex: number,
    rowIndex: number,
    selectedContainer: ContainerData | null,
    changeJobPosition: any
  ) => void;
  changeJobPosition: any;
  contNotAllowedToDaoChuyen?: (
    containers: ContainerData[],
    container: ContainerData
  ) => boolean;
  showWarning?: (message: string) => void;
  getFullJobData?: (container: ContainerData, jobList: any[]) => any;
}

const BayMap: React.FC<BayMapProps> = ({
  tier,
  row,
  containerOnByBay,
  bay,
  pendingDrop,
  selectedContainer = null,
  actionType,
  filteredJobs,
  onContainerSelect,
  onPendingDropChange,
  onActionTypeChange,
  onCompleteModalOpen,
  onTractorModalOpen,
  onBayCellClick,
  changeJobPosition,
  contNotAllowedToDaoChuyen,
  showWarning,
  getFullJobData,
}) => {
  const t = useTranslations("CHE");
  const [api, contextHolder] = notification.useNotification();

  const tierNum = parseInt(tier, 10);
  const rowNum = parseInt(row, 10);

  console.log("renderBayMap - tierNum:", tierNum, "rowNum:", rowNum);
  console.log("renderBayMap - containerOnByBay:", containerOnByBay);

  return (
    <>
      {contextHolder}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Bảng chính */}
        <div
          className="grid-container"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-end",
          }}
        >
          {/* Cột số bên trái (Tier) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginRight: "15px",
            }}
          >
            {[...Array(tierNum)].map((_, tierIndex) => (
              <div
                key={tierIndex}
                style={{
                  height: "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {tierNum - tierIndex} {/* Đếm ngược từ trên xuống dưới */}
              </div>
            ))}
          </div>

          {/* Lưới chính */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {[...Array(tierNum)]
              .map((_, tierIndex) => (
                <div key={tierIndex} style={{ display: "flex" }}>
                  {[...Array(rowNum)].map((_, rowIndex) => {
                    const isPendingDrop =
                      pendingDrop &&
                      parseInt(pendingDrop.cTier) === tierIndex + 1 &&
                      parseInt(pendingDrop.cRow) === rowIndex + 1 &&
                      pendingDrop.cBay === bay;
                    // Check if there's a real container here
                    const Data = containerOnByBay.find(
                      (container) =>
                        parseInt(container.cTier) === tierIndex + 1 &&
                        parseInt(container.cRow) === rowIndex + 1
                    );

                    let renderData: ContainerData | null = null;
                    if (Data) {
                      renderData = Data;
                    } else if (isPendingDrop && selectedContainer) {
                      renderData = {
                        ...selectedContainer,
                        cTier: (tierIndex + 1).toString(),
                        cRow: (rowIndex + 1).toString(),
                        cYardJob: selectedContainer.cYardJob,
                        isFromCard: true,
                      };
                    }

                    // Kiểm tra xem nếu cell này chứa container đã được chọn để đảo chuyển
                    const isSelectedForRepositioning =
                      selectedContainer &&
                      renderData &&
                      selectedContainer.cntrNo === renderData.cntrNo &&
                      selectedContainer.cntrDetailCD ===
                        renderData.cntrDetailCD &&
                      !renderData.isFromCard;

                    // Nếu có container thật thì phải xác định nó đến từ đâu
                    const handleCellClick = () => {
                      if (Data) {
                        // Kiểm tra xem container này thuộc containerData hay jobList
                        const isFromJobList = filteredJobs.jobList.some(
                          (job: any) =>
                            job.cntrNo === Data.cntrNo &&
                            (!job.cntrDetailCD ||
                              job.cntrDetailCD === Data.cntrDetailCD)
                        );

                        if (isFromJobList) {
                          // Đưa vào pendingDrop, chưa mở modal
                          const isSame =
                            selectedContainer?.cntrNo === Data.cntrNo &&
                            selectedContainer?.cntrDetailCD ===
                              Data.cntrDetailCD;
                          if (isSame) {
                            onContainerSelect?.(null);
                            onActionTypeChange?.(null);
                            onPendingDropChange?.(null);

                            // Lấy full job data
                            const fullJobData = getFullJobData?.(
                              Data,
                              filteredJobs.jobList
                            );

                            // ✅ Check nếu job LO (Xuất xà lan) → mở modal chọn xe đầu kéo
                            if (fullJobData?.cYardJob === "LO") {
                              onTractorModalOpen?.({
                                open: true,
                                job: fullJobData,
                              });
                            } else {
                              // Job khác → mở modal xác nhận hoàn thành như cũ
                              onCompleteModalOpen?.({
                                open: true,
                                job: fullJobData,
                              });
                            }
                          } else {
                            onContainerSelect?.(Data);
                            onPendingDropChange?.({
                              cTier: Data.cTier,
                              cRow: Data.cRow,
                              cBay: bay,
                            });
                            onActionTypeChange?.("DROP");

                            // Thông báo để di chuyển vị trí hạ cont
                            api.info({
                              message: t("notification"),
                              description: t("job_select_drop_position"),
                              placement: "topRight",
                              duration: 3,
                            });
                          }
                        } else {
                          // Nếu là container từ containerData, thì set làm selectedContainer để đảo chuyển
                          const isSame =
                            selectedContainer?.cntrNo === Data.cntrNo &&
                            selectedContainer?.cntrDetailCD ===
                              Data.cntrDetailCD;

                          if (isSame) {
                            onContainerSelect?.(null);
                            onPendingDropChange?.(null);
                            onActionTypeChange?.(null);
                          } else {
                            if (
                              contNotAllowedToDaoChuyen?.(
                                containerOnByBay,
                                Data
                              )
                            ) {
                              showWarning?.(t("container_has_container_above"));
                              return;
                            }
                            onContainerSelect?.(Data);
                            onPendingDropChange?.({
                              cTier: Data.cTier,
                              cRow: Data.cRow,
                              cBay: bay,
                            });
                            onActionTypeChange?.("REPOSITION");
                            // Hiệu ứng thông báo khi chọn container để đảo chuyển
                            api.info({
                              message: t("notification"),
                              description: t(
                                "container_selected_for_reposition"
                              ),
                              placement: "topRight",
                              duration: 3,
                            });
                          }
                        }
                      } else {
                        // Vẫn giữ nguyên logic cho cell trống
                        onBayCellClick?.(
                          tierIndex,
                          rowIndex,
                          selectedContainer,
                          changeJobPosition
                        );
                      }
                    };

                    return (
                      <div
                        key={rowIndex}
                        className={`grid-cell ${
                          isSelectedForRepositioning
                            ? "container-repositioning-selected"
                            : ""
                        }`}
                        onClick={
                          renderData?.isTail ? undefined : handleCellClick
                        }
                        style={{
                          width: "180px",
                          height: "80px",
                          border: isSelectedForRepositioning
                            ? "3px solid #ff9800"
                            : "1px solid #3eb5e0",
                          display: "flex",
                          flexDirection: "column",
                          fontFamily: "Arial, sans-serif",
                          fontSize: "16px",
                          position: "relative",
                          justifyContent: "space-between",
                          overflow: "hidden",
                          boxShadow: isSelectedForRepositioning
                            ? "0 0 15px rgba(255, 152, 0, 0.7)"
                            : "none",
                          transform: isSelectedForRepositioning
                            ? "translateY(-5px) scale(1.03)"
                            : "none",
                          transition: "all 0.3s ease-in-out",
                          zIndex: isSelectedForRepositioning ? 10 : 1,
                          backgroundColor: isSelectedForRepositioning
                            ? "rgba(255, 248, 225, 0.9)"
                            : renderData &&
                              selectedContainer?.cntrNo ===
                                renderData?.cntrNo &&
                              selectedContainer?.cntrDetailCD ===
                                renderData?.cntrDetailCD &&
                              actionType === "DROP"
                            ? "rgba(0, 128, 0, 0.2)"
                            : "transparent",
                        }}
                      >
                        {renderData ? (
                          renderData.isTail ? (
                            <div
                              style={{
                                backgroundColor: "rgb(220, 220, 220)",
                                position: "relative",
                                width: "100%",
                                height: "100%",
                                overflow: "hidden",
                              }}
                            >
                              {/* Đường chéo 1 */}
                              <div
                                className="diagonal-line diagonal-line-1"
                                style={{
                                  position: "absolute",
                                  width: "215px",
                                  height: "2px",
                                  backgroundColor: "gray",
                                  transform: "rotate(23deg)",
                                  top: "0",
                                  left: "0",
                                  transformOrigin: "left center",
                                }}
                              ></div>
                              {/* Đường chéo 2 */}
                              <div
                                className="diagonal-line diagonal-line-2"
                                style={{
                                  position: "absolute",
                                  width: "215px",
                                  height: "2px",
                                  backgroundColor: "gray",
                                  transform: "rotate(-23deg)",
                                  bottom: "0",
                                  left: "0",
                                  transformOrigin: "left center",
                                }}
                              ></div>
                            </div>
                          ) : (
                            <>
                              {/* Container Number */}
                              <div
                                style={{
                                  backgroundColor: isSelectedForRepositioning
                                    ? "#ffb74d"
                                    : "#d4e9ff",
                                  width: "90%",
                                  position: "relative",
                                  left: "-1vw",
                                  top: "0",
                                  borderRight: isSelectedForRepositioning
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                  borderBottom: isSelectedForRepositioning
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                  padding: "0.2em 0.1em",
                                  display: "inline-block",
                                  transform: "skew(-30deg)",
                                  fontSize: "20px",
                                  fontWeight: "bold",
                                  paddingLeft: "1vw",
                                  zIndex: 1,
                                }}
                              >
                                <strong
                                  style={{
                                    fontSize: "20px",
                                    fontWeight: "bold",
                                    alignSelf: "flex-start",
                                    transform: "skew(30deg)",
                                    display: "inline-block",
                                    color: isSelectedForRepositioning
                                      ? "#7f0000"
                                      : "black",
                                  }}
                                >
                                  {renderData.cntrNo}
                                </strong>
                              </div>

                              {renderData?.isFromCard ? (
                                <div
                                  style={{
                                    backgroundColor: containerOnByBay.some(
                                      (c) =>
                                        parseInt(c.cTier) === tierIndex + 2 &&
                                        parseInt(c.cRow) === rowIndex + 1 &&
                                        c.isoSztp !== renderData?.isoSztp
                                    )
                                      ? "rgba(255, 0, 0, 0.5)"
                                      : "rgba(0, 128, 0, 0.5)",
                                  }}
                                  className="che-icon"
                                >
                                  {/* Ưu tiên hiển thị theo cntrClassCD trước, sau đó mới đến cYardJob */}
                                  {renderData.cntrClassCD === "1" ? (
                                    <FaChevronUp color="white" size={50} />
                                  ) : renderData.cntrClassCD === "3" ? (
                                    <FaChevronDown color="white" size={50} />
                                  ) : ["LO", "GO", "YO"].includes(
                                      renderData.cYardJob as string
                                    ) ? (
                                    <FaChevronUp color="white" size={50} />
                                  ) : (
                                    <FaChevronDown color="white" size={50} />
                                  )}
                                </div>
                              ) : null}

                              {/* Operator & ISO Code */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                }}
                              >
                                <span style={{ fontWeight: "bold" }}>
                                  {renderData.oprCD}
                                </span>
                                <span>{renderData.isoSztp}</span>
                                <span>
                                  {renderData.status}
                                  <span style={{ fontWeight: "bold" }}>
                                    ({renderData.contCondition ?? "-"})
                                  </span>
                                </span>
                              </div>

                              {/* Status & Condition */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                  alignContent: "center",
                                }}
                              >
                                <span
                                  style={{ fontWeight: "bold", width: "40%" }}
                                >
                                  {renderData.pod ?? ""}
                                </span>
                                <span style={{ width: "25%" }}>
                                  {renderData.cmdWeight}
                                </span>
                                <span style={{ width: "20%" }}>
                                  {renderData.cntrClassCD === "1"
                                    ? "IM"
                                    : renderData.cntrClassCD === "3"
                                    ? "EX"
                                    : ""}
                                </span>
                                <div
                                  style={{
                                    fontWeight: "bold",
                                    backgroundColor: isSelectedForRepositioning
                                      ? "#ffb74d"
                                      : "#d4e9ff",
                                    width: "33px",
                                    textAlign: "end",
                                    position: "relative",
                                    right: "-0.5em",
                                    bottom: "0px",
                                    borderTop: isSelectedForRepositioning
                                      ? "1px solid #e65100"
                                      : "1px solid #0056b3",
                                    borderLeft: isSelectedForRepositioning
                                      ? "1px solid #e65100"
                                      : "1px solid #0056b3",
                                    padding: "0.2em 0.5em",
                                    transform: "skew(-30deg)",
                                    display: "inline-block",
                                  }}
                                >
                                  <strong
                                    style={{
                                      fontSize: "20px",
                                      fontWeight: "bold",
                                      alignSelf: "flex-start",
                                      transform: "skew(30deg)",
                                      display: "inline-block",
                                      color: isSelectedForRepositioning
                                        ? "#7f0000"
                                        : "inherit",
                                    }}
                                  >
                                    {renderData.contCode ?? ""}
                                  </strong>
                                </div>
                              </div>
                            </>
                          )
                        ) : (
                          <div className=""></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
              .reverse()}
          </div>
        </div>

        {/* Dòng số bên dưới (Row) */}
        <div
          style={{
            display: "flex",
            marginTop: "5px",
            marginLeft: "23px",
          }}
        >
          {[...Array(rowNum)].map((_, rowIndex) => (
            <div
              key={rowIndex}
              style={{
                width: "180px",
                flexShrink: 0,
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {rowIndex + 1 < 10 ? `0${rowIndex + 1}` : rowIndex + 1}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default BayMap;
