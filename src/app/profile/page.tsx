/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { getUser } from "@/services/sa/api";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";
import { RootState } from "@/lib/RootReducer";
import { useSelector } from "react-redux";
import {
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaUsers,
  FaUser,
} from "react-icons/fa";
import { Col, Row } from "antd";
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

export default function Profile({
  setProfileModalOpen,
}: {
  setProfileModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const t = useTranslations("HeaderMain");
  React.useEffect(() => {
    // Hàm để chặn cuộn
    const preventScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    // Thêm các sự kiện để chặn cuộn
    document.body.style.overflow = "hidden";
    window.addEventListener("scroll", preventScroll, { passive: false });
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    // Dọn dẹp khi component bị unmount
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
  console.log(" Profile ~ userData:", userData);
  const { userProfile } = useSelector((state: RootState) => state.auth);
  console.log(" Profile ~ userProfile:", userProfile);

  const fetchUserData = useCallback(async () => {
    try {
      const res = await getUser();
      const allData = res.data;
      setUserData(allData);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(
          (error as { response?: { data?: string } }).response?.data ||
            "Failed to fetch data"
        );
      } else {
        toast.error("Failed to fetch data");
      }
    }
  }, []);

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
                  background: `linear-gradient(135deg, hsl(${
                    userProfile?.fullName?.charCodeAt(0) % 360
                  }, 80%, 80%), hsl(${
                    (userProfile?.fullName?.charCodeAt(0) + 45) % 360
                  }, 90%, 85%))`,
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
                <p>
                  <strong>
                    <FaEnvelope /> Email
                  </strong>
                  <span>{userProfile?.email || "Không có"}</span>
                </p>
                <p>
                  <strong>
                    <FaPhone /> Số điện thoại
                  </strong>
                  <span>{userProfile?.phone || "Không có"}</span>
                </p>
                <p>
                  <strong>
                    <FaCalendarAlt /> Ngày sinh
                  </strong>
                  <span>{userProfile?.birthDay || "Không có"}</span>
                </p>
                <p>
                  <strong>
                    <FaUsers /> Nhóm
                  </strong>
                  <span>{userProfile?.group?.join(", ") || "Không có"}</span>
                </p>
                <p>
                  <strong>
                    <FaUser /> Tên người dùng
                  </strong>
                  <span>{userProfile?.userName || "Không có"}</span>
                </p>
              </div>
            </div>

            <div className="reset-flip-container">
              <div className={`reset-flip-card${showReset ? " flipped" : ""}`}>
                <div className="reset-flip-front">
                  <button
                    onClick={() => setShowReset(true)}
                    className="flip-btn"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="reset-flip-back">
                  <div className="flip-back-content">
                    <Row gutter={[12, 12]}>
                      <Col span={12}>
                        <input
                          type="password"
                          placeholder="Mật khẩu hiện tại"
                        />
                      </Col>
                      <Col span={12}>
                        <input type="password" placeholder="Mật khẩu mới" />
                      </Col>
                      <Col span={24}>
                        <input
                          type="password"
                          placeholder="Xác nhận mật khẩu mới"
                        />
                      </Col>
                    </Row>
                    <button
                      onClick={() => setShowReset(false)}
                      className="flip-btn back"
                    >
                      Quay lại
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
