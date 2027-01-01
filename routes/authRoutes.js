const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, 'user']
    );

    return res.status(201).json({
      message: 'User registered',
      userId: result.insertId,
      role: 'user'
    });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});



router.post('/login', async (req, res)=>{
    try{
        const {email, password}=req.body;

        if(!email || !password){
            return res.status(400).json({ error:'email and password are required'});
        }

        const normalizedEmail = email.trim().toLowerCase();
        const [rows]=await db.query(
            'Select id, name, email, password_hash, role, strikes FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (rows.length === 0){
            return res.status(401).json({error: 'Invaild credentials'});
        }

        const user = rows[0];
        const matches = await bcrypt.compare(password, user.password_hash);
        if(!matches) {
            return res.status(401).json({error:'Invalid credentials'});
        }

        const token =jwt.sign(
            { userId: user.id,role: user.role },
            process.env.JWT_SECRET,
            {expiresIn:'7d'}
        );

        return res.json({
            message: 'login successful',
            token,
            user:{
                id: user.id,
                name:  user.name,
                role:user.role,
                strikes: user.strikes
            }
        });
    } catch (err){
        console.error(err);
        return res.status(500).json({ error: 'Server error'});
    }
});

module.exports = router;