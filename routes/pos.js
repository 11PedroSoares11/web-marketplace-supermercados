const express = require('express');
const router = express.Router();

const posController = require('../controllers/posController');
const isLoggedIn = require('../middleware/isLogged');
const isSupermarket = require('../middleware/isSuper');

// Página principal POS (GET = ver produtos + carrinho)
router.get('/venda-caixa', isLoggedIn, isSupermarket, posController.showPOS);

// Pesquisar cliente por email
router.post('/buscar-cliente', isLoggedIn, isSupermarket, posController.buscarCliente);

// Mostrar formulário de criação (após clicar "Registar conta cliente")
router.post('/mostrar-criar-cliente', isLoggedIn, isSupermarket, posController.mostrarCriarCliente);

// Criar cliente novo
router.post('/cliente/criar', isLoggedIn, isSupermarket, posController.criarCliente);

// Limpar cliente seleccionado
router.post('/limpar-cliente', isLoggedIn, isSupermarket, posController.limparCliente);

// Adicionar produto ao carrinho
router.post('/carrinho/adicionar', isLoggedIn, isSupermarket, posController.adicionarAoCarrinho);

// Remover produto do carrinho (por índice)
router.post('/carrinho/remover/:idx', isLoggedIn, isSupermarket, posController.removerDoCarrinho);

// Limpar carrinho completo
router.post('/carrinho/limpar', isLoggedIn, isSupermarket, posController.limparCarrinho);

// Finalizar venda
router.post('/finalizar', isLoggedIn, isSupermarket, posController.finalizarVenda);

// Histórico de vendas POS
router.get('/historico-vendas', isLoggedIn, isSupermarket, posController.historicoVendas);
router.get('/historico-vendas/:id', isLoggedIn, isSupermarket, posController.detalheVenda);

module.exports = router;