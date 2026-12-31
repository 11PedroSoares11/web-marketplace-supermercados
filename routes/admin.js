const express = require('express');
const router = express.Router();
const Supermarket = require('../models/Supermarket');
const User = require('../models/User');
const adminController = require('../controllers/adminController');
const isAdmin = require('../middleware/isAdmin');
const isLoggedIn = require('../middleware/isLogged');

// Rota para mostrar o dashboard principal do admin
// Apenas acessível se estiver autenticado e for administrador
router.get('/menuAdmin', isLoggedIn, isAdmin, adminController.showDashboard);

// Rota que lista todos os utilizadores pendentes (não validados)
// Inclui supermercados, estafetas e admins
router.get('/validacoes', isLoggedIn, isAdmin, adminController.showValidacoes);

// Rota que mostra todos os utilizadores já aprovados
// Usada para gestão e pesquisa
router.get('/utilizadores', isLoggedIn, isAdmin, adminController.showUtilizadores);

// Rota para aprovar um utilizador pelo ID
// Altera o campo "validado" para true
router.post('/aprovar/:id', isLoggedIn, isAdmin, adminController.aprovarUtilizador);

// Rota para rejeitar um utilizador pelo ID
// Remove o utilizador da base de dados
router.post('/rejeitar/:id', isLoggedIn, isAdmin, adminController.rejeitarUtilizador);

// Rota que mostra estatísticas gerais do sistema
router.get('/estatisticas', isLoggedIn, isAdmin, adminController.showEstatisticas);

// Rota para mostrar a página de gestão de categorias
router.get('/categorias', isLoggedIn, isAdmin, adminController.showCategorias);

// Rota para criar uma nova categoria
router.post('/categorias', isLoggedIn, isAdmin, adminController.createCategoria);

// Rota para apagar uma categoria pelo ID
router.post('/categorias/delete/:id', isLoggedIn, isAdmin, adminController.deleteCategoria);

module.exports = router;