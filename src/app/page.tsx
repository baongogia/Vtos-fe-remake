/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ChooseCategory from "@/components/chooseCategory";
import { login, logout, updateUserPassword, getUser } from "@/services/sa/api";
import { Button, Col, Form, Input, Modal, Row } from "antd";
import { useForm } from "antd/es/form/Form";
import { useEffect, useState, useCallback, useRef } from "react";
import { IoPersonSharp } from "react-icons/io5";
import { RiLockPasswordFill } from "react-icons/ri";
import {
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";

import {
  clearAuthData,
  selectAuthLogin,
  setAuthData,
} from "@/lib/store/slices/loginSlice";
import { setPermissions } from "@/lib/store/slices/permissions";
import { getCookie, setCookieOBJ } from "@/utils/client/getCookie";

import { useTranslations } from "next-intl";
import { useDispatch, useSelector } from "react-redux";
import "./index.scss";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { showError, showSuccess } from "@/hooks/useNotification";
interface LoginFormValues {
  username: string;
  password: string;
}

interface ChangePasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

const Login = () => {
  const t = useTranslations("Login");
  const [isLogin, setIsLogin] = useState(false);
  const [signInForm] = useForm<LoginFormValues>();
  const [changePasswordForm] = useForm<ChangePasswordFormValues>();
  const [openCategory, setOpenCategory] = useState<boolean>(false);
  const [backgroundActive, setBackgroundActive] = useState<boolean>(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const categorySectionRef = useRef<HTMLDivElement | null>(null);
  const hasScrolledToCategoryRef = useRef(false);

  // Chặn cuộn khi component mount và bỏ chặn khi unmount
  useEffect(() => {
    const blockScroll = () => {
      document.body.classList.add("no-scroll");
    };
    const unblockScroll = () => {
      document.body.classList.remove("no-scroll");
    };
    blockScroll();

    const timer = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setBackgroundActive(true);
      });
    });

    return () => {
      unblockScroll();
      cancelAnimationFrame(timer);
    };
  }, []);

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
  }, [select.accessToken, select.refreshToken, dispatch]);

  useEffect(() => {
    try {
      const token: any = getCookie("token");
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(base64));
      const currentTime = Math.floor(Date.now() / 1000);
      if (!payload.exp || payload.exp < currentTime) {
        console.log("Token expired. Redirecting to login.");
        setOpenCategory(false);
        handleLogOut();
      } else {
        setOpenCategory(true);
      }
    } catch (error) {
      console.log("Middleware Token Error:" + error);
    }
  }, [handleLogOut]);

  useEffect(() => {
    if (openCategory) {
      if (typeof window !== "undefined" && window.innerWidth <= 768) {
        if (!hasScrolledToCategoryRef.current) {
          hasScrolledToCategoryRef.current = true;
          setTimeout(() => {
            categorySectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 300);
        }
      }
    } else {
      hasScrolledToCategoryRef.current = false;
    }
  }, [openCategory]);

  // Handle login
  const handleLogin = async (value: LoginFormValues) => {
    if (isLogin) return;
    setIsLogin(true);
    try {
      const res = await login(value.username, value.password);
      document.cookie = `token=${res.data.accessToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
      document.cookie = `refreshToken=${res.data.refreshToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
      showSuccess(t("success"));
      const { userProfile } = res.data;
      dispatch(
        setAuthData({
          userProfile,
        })
      );
      // console.log(res.data.permissions);
      dispatch(setAuthData(res.data));
      setOpenCategory(true);
      setCookieOBJ("permission", res.data.permissions);
      dispatch(setPermissions(res.data.permissions));
    } catch (error: any) {
      console.log("error:", error);
      showError(t("failed"));
    } finally {
      setIsLogin(false);
    }
  };

  const handleChangePassword = async (values: ChangePasswordFormValues) => {
    if (values.newPassword !== values.confirmPassword) {
      showError("Mật khẩu mới và xác nhận mật khẩu không khớp");
      return;
    }
    setIsChangingPassword(true);
    try {
      // Get userId by fetching user data
      const userRes = await getUser();
      const userData = userRes.data;
      // getUser returns an array, find user by username
      const user = Array.isArray(userData)
        ? userData.find((u: any) => u.username === select.userProfile?.userName)
        : userData;
      const userId = user?.id;
      if (!userId) {
        showError("Không tìm thấy thông tin người dùng");
        return;
      }
      await updateUserPassword(userId.toString(), {
        credentials: [
          {
            value: values.newPassword,
          },
        ],
      });
      showSuccess("Đổi mật khẩu thành công!");
      setIsChangePasswordModalOpen(false);
      changePasswordForm.resetFields();
      // Logout after password change
      handleLogOut();
    } catch (error: any) {
      showError(error.response?.data?.message || "Đổi mật khẩu thất bại");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div
      className="wave-container"
      style={{ width: "100%", height: "100vh", overflow: "hidden" }}
    >
      <div className="page-container">
        {/* Berth background */}
        <div className="page-container__overlay"></div>
        {/* Ship background */}
        <div
          className={`page-container__background-image ${
            backgroundActive ? "active" : ""
          } ${openCategory ? "retracted" : ""}`}
        ></div>
        {!openCategory ? (
          /* Login form */
          <div className={`page-container__form-container`}>
            {/* Logo */}
            <div className="page-container__logo"></div>
            {/* Login Form */}
            <div className={`page-container__form-login login-mode`}>
              <div className="modern-login-card">
                <div className="modern-login-card__header">
                  <h1
                    style={{
                      textTransform: "uppercase",
                    }}
                    className="modern-login-card__title"
                  >
                    vietnam terminal operation system
                  </h1>
                </div>

                <Form
                  form={signInForm}
                  onFinish={handleLogin}
                  className="modern-login-form"
                  layout="vertical"
                >
                  <Form.Item
                    name="username"
                    label={t("username")}
                    rules={[
                      { required: true, message: t("pleaseEnterUsername") },
                    ]}
                  >
                    <Input
                      prefix={<IoPersonSharp className="form-icon" />}
                      placeholder={t("enterUsername")}
                      size="large"
                      className="modern-input"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    label={t("password")}
                    rules={[
                      { required: true, message: t("pleaseEnterPassword") },
                    ]}
                  >
                    <Input.Password
                      prefix={<RiLockPasswordFill className="form-icon" />}
                      placeholder={t("enterPassword")}
                      size="large"
                      className="modern-input"
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      loading={isLogin}
                      className="modern-login-btn"
                      block
                    >
                      {isLogin ? t("loggingIn") : t("login")}
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            </div>
          </div>
        ) : (
          /* Dashboard Layout: Common Container with Sidebar + Main Content */
          <div className="page-container__dashboard-container">
            <div className="page-container__dashboard">
              {/* Sidebar */}
              <div className="page-container__sidebar">
                {/* User Icon */}
                <div className="page-container__sidebar-user-icon">
                  <FaUser className="page-container__sidebar-user-icon-svg" />
                </div>
                {/* User Info */}
                <div className="page-container__sidebar-user-info">
                  <div className="page-container__sidebar-welcome">
                    <h2 className="page-container__sidebar-welcome-title">
                      Chào mừng{" "}
                      {select.userProfile?.fullName ||
                        select.userProfile?.userName ||
                        "Người dùng"}{" "}
                      đến với VTOS Pro
                    </h2>
                  </div>
                  <div className="page-container__sidebar-user-details">
                    <div className="page-container__sidebar-detail-item">
                      <FaUser className="page-container__sidebar-detail-icon" />
                      <span className="page-container__sidebar-detail-label">
                        Tên người dùng:
                      </span>
                      <span className="page-container__sidebar-detail-value">
                        {select.userProfile?.userName || "Không có"}
                      </span>
                    </div>
                    {select.userProfile?.fullName && (
                      <div className="page-container__sidebar-detail-item">
                        <FaUser className="page-container__sidebar-detail-icon" />
                        <span className="page-container__sidebar-detail-label">
                          Họ và tên:
                        </span>
                        <span className="page-container__sidebar-detail-value">
                          {select.userProfile?.fullName}
                        </span>
                      </div>
                    )}
                    <div className="page-container__sidebar-detail-item">
                      <FaEnvelope className="page-container__sidebar-detail-icon" />
                      <span className="page-container__sidebar-detail-label">
                        Email:
                      </span>
                      <span className="page-container__sidebar-detail-value">
                        {select.userProfile?.email || "Không có"}
                      </span>
                    </div>
                    <div className="page-container__sidebar-detail-item">
                      <FaPhone className="page-container__sidebar-detail-icon" />
                      <span className="page-container__sidebar-detail-label">
                        Số điện thoại:
                      </span>
                      <span className="page-container__sidebar-detail-value">
                        {select.userProfile?.phone || "Không có"}
                      </span>
                    </div>
                    {select.userProfile?.birthDay && (
                      <div className="page-container__sidebar-detail-item">
                        <FaCalendarAlt className="page-container__sidebar-detail-icon" />
                        <span className="page-container__sidebar-detail-label">
                          Ngày sinh:
                        </span>
                        <span className="page-container__sidebar-detail-value">
                          {select.userProfile?.birthDay}
                        </span>
                      </div>
                    )}
                    {select.userProfile?.group &&
                      Array.isArray(select.userProfile.group) &&
                      select.userProfile.group.length > 0 && (
                        <div className="page-container__sidebar-detail-item">
                          <FaUser className="page-container__sidebar-detail-icon" />
                          <span className="page-container__sidebar-detail-label">
                            Nhóm:
                          </span>
                          <span className="page-container__sidebar-detail-value">
                            {select.userProfile.group
                              .map((g: any) => g.name || g)
                              .join(", ")}
                          </span>
                        </div>
                      )}
                  </div>
                  <div className="page-container__sidebar-user-actions">
                    <Row gutter={[12, 12]}>
                      <Col span={12}>
                        <Button
                          type="primary"
                          size="large"
                          onClick={() => setIsChangePasswordModalOpen(true)}
                          className="modern-login-btn"
                          block
                          style={{ marginBottom: "12px" }}
                        >
                          <RiLockPasswordFill className="modern-login-btn__icon" />
                          <span>Đổi mật khẩu</span>
                        </Button>
                      </Col>
                      <Col span={12}>
                        <Button
                          type="default"
                          size="large"
                          onClick={handleLogOut}
                          style={{ color: "white" }}
                          className="modern-login-btn"
                          block
                        >
                          <FaSignOutAlt className="modern-login-btn__icon" />
                          <span>Đăng xuất</span>
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>
              {/* Vertical Divider */}
              <div className="page-container__dashboard-divider"></div>
              {/* Main Content */}
              <div className="page-container__main-content">
                <div className="page-container__main-header">
                  <div className="page-container__main-header-left">
                    <h1 className="page-container__main-title">Chọn phân hệ</h1>
                    <span className="page-container__main-title-text">
                      Vui lòng chọn phân hệ để tiếp tục
                    </span>
                  </div>
                  <div className="page-container__main-header-logo">
                    <div className="page-container__main-header-logo-image"></div>
                  </div>
                </div>
                <div ref={categorySectionRef}>
                  <ChooseCategory openCategory={openCategory} />
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Change Password Modal */}
        <Modal
          title="Đổi mật khẩu"
          open={isChangePasswordModalOpen}
          centered
          onCancel={() => {
            setIsChangePasswordModalOpen(false);
            changePasswordForm.resetFields();
          }}
          footer={null}
          width={400}
        >
          <Form
            form={changePasswordForm}
            onFinish={handleChangePassword}
            layout="vertical"
            className="modern-login-form"
          >
            <Form.Item name="newPassword" label="Mật khẩu mới">
              <Input.Password
                prefix={<RiLockPasswordFill className="form-icon" />}
                placeholder="Nhập mật khẩu mới"
                size="large"
                className="modern-input"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="Xác nhận mật khẩu mới"
              dependencies={["newPassword"]}
              rules={[
                { required: true, message: "Vui lòng xác nhận mật khẩu mới" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Mật khẩu xác nhận không khớp")
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<RiLockPasswordFill className="form-icon" />}
                placeholder="Xác nhận mật khẩu mới"
                size="large"
                className="modern-input"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={isChangingPassword}
                className="modern-login-btn"
                block
              >
                Đổi mật khẩu
              </Button>
            </Form.Item>
          </Form>
        </Modal>
        {/* Wave animation */}
        <div className="wave-container">
          <div className="inner-header wave-flex"></div>
          <div>
            <svg
              className="waves"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
              viewBox="0 24 150 28"
              preserveAspectRatio="none"
              shapeRendering="auto"
            >
              <defs>
                <path
                  id="gentle-wave"
                  d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
                />
              </defs>
              <g className="parallax">
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="0"
                  fill="rgba(30, 144, 255, 0.85)"
                />
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="3"
                  fill="rgba(52, 183, 241, 0.65)"
                />
                {/* <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="5"
                  fill="rgba(126, 218, 251, 0.40)"
                />
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="7"
                  fill="rgba(255, 255, 255, 0.54)"
                /> */}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
