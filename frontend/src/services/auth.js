import axios from "axios";
import Cookies from "js-cookie";

const API = "http://localhost:4000";

export async function login(email, password) {
  const res = await axios.post(`${API}/auth/login`, { email, password });
  Cookies.set("token", res.data.token);
  Cookies.set("user", JSON.stringify(res.data.user));
  return res.data;
}

export async function registerUser(payload) {
  const res = await axios.post(`${API}/auth/register`, payload);
  Cookies.set("token", res.data.token);
  Cookies.set("user", JSON.stringify(res.data.user));
  return res.data;
}

export function logout() {
  Cookies.remove("token");
  Cookies.remove("user");
}

export function getToken() {
  return Cookies.get("token");
}

export function getUser() {
  const data = Cookies.get("user");
  return data ? JSON.parse(data) : null;
}
