const User = require('../models/User');
const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET;

async function isAdmin(req, res, next) {
    try {
        const token = req.cookies?.auth_token;

        if (!token) {
            return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
        }

        const decoded = jwt.verify(token, SECRET_KEY);

        if (decoded.tipo !== 'admin') {
            return res.status(403).render('error', { numError: 403, message: 'Erro: Acesso restrito a administradores.' });
        }

        const user = await User.findById(decoded.userId).exec();
        if (user && user.tipo === 'admin') {
            req.userId = decoded.userId;
            return next();
        }

        return res.status(403).render('error', { numError: 403, message: 'Erro: Acesso restrito a administradores.' });
    } catch (err) {
        return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
    }
}

module.exports = isAdmin;