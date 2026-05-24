const express = require('express');
const cors = require('cors');
require('dotenv/config');

const authRoutes = require('./routes/authRoutes');
const cargoRoutes = require('./routes/cargoRoutes');
const colaboradorRoutes = require('./routes/colaboradorRoutes');
const logRoutes = require('./routes/logRoutes');
const painelRoutes = require('./routes/painelRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'skillup-backend' });
});

app.use('/auth', authRoutes);
app.use('/cargos', cargoRoutes);
app.use('/colaboradores', colaboradorRoutes);
app.use('/logs', logRoutes);
app.use('/painel', painelRoutes);

app.use(errorHandler);

module.exports = app;
