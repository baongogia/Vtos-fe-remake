/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoRole } from "@/model/sa/role";
import { dtoUser } from "@/model/sa/user";
import { dtoPassword } from "@/model/sa/credential";
const limit = "limit=5000";
console.log(limit);

//Quản lý người dùng - Người dùng
export const getUser = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/sa/user?${queryString}`);
};

export const getUserSearch = (id?: string) => {
  return api.get(`/v1/sa/user/${id}`);
};

export const postUser = (data: dtoUser) => {
  return api.post("/v1/sa/user", data);
};

export const updateUserProfile = (id: string, data: dtoUser) => {
  return api.put(`/v1/sa/user/profile/${id}`, data);
};

export const updateUserPassword = (id: string, data: dtoPassword) => {
  return api.put(`/v1/sa/user/password/${id}`, data);
};

export const deleteUser = (id: string) => {
  return api.delete(`/v1/sa/user/${id}`);
};

//Quản lý người dùng - Nhóm người dùng
export const getRole = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/sa/role?${queryString}`);
};

export const getRoleSearch = (roleName: string) => {
  return api.get(`/v1/sa/role/${roleName}`);
};

export const addRole = (data: dtoRole) => {
  return api.post("/v1/sa/role", data);
};

export const updateRole = (roleName: string, data: dtoRole) => {
  return api.put(`/v1/sa/role/${roleName}`, data);
};

export const deleteRole = (roleName: string) => {
  return api.delete(`/v1/sa/role/${roleName}`);
};

//Quản lý người dùng - Phân quyền
export const getPermission = (
  roleName: string,
  searchFilter: SearchFilter[] = [],
  moduleName?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/sa/permission/${roleName}?${queryString}`;
  if (moduleName !== undefined) {
    url += `&moduleName=${moduleName}`;
  }
  return api.get(url);
};
// Quản lý người dùng - Phân quyền PUT
export const updatePermission = (
  roleName: string,
  resources: { resourceId?: string; scopeIds: string[]; roleName: string }[]
) => {
  return api.put(`/v1/sa/permission/${roleName}`, { resources });
};

//Quản lý người dùng - Nhóm người dùng
export const getUserGroup = (
  roleName: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/sa/role/find-users-in-role/${roleName}?${queryString}`);
};

// Quản lý người dùng - Menu
export const getMenu = () => {
  return api.get("/v1/sa/resource");
};

export const getMenuSearch = (id?: string) => {
  return api.get(`/v1/sa/resource/${id}`);
};

export const deleteMenu = (id?: string) => {
  return api.delete(`/v1/sa/resource/${id}`);
};

export const addMenu = (data: any) => {
  return api.post("/v1/sa/resource", data);
};

export const getListParentName = () => {
  return api.get("/v1/dropdown/parent-resources");
};

export const updateMenu = (
  // data: {
  //   resourceId: string;
  //   menu: string;
  //   screenName: string;
  //   function: string;
  //   attributes: { parent: [string] };
  //   scopes: { id: string; name: string }[];
  // }[]
  data: any
) => {
  return api.put("/v1/sa/resource", data);
};

// Login
export const login = (username: string, password: string) => {
  return api.post("/v1/auth/login", {
    username: username,
    password: password,
  });
};

// Logout
export const logout = (token: string, refreshToken: string) => {
  return api.post("/v1/auth/logout", {
    token: token,
    refreshToken: refreshToken,
  });
};

// Chọn phân hệ
export const getPermissionCategory = (moduleCode: string) => {
  return api.get(`/v1/sa/permission/module/${moduleCode}`);
};
