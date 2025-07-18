import { MdOutlineLock } from "react-icons/md";
import "./LockInfoBar.scss";

interface LockInfoBannerProps {
  username: string;
  targetName: string;
}

export function LockInfoBanner({ targetName, username }: LockInfoBannerProps) {
  return (
    <div className="lock-view lock-view--locked">
      <div className="lock-view__bar lock-view__bar--locked">
        <div className="lock-view__info">
          <MdOutlineLock className="lock-view__icon" />
          <span className="lock-view__text">
            {targetName} này đã bị khóa bởi <strong>{username}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
