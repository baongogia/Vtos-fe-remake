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
import CInputLabel from "../basicUI/CInputLabel";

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
  console.log(" Profile ~ userData:", userData);
  const { userProfile } = useSelector((state: RootState) => state.auth);
  console.log(" Profile ~ userProfile:", userProfile);
  const [canShowResetForm, setCanShowResetForm] = useState(false);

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
                {["email", "phone", "birthDay", "group", "userName"].map(
                  (field, index) => {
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
                        className={showReset ? "spinning-out" : "spinning-in"}
                        style={{ animationDelay: `${index * 0.1}s` }}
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
                    className="flip-btn"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
              </div>
            </div>

            {showReset && canShowResetForm && (
              <div className={`${showReset ? "animate-up" : ""}`}>
                <div className="" style={{ padding: "12px" }}>
                  <Row gutter={[12, 24]}>
                    <Col span={24}>
                      <CInputLabel
                        style={{ height: 40 }}
                        label="Mật khẩu hiện tại"
                      />
                    </Col>
                    <Col span={24}>
                      <CInputLabel
                        style={{ height: 40 }}
                        label="Mật khẩu mới"
                      />
                    </Col>
                    <Col span={24}>
                      <CInputLabel
                        style={{ height: 40 }}
                        label="Xác nhận mật khẩu mới"
                      />
                    </Col>
                    <Col span={12}>
                      <button
                        className="cancel-btn"
                        onClick={() => {
                          setShowReset(false);
                          setCanShowResetForm(false);
                        }}
                      >
                        Quay lại
                      </button>
                    </Col>
                    <Col span={12}>
                      <button
                        className="reset-btn"
                        onClick={() => {
                          toast.success("Mật khẩu đã được cập nhật!");
                          setShowReset(false);
                          setCanShowResetForm(false);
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
