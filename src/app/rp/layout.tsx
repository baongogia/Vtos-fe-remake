"use client";
// import SiderReport from "@/components/layout/(sider_report)/sider";
import HeaderMain from "@/components/layout/header";
import LoadingTruck from "@/components/loading";
import { selectPermissions } from "@/lib/store/slices/permissions";
import { getCookieDECODE } from "@/utils/client/getCookie";
import { ConfigProvider, Layout, theme } from "antd";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.scss";
import NewSiderRP from "@/components/layout/(sider_report)/newsider";

const { Content } = Layout;

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(true);
  const [ready, setReady] = useState(false); // Thêm biến ready để chờ trạng thái collapsed
  const {
    token: { borderRadiusLG },
  } = theme.useToken();
  const router = useRouter();
  const [url, setUrl] = useState<string>(window.location.pathname); // Khởi tạo state để lưu URL hiện tại
  const savedSubmodule = getCookieDECODE("submodule");
  const [loading, setLoading] = useState(false); // Trạng thái hiển thị LoadingTruck
  const pathname = usePathname(); // Lấy URL hiện tại
  useEffect(() => {
    // Bật LoadingTruck khi route thay đổi
    setLoading(true);

    const timer = setTimeout(() => {
      setLoading(false); // Tắt LoadingTruck sau 500ms hoặc khi dữ liệu tải xong
    }, 500);

    return () => clearTimeout(timer); // Cleanup timer
  }, [pathname]);
  useEffect(() => {
    const handleLocationChange = () => {
      setUrl(window.location.pathname); // Cập nhật URL khi có sự thay đổi
    };

    // Lắng nghe sự kiện popstate khi URL thay đổi
    window.addEventListener("popstate", handleLocationChange);

    // Thêm sự kiện pushState và replaceState để bắt tất cả các thay đổi URL
    const originalPushState = history.pushState;
    history.pushState = (...args) => {
      originalPushState.apply(history, args);
      handleLocationChange(); // Cập nhật URL khi pushState được gọi
    };

    const originalReplaceState = history.replaceState;
    history.replaceState = (...args) => {
      originalReplaceState.apply(history, args);
      handleLocationChange(); // Cập nhật URL khi replaceState được gọi
    };

    // Cleanup sự kiện khi component bị unmount
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  if (!permissions.permission) {
    console.log("Permission cookie is missing.");
    router.push("/");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rsnames = permissions.permission.map((perm: any) => perm.props.rsname);
  // Kiểm tra nếu URL có tồn tại trong permissions không
  const hasPermission =
    rsnames.some((rsname) => url.startsWith(`/${rsname}`)) ||
    (savedSubmodule && url === savedSubmodule);
  if (!hasPermission) {
    router.push("/403");
  }

  // Sử dụng useEffect để lưu trạng thái collapsed vào localStorage
  useEffect(() => {
    const storedCollapsed = localStorage.getItem("siderCollapsed");
    if (storedCollapsed) {
      setCollapsed(JSON.parse(storedCollapsed));
    }
    setReady(true); // Sau khi kiểm tra trạng thái, đánh dấu ready là true
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem("siderCollapsed", JSON.stringify(collapsed));
      const storageEvent = new Event("localStorageUpdate");
      window.dispatchEvent(storageEvent);
    }
  }, [collapsed, ready]);

  if (!ready || loading) {
    // Render loader hoặc trang trắng trong khi trạng thái collapsed đang được tải
    return (
      <div>
        <LoadingTruck />
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#5DC9EF",
          colorBgLayout: "#F3F4F6",
        },
        components: {
          Radio: {
            colorBgContainer: "#e8f7fd",
            colorBorder: "#5DC9EF",
          },
        },
      }}
    >
      <Layout>
        <Layout>
          <HeaderMain collapsed={collapsed} Component={NewSiderRP} />
          <Content
            style={{
              margin: collapsed ? "12px 16px 24px 12px" : "12px 12px",
              minHeight: 280,
              background: "transparent",
              borderRadius: borderRadiusLG,
              transition: "margin 0.2s ease-in-out",
            }}
          >
            {children}
          </Content>
        </Layout>
      </Layout>
      <ToastContainer />
    </ConfigProvider>
  );
};

export default RootLayout;
