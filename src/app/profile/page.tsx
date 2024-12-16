"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./index.scss";
import { getUser } from "@/services/sa/api";
import { toast } from "react-toastify";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaBirthdayCake, FaPhoneAlt } from "react-icons/fa";
export default function Profile() {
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
  }, []);

  interface User {
    id: number;
    username: string;
    email: string;
    // Add other user properties here
  }

  const [userData, setUserData] = useState<User[]>([]);
  console.log({ userData });

  const fetchDataCus = useCallback(async () => {
    try {
      const res = await getUser();
      console.log({ res });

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
    fetchDataCus();
  }, [fetchDataCus]);

  return (
    <div style={{ padding: 12 }}>
      <canvas ref={canvasRef} style={{ display: "block" }} />
      <div className="profile">
        <div className="profile__header">
          <div className="profile__header-avt"></div>
          <div className="profile__header-img"></div>
          <div
            style={{
              marginTop: 120,
              display: "flex",
              fontSize: 35,
              textTransform: "uppercase",
              fontWeight: 600,
              justifyContent: "center",
              letterSpacing: 3,
            }}
            className=""
          >
            {userData[2]?.username}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              marginTop: 44,
            }}
            className=""
          >
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
              }}
            >
              <MdOutlineMailOutline size={24} />
              <span style={{ fontSize: 24 }}>{userData[2]?.email}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
              }}
            >
              <FaPhoneAlt size={24} />
              <span style={{ fontSize: 24 }}>0901 922 022</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
              }}
            >
              <FaBirthdayCake size={24} />
              <span style={{ fontSize: 24 }}>9/11/2000</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
