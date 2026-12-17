import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();
const app= express();
app.use(cors());
app.use(express.json());
 
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '2015',
    database: 'myapp_db'});
db.connect((err)=>{
    if(err) console.log('DB Error', err);
    else console.log('Mysql Connected!');
});

app.post('/signup', async (req, res) => {
  const { fullname, email, mobile, password, loginid } = req.body;
  const userLoginId = (loginid && loginid.trim()) || email || fullname;

  if (!fullname || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please fill all required fields' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    db.query(
      'INSERT INTO users (fullname, email, mobile, password, loginid) VALUES (?, ?, ?, ?, ?)',
      [fullname, email, mobile, hashed, userLoginId],
      (err) => {
        if (err) {
          console.error('Insert error:', err);
          return res.status(500).json({ success: false, message: err.code === 'ER_DUP_ENTRY' ? 'Already exists!' : 'Database insert failed' });
        }
        res.json({ success: true, message: 'Account created successfully ✅' });
      }
    );
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/login', (req, res) => {
  const { loginid, loginPassword } = req.body;

  if (!loginid || !loginPassword) {
    return res.status(400).json({ success: false, message: 'Login ID and password required!' });
  }

  db.query(
    'SELECT * FROM users WHERE loginid = ? OR email = ? OR mobile = ?',
    [loginid, loginid, loginid],
    async (err, result) => {
      if (err) {
        console.error('Login query error:', err);
        return res.status(500).json({ success: false, message: 'Database error!' });
      }
      if (!result || result.length === 0) {
        return res.json({ success: false, message: 'User not Found!' });
      }

      const match = await bcrypt.compare(loginPassword, result[0].password);
      if (match) {
        res.json({ success: true, fullname: result[0].fullname });
      } else {
        res.json({ success: false, message: 'Wrong Password!' });
      }
    }
  );
});

app.post('/forgot', async (req, res) => {
  const { forgotid, newPassword } = req.body;

  if (!forgotid || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please fill all the fields' });
  }

  try {
    const hashed = await bcrypt.hash(newPassword, 10);
    db.query(
      'UPDATE users SET password = ? WHERE loginid = ? OR email = ? OR mobile = ?',
      [hashed, forgotid, forgotid, forgotid],
      (err, result) => {
        if (err) {
          console.error('Forgot password query error:', err);
          return res.status(500).json({ success: false, message: 'Database error!' });
        }
        if (result.affectedRows === 0) {
          return res.json({ success: false, message: 'User Not Found ❌' });
        }
        res.json({ success: true, message: 'Password Changed Successfully ✅' });
      }
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
app.listen(5000,()=> console.log('server running on 5000'));