"use client";
import { useState } from "react";
import "./index.scss";
import "./login.scss";
import { Button, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoIosMail } from "react-icons/io";
import { FaArrowRight } from "react-icons/fa";
import { RiLockPasswordFill } from "react-icons/ri";
// import { useDispatch } from "react-redux";
// import { login } from "../../redux/features/userSlice";
// import { LoginFormValues, RegisterFormValues } from "../../model/login";
// import { loginUser, register } from "../../services/api";

const Login = () => {
  const [signInForm] = useForm();
  // const navigate = useNavigate();
  // const dispatch = useDispatch();
  const [loginError, setLoginError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();
  const handleLogin = () => {
    router.push("/chon_phan_he", { scroll: false });
  };
  // const handleLogin = async (values: LoginFormValues) => {
  //   try {
  //     const response = await loginUser(values);
  //     const user = response.data.user;
  //     console.log(response.data);
  //     localStorage.setItem("token", response.data.token);
  //     dispatch(login(response.data.user));

  //     setLoginError("");
  //     if (user.roleId === "R1") {
  //       navigate("/dashboard/manage-user");
  //       toast.success("Successfully Admin");
  //     } else if (user.roleId === "R2") {
  //       navigate("/dashboard/manage-time");
  //       toast.success("Successfully Doctor");
  //     } else {
  //       toast.success("Successfully Patient");
  //     }
  //   } catch (error: any) {
  //     setLoginError(error.response?.data?.message);
  //     toast.error(error.response?.data?.message || "Error occurred");
  //   }
  // };

  // const handleRegister = async (values: RegisterFormValues) => {
  //   try {
  //     const data = {
  //       email: values.email,
  //       password: values.password,
  //       firstName: values.firstName,
  //       lastName: values.lastName,
  //     };
  //     const res = await register(data);
  //     toast.success(res.data.message);
  //     signUpForm.resetFields();
  //     setRightPanelActive(false);
  //   } catch (error: any) {
  //     toast.error(error.response.data.message);
  //   }
  // };
  return (
    <div className="">
      <div className="page-container">
        {/* Ship background */}
        <div
          style={{
            backgroundImage: `url("/images/ship-nobg.png")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          className="page-container__background-image"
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
        {/* Login form */}
        <div className="page-container__gradient-overlay"></div>
        <div className="page-container__form-container">
          <div className="page-container__form-container__form">
            <div className="login_form">
              <h1 className="login_form__title">Đăng nhập</h1>
              <div className="login_form__subtitle">
                Vui lòng đăng nhập để truy cập tài khoản của bạn.
              </div>
              {/* Login form */}
              <Form
                form={signInForm}
                className="antd-form"
                onFinish={handleLogin}
              >
                <Form.Item
                  name="email"
                  rules={[
                    { type: "email", message: "E-mail không hợp lệ" },
                    { required: true, message: "Vui lòng nhập E-mail!" },
                  ]}
                  validateStatus={loginError ? "error" : ""}
                  normalize={(value) => value.trim()}
                  className="antd-form__item"
                >
                  <div className="antd-form__label-container">
                    <div className="antd-form__label">{"Email"}</div>
                    <div className="antd-form__required">*</div>
                  </div>
                  <div className="antd-form__input">
                    <div className="antd-form__input--icon">
                      <IoIosMail className="antd-form__input--icon-svg" />
                    </div>
                    <Input
                      className="antd-form__input--text"
                      placeholder={"Email"}
                      name="email"
                    />
                  </div>
                </Form.Item>

                <Form.Item
                  name="password"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu!" },
                  ]}
                  validateStatus={loginError ? "error" : ""}
                  help={loginError}
                  className="antd-form__item"
                >
                  <div className="antd-form__label-container">
                    <div className="antd-form__label">{"Password"}</div>
                    <div className="antd-form__required">*</div>
                  </div>
                  <div className="antd-form__input">
                    <div className="antd-form__input--icon">
                      <RiLockPasswordFill className="antd-form__input--icon-svg" />
                    </div>
                    <Input.Password
                      className="antd-form__input--text"
                      placeholder={"Password"}
                      name="password"
                    />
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
                  onClick={() => signInForm.submit()}
                >
                  Tiếp theo <FaArrowRight />
                </Button>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
