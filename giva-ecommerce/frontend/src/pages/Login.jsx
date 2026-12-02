import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'
import api from '../services/api.js'

export default function Login() {
  const [mode,setMode]=useState('phone')
  const [phone,setPhone]=useState('9560489607')
  const [password,setPassword]=useState('Reference@123')
  const [otp,setOtp]=useState('')
  const [message,setMessage]=useState('')
  const { setUser } = useShop()
  const navigate=useNavigate()
  const login=async()=>{
    try { const r=await api.post('/auth/login',{phone,password}); localStorage.setItem('giva_access',r.data.accessToken); localStorage.setItem('giva_refresh',r.data.refreshToken); localStorage.setItem('giva_user',JSON.stringify(r.data.user)); setUser(r.data.user); navigate('/profile') } catch(e){ setMessage(e.response?.data?.error||'Login unavailable') }
  }
  const requestOtp=async()=>{ try{ const r=await api.post('/auth/request-otp',{phone}); setMessage(r.data.demoOtp?`Demo OTP: ${r.data.demoOtp}`:'OTP sent') }catch(e){setMessage(e.response?.data?.error||'Could not send OTP')} }
  const verifyOtp=async()=>{ try{ const r=await api.post('/auth/verify-otp',{phone,otp}); localStorage.setItem('giva_access',r.data.accessToken); localStorage.setItem('giva_refresh',r.data.refreshToken); localStorage.setItem('giva_user',JSON.stringify(r.data.user)); setUser(r.data.user); navigate('/profile') }catch(e){setMessage(e.response?.data?.error||'Invalid OTP')} }
  return <section className="auth-page"><div className="auth-card"><h1>Welcome to GIVA</h1><p>Portfolio login</p><div className="auth-tabs"><button className={mode==='phone'?'active':''} onClick={()=>setMode('phone')}>Phone + Password</button><button className={mode==='otp'?'active':''} onClick={()=>setMode('otp')}>OTP Login</button></div>{mode==='phone'?<><input placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} /><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /><button className="primary" onClick={login}>Login</button></>:<><input placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} /><button className="secondary" onClick={requestOtp}>Request OTP</button><input placeholder="6-digit OTP" value={otp} onChange={e=>setOtp(e.target.value)} /><button className="primary" onClick={verifyOtp}>Verify OTP</button></>}<p className="auth-message">{message}</p></div></section>
}
