/* eslint-disable @typescript-eslint/no-explicit-any */
import { ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { Popover } from "antd";
import React, { CSSProperties } from "react";
import { FaArrowDown, FaArrowUp, FaCheckCircle } from "react-icons/fa";
import "./YBayDetail.scss";

type YBayDetailProps = {
  MXROW: number;
  MXTIER: number;
  SIZE: any;
  BLOCK: string;
  index?: number;
  isSelectDetail?: boolean;
  oprData?: { color: string; name: string; quantity: number }[];
  combinedData: ContainerData[];
};

const YBayDetail: React.FC<YBayDetailProps> = ({
  MXROW,
  MXTIER,
  SIZE,
  index,
  BLOCK,
  isSelectDetail,
  oprData,
  combinedData,
}) => {
  const jobStatusConfig = {
    A: {
      color: "rgba(0,200,0,0.8)",
      icon: <FaArrowDown color="white" size={"100%"} />,
    },
    B: {
      color: "rgba(0,170,250,0.5)",
      icon: <FaArrowUp color="white" size={"100%"} />,
    },
    C: {
      color: "rgba(0,0,0,0)",
      icon: <FaCheckCircle color="white" size={"100%"} />,
    },
  };
  const bayNumber1 = index ? String(index * 2 - 1).padStart(2, "0") : "";
  const bayNumber2 = index ? String(index * 2).padStart(2, "0") : "";
  let filteredData = combinedData.filter(
    (item: any) =>
      (item.bay === bayNumber1 || item.bay === bayNumber2) &&
      item.block === BLOCK
  );
  // Lấy dữ liệu kế thừa
  const previousBay1 = (index ? index * 2 - 3 : -1).toString().padStart(2, "0");
  const previousBay2 = (index ? index * 2 - 2 : -1).toString().padStart(2, "0");
  const inheritedData = combinedData.filter(
    (item: any) =>
      (item.bay === previousBay1 || item.bay === previousBay2) &&
      item.isoSztp.includes("40") &&
      item.block === BLOCK
  );
  const inheritedCntrNos = inheritedData.map((item) => item.cntrNo);
  // Gộp dữ liệu kế thừa
  filteredData = [...filteredData, ...inheritedData];
  const getColorByOperator = (oprName: string) => {
    const opr = oprData?.find((o) => o.name === oprName);
    return opr ? opr.color : "lightgray";
  };
  const dataRow = Array.from({ length: MXROW }, (_, i) =>
    (i + 1).toString().padStart(2, "0")
  );
  const dataTier = Array.from({ length: MXTIER }, (_, i) => (i + 1).toString());

  const renderContainerBox = (cellData: ContainerData) => {
    const backgroundColor = getColorByOperator(cellData.oprCd);
    return (
      <div
        className={`container-box ${
          cellData?.jobStatus && !inheritedCntrNos.includes(cellData?.cntrNo)
            ? "blinking"
            : ""
        }`}
        style={
          {
            backgroundColor: !inheritedCntrNos.includes(cellData?.cntrNo)
              ? backgroundColor
              : "",
            "--blink-color":
              jobStatusConfig[
                cellData?.jobStatus as keyof typeof jobStatusConfig
              ]?.color || "",
          } as CSSProperties
        }
      >
        {/* Hiển thị icon nếu có JobStatus */}
        {cellData?.jobStatus &&
          !inheritedCntrNos.includes(cellData?.cntrNo) && (
            <div className="hideshow">
              {
                jobStatusConfig[
                  cellData?.jobStatus as keyof typeof jobStatusConfig
                ]?.icon
              }
            </div>
          )}

        {/* Nếu container thuộc inherited, hiển thị dấu gạch chéo */}
        {inheritedCntrNos.includes(cellData?.cntrNo) ? (
          <>
            <div className="cross-line"></div>
            <div className="cross-line rotated"></div>
          </>
        ) : (
          <>
            {SIZE.type === "sizeMedium" && (
              <div className="">
                <div className="flex-left">
                  <div>{cellData?.oprCd}</div>
                  <div>{cellData?.weight} T</div>
                </div>
                <div className="flex-right">
                  <div>{cellData?.status}</div>
                </div>
              </div>
            )}

            {SIZE.type === "sizeLarge" && (
              <div className="">
                <div className="flex-left">
                  <div>{cellData?.cntrNo}</div>
                  <div>{cellData?.isoSztp}</div>
                  <div>{cellData?.oprCd}</div>
                </div>
                <div className="flex-right">
                  <div>{cellData?.weight} T</div>
                  <div>{cellData?.status}</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };
  const content = (item: ContainerData) => (
    <div className="popover-container" style={{ visibility: "visible" }}>
      <div className="popover-header">
        <strong>Container No: </strong> <span>{item.cntrNo}</span>
      </div>
      <div className="popover-content">
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}
        >
          <div>
            <strong>Hướng:</strong> Import
          </div>
          <div>
            <strong>Trạng thái:</strong>
            <span>{item.status === "F" ? "Full" : "Empty"}</span>
          </div>
          <div>
            <strong>Vị trí Bãi:</strong> {item.block}-{item.bay}-{item.row}-
            {item.tier}
          </div>
          <div>
            <strong>OPR:</strong> {item.oprCd}
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>Tàu/Năm/Chuyến:</strong> {item.vesselInfo}
          </div>
          <div>
            <strong>Chuyến Nhập/Xuất:</strong> {item.cmdCd}
          </div>
          <div>
            <strong>Ngày nhập bãi:</strong> {item.dateIn}
          </div>
          <div>
            <strong>Số ngày tồn bãi:</strong> {item.ngayTonBai || "N/A"}
          </div>
          <div>
            <strong>Loại hàng:</strong> {item.cargoType || "General"}
          </div>
          <div>
            <strong>Hàng hóa:</strong>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>Kích cỡ:</strong> {item.isoSztp}
          </div>
          <div>
            <strong>Hi-Cubic:</strong>
          </div>
          <div>
            <strong>Trọng lượng:</strong> {item.weight} Ton
          </div>
          <div>
            <strong>Full/Empty:</strong>
            <span>{item.status === "F" ? "Full" : "Empty"}</span>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>POL:</strong> {item.portCd}
          </div>
          <div>
            <strong>POD:</strong> {item.pod || "N/A"}
          </div>
          <div>
            <strong>FND:</strong> {item.fpod || "N/A"}
          </div>

          <div>
            <strong>Chủ hàng:</strong> {item.cusCd || "N/A"}
          </div>
          <div>
            <strong>Nhiệt độ:</strong> {item.temperature || "N/A"}
          </div>
          <div>
            <strong>CLASS/UNNO:</strong> {item.classUnno || "N/A"}
          </div>
          <div>
            <strong>OOG T/L/R/B/F:</strong> {item.oog || "0/0/0/0/0"}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Tên MXBAY */}
      <div
        style={{
          display: `${SIZE.nameDisplay}`,
          fontSize: `${SIZE.nameFontSize}`,
          fontWeight: "bold",
          textAlign: "left",
          marginBottom: "10px",
          marginLeft: "35px",
        }}
      >
        <h1>
          Bay {bayNumber1}({bayNumber2})
        </h1>
      </div>
      <div className="grid-wrapper">
        {/* Hiển thị trục dọc (Tier) bên trái */}
        <div
          className="grid-tiers"
          style={{
            gap: `${SIZE.gridTiersGap}`,
            marginBottom: `${SIZE.gridTiersMarginBottom}`,
            display: `${SIZE.gridTiersDisplay}`,
          }}
        >
          {dataTier.map((tier, i) => (
            <div key={i} className="tier-label">
              {tier}
            </div>
          ))}
        </div>

        {/* Hiển thị nội dung chính */}
        <div className="grid-content">
          {[...Array(MXTIER)].map((_, tierIndex) => (
            <div key={tierIndex} className="grid-row">
              {[...Array(MXROW)].map((_, rowIndex) => {
                // Lọc dữ liệu container theo row và tier
                const cellData = filteredData.find(
                  (d: any) =>
                    parseInt(d.row) === rowIndex + 1 &&
                    parseInt(d.tier) === tierIndex + 1
                );

                return (
                  <>
                    {isSelectDetail ? (
                      <Popover
                        key={rowIndex}
                        content={cellData ? content(cellData) : ""}
                        overlayClassName="custom-popover"
                        placement="left"
                        autoAdjustOverflow={true}
                      >
                        <div
                          key={rowIndex}
                          className="grid-cell"
                          data-inherited={
                            inheritedData.some(
                              (d) => d.cntrNo === cellData?.cntrNo
                            )
                              ? "true"
                              : "false"
                          }
                          style={{
                            width: `${SIZE.gridCellsWidth}`,
                            height: `${SIZE.gridCellHeight}`,
                            border: `${SIZE.gridCellBorder}`,
                          }}
                        >
                          {cellData && renderContainerBox(cellData)}
                        </div>
                      </Popover>
                    ) : (
                      <div
                        key={rowIndex}
                        className="grid-cell"
                        data-inherited={
                          inheritedData.some(
                            (d) => d.cntrNo === cellData?.cntrNo
                          )
                            ? "true"
                            : "false"
                        }
                        style={{
                          width: `${SIZE.gridCellsWidth}`,
                          height: `${SIZE.gridCellHeight}`,
                          border: `${SIZE.gridCellBorder}`,
                        }}
                      >
                        {cellData && renderContainerBox(cellData)}
                      </div>
                    )}
                  </>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Hiển thị trục ngang (Row) bên dưới */}
      <div className="grid-rows" style={{ display: `${SIZE.gridRowDisplay}` }}>
        {dataRow.map((row, i) => (
          <div
            key={i}
            className="row-label"
            style={{ width: `${SIZE.rowLabelWidth}` }}
          >
            {row}
          </div>
        ))}
      </div>

      <div
        style={{
          width: "100%",
          height: 12,
          borderBottom: "2px dotted #ccc",
          margin: "12px 0 12px 0",
        }}
      ></div>
    </>
  );
};

export default YBayDetail;
