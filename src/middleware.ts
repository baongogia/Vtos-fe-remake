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
]; // Thêm tất cả phân hệ bạn cần
// Define types for the permission structure
// type Permission = {
//   props: {
//     rsname: string;
//     scopes: string[];
//   };
// };
// type JsonData = Permission[];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // const permissionCookie = req.cookies.get("permission")?.value;
  // Lấy submodule được lưu trữ từ cookie (nếu có)
  const savedSubmodule = req.cookies.get("submodule")?.value;

  // let jsonData: JsonData;

  // if (!permissionCookie) {
  //   console.log("Permission cookie is missing.");
  //   return NextResponse.redirect(new URL("/403", req.url));
  // }

  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  // try {
  //   const decodedPermission = JSON.parse(decodeURIComponent(permissionCookie));
  //   jsonData = decodedPermission as JsonData;
  // } catch (error) {
  //   console.error("Error parsing permission cookie:", error);
  //   return NextResponse.redirect(new URL("/403", req.url));
  // }

  // const rsnames = jsonData.map((perm) => perm.props.rsname);
  // console.log(rsnames);

  // // Check if `pathname` matches any `rsname`
  // const hasPermission =
  //   rsnames.some((rsname) => pathname.startsWith(`/${rsname}`)) ||
  //   (savedSubmodule && pathname === savedSubmodule);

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
      return NextResponse.redirect(new URL("/", req.url));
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
      return res;
    } else if (savedSubmodule !== currentSubmodule) {
      // Nếu người dùng cố gắng truy cập phân hệ khác, chuyển hướng về phân hệ ban đầu
      return NextResponse.redirect(new URL("/403", req.url));
    }
  }
  // if (!hasPermission) {
  //   console.log(
  //     `Pathname "${pathname}" does not match any rsname in permission data.`
  //   );
  //   return NextResponse.redirect(new URL("/403", req.url));
  // }
  // Nếu không thỏa mãn điều kiện, cho phép yêu cầu tiếp tục
  return NextResponse.next();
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
  ], // Áp dụng cho mọi phân hệ
  // Match only internationalized pathnames
};
