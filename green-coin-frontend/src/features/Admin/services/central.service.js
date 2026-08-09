import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
});

export async function getOverallStats() {
    const res = await api.get("/central/stats");
    return res.data;
}

export async function getAllPanchayats() {
    const res = await api.get("/central/panchayats");
    return res.data;
}

export async function createPanchayat(data) {
    const res = await api.post("/central/panchayats", data);
    return res.data;
}

export async function getPanchayatDetails(id) {
    const res = await api.get(`/central/panchayats/${id}`);
    return res.data;
}

export async function getAllDustbins() {
    const res = await api.get("/central/dustbins");
    return res.data;
}

export async function updatePanchayatStatus(id, status) {
    const res = await api.patch(`/central/panchayats/${id}/status`, { status });
    return res.data;
}
