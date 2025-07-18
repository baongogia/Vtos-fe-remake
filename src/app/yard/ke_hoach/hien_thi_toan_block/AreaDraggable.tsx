import Draggable, { DraggableData, DraggableEvent } from "react-draggable";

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
}) => (
  <Draggable
    key={area.id}
    disabled={!isDraggable}
    position={{ x: area.x, y: area.y }}
    axis="both"
    onDrag={handleDragArea(index)}
    onStart={handleDragStart}
    onStop={handleDragEnd}
    grid={[1, 1]}
    scale={1}
    enableUserSelectHack={false}
  >
    <div
      style={{
        position: "relative",
        cursor: isDraggable ? "grab" : "default",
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
export default AreaDraggable;
// ======================
