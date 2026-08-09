import axios from 'axios';
const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL}/auth`,
    withCredentials: true,
})
export async function login(identifier, password){
    const res = await api.post('/login',{
        identifier,
        password,
    })
    return res.data;
}

export async function register(name,email,password,rollNo,role,panchayat){
    const res = await api.post('/register',{
        name,
        email,
        password,
        rollNo,
        role,
        panchayat
    })
    return res.data;
}

export async function getPublicPanchayats() {
    const res = await api.get('/panchayats');
    return res.data;
}
export async function logout(){
    const res = await api.post('/logout');
    return res.data;
}
export async function getMe(){
    const res = await api.get('/getMe');
    return res.data;
}

export async function registerPanchayatPublic(name, region, contactEmail, location) {
    const res = await api.post('/panchayats/register', { name, region, contactEmail, location });
    return res.data;
}