const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const isLoggedIn = require('../middleware/isLogged');
const isSupermarket = require('../middleware/isSuper');

// --- ROTAS GET
router.get('/registo', authController.showEscolhaRegisto);
router.get('/registoEstafeta', authController.showRegistoEstafeta);
router.get('/registoSuper', authController.showRegistoSuper);
router.get('/login', authController.showLogin);

// Menu do supermercado
router.get('/menuSuper', isLoggedIn, isSupermarket, (req, res) => {
    return res.render('Menus/Super/menuSuper', {
        userName: res.locals.userName || 'Supermercado'
    });
});

// Placeholder para estafeta, para o login não ficar sem rota
router.get('/menuEstafeta', isLoggedIn, (req, res) => {
    return res.send('Área do estafeta em construção');
});

// rota para logout
router.get('/logout', authController.logout);

// rotas post para registo e login
router.post('/registoEstafeta', authController.registarEstafeta);
router.post('/registoSuper', authController.registarSuper);
router.post('/login', authController.login);

module.exports = router;