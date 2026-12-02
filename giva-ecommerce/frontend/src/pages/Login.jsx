import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'
import api from '../services/api.js'

export default function Login() {
  const [mode,setMode]=useState('phone')
  const [phone,setPhone]=useState('9560489607')
  const [password,setPassword]=useState('')
  const [otp,setOtp]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const { setUser } = useShop()
  const navigate=useNavigate()

  const login=async(event)=>{
    event?.preventDefault()
    if (!/^\d{10}$/.test(phone)) { setMessage('Enter a valid 10-digit phone number'); return }
    if (!password) { setMessage('Enter your password'); return }
    setBusy(true); setMessage('')
    try {
      const r=await api.post('/auth/login',{phone,password})
      localStorage.setItem('giva_access',r.data.accessToken)
      localStorage.setItem('giva_refresh',r.data.refreshToken)
      localStorage.setItem('giva_user',JSON.stringify(r.data.user))
      setUser(r.data.user)
      navigate('/profile')
    } catch(e) {
      if (e.response?.status === 401) setMessage('Invalid phone number or password')
      else if (e.response?.status === 403) setMessage('Please verify the account before login')
      else setMessage(e.response?.data?.error || 'Login unavailable. Start the backend server and run npm run seed.')
    } finally { setBusy(false) }
  }

  const demoLogin=async()=>{
    setPassword('Reference@123')
    setPhone('9560489607')
    setBusy(true); setMessage('Signing in...')
    try {
      const r=await api.post('/auth/login',{phone:'9560489607',password:'Reference@123'})
      localStorage.setItem('giva_access',r.data.accessToken)
      localStorage.setItem('giva_refresh',r.data.refreshToken)
      localStorage.setItem('giva_user',JSON.stringify(r.data.user))
      setUser(r.data.user)
      navigate('/profile')
    } catch(e) {
      setMessage(e.response?.data?.error || 'Demo login unavailable. Run backend migration and seed.')
    } finally { setBusy(false) }
  }

  const requestOtp=async()=>{
    if (!/^\d{10}$/.test(phone)) { setMessage('Enter a valid 10-digit phone number'); return }
    try{ const r=await api.post('/auth/request-otp',{phone}); setMessage(r.data.demoOtp?`Demo OTP: ${r.data.demoOtp}`:'OTP sent') }catch(e){setMessage(e.response?.data?.error||'Could not send OTP')}
  }

  const verifyOtp=async()=>{
    try{ const r=await api.post('/auth/verify-otp',{phone,otp}); localStorage.setItem('giva_access',r.data.accessToken); localStorage.setItem('giva_refresh',r.data.refreshToken); localStorage.setItem('giva_user',JSON.stringify(r.data.user)); setUser(r.data.user); navigate('/profile') }catch(e){setMessage(e.response?.data?.error||'Invalid OTP')}
  }

  return <section className="auth-page"><div className="auth-card">
    <h1>Welcome to GIVA</h1><p>Login to your jewellery account</p>
    <div className="auth-tabs"><button type="button" className={mode==='phone'?'active':''} onClick={()=>setMode('phone')}>Phone + Password</button><button type="button" className={mode==='otp'?'active':''} onClick={()=>setMode('otp')}>OTP Login</button></div>
    {mode==='phone'?<form onSubmit={login}>
      <input name="phone" inputMode="numeric" maxLength="10" placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,''))} />
      <input name="password" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="primary" type="submit" disabled={busy}>{busy?'Please wait...':'Login'}</button>
    </form>:<div>
      <input name="phone" inputMode="numeric" maxLength="10" placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,''))} />
      <button className="secondary" type="button" onClick={requestOtp}>Request OTP</button>
      <input name="otp" inputMode="numeric" maxLength="6" placeholder="6-digit OTP" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} />
      <button className="primary" type="button" onClick={verifyOtp}>Verify OTP</button>
    </div>}
    <button type="button" className="demo-login" onClick={demoLogin} disabled={busy}>Use demo login</button>
    <p className="auth-message" role="status">{message}</p>
  </div></section>
}
