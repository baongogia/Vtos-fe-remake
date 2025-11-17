/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
// Define all the submodules (e.g., ship, om, yard, etc.)
const submodules = [
  "/ship",
  "/om",
  "/ca",
  "/cd",
  "/mc",
  "/sa",
  "/berth",
  "/anotherModule",
  "/yard",
  "/his",
  "/edi",
  "/rp",
  "/so",
  "/billing",
  "/ae",
  "/oi",
  "/pp",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Lấy submodule được lưu trữ từ cookie (nếu có)
  const savedSubmodule = req.cookies.get("submodule")?.value;
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  // decode token, nếu lỗi thì đưa về login
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    const currentTime = Math.floor(Date.now() / 1000);
    // console.log(currentTime);
    // console.log(payload.exp);

    // console.log(!payload.exp || payload.exp < currentTime);

    if (!payload.exp || payload.exp < currentTime) {
      console.log("Token expired. Redirecting to login.");
      //clear cookie
      const res = NextResponse.redirect(new URL("/", req.url));
      res.cookies.delete("token");
      res.cookies.delete("refreshToken");
      res.cookies.delete("submodule");
      return res;
    }
  } catch (error) {
    console.log("Middleware Token Error:" + error);
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Lấy submodule hiện tại từ đường dẫn
  const currentSubmodule = submodules.find((submodule) =>
    pathname.startsWith(submodule)
  );

  // Nếu người dùng truy cập vào một submodule đã biết
  if (currentSubmodule) {
    if (!savedSubmodule) {
      // Lưu submodule hiện tại vào cookie nếu chưa có cookie
      const res = NextResponse.next();
      res.cookies.set("submodule", currentSubmodule, { path: "/" });
      res.headers.set("x-pathname", pathname);
      return res;
    }
    // else if (savedSubmodule !== currentSubmodule) {
    //   // Nếu người dùng cố gắng truy cập phân hệ khác, chuyển hướng về phân hệ ban đầu
    //   return NextResponse.redirect(new URL("/403", req.url));
    // }
  }
  // Nếu không thỏa mãn điều kiện, cho phép yêu cầu tiếp tục
  const res = NextResponse.next();
  res.headers.set("x-pathname", pathname);
  return res;
}
// Define the paths where the middleware will apply
export const config = {
  matcher: [
    "/ship/:path*",
    "/om/:path*",
    "/ca/:path*",
    "/cd/:path*",
    "/mc/:path*",
    "/sa/:path*",
    "/berth/:path*",
    "/anotherModule/:path*",
    "/yard/:path*",
    "/his/:path*",
    "/edi/:path*",
    "/rp/:path*",
    "/so/:path*",
    "/billing/:path*",
    "/ae/:path*",
    "/oi/:path*",
    "/pp/:path*",
  ], // Áp dụng cho mọi phân hệ
  // Match only internationalized pathnames
};
