/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card, Tooltip } from "antd";
import "./styles.scss";

interface ContainerCardProps {
  job: any;
  onClick?: () => void;
  loading?: boolean;
  selected?: boolean; // Add selected prop
}

const ContainerCard = ({
  job,
  onClick,
  loading = false,
  selected = false, // Default to false
}: ContainerCardProps) => {
  console.log("ContainerCard job:", job);

  return (
    <Card
      className={`tally-container-card ${selected ? "card-selected" : ""}`}
      bordered={true}
      hoverable
      onClick={onClick}
    >
      {/* All badges are positioned as stickers with animation class */}
      <Tooltip
        title="Job Status"
        placement="top"
        overlayClassName="container-tooltip"
      >
        <div className="status-badge badge">{job.jobStatus}</div>
      </Tooltip>

      <Tooltip
        title="Job Type"
        placement="bottom"
        overlayClassName="container-tooltip"
      >
        <div className={`job-type-badge badge ${loading ? "loading" : ""}`}>
          {loading ? <div className="spinner"></div> : job.jobTypeRF}
        </div>
      </Tooltip>

      {/* Selection indicator */}
      {selected && <div className="selection-indicator"></div>}

      {/* Sequence badge in top-right corner */}
      <Tooltip
        title="Container and Hatch Sequence"
        placement="left"
        overlayClassName="container-tooltip"
      >
        <div className="sequence-badges">
          <div className="sequence-badge badge">
            <div className="seq-item cntr">
              {job.cntrSeq?.toString() || "..."}
            </div>
            <div className="seq-item hatch">{job.hatchSeq || "..."}</div>
          </div>
        </div>
      </Tooltip>

      <div className="container-card-content">
        {/* Container number (split display) */}
        <div className="container-number">
          {job.cntrNo ? (
            <>
              <span className="prefix">{job.cntrNo.substring(0, 4)}</span>
              <span className="suffix">{job.cntrNo.substring(4)}</span>
            </>
          ) : (
            "N/A"
          )}
        </div>

        {/* Condensed details in just 2 rows */}
        <div className="container-details">
          {/* Row 1: Size, Type, Operator, Weight */}
          <div className="detail-row">
            <div className="detail-item">
              <Tooltip
                title="Hãng khai thác"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.oprCD || "N/A"}</span>
              </Tooltip>

              <Tooltip
                title="Kích cỡ ISO"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.isoSztp || "N/A"}</span>
              </Tooltip>

              <Tooltip
                title="Full/Empty"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.status || "N/A"}</span>
              </Tooltip>
              <Tooltip
                title="Phương án"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.cjModeCD || "N/A"}</span>
              </Tooltip>
            </div>
          </div>

          {/* Row 2: PODs, Position, Seal, etc. */}
          <div className="detail-row">
            <div className="detail-item">
              <Tooltip
                title="Cảng xếp (POL)"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">
                  {job.poLoading?.substring(2, 5) || "N/A"}
                </span>
              </Tooltip>
              <Tooltip
                title="Cảng dỡ (POD)"
                placement="bottom"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">
                  {job.poDischarge?.substring(2, 5) || "N/A"}
                </span>
              </Tooltip>

              <Tooltip
                title="Trọng lượng"
                placement="top"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.cmdWeight || "N/A"}</span>
              </Tooltip>

              <Tooltip
                title="Mã loại"
                placement="bottom"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.cMaLoaiPT2 || "..."}</span>
              </Tooltip>

              <Tooltip
                title="Vị trí tàu"
                placement="bottom"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value emphasized">
                  {job.cVBay && job.cVRow && job.cVTier
                    ? `${job.cVBay}-${job.cVRow}-${job.cVTier}`
                    : "..."}
                </span>
              </Tooltip>
              <Tooltip
                title="Vị trí bãi"
                placement="bottom"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value emphasized">
                  {job.cBlock && job.cBay && job.cRow && job.cTier
                    ? `${job.cBlock}-${job.cBay}-${job.cRow}-${job.cTier}`
                    : "..."}
                </span>
              </Tooltip>

              <Tooltip
                title="REMARK"
                placement="bottom"
                overlayClassName="container-tooltip"
              >
                <span className="detail-value">{job.remark || "..."}</span>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ContainerCard;
