/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoRole } from "@/model/sa/role";
const limit = "limit=5000";
console.log(limit);

//Quản lý người dùng - Người dùng
export const getUser = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/sa/user?${queryString}`);
};

export const postUser = (data: any) => {
  return api.post("/v1/sa/user", data);
};

export const updateUserProfile = (id: string, data: any) => {
  return api.put(`/v1/sa/user/profile/${id}`, data);
};
export const updateUserPassword = (id: string, data: any) => {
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
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/sa/permission/${roleName}?${queryString}`);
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