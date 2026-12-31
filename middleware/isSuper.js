const User = require('../models/User');
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET;

async function isSupermarket(req, res, next) {
    try {
        const token = req.cookies?.auth_token;

        if (!token) {
            return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
        }

        const decoded = jwt.verify(token, SECRET_KEY);
        const user = await User.findById(decoded.userId).exec();

        if (decoded.tipo !== 'supermercado') {
            return res.status(403).render('error', { numError: 403, message: 'Erro: Acesso restrito a supermercados.' });
        }

        if (user.tipo == 'supermercado') {
            req.userId = decoded.userId;
            return next();
        }

        return res.status(403).render('error', { numError: 403, message: 'Erro: Acesso restrito a supermercados.' });
    } catch (err) {
        return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
    }
}

module.exports = isSupermarket;
