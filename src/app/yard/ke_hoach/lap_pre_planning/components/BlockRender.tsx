/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { LayoutData } from "../MainScreen";
import { showWarning } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";

interface BlockRendererProps {
  blockName: string;
  loadedBlocks: string[];
  YP_HNO: LayoutData[];
  YP_VNO: LayoutData[];
  bno4: LayoutData[];
  YP_PREPLAN: { [key: string]: any[] } | undefined;
  size: "20" | "40" | "45" | "48";
  bgColor: string;
  isDeleteMode: boolean;
  isProfileMode: boolean;
  isDragging: boolean;
  setIsDragging: React.Dispatch<React.SetStateAction<boolean>>;
  selectionArea: {
    blockName: string | null;
    startRow: string | null;
    endRow: string | null;
    startTier: string | null;
    endTier: string | null;
  };
  setSelectionArea: React.Dispatch<
    React.SetStateAction<{
      blockName: string | null;
      startRow: string | null;
      endRow: string | null;
      startTier: string | null;
      endTier: string | null;
    }>
  >;
  setYP_PREPLAN: React.Dispatch<
    React.SetStateAction<{ [key: string]: any[] } | undefined>
  >;
  handleClickViewProfile: (
    e: React.MouseEvent,
    blockInfo: { blockKey: string; cBay: string; cRow: string }
  ) => void;
  handleMouseMove: (blockName: string, row: string, tier: string) => void;
  isPickingColor: boolean;
  setColor: React.Dispatch<React.SetStateAction<any>>;
  setIsPickingColor: React.Dispatch<React.SetStateAction<boolean>>;
}

const BlockRenderer: React.FC<BlockRendererProps> = ({
  blockName,
  loadedBlocks,
  YP_HNO,
  YP_VNO,
  bno4,
  YP_PREPLAN,
  size,
  bgColor,
  isDeleteMode,
  isProfileMode,
  isDragging,
  setIsDragging,
  selectionArea,
  setSelectionArea,
  setYP_PREPLAN,
  handleClickViewProfile,
  handleMouseMove,
  isPickingColor,
  setColor,
  setIsPickingColor,
}) => {
  const t = useTranslations("BlockRenderer");
  const handleMouseDown = (blockName: string, row: string, tier: string) => {
    if (isProfileMode) return;

    if (isDeleteMode) {
      setIsDragging(true);
      setSelectionArea({
        blockName,
        startRow: row,
        endRow: row,
        startTier: tier,
        endTier: tier,
      });

      const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];
      const containerIndex = currentBlockData.findIndex(
        (item) => item.cBay === row && item.cRow === tier
      );

      if (containerIndex !== -1) {
        currentBlockData.splice(containerIndex, 1);
        setYP_PREPLAN((prevState) => ({
          ...prevState,
          [blockName]: currentBlockData,
        }));
      }
      return;
    }
    if (bgColor === "#ffffff") {
      showWarning(t("pleaseSelectColor"));
      return;
    }

    const preplanData = YP_PREPLAN?.[blockName] || [];
    const cellData = preplanData.find((item) => {
      const currentRowField = size === "20" ? row.toString() : row.toString();
      const containerRowField = item.cBay.toString();

      if (containerRowField === currentRowField && item.cRow === tier) {
        return true;
      }

      if (size === "20" && item.sz === "40") {
        const prevBay = (parseInt(containerRowField) - 1)
          .toString()
          .padStart(2, "0");
        if (prevBay === row && item.cRow === tier) {
          return true;
        }
      }

      if (size !== "20" && item.sz === "20") {
        const nextBay = (parseInt(containerRowField) + 1)
          .toString()
          .padStart(2, "0");
        if (nextBay === row && item.cRow === tier) {
          return true;
        }
      }

      return false;
    });

    if (
      cellData &&
      ((size === "20" && cellData.sz !== "20") ||
        (size !== "20" && cellData.sz !== "40"))
    ) {
      showWarning(
        `Không thể quét lên container size ${cellData.sz} khi đang chọn size ${size}`
      );
      return;
    }

    setIsDragging(true);
    setSelectionArea({
      blockName,
      startRow: row,
      endRow: row,
      startTier: tier,
      endTier: tier,
    });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;

    const { blockName, startRow, endRow, startTier, endTier } = selectionArea;

    if (
      isDeleteMode &&
      blockName &&
      startRow &&
      endRow &&
      startTier &&
      endTier
    ) {
      const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];
      const containersToRemove = currentBlockData.filter((item) => {
        const rowInRange =
          parseInt(item.cBay) >= parseInt(startRow) &&
          parseInt(item.cBay) <= parseInt(endRow);
        const tierInRange =
          parseInt(item.cRow) >= parseInt(startTier) &&
          parseInt(item.cRow) <= parseInt(endTier);
        return rowInRange && tierInRange;
      });

      if (containersToRemove.length > 0) {
        const updatedBlockData = currentBlockData.filter((item) => {
          const rowInRange =
            parseInt(item.cBay) >= parseInt(startRow) &&
            parseInt(item.cBay) <= parseInt(endRow);
          const tierInRange =
            parseInt(item.cRow) >= parseInt(startTier) &&
            parseInt(item.cRow) <= parseInt(endTier);
          return !(rowInRange && tierInRange);
        });

        setYP_PREPLAN((prevState) => ({
          ...prevState,
          [blockName]: updatedBlockData,
        }));
      }
    } else if (
      !isDeleteMode &&
      blockName &&
      startRow &&
      endRow &&
      startTier &&
      endTier
    ) {
      const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];
      const minRow = Math.min(parseInt(startRow), parseInt(endRow));
      const maxRow = Math.max(parseInt(startRow), parseInt(endRow));
      const minTier = Math.min(parseInt(startTier), parseInt(endTier));
      const maxTier = Math.max(parseInt(startTier), parseInt(endTier));

      const blockRows =
        size === "20"
          ? YP_HNO.filter((item) => item.block === blockName)
          : bno4.filter((item) => item.block === blockName);
      const blockTiers = YP_VNO.filter((item) => item.block === blockName);

      const selectedRows = blockRows
        .filter((row) => {
          const rowValue =
            size === "20" ? parseInt(row.bno2) : parseInt(row.bno4);
          return rowValue >= minRow && rowValue <= maxRow;
        })
        .map((row) => (size === "20" ? row.bno2 : row.bno4));

      const selectedTiers = blockTiers
        .filter((tier) => {
          const tierValue = parseInt(tier.rno);
          return tierValue >= minTier && tierValue <= maxTier;
        })
        .map((tier) => tier.rno);

      const updatedPositions = new Set();

      for (let i = 0; i < currentBlockData.length; i++) {
        const item = currentBlockData[i];
        if (
          selectedRows.includes(item.cBay) &&
          selectedTiers.includes(item.cRow)
        ) {
          currentBlockData[i] = {
            ...item,
            color: bgColor.substring(1),
          };
          updatedPositions.add(`${item.cBay}-${item.cRow}`);
        }
      }

      selectedRows.forEach((row) => {
        selectedTiers.forEach((tier) => {
          const positionKey = `${row}-${tier}`;
          const rowObj = blockRows.find(
            (r) => (size === "20" ? r.bno2 : r.bno4) === row
          );
          const tierObj = blockTiers.find((t) => t.rno === tier);

          if (!updatedPositions.has(positionKey)) {
            currentBlockData.push({
              id: `${blockName}-${row}-${tier}-${Date.now()}-${Math.random()
                .toString(36)
                .substring(2, 9)}`,
              bayIndex: rowObj ? rowObj.ndx : "",
              tierIndex: tierObj ? tierObj.ndx : "",
              cBay: row,
              cRow: tier,
              color: bgColor.substring(1),
              sz: size,
            });
          }
        });
      });

      setYP_PREPLAN((prevState) => ({
        ...prevState,
        [blockName]: currentBlockData,
      }));
    }

    setIsDragging(false);
    setSelectionArea({
      blockName: null,
      startRow: null,
      endRow: null,
      startTier: null,
      endTier: null,
    });
  };

  if (!loadedBlocks.includes(blockName)) {
    return (
      <div
        style={{
          margin: "20px 0",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "200px",
          backgroundColor: "#f5f5f5",
          borderRadius: "8px",
          padding: "20px",
        }}
      >
        <h2>{blockName}</h2>
        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <div
            className="loading-spinner"
            style={{
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              margin: "0 auto",
              fontSize: "10px",
              position: "relative",
              border: "3px solid rgba(93, 201, 239, 0.3)",
              borderTop: "3px solid #5dc9ef",
              animation: "spin 1s linear infinite",
            }}
          ></div>
          <p style={{ marginTop: "15px" }}>
            Đang tải dữ liệu block {blockName}...
          </p>
        </div>
      </div>
    );
  }

  const rows =
    size === "20"
      ? YP_HNO.filter((item) => item.block === blockName)
      : bno4.filter((item) => item.block === blockName);
  const tiers = YP_VNO.filter((item) => item.block === blockName);
  const preplanData = YP_PREPLAN?.[blockName] || [];

  return (
    <div
      style={{ margin: "20px 0", display: "flex", gap: "12px" }}
      onMouseUp={handleMouseUp}
    >
      <div
        style={{
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: "10px",
        }}
      >
        <h1>{blockName}</h1>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginRight: "5px",
              gap: "2px",
            }}
          >
            {tiers.map((tier, tierIndex) => (
              <div
                key={`${blockName}-tier-${tierIndex}-${tier.rno}`}
                style={{
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {tier.rno}
              </div>
            ))}
          </div>

          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${rows.length}, 40px)`,
                gridTemplateRows: `repeat(${tiers.length}, 40px)`,
                gap: "2px",
              }}
            >
              {tiers.map((tier, tierIndex) =>
                rows.map((row, rowIndex) => {
                  const cellData = preplanData.find((item) => {
                    const rowField = size === "20" ? row.bno2 : row.bno4;
                    return (
                      (item.cBay === rowField && item.cRow === tier.rno) ||
                      (size === "20"
                        ? (parseInt(item.cBay) - 1)
                            .toString()
                            .padStart(2, "0") === rowField &&
                          ["40", "45", "48"].includes(item.sz) &&
                          item.cRow === tier.rno
                        : (parseInt(item.cBay) + 1)
                            .toString()
                            .padStart(2, "0") === rowField &&
                          item.sz === "20" &&
                          item.cRow === tier.rno)
                    );
                  });

                  const isSelected =
                    selectionArea.blockName === blockName &&
                    selectionArea.startRow &&
                    selectionArea.endRow &&
                    selectionArea.startTier &&
                    selectionArea.endTier &&
                    parseInt(size === "20" ? row.bno2 : row.bno4) >=
                      parseInt(selectionArea.startRow) &&
                    parseInt(size === "20" ? row.bno2 : row.bno4) <=
                      parseInt(selectionArea.endRow) &&
                    parseInt(tier.rno) >= parseInt(selectionArea.startTier) &&
                    parseInt(tier.rno) <= parseInt(selectionArea.endTier);

                  return (
                    <div
                      key={`${blockName}-cell-${rowIndex}-${tierIndex}-${row.bno2}-${tier.rno}`}
                      className={`grid-cell ${
                        isSelected ? "selected-cell" : ""
                      } ${isDeleteMode && cellData ? "delete-mode-cell" : ""}`}
                      style={{
                        width: "40px",
                        height: "40px",
                        border: "1px solid var(--border-color)",
                        backgroundColor: cellData
                          ? (size === "20" && cellData.sz === "20") ||
                            (size !== "20" && cellData.sz?.startsWith("4"))
                            ? isDeleteMode && isSelected
                              ? "rgba(255, 71, 71, 0.7)"
                              : `#${cellData.color}`
                            : "rgba(211, 211, 211, 0.5)"
                          : isSelected
                          ? isDeleteMode
                            ? "rgba(255, 99, 71, 0.3)"
                            : "rgba(0, 123, 255, 0.3)"
                          : "",
                        position: "relative",
                        cursor:
                          isDeleteMode && cellData ? "not-allowed" : "pointer",
                        transition: "all 0.2s ease",
                      }}
                      onMouseDown={() => {
                        if (isPickingColor && cellData && cellData.color) {
                          setColor(`#${cellData.color}`);
                          setIsPickingColor(false);
                          return;
                        }
                        handleMouseDown(
                          blockName,
                          size === "20" ? row.bno2 : row.bno4,
                          tier.rno
                        );
                      }}
                      onMouseMove={() =>
                        handleMouseMove(
                          blockName,
                          size === "20" ? row.bno2 : row.bno4,
                          tier.rno
                        )
                      }
                      onClick={(e) =>
                        handleClickViewProfile(e, {
                          blockKey: blockName,
                          cBay: size === "20" ? row.bno2 : row.bno4,
                          cRow: tier.rno,
                        })
                      }
                    >
                      {isSelected && cellData && (
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            backgroundColor: isDeleteMode
                              ? "rgba(249, 10, 18, 0.5)"
                              : "rgba(0, 123, 255, 0.3)",
                            zIndex: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isDeleteMode && (
                            <div
                              style={{
                                fontSize: "16px",
                                fontWeight: "bold",
                                color: "white",
                              }}
                            >
                              ×
                            </div>
                          )}
                        </div>
                      )}
                      {cellData &&
                        ((size === "20" && cellData.sz !== "20") ||
                          (size !== "20" && cellData.sz === "20")) &&
                        cellData.sz}
                    </div>
                  );
                })
              )}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${rows.length}, 42px)`,
                marginTop: "5px",
              }}
            >
              {rows.map((row, rowIndex) => (
                <div
                  key={`${blockName}-row-${rowIndex}-${
                    size === "20" ? row.bno2 : row.bno4
                  }`}
                  style={{
                    width: "40px",
                    height: "20px",
                    textAlign: "center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  {size === "20" ? row.bno2 : row.bno4}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockRenderer;
