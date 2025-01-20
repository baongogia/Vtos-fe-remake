"use client";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { getUser } from "@/services/sa/api";
import { toast } from "react-toastify";
import { Col, Modal, Row } from "antd";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaBirthdayCake, FaIdCardAlt, FaPhoneAlt } from "react-icons/fa";
import LoadingTruck from "@/components/loading";
import { IoMdArrowRoundBack } from "react-icons/io";
import { FaUserGroup } from "react-icons/fa6";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { useTranslations } from "next-intl";
import { RootState } from "@/lib/RootReducer";
import { useSelector } from "react-redux";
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

export default function Profile() {
  const t = useTranslations("Profile");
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
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { userProfile } = useSelector((state: RootState) => state.auth);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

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

  const infor = ({
    title,
    icon,
    isEmail = false,
  }: {
    title?: string;
    isEmail?: boolean;
    icon?: React.ElementType;
  }) => {
    return (
      <Col span={8} style={{ paddingLeft: 12 }}>
        <div className="profile__header-infor-item">
          {icon && React.createElement(icon, { size: 28 })}
          <span
            style={{
              fontSize: "24px",
              width: "100%",
              textAlign: "left",
              textTransform: isEmail ? "none" : "capitalize",
            }}
          >
            {title}
          </span>
        </div>
      </Col>
    );
  };

  return (
    <div
      className="pro-bg"
      style={{ position: "relative", width: "100vw", height: "100vh" }}
    >
      <div className="box">
        <div className="wave -one"></div>
        <div className="wave -two"></div>
        <div className="wave -three"></div>
      </div>
      {/* Loading when fetch user data */}
      {userData.length === 0 ? (
        <LoadingTruck />
      ) : (
        <div className="profile card">
          <div className="profile__container">
            <div className="profile__header">
              <div className="profile__header-cover"></div>
              <div className="profile__header-avt"></div>
              {/* Go back */}
              <div
                className="profile__header-back"
                onClick={() => window.history.back()}
              >
                <IoMdArrowRoundBack size={40} color="#4e00c2" />
              </div>
              {/* Modal forgot password */}
              <Modal
                title="Change Password"
                visible={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                centered
              >
                <Row gutter={[12, 16]}>
                  <Col span={24}>
                    <CInputLabel
                      style={{ width: "100%", height: 36 }}
                      label="Old password"
                    />
                  </Col>
                  <Col span={24}>
                    <CInputLabel
                      style={{ width: "100%", height: 36 }}
                      label="New password"
                    />
                  </Col>
                  <Col span={24}>
                    <CInputLabel
                      style={{ width: "100%", height: 36 }}
                      label="Confirm new password"
                    />
                  </Col>
                </Row>
              </Modal>
              {/* User Information */}
              <div className="profile__header-username">
                {userProfile?.userName}
              </div>
              {/* User Data */}
              <Row style={{ padding: 12 }} gutter={[12, 20]}>
                {infor({
                  title: userProfile?.email,
                  isEmail: true,
                  icon: MdOutlineMailOutline,
                })}

                {infor({
                  title: userProfile?.fullName,
                  icon: FaIdCardAlt,
                })}

                {infor({
                  title: userProfile?.phone,
                  icon: FaPhoneAlt,
                })}

                {infor({
                  title: userProfile?.group.join(", "),
                  icon: FaUserGroup,
                })}

                {infor({
                  title: userProfile.birthDay,
                  icon: FaBirthdayCake,
                })}

                <Col span={8} onClick={showModal}>
                  <div className="buttonfw">
                    <span
                      style={{
                        fontSize: "24px",
                        width: "100%",
                        textAlign: "center",
                      }}
                    >
                      {t("changepass")}
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
