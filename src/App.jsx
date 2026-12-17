import {useState, useEffect} from 'react';
import './App.css';




const labels={
  fullname:'Fullname',
  email: 'Email',
  mobile:'Mobile',
  password: 'Password',
  confirmPassword: 'ConfrimPassword',
  loginid: 'Loginid',
  loginPassword:'LoginPassword',
  forgotid:'Forgotid',
  newPassword: 'NewPassword'
}

const EyeOpen = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" fill="#333" stroke="none" />
  </svg>
);

const EyeClosed = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" fill="#333" stroke="none" />
    <line x1="2" y1="2" x2="22" y2="22" stroke="#333" strokeWidth="2.5" />
  </svg>
);
function App() {
  const[page, setPage] = useState('login');
  const[fullname, setFullname] = useState('');
  const[email, setEmail] = useState('');
  const[mobile, setMobile] = useState('');
  const[password, setPassword] = useState('');
  const[confirmPassword, setConfirmPassword] = useState('');
  const[loginid, setLoginid] = useState('');
  const[loginPassword, setLoginPassword] = useState('');
  const [forgotid, setForgotid] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [showpassword, setShowPassword] = useState(false);
  const[showconfirmPassword, setShowConfirmPassword] = useState(false);
  const[eyeBlink, SetEyeBlink] =useState('');
  const [savedUsers, setSavedUsers] = useState(null);
  const [activeField, setActiveField] = useState('');
  const [err, setErr] = useState('');
  const [trySubmit, setTrySubmit] = useState(false);

 useEffect(() => {
    const vals = {
      fullname,
      email,
      mobile,
      password,
      confirmPassword,
      loginid,
      loginPassword,
      forgotid,
      newPassword,
    };

    if (!activeField) {
      setErr('');
      return;
    }

   if (activeField === 'email') {
  setErr(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email' : '');
  return;
}
    if (activeField === 'mobile') {
      setErr(!/^\d{10}$/.test(mobile.trim()) ? 'Mobile number must be 10 digits' : '');
      return;
    }

    if (['password', 'confirmPassword', 'loginPassword', 'newPassword'].includes(activeField)) {
      setErr(vals[activeField].length < 5 ? `${labels[activeField]} must be include any special character` : '');
      return;
    }

    setErr(vals[activeField].trim().length < 5 ? `${labels[activeField]} must be at least 5 characters` : '');
  }, [
    activeField,
    fullname,
    email,
    mobile,
    password,
    confirmPassword,
    loginid,
    loginPassword,
    forgotid,
    newPassword,
  ]);
   const getFieldErr = (field) => {
    if (field === 'fullname') {
  if (/[0-9]/.test(fullname)) return 'Fullname must contain only letters';
  if (fullname.trim().length < 5) return 'Fullname must be at least 5 characters';
  return '';
}
  if (field === 'email') return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email' : '';
  if (field === 'mobile') return !/^\d{10}$/.test(mobile.trim()) ? 'Mobile number must be 10 digits' : '';
  if (['password', 'confirmPassword', 'loginPassword', 'newPassword'].includes(field)) {
    const v = field === 'password' ? password : field === 'confirmPassword' ? confirmPassword : field === 'loginPassword' ? loginPassword : newPassword;
    return v.length < 5 ? `${labels[field]} must be include any special character` : '';
  }
  if (field === 'confirmPassword' && password !== confirmPassword) return 'Passwords do not match ❌';
  const v2 = field === 'fullname' ? fullname : field === 'loginid' ? loginid : field === 'forgotid' ? forgotid : '';
  return v2.trim().length < 2 ? `${labels[field]} must be atleast 2 charcter` : '';
};
  async function handleAdd() {
  setTrySubmit(true);

  if (/[0-9]/.test(fullname)) {
    setMessage('Fullname must contain only letters');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setMessage('Enter a valid email ❌');
    return;
  }
  if (!fullname || !email || !password || !confirmPassword) {
    setMessage('Please fill all the fields!');
    return;
  }
  if (password !== confirmPassword) {
    setMessage('Password and Confirm Password do not match ❌');
    setPassword('');
    setConfirmPassword('');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullname,
        email,
        mobile,
        password,
        loginid: email,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      setMessage(data.message || 'Failed to create account ❌');
      return;
    }

    setTrySubmit(false);
    setMessage(data.message || 'Account created successfully ✅');
    setPage('login');
    setPassword('');
    setConfirmPassword('');
  } catch (err) {
    console.error('Network error:', err);
    setMessage('Cannot connect to backend server ❌');
  }
}
  
  async function handleLogin() {
  if (!loginid.trim() || !loginPassword) {
    setMessage('Please enter login id and password ❌');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginid: loginid.trim(),
        loginPassword,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      setMessage(data.message || 'Invalid username or password ❌');
      setLoginPassword('');
      return;
    }

    const name = data.fullname || loginid.trim();
    setMessage(`Welcome ${name}! Login Successful 🎉`);
    setLoginid('');
    setLoginPassword('');
  } catch (err) {
    console.error('Login error:', err);
    setMessage('Cannot connect to backend server ❌');
  }
}
  async function handleforgot() {
  if (!forgotid.trim() || !newPassword) {
    setMessage('Please fill all the fields');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        forgotid: forgotid.trim(),
        newPassword,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      setMessage(data.message || 'User Not Found ❌');
      return;
    }

    setMessage(data.message || 'Password Changed Successfully ✅');
    setPage('login');
    setForgotid('');
    setNewPassword('');
  } catch (err) {
    console.error('Forgot password error:', err);
    setMessage('Cannot connect to backend server ❌');
  }

  }
  const handleClear = () => {
  setFullname('');
  setEmail('');
  setMobile('');
  setPassword('');
  setConfirmPassword('');
  setLoginid('');
  setLoginPassword('');
  setForgotid('');
  setNewPassword('');
  setMessage('');
  setActiveField('');
};
const getBoxErr = (field) =>
    activeField === field && err
      ? { border: '1.5px solid #e53935', backgroundColor: 'rgba(229, 57, 53, 0.22)', color: '#8e0000' }
      : {};

  const errTextStyle = {
    color: '#f00707',
    fontSize: '12px',
    fontWeight: 'bold',
    margin: '2px 0 6px 0',
  };
   const boxstyle={background:"linear-gradient(180deg, #70c8da, #308888, #2e1e7aa1)", minHeight:"100vh",display:"flex", flexDirection:"column", alignItems:"center",justifyContent:"center", color:"white", fontFamily:"Arial" };
   const cardstyle={background: "rgba(255, 255, 255, 0.25)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "20px", padding: "25px", width: "360px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0px 20px 50px rgba(0,0,0,0.6)", position:"relative", textalign:"center"};
   const inputstyle={width:"300px", padding:"15px", borderRadius:"12px", border:"none", margin:"8px", fontSize:"15px",outline:"none", background:"rgba(255,255,255,0.15)", color:"black"};
   const btnstyle={width: "330px", padding: "15px", borderRadius: "12px", border: "none", background: "#4fc3f7", color: "#0a0a5c", fontWeight: "bold", fontSize: "15px", letterSpacing: "1px", cursor: "pointer", marginTop: "10px" };
   const linkstyle={display:"flex", justifyContent:"space-between", width:"330px", fontSize:"14px", marginTop:"15px", cursor:"pointer",color: "#b3e5fc" };
   const inputDarkStyle = { width: "300px", padding: "15px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.2)", margin: "8px", fontSize: "15px", outline: "none", background: "rgba(255,255,255,0.15)", color: "black", boxSizing: "border-box", color:"white" };
   const passWrapStyle = { position: "relative", width: "300px", margin: "8px" };
   const eyeStyle = { position: "absolute", right: "15px", top: "24px", transform: "translateY(-50%)", cursor: "pointer" };
   const clrStyle = { width: "330px", padding: "15px", borderRadius: "12px", border: "none",background: "#4fc3f7", color: "#0a0a5c",  fontWeight: "bold", fontSize: "15px", letterSpacing: "1px", cursor: "pointer", marginTop: "10px" };
   const backArrowStyle={ position:"absolute",top:"10px", left:"18px", fontSize:"26px", fontWeight:"bold", cursor:"pointer", color:"#333", textAlign:"left"};
   return(
   <div style={boxstyle}>
    {page==="login"&& (
      <>
      <h1>Sign in</h1>
      <div style={cardstyle}>
      <input style={inputstyle} value={loginid} onFocus={()=> setActiveField('loginid')} onChange={(e) => setLoginid(e.target.value)} placeholder="Username, email or mobile number" />
      {activeField === 'loginid' && err && <p style={errTextStyle}>{err}</p>}
       <div style={{ ...passWrapStyle, width: "330px" }}>
      <input style={{ ...inputstyle, margin: "0px", width: "100%", boxSizing: "border-box", border: "none", outline: "none" }} type={showpassword ? "text" : "password"} value={loginPassword} onFocus={() => setActiveField('loginPassword')} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Password" />
       <span style={eyeStyle} onClick={() => setShowPassword(!showpassword)}>
        {showpassword ? <EyeOpen /> : <EyeClosed />}
      </span>
      {activeField === 'loginPassword' && err && <p style={errTextStyle}>{err}</p>}
     </div>
       

            <button style={btnstyle} onClick={handleLogin}>LOG IN</button>
            <button className="clrBtn" onClick={handleClear}>Clear</button>
            <div style={linkstyle}>
              <span onClick={() => setPage("forgot")}>Forgot password?</span>
              <span onClick={() => setPage("signup")}>Create account</span>
            </div>
        </div>
        </>
      )}

      {page ==="signup"&&(
        <>
         <h1>Create Account</h1>
         <div style={cardstyle}>
      <span style={backArrowStyle} onClick={() => setPage("login")}>←</span>
        
    <input style={{...inputDarkStyle,...getBoxErr('fullname')}} value={fullname}onFocus={()=>setActiveField('fullname')} onChange={(e)=> setFullname(e.target.value)} placeholder="Full name"/>
     {(activeField === 'fullname' || trySubmit) && getFieldErr('fullname')&& <p style={errTextStyle}>{getFieldErr('fullname')}</p>}
    <input style={{...inputDarkStyle,...getBoxErr('email')}} value={email} onFocus={() =>setActiveField('email')}onChange={(e)=> setEmail(e.target.value)} placeholder="Email"/>
     {(activeField === 'email' || trySubmit)&& getFieldErr('email') && <p style={errTextStyle}>{getFieldErr('email')}</p>}
    <input style={{...inputDarkStyle,...getBoxErr('mobile')}} value={mobile} onFocus={()=>setActiveField('mobile')} onChange={(e)=> setMobile(e.target.value)} placeholder="Mobile number"/>
       {(activeField === 'mobile' || trySubmit)&& getFieldErr('mobile') && <p style={errTextStyle}>{getFieldErr('mobile')}</p>}
    <div style={passWrapStyle}>
  <input style={{...inputDarkStyle,...getBoxErr('password'),margin:"0px", width: "100%", boxSizing: "border-box" }} type={showpassword ? "text" : "password"} value={password}onFocus={()=>setActiveField('password')} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
  <span className={eyeBlink === 'password' ? 'eye-blink' : ''} style={{ ...eyeStyle, display: 'flex', alignItems: 'center' }} onClick={() => { setShowPassword(!showpassword); setEyeBlink('password'); setTimeout(() => setEyeBlink(''), 400); }}>
  {showpassword ? <EyeOpen /> : <EyeClosed />}
</span>
    {(activeField === 'password'|| trySubmit) &&getFieldErr('password') && <p style={errTextStyle}>{getFieldErr('password')}</p>}
</div>

    <div style={passWrapStyle}>
  <input style={{ ...inputDarkStyle,...getBoxErr('confirmPassword'), margin: "0px", width: "100%", boxSizing: "border-box" }} type={showpassword ? "text" : "password"} value={confirmPassword} onFocus={()=>setActiveField('confirmPassword')} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" />
  <span className={eyeBlink === 'confirm' ? 'eye-blink' : ''} style={{ ...eyeStyle, display: 'flex', alignItems: 'center' }} onClick={() => {setShowConfirmPassword(!showconfirmPassword); setEyeBlink('confirm'); setTimeout(() => setEyeBlink(''), 400); }}>
  {showconfirmPassword ? <EyeOpen /> : <EyeClosed />}
</span>
  {(activeField === 'confirmPassword'|| trySubmit)&& getFieldErr('confirmPassword') && <p style={errTextStyle}>{getFieldErr('confirmPassword')}</p>}
</div>

    <button style={btnstyle} onClick={handleAdd}>ADD</button>
    <button className="clrBtn" onClick={handleClear}>Clear</button>
    <div style={linkstyle}>
      <span></span>
      <p onClick={() => setPage("login")}>Already have an Account? Sign In</p>
    </div>
  </div>
  </> 
)}
   {page === "forgot"&&(
    <>
    <h1>Forget Password</h1>
    <div style={cardstyle}>
      <span style={backArrowStyle} onClick={() => setPage("login")}>←</span>
      <input style={inputstyle} value={forgotid}onFocus={()=>setActiveField('forgotid')} onChange={(e) => setForgotid(e.target.value)} placeholder="Username, email or mobile number" />
      {activeField === 'forgotid' && err && <p style={errTextStyle}>{err}</p>}
      <div style={{ ...passWrapStyle, width: "330px" }}>
  <input style={{ ...inputstyle, margin: "0px", width: "100%", boxSizing: "border-box", border: "none", outline: "none" }} type={showpassword ? "text" : "password"} value={newPassword} onFocus={() => setActiveField('newPassword')} onChange={(e) => setNewPassword(e.target.value)} placeholder="Password" />
  <span style={eyeStyle} onClick={() => setShowPassword(!showpassword)}>
    {showpassword ? <EyeOpen /> : <EyeClosed />}
  </span>
</div>
{activeField === 'newPassword' && err && <p style={errTextStyle}>{err}</p>}
      
      <button style={btnstyle} onClick={handleforgot}>Reset Password</button>
      <button className="clrBtn" onClick={handleClear}>Clear</button>
      <div style={linkstyle}>
        <span></span>
        <span onClick={()=>setPage("login")}>Back to Sign In </span>
      </div>
    </div>
    </>
   )}
   <p>{message}</p>
  </div>
   );
  
}

export default App;