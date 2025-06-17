/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ChooseCategory from "@/components/chooseCategory";
import { login, logout } from "@/services/sa/api";
import { Button, Divider, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import Link from "next/link";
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
import { toast } from "react-toastify";
import "./index.scss";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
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
  const [loginError, setLoginError] = useState("");

  // Chặn cuộn khi component mount và bỏ chặn khi unmount
  useEffect(() => {
    const blockScroll = () => {
      document.body.classList.add("no-scroll");
    };
    const unblockScroll = () => {
      document.body.classList.remove("no-scroll");
    };
    blockScroll();

    const timer = setTimeout(() => {
      setBackgroundActive(true);
    }, 50);

    return () => {
      unblockScroll();
      clearTimeout(timer);
    };
  }, []);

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
      } else {
        setOpenCategory(true);
      }
    } catch (error) {
      console.log("Middleware Token Error:" + error);
    }
  }, []);

  const dispatch = useDispatch();
  // Handle login
  const handleLogin = async (value: LoginFormValues) => {
    if (isLogin) return;
    setIsLogin(true);
    try {
      const res = await login(value.username, value.password);
      document.cookie = `token=${res.data.accessToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
      document.cookie = `refreshToken=${res.data.refreshToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
      toast.success(t("success"));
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
      setLoginError(error.response?.data?.message);
      toast.error(t("failed"));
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
      toast.error(error.response?.data?.message);
    }
  };

  return (
    <div className="page-container">
      {/* Ship background */}
      <div
        className={`page-container__background-image ${
          backgroundActive ? "active" : ""
        }`}
      ></div>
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
                fill="rgba(140, 216, 255, 0.7)"
              />
              <use
                xlinkHref="#gentle-wave"
                x="48"
                y="3"
                fill="rgba(120, 216, 255, 0.5)"
              />
              <use
                xlinkHref="#gentle-wave"
                x="48"
                y="5"
                fill="rgba(160, 216, 255, 0.3)"
              />
              <use
                xlinkHref="#gentle-wave"
                x="48"
                y="7"
                fill="rgba(255, 255, 255, 0.7)"
              />
            </g>
          </svg>
        </div>
      </div>
      {/* Bubble animation */}
      <div id="background-wrap">
        <div className="bubble x1"></div>
        <div className="bubble x2"></div>
        <div className="bubble x3"></div>
        <div className="bubble x4"></div>
        <div className="bubble x5"></div>
        <div className="bubble x6"></div>
        <div className="bubble x7"></div>
        <div className="bubble x8"></div>
        <div className="bubble x9"></div>
        <div className="bubble x10"></div>
      </div>
      {/* Login form */}
      <div className={`page-container__form-container`}>
        {/* Logo */}
        <div className="page-container__logo"></div>
        {/* Category */}
        <div
          className={`page-container__form-category ${
            openCategory ? "open" : ""
          }`}
        >
          <div className="antd-box">
            <div className="antd-box__header">
              <div className="antd-box__header-icon">
                <RiLogoutCircleLine
                  onClick={handleLogOut}
                  size={25}
                  color="#128DBA"
                />
              </div>
              <Divider type="vertical" className="antd-box__divider" />
              <div className="antd-box__title">
                <p className="antd-box__text">Chọn phân hệ</p>
                <p className="antd-box__text-sub"></p>
              </div>
              <ChooseCategory />
            </div>
          </div>
        </div>
        {/* Form */}
        <div className={`login_form ${openCategory ? "slide" : ""}`}>
          {/* VTOS */}
          <svg
            height="100%"
            width="100%"
            viewBox="0 0 700 200"
            preserveAspectRatio="xMidYMid meet"
            stroke="#3697c7"
            stroke-width="2"
            className="text-line"
            xmlns="http://www.w3.org/2000/svg"
          >
            <text
              className="login_form__title"
              x="50%"
              y="80%"
              dy=".3em"
              dominant-baseline="middle"
              textLength="100%"
              lengthAdjust="spacingAndGlyphs"
              text-anchor="middle"
            >
              vietnam terminal operation system
            </text>
          </svg>

          {/* Login form */}
          <Form
            form={signInForm}
            className="antd-form"
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
            onFinish={(values) => handleLogin(values)}
            onFinishFailed={(errorInfo) => {
              console.log("Failed:", errorInfo);
            }}
          >
            {/* Login Input */}
            <Form.Item
              name="username"
              rules={[
                { required: true, message: "Vui lòng nhập tên đăng nhập !" },
              ]}
              validateStatus={loginError ? "error" : ""}
              normalize={(value) => value.trim()}
              className="antd-form__item"
            >
              {/* <div className="antd-form__label-container">
                <div className="antd-form__label">{"Tên đăng nhập"}</div>
                <div className="antd-form__required">*</div>
              </div> */}
              <div className="antd-form__input">
                <div className="antd-form__input--icon">
                  <IoPersonSharp
                    size={20}
                    className="antd-form__input--icon-svg"
                  />
                </div>
                <Form.Item
                  noStyle
                  name="username"
                  validateStatus={loginError ? "error" : ""}
                  normalize={(value) => value.trim()}
                >
                  <Input
                    className="antd-form__input--text"
                    placeholder={"Tên đăng nhập"}
                  />
                </Form.Item>
              </div>
            </Form.Item>

            <Form.Item
              validateStatus={loginError ? "error" : ""}
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
              className="antd-form__item"
            >
              {/* <div className="antd-form__label-container">
                <div className="antd-form__label">{"Mật khẩu"}</div>
                <div className="antd-form__required">*</div>
              </div> */}
              <div className="antd-form__input">
                <div className="antd-form__input--icon">
                  <RiLockPasswordFill
                    size={20}
                    className="antd-form__input--icon-svg"
                  />
                </div>
                <Form.Item
                  noStyle
                  name="password"
                  validateStatus={loginError ? "error" : ""}
                >
                  <Input.Password
                    className="antd-form__input--text-password"
                    placeholder={"Nhập mật khẩu..."}
                  />
                </Form.Item>
              </div>
            </Form.Item>
            {/* Forget password */}
            <Link
              className="antd-form__forgot-password"
              style={{ margin: "0 0 8px 0" }}
              href="#"
            >
              Quên mật khẩu?
            </Link>
            {/* Login button */}
            <Button
              type="primary"
              className="antd-form__submit"
              htmlType="submit"
            >
              Đăng nhập
            </Button>
          </Form>
        </div>
      </div>
      <div className="moon"></div>
    </div>
  );
};

export default Login;
