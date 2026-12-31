const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET;

function isEstafeta(req, res, next) {
    const token = req.cookies?.auth_token;

    if (!token) {
        return res.redirect('/users/login?error=Sessão expirada. Faça login novamente.');
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        if (decoded.tipo !== 'estafeta') {
            return res.status(403).render('error', { numError: 403, message: 'Erro: Acesso restrito a estafetas.' });
        }
        req.userId = decoded.userId;
        req.userName = decoded.nome;

        next();
    } catch (err) {
        return res.redirect('/users/login?error=Acesso inválido.');
    }
}

module.exports = isEstafeta;