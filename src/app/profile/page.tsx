"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
  // Animation
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const speed = 5;
  const period = 1000;

  class Particle {
    x: number;
    y: number;
    speed: { x: number; y: number };
    color: string;

    constructor(
      x: number,
      y: number,
      speed: { x: number; y: number },
      color: string
    ) {
      this.x = x;
      this.y = y;
      this.speed = speed;
      this.color = color;
    }

    update(ctx: CanvasRenderingContext2D) {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      this.x += this.speed.x;
      this.y += this.speed.y;
      ctx.lineTo(this.x, this.y);
      ctx.stroke();

      const angle = Math.atan2(this.speed.y, this.speed.x);
      const magnitude = Math.sqrt(this.speed.x ** 2 + this.speed.y ** 2);
      const options = [angle + Math.PI / 4, angle - Math.PI / 4];
      const choice = Math.floor(Math.random() * options.length);

      if (Math.random() < 0.05) {
        this.speed.x = Math.cos(options[choice]) * magnitude;
        this.speed.y = Math.sin(options[choice]) * magnitude;
      }
    }
  }

  const clearCanvas = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.fillRect(0, 0, width, height);
  };

  const pulse = () => {
    setTimeout(pulse, period);
    const h = Math.random() * (210 - 150) + 150;

    for (let i = 0; i < 56; i++) {
      particles.current.push(
        new Particle(
          window.innerWidth / 2,
          window.innerHeight / 2,
          {
            x: Math.cos((i / 8) * 2 * Math.PI) * speed,
            y: Math.sin((i / 8) * 2 * Math.PI) * speed,
          },
          `hsl(${h}, 100%, 50%)`
        )
      );
    }
  };

  const animate = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement
  ) => {
    const updateFrame = () => {
      requestAnimationFrame(updateFrame);
      clearCanvas(ctx, canvas.width, canvas.height);

      for (let i = 0; i < particles.current.length; i++) {
        particles.current[i].update(ctx);
        if (
          particles.current[i].x < 0 ||
          particles.current[i].x > canvas.width ||
          particles.current[i].y < 0 ||
          particles.current[i].y > canvas.height
        ) {
          particles.current.splice(i, 1);
        }
      }
    };
    updateFrame();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        pulse();
        animate(ctx, canvas);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get user data
  const [userData, setUserData] = useState<User[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { userProfile } = useSelector((state: RootState) => state.auth);

  const showModal = () => {
    setIsModalVisible(true);
  };

  useEffect(() => {
    const blockScroll = () => {
      document.body.style.overflow = "hidden";
    };
    const unblockScroll = () => {
      document.body.style.overflow = "auto";
    };
    blockScroll();

    return () => {
      unblockScroll();
    };
  }, []);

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
    <div style={{ position: "relative", width: "100vw", height: "50vh" }}>
      {/* Canvas Background Animation */}
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          position: "absolute",
          zIndex: 0,
        }}
      />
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
