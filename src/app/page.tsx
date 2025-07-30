/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ChooseCategory from "@/components/chooseCategory";
import { login, logout } from "@/services/sa/api";
import { Button, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import { useEffect, useState } from "react";
import { IoPersonSharp } from "react-icons/io5";
import { RiLockPasswordFill, RiLogoutCircleLine } from "react-icons/ri";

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

const Login = () => {
  const t = useTranslations("Login");
  const [isLogin, setIsLogin] = useState(false);
  const [signInForm] = useForm<LoginFormValues>();
  const [openCategory, setOpenCategory] = useState<boolean>(false);
  const [backgroundActive, setBackgroundActive] = useState<boolean>(false);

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

  const clearTokens = () => {
    dispatch(clearAuthData());
    dispatch(clearShipData());
    localStorage.removeItem("activeGroup");
    localStorage.removeItem("hoveredItem");
    document.cookie = "token=; Max-Age=0; path=/;";
    document.cookie = "refreshToken=; Max-Age=0; path=/;";
  };

  useEffect(() => {
    try {
      const token: any = getCookie("token");
      if (!token) {
        setOpenCategory(false);
        return;
      }
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(base64));
      const currentTime = Math.floor(Date.now() / 1000);
      if (!payload.exp || payload.exp < currentTime) {
        console.log("Token expired. Redirecting to login.");
        setOpenCategory(false);
        clearTokens();
      } else {
        setOpenCategory(true);
      }
    } catch (error) {
      console.log("Middleware Token Error:" + error);
    }
  }, [clearTokens]);

  const dispatch = useDispatch();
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
  const select = useSelector(selectAuthLogin);
  const handleLogOut = async () => {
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
            backgroundActive && !openCategory ? "active" : ""
          }`}
        ></div>
        {/* Login form */}
        <div className={`page-container__form-container`}>
          {/* Logo */}
          <div className="page-container__logo"></div>
          {/* Login Form */}
          <div
            className={`page-container__form-login ${
              openCategory ? "hidden" : "visible"
            }`}
          >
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
                  label="Tên đăng nhập"
                  rules={[
                    { required: true, message: "Vui lòng nhập tên đăng nhập" },
                  ]}
                >
                  <Input
                    prefix={<IoPersonSharp className="form-icon" />}
                    placeholder="Nhập tên đăng nhập"
                    size="large"
                    className="modern-input"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Mật khẩu"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu" },
                  ]}
                >
                  <Input.Password
                    prefix={<RiLockPasswordFill className="form-icon" />}
                    placeholder="Nhập mật khẩu"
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
                    {isLogin ? "Đang đăng nhập..." : "Đăng nhập"}
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </div>
        </div>
        {/* Category */}
        <div
          className={`page-container__form-category ${
            openCategory ? "open" : "closed"
          }`}
        >
          <div className="antd-box">
            <div className="antd-box__header">
              <div className="antd-box__header-icon">
                <div className="logout-button" onClick={handleLogOut}>
                  <RiLogoutCircleLine size={24} />
                  <span className="logout-text">Đăng xuất</span>
                </div>
              </div>
              <div className="antd-box__title">
                <div className="title-container">
                  <div className="title-icon">
                    <div className="icon-circle">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 2L2 7L12 12L22 7L12 2Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2 17L12 22L22 17"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2 12L12 17L22 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="title-content">
                    <h2 className="antd-box__text">Chọn phân hệ</h2>
                    <p className="antd-box__text-sub">
                      Vui lòng chọn phân hệ để tiếp tục
                    </p>
                  </div>
                </div>
              </div>
              <div className="antd-box__header-flex">
                <div className="header-logout-btn" onClick={handleLogOut}>
                  <RiLogoutCircleLine size={20} />
                  <span className="logout-text">Đăng xuất</span>
                </div>
                <div className="title-container">
                  <div className="title-icon">
                    <div className="icon-circle">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 2L2 7L12 12L22 7L12 2Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2 17L12 22L22 17"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2 12L12 17L22 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="title-content">
                    <h2 className="antd-box__text">Chọn phân hệ</h2>
                    <p className="antd-box__text-sub">
                      Vui lòng chọn phân hệ để tiếp tục
                    </p>
                  </div>
                </div>
                <div className="header-logo"></div>
              </div>
            </div>
            <ChooseCategory />
          </div>
        </div>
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
              shape-rendering="auto"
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
