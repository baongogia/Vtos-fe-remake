import "./index.scss";

interface LockConfirmModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function LockConfirmModal({
  visible,
  onConfirm,
  onCancel,
}: LockConfirmModalProps) {
  if (!visible) return null;

  return (
    <div className="modal-confirm-user-overlay">
      <div className="modal-confirm-user-content">
        <h2 className="modal-confirm-user-title">Bạn có muốn khóa màn hình này không?</h2>
        <div className="modal-confirm-user-actions">
          <button className="modal-confirm-user-btn modal-confirm-user-btn--yes" onClick={onConfirm}>
            Có
          </button>
          <button className="modal-confirm-user-btn modal-confirm-user-btn--no" onClick={onCancel}>
            Không
          </button>
        </div>
      </div>
    </div>
  );
}
