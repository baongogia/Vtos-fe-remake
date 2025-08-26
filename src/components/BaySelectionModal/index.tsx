/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { Modal, Button } from "antd";
import "./index.scss";

interface BaySelectionModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (selectedBays: string[]) => void;
  availableBays: string[];
}

const BaySelectionModal: React.FC<BaySelectionModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  availableBays,
}) => {
  const [selectedBays, setSelectedBays] = useState<string[]>([]);

  const handleBayToggle = (bay: string) => {
    setSelectedBays((prev) => {
      if (prev.includes(bay)) {
        return prev.filter((b) => b !== bay);
      } else {
        return [...prev, bay];
      }
    });
  };

  const handleConfirm = () => {
    if (selectedBays.length === 0) {
      return;
    }
    onConfirm(selectedBays);
    setSelectedBays([]);
  };

  const handleCancel = () => {
    setSelectedBays([]);
    onCancel();
  };

  return (
    <Modal
      title="Chọn bay để paste dữ liệu"
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Hủy
        </Button>,
        <Button
          key="confirm"
          type="primary"
          onClick={handleConfirm}
          disabled={selectedBays.length === 0}
        >
          Paste ({selectedBays.length} bay)
        </Button>,
      ]}
      width={600}
      centered
    >
      <div className="bay-selection-modal">
        <div className="bay-grid">
          {availableBays.map((bay) => (
            <div
              key={bay}
              className={`bay-item ${
                selectedBays.includes(bay) ? "selected" : ""
              }`}
              onClick={() => handleBayToggle(bay)}
            >
              {bay}
            </div>
          ))}
        </div>

        {selectedBays.length > 0 && (
          <div className="selection-summary">
            <p>
              Đã chọn bay: <strong>{selectedBays.join(", ")}</strong>
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default BaySelectionModal;
