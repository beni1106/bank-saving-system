import API from "../api";

export const adminLogin = (data: { name: string; id: string }) => {
  return API.post("/auth/admin-login", data);
};

export const customerLogin = (data: { name: string; id: string }) => {
  return API.post("/auth/customer-login", data);
};