require('dotenv').config();
const express = require('express');
const { sequelize } = require('./config/database');
const models = require('./models'); // Pour la synchronisation


// Import des routes
const authRoutes = require('./routes/authRoutes');
const pharmacieRoutes = require('./routes/pharmacieRoutes');
const medicamentRoutes = require('./routes/medicamentRoutes');
const stockRoutes = require('./routes/stockRoutes');
const chatRoutes = require('./routes/chatRoutes');
// const avisRoutes = require('./routes/avisRoutes'); // à ajouter plus tard

const app = express();
app.use(express.json());

const cors = require('cors');
app.use(cors());

// server.js (ajout après les autres routes)
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Routes publiques et protégées
app.get('/', (req, res) => res.send('Backend PharmaAssist OK'));

app.use('/api/auth', authRoutes);
app.use('/api/pharmacies', pharmacieRoutes);
app.use('/api/medicaments', medicamentRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/chat', chatRoutes);

// Route publique de test
app.get('/api/public/test', (req, res) => {
  res.json({ message: 'API accessible sans token' });
});

// Synchronisation de la base au démarrage
sequelize.sync({ alter: true })
  .then(() => console.log('✅ Base synchronisée'))
  .catch(err => console.error('❌ Erreur synchro :', err));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});