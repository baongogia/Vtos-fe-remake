/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { getUser, logout, updateUserPassword } from "@/services/sa/api";
import { useTranslations } from "next-intl";
import { RootState } from "@/lib/RootReducer";
import { useDispatch, useSelector } from "react-redux";
import {
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaUsers,
  FaUser,
} from "react-icons/fa";
import { Col, Row } from "antd";
import CInputLabel from "../basicUI/CInputLabel";
import { clearAuthData, selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { showError, showSuccess } from "@/hooks/useNotification";

interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  groups: { name: string }[];
  attributes?: {
    birthday?: string;
    phone?: string;
  };
}

interface ProfileProps {
  setProfileModalOpen: (open: boolean) => void;
}

export default function Profile({ setProfileModalOpen }: ProfileProps) {
  const t = useTranslations("HeaderMain");
  React.useEffect(() => {
    const preventScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("scroll", preventScroll, { passive: false });
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("scroll", preventScroll);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
    };
  }, []);

  // Get user data
  const [userData, setUserData] = useState<User[]>([]);
  const [exitAnim, setExitAnim] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { userProfile } = useSelector((state: RootState) => state.auth);

  function findUserIdFromUserProfile(
    userData: User[],
    userProfile: any
  ): number | null {
    const foundUser = userData.find(
      (user) => user.username === userProfile?.userName
    );
    return foundUser ? foundUser.id : null;
  }

  const userId = findUserIdFromUserProfile(userData, userProfile);

  const [canShowResetForm, setCanShowResetForm] = useState(false);

  const select = useSelector(selectAuthLogin);
  const dispatch = useDispatch();
  const handleLogOut = useCallback(async () => {
    try {
      await logout(select.accessToken, select.refreshToken);
      dispatch(clearAuthData());
      dispatch(clearShipData());
      localStorage.removeItem("activeGroup");
      localStorage.removeItem("hoveredItem");
      // Xóa cookies
      document.cookie = "token=; Max-Age=0; path=/;";
      document.cookie = "refreshToken=; Max-Age=0; path=/;";
      window.location.href = "/";
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  }, [select, dispatch]);

  const changePassword = useCallback(async () => {
    if (userId === null) {
      showError("User ID not found");
      return;
    }
    if (newPassword !== confirmPassword) {
      showError("Mật khẩu mới và xác nhận mật khẩu không khớp");
      return;
    }
    try {
      const res = await updateUserPassword(userId.toString(), {
        credentials: [
          {
            value: newPassword,
          },
        ],
      });
      if (res.status === 200) {
        showSuccess("Mật khẩu đã được cập nhật!");
        handleLogOut();
      }
    } catch (error: any) {
      showError(error.response?.data || "Failed to change password");
    }
  }, [userId, newPassword, confirmPassword, handleLogOut]);

  const fetchUserData = useCallback(async () => {
    try {
      const res = await getUser();
      const allData = res.data;
      setUserData(allData);
    } catch (error) {
      if (error instanceof Error) {
        showError(
          (error as { response?: { data?: string } }).response?.data ||
            "Failed to fetch data"
        );
      } else {
        showError("Failed to fetch data");
      }
    }
  }, []);

  const stringToHue = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    const saturation = 60 + (Math.abs(hash) % 30);
    const lightness = 50 + (Math.abs(hash) % 30);

    return { hue, saturation, lightness };
  };

  const { hue, saturation, lightness } = stringToHue(
    userProfile?.fullName || "Unknown"
  );

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleClose = () => {
    setExitAnim(true);
    setTimeout(() => setProfileModalOpen(false), 300);
  };

  return (
    <div className="">
      <div className="profile-backdrop"></div>
      <div
        className={`profile-slide-panel low-drag-modal${
          exitAnim ? " exit" : ""
        }`}
      >
        <div className="boat-cont">
          <div className="profile-header">
            <span>{t("profile")}</span>
            <button className="close-btn" onClick={handleClose}>
              ×
            </button>
          </div>
          <div className="profile-content">
            <div className="profile-info">
              <div
                className="card-cover"
                style={{
                  background: `linear-gradient(135deg, hsl(${hue}, ${saturation}%, ${lightness}%), hsl(${
                    (hue + 45) % 360
                  }, ${Math.min(saturation + 10, 100)}%, ${Math.min(
                    lightness + 10,
                    95
                  )}%))`,
                }}
              ></div>
              <div className="card-avatar">
                {userProfile?.fullName?.charAt(0).toUpperCase()}
              </div>
              <span
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "black",
                  textTransform: "capitalize",
                  textAlign: "center",
                }}
              >
                {userProfile?.fullName || "Không có"}
              </span>
              <span className="card-role">
                {userProfile?.group?.join(", ") || ""}
              </span>
              <div className="profile-fields">
                {["email", "phone", "birthDay", "group", "userName"].map(
                  (field) => {
                    let icon, label, value;
                    switch (field) {
                      case "email":
                        icon = <FaEnvelope />;
                        label = "Email";
                        value = userProfile?.email || "Không có";
                        break;
                      case "phone":
                        icon = <FaPhone />;
                        label = "Số điện thoại";
                        value = userProfile?.phone || "Không có";
                        break;
                      case "birthDay":
                        icon = <FaCalendarAlt />;
                        label = "Ngày sinh";
                        value = userProfile?.birthDay || "Không có";
                        break;
                      case "group":
                        icon = <FaUsers />;
                        label = "Nhóm";
                        value = userProfile?.group?.join(", ") || "Không có";
                        break;
                      case "userName":
                        icon = <FaUser />;
                        label = "Tên người dùng";
                        value = userProfile?.userName || "Không có";
                        break;
                    }
                    return (
                      <p
                        key={field}
                        className={showReset ? "slide-out" : "slide-in"}
                      >
                        <strong>
                          {icon} {label}
                        </strong>
                        <span>{value}</span>
                      </p>
                    );
                  }
                )}
              </div>
            </div>

            <div className="reset-flip-container">
              <div className={`reset-flip-card ${showReset ? " flipped" : ""}`}>
                <div className="">
                  <button
                    onClick={() => {
                      setShowReset(!showReset);
                      setTimeout(() => {
                        setCanShowResetForm(true);
                      }, 600);
                    }}
                    style={{ fontWeight: "bold" }}
                    className="flip-btn"
                  >
                    Thay đổi mật khẩu
                  </button>
                </div>
              </div>
            </div>

            {showReset && canShowResetForm && (
              <div
                style={{ overflowX: "hidden" }}
                className={`${showReset ? "animate-up" : ""}`}
              >
                <div style={{ padding: "12px", overflowX: "hidden" }}>
                  <Row gutter={[12, 24]}>
                    <Col span={24}>
                      <CInputLabel
                        style={{ height: 40 }}
                        label="Mật khẩu mới"
                        value={newPassword}
                        type="password"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewPassword(e.target.value)
                        }
                      />
                    </Col>
                    <Col span={24}>
                      <CInputLabel
                        style={{ height: 40 }}
                        label="Xác nhận mật khẩu mới"
                        value={confirmPassword}
                        type="password"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setConfirmPassword(e.target.value)
                        }
                      />
                    </Col>
                    <Col span={12}>
                      <button
                        className="cancel-btn"
                        onClick={() => {
                          setShowReset(false);
                          setCanShowResetForm(false);
                          setNewPassword("");
                          setConfirmPassword("");
                        }}
                      >
                        Quay lại
                      </button>
                    </Col>
                    <Col span={12}>
                      <button
                        className="reset-btn"
                        onClick={() => {
                          changePassword();
                          setShowReset(false);
                          setCanShowResetForm(false);
                          setNewPassword("");
                          setConfirmPassword("");
                        }}
                      >
                        Cập nhật
                      </button>
                    </Col>
                  </Row>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
