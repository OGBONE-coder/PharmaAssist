const { auth } = require('../firebase');

const verifyToken = async (req, res, next) => {
  const idToken = req.headers.authorization?.split('Bearer ')[1];
  if (!idToken) {
    return res.status(401).json({ error: 'Non autorisé (token manquant)' });
  }
  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: 'Token invalide' });
  }
};

const requireRole = (roles) => (req, res, next) => {
  const userRole = req.user.role;
  if (!roles.includes(userRole)) {
    return res.status(403).json({ error: 'Accès interdit (rôle insuffisant)' });
  }
  next();
};

module.exports = { verifyToken, requireRole };