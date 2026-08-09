import { useContext } from "react";
import { Authcontext } from "../Context/Authcontext";
import { login, logout, register } from "../services/auth.service";

function useAuth(){
    const { user, setUser ,loading, setLoading } = useContext(Authcontext);
    async function handleLogin(identifier, password){
        setLoading(true);
        try{
            const res = await login(identifier, password);
            setUser(res.user);
            return res.user;
        }catch(err){
            setUser(null);
            console.log(err);
            return null;
        }finally{
            setLoading(false);
        }
    }
    async function handleRegister(name,email,password,rollNo,role,panchayat){
        setLoading(true);
        try{
            const res = await register(name,email,password,rollNo,role,panchayat);
            setUser(res.user);
            return res.user;
        }catch(err){
            setUser(null);
            console.log(err);
            return null;
        }finally{
            setLoading(false);
        }
    }
    async function handleLogout(){
        setLoading(true);
        try{
            await logout();
            setUser(null);
        }catch(err){
            console.log(err);
        }finally{
            setLoading(false);
        }
    }
    return { user, loading , handleLogin , handleRegister , handleLogout };
}

export default useAuth;