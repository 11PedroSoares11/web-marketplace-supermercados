const express = require('express');
const router = express.Router();
const estafetaController = require('../controllers/estafetaController');
const isEstafeta = require('../middleware/isEstafeta');
const isLoggedIn = require('../middleware/isLogged');

//rota para menu estafeta
router.get('/menuEstafeta', isLoggedIn, isEstafeta, estafetaController.showMenu);
// Rota para mostrar encomendas disponíveis
router.get('/disponiveis', isLoggedIn, isEstafeta, estafetaController.showDisponiveis);
// Rota para mostrar encomendas ativas
router.get('/ativa', isLoggedIn, isEstafeta, estafetaController.showAtivas);
// Rota para aceitar encomenda
router.post('/aceitar/:id', isLoggedIn, isEstafeta, estafetaController.aceitarEncomenda);

// Rota para recusar encomenda
router.post('/recusar/:id', isLoggedIn, isEstafeta, estafetaController.recusarEncomenda);
// Rota para concluir entrega
router.post('/atualizar-estado/:id', isLoggedIn, isEstafeta, estafetaController.concluirEntrega);
// Rota para mostrar encomendas entregues
router.get('/entregues', isLoggedIn, isEstafeta, estafetaController.showEntregues);
// Rota para mostrar histórico
router.get('/historico', isLoggedIn, isEstafeta, estafetaController.showHistorico);
// Rota para mostrar ganhos
router.get('/ganhos', isLoggedIn, isEstafeta, estafetaController.showGanhos);

module.exports = router;