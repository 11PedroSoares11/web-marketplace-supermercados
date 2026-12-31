const express = require('express');
const router = express.Router();

const encomendaController = require('../controllers/encomendaController');
const isLoggedIn = require('../middleware/isLogged');
const isSupermarket = require('../middleware/isSuper');

// Ver todas as encomendas do supermercado
router.get('/supermercado', isLoggedIn, isSupermarket, encomendaController.listarEncomendasSuper);

// Ver detalhe de uma encomenda
router.get('/supermercado/:id', isLoggedIn, isSupermarket, encomendaController.detalheEncomendaSuper);

// Aceitar encomenda
router.post('/supermercado/:id/aceitar', isLoggedIn, isSupermarket, encomendaController.aceitarEncomenda);

// Atualizar estado da encomenda
router.post('/supermercado/:id/estado', isLoggedIn, isSupermarket, encomendaController.atualizarEstadoEncomenda);

module.exports = router;