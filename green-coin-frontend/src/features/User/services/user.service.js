import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
})

export async function getWalletBalance() {
    try {
        const res = await api.get("/user/balance");
        return res.data;
    } catch (err) {
        console.warn("Failed to get wallet balance, using fallback:", err.message);
        return { balance: "0.00", symbol: "GC" };
    }
}

export async function getProductsById(id){
    const res = await api.get(`/products/${id}`);
    return res.data;
}

export async function getMyweeklyAnalytics(){
    try {
        const res = await api.get("/analytics/weekly/my");
        return res.data;
    } catch (err) {
        console.warn("Failed to get weekly analytics, using fallback:", err.message);
        return { data: [] };
    }
}

export async function getMyOrders(){
    const res = await api.get("/user/orders");
    return res.data;
}

export async function getMyTransactions(){
    const res = await api.get("/user/transactions");
    return res.data;
}