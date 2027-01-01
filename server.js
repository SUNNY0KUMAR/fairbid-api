const express =require('express');
const cors = require('cors');
require('dotenv').config();

const pool =require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.get('/health',async (req,res)=>{
try{
const[rows]=await pool.query('SELECT 1 AS db_connected');
	res.status(200).json({
		status:'OK',
		message: 'fairBid API is running and connected to MySQL',
		dbCheck: rows[0]
	});
} catch (error) {
	console.error('DATABASE connection failed:',error.message);
	res.status(500).json({
		status: 'ERROR',
		message:'Database connection failed',
		error:error.message	
	});
	}
});
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim() === '') {
  console.error('FATAL: JWT_SECRET is missing in .env');
  process.exit(1);
}
const secret = process.env.JWT_SECRET;
if (!secret) {
  return res.status(500).json({ error: 'Server auth configuration error' });
}
const PORT=process.env.PORT || 5000;
app.listen(PORT,()=>{
	console.log(`Server running on http://localhost:${PORT}`);
});