import { useTranslations } from "next-intl";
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
  const t = useTranslations("CraneAssignment");
  if (!visible) return null;

  return (
    <div className="modal-confirm-user-overlay">
      <div className="modal-confirm-user-content">
        <h2 className="modal-confirm-user-title">{t("confirmLock")}</h2>
        <div className="modal-confirm-user-actions">
          <button className="modal-confirm-user-btn modal-confirm-user-btn--yes" onClick={onConfirm}>
            {t("yes")}
          </button>
          <button className="modal-confirm-user-btn modal-confirm-user-btn--no" onClick={onCancel}>
            {t("no")}
          </button>
        </div>
      </div>
    </div>
  );
}
