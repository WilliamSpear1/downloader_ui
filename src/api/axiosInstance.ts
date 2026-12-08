import axios from "axios";

/**
 * Shared API client configured from Vite's build-time VITE_API_URL setting.
 */
const server = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

export default server;