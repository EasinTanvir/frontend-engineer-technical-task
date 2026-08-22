import axios from "axios";
import { API_BASE_URL } from "../lib/api/config";

export async function loginWithPhone({ name, phone }) {
  const response = await axios.post(
    `${API_BASE_URL}/auth/login`,
    { name, phone },
    { headers: { "Content-Type": "application/json" } },
  );

  return response.data;
}
