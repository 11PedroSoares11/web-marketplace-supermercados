const express = require('express');
const router = express.Router();

const supermarketController = require('../controllers/supermarketController');
const isLoggedIn = require('../middleware/isLogged');
const isSupermarket = require('../middleware/isSuper');

router.get('/gerir', isLoggedIn, isSupermarket, supermarketController.showGerirLoja);
router.post('/gerir', isLoggedIn, isSupermarket, supermarketController.atualizarLoja);
router.get('/estatisticas', isLoggedIn, isSupermarket, supermarketController.getEstatisticas);

module.exports = router;