const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET;

async function isLoggedIn(req, res, next) {
    const token = req.cookies?.auth_token;

    if (!token) {
        return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.userId = decoded.userId;
        req.userTipo = decoded.tipo;
        return next();
    } catch (err) {
        res.clearCookie('auth_token', { path: '/' });
        res.clearCookie('priority', { path: '/' });
        return res.redirect('/users/login');
    }
}

module.exports = isLoggedIn;