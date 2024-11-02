"use client";
import { useEffect, useState } from "react";
import "./index.scss";
import { Button, Divider, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import Link from "next/link";
import { RiLockPasswordFill } from "react-icons/ri";
import { AiOutlineLeftCircle } from "react-icons/ai";
import ChooseCategory from "@/components/chooseCategory";
import { IoPersonSharp } from "react-icons/io5";

interface LoginFormValues {
  email: string;
  password: string;
}

const Login = () => {
  const [signInForm] = useForm<LoginFormValues>();
  const [openCategory, setOpenCategory] = useState<boolean>(false);
  const [backgroundActive, setBackgroundActive] = useState<boolean>(false);
  const [loginError] = useState<string>("");
  const containerBlock = () => {
    return (
      <div className="wrapper">
        <div className="face front">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face back">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face left">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face right">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face top">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face bottom">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
      </div>
    );
  };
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

  // Handle login
  const handleLogin = (value: LoginFormValues) => {
    setOpenCategory(true);
    console.log(value);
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
      <div id="background-wrap">
        <div className="bubble x1">{containerBlock()}</div>
        <div className="bubble x2">{containerBlock()}</div>
        <div className="bubble x3">{containerBlock()}</div>
        <div className="bubble x4">{containerBlock()}</div>
        <div className="bubble x5">{containerBlock()}</div>
        <div className="bubble x6">{containerBlock()}</div>
        <div className="bubble x7">{containerBlock()}</div>
        <div className="bubble x8">{containerBlock()}</div>
        <div className="bubble x9">{containerBlock()}</div>
        <div className="bubble x10">{containerBlock()}</div>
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
                <AiOutlineLeftCircle
                  onClick={() => setOpenCategory(false)}
                  size={24}
                  color="#128DBA"
                />
              </div>
              <Divider type="vertical" className="antd-box__divider" />
              <div className="antd-box__title">
                <p className="antd-box__text">Chọn phân hệ</p>
                <p className="antd-box__text-sub">
                  Vui lòng chọn phân hệ muốn truy cập
                </p>
              </div>
              <ChooseCategory />
            </div>
          </div>
        </div>
        {/* Form */}
        <div className={`login_form ${openCategory ? "slide" : ""}`}>
          <div className="login_form__title">
            vietnam terminal operation system
          </div>
          {/* Login form */}
          <Form
            form={signInForm}
            className="antd-form"
            onFinish={(values) => handleLogin(values)}
            onFinishFailed={(errorInfo) => {
              console.log("Failed:", errorInfo);
            }}
          >
            <Form.Item
              name="userName"
              rules={[
                { required: true, message: "Vui lòng nhập tên đăng nhập !" },
              ]}
              validateStatus={loginError ? "error" : ""}
              normalize={(value) => value.trim()}
              className="antd-form__item"
            >
              <div className="antd-form__label-container">
                <div className="antd-form__label">{"Tên đăng nhập"}</div>
                <div className="antd-form__required">*</div>
              </div>
              <div className="antd-form__input">
                <div className="antd-form__input--icon">
                  <IoPersonSharp
                    size={20}
                    className="antd-form__input--icon-svg"
                  />
                </div>
                <Form.Item noStyle name="userName">
                  <Input
                    className="antd-form__input--text"
                    placeholder={"Tên đăng nhập"}
                  />
                </Form.Item>
              </div>
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
              className="antd-form__item"
            >
              <div className="antd-form__label-container">
                <div className="antd-form__label">{"Mật khẩu"}</div>
                <div className="antd-form__required">*</div>
              </div>
              <div className="antd-form__input">
                <div className="antd-form__input--icon">
                  <RiLockPasswordFill
                    size={20}
                    className="antd-form__input--icon-svg"
                  />
                </div>
                <Form.Item noStyle name="password">
                  <Input.Password
                    className="antd-form__input--text-password"
                    placeholder={"Nhập mật khẩu..."}
                  />
                </Form.Item>
              </div>
            </Form.Item>

            <Link
              className="antd-form__forgot-password"
              style={{ margin: "0 0 8px 0" }}
              href="#"
            >
              Quên mật khẩu?
            </Link>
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
    </div>
  );
};

export default Login;
