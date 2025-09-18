import axios from "axios";
import { baseURL } from "./api";
import Cookies from "universal-cookie";
 const cookie = new Cookies();
  const token = cookie.get("token");
export const Axios = axios.create({
    baseURL: baseURL,
    headers: {
        Accept: "*/*",
        Authorization: "Bearer " + token,
    }
})