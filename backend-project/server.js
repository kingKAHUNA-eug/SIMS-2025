require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');

const connectDB = require('./config/db');
const User = require('./models/User');

const authRoutes = require('./routes/auth.routes');
const sparePartRoutes = require('./routes/sparePart.routes');
const stockInRoutes = require('./routes/stockIn.routes');
const stockOutRoutes = require('./routes/stockOut.routes');
const reportsRoutes = require('./routes/reports.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: 'sessions',
    }),
    cookie: {
      secure: false, // set to true in production with HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    },
  })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/spareparts', sparePartRoutes);
app.use('/api/stockin', stockInRoutes);
app.use('/api/stockout', stockOutRoutes);
app.use('/api/reports', reportsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SIMS API is running.' });
});

// Auto-seed admin user on startup
const autoSeedAdmin = async () => {
  try {
    const existing = await User.findOne({ Username: 'admin' });
    if (!existing) {
      const hashedPassword = await bcrypt.hash('Admin@1234', 10);
      await User.create({ Username: 'admin', Password: hashedPassword, Role: 'manager' });
      console.log('Default admin user created: admin / Admin@1234');
    }
  } catch (err) {
    console.error('Auto-seed error:', err.message);
  }
};

app.listen(PORT, async () => {
  console.log(`SIMS Backend running on http://localhost:${PORT}`);
  await autoSeedAdmin();
});
