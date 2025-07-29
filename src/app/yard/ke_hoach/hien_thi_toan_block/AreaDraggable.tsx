import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import { useState } from "react";

export interface AreaData {
  id: string;
  area: string;
  x: number;
  y: number;
  deg: number;
}
// Định nghĩa type cho props của AreaDraggable
interface AreaDraggableProps {
  area: AreaData;
  index: number;
  isDraggable: boolean;
  handleDragArea: (
    areaIndex: number
  ) => (e: DraggableEvent, data: DraggableData) => void;
  handleDragStart: (e: DraggableEvent, data: DraggableData) => void;
  handleDragEnd: () => void;
}

// Component con: AreaDraggable - Hiển thị và kéo thả từng area
const AreaDraggable: React.FC<AreaDraggableProps> = ({
  area,
  index,
  isDraggable,
  handleDragArea,
  handleDragStart,
  handleDragEnd,
}) => {
  // State để track khi đang drag
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = (e: DraggableEvent, data: DraggableData) => {
    setIsDragging(true);
    handleDragStart(e, data);
  };

  const handleStop = () => {
    setIsDragging(false);
    handleDragEnd();
  };

  return (
    <Draggable
      key={area.id}
      disabled={!isDraggable}
      position={{ x: area.x, y: area.y }}
      axis="both"
      onDrag={handleDragArea(index)}
      onStart={handleStart}
      onStop={handleStop}
      grid={[1, 1]}
      scale={1}
      enableUserSelectHack={false}
    >
      <div
        className={isDragging ? "dragging" : ""}
        style={{
          position: "relative",
          cursor: isDraggable ? (isDragging ? "grabbing" : "grab") : "default",
          willChange: isDraggable ? "transform" : "auto",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 80,
            height: 45,
            border: "1px solid var(--border-color)",
            borderRight: "none",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: "bold",
          }}
        >
          {area.area}
        </div>
        <div
          style={{
            height: 45,
            width: area.deg * 3,
            border: "1px dashed var(--border-color)",
            position: "absolute",
            left: 80,
          }}
        ></div>
      </div>
    </Draggable>
  );
};
export default AreaDraggable;
// ======================
