const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const isLoggedIn = require('../middleware/isLogged');
const isSupermarket = require('../middleware/isSuper');

// Rota para mostrar o formulário de adicionar produto
router.get('/adicionar', isLoggedIn, isSupermarket, productController.showAdicionar);

// Rota para guardar um novo produto na base de dados
router.post('/adicionar', isLoggedIn, isSupermarket, productController.adicionarProduto);

// Rota que lista todos os produtos do supermercado autenticado
router.get('/meus-produtos', isLoggedIn, isSupermarket, productController.listarMeusProdutos);

// Rota para mostrar o formulário de edição de um produto específico
router.get('/editar/:id', isLoggedIn, isSupermarket, productController.showEditarProduto);

// Rota para atualizar os dados de um produto
router.post('/editar/:id', isLoggedIn, isSupermarket, productController.editarProduto);

// Rota para remover um produto pelo ID
router.post('/remover/:id', isLoggedIn, isSupermarket, productController.removerProduto);

module.exports = router;