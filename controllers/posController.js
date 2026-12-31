const Product = require('../models/Product');
const Encomenda = require('../models/Encomenda');
const Supermarket = require('../models/Supermarket');
const User = require('../models/User');
const VendaCaixa = require('../models/VendaCaixa');
const Categoria = require('../models/Categoria');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const posController = {};

// Helper: inicializar sessão POS para este supermercado
function getPosSession(req, supermercadoId) {
    const id = String(supermercadoId);
    if (!req.session.pos || req.session.pos.supermercadoId !== id) {
        req.session.pos = {
            supermercadoId: id,
            cliente: null,
            carrinho: []
        };
    }
    return req.session.pos;
}

// Mostrar página POS com paginação
posController.showPOS = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.status(404).send('Supermercado não encontrado.');

        const pos = getPosSession(req, supermercado._id);

        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const q = req.query.q ? req.query.q.trim() : '';
        const categoriaFiltro = req.query.categoria || '';

        const filtro = { supermercado: supermercado._id, ativo: { $ne: false } };
        if (q) filtro.nome = { $regex: q, $options: 'i' };
        if (categoriaFiltro) filtro.categoria = categoriaFiltro;

        const total = await Product.countDocuments(filtro);
        const totalPages = Math.ceil(total / limit);

        // Buscar produtos apenas da página atual
        const produtos = await Product.find(filtro)
            .populate('categoria')
            .sort({ nome: 1 })
            .skip(skip)
            .limit(limit);

        const categorias = await Categoria.find().sort({ nome: 1 });
        const totalCarrinho = pos.carrinho.reduce((acc, item) => acc + item.subtotal, 0);

        return res.render('Menus/Super/posVenda', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            produtos,
            categorias,
            pesquisa: q,
            categoriaFiltro,
            cliente: pos.cliente,
            carrinho: pos.carrinho,
            total: Number(totalCarrinho.toFixed(2)),
            erro: req.query.erro || null,
            sucesso: req.query.sucesso || null,
            // Dados de paginação
            currentPage: page,
            totalPages: totalPages,
            totalProdutos: total,
            limit: limit
        });
    } catch (err) {
        console.error(err);
        return res.redirect('/pos/venda-caixa?erro=Erro+ao+abrir+venda');
    }
};

// Pesquisar cliente por email
posController.buscarCliente = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        const email = (req.body.email || '').trim().toLowerCase();

        if (!email) return res.redirect('/pos/venda-caixa?erro=Insira+um+email+para+pesquisar');

        const clienteExistente = await User.findOne({ email, tipo: 'cliente' });

        if (clienteExistente) {
            pos.cliente = {
                _id: String(clienteExistente._id),
                nome: clienteExistente.nome,
                email: clienteExistente.email,
                telefone: clienteExistente.telefone || '',
                novo: false
            };
            req.session.save(() => res.redirect('/pos/venda-caixa?sucesso=Cliente+encontrado'));
        } else {
            // Não existe — estado 'naoEncontrado': só mostra mensagem + botão
            pos.cliente = {
                _id: null,
                nome: '',
                email,
                telefone: '',
                novo: 'naoEncontrado'
            };
            req.session.save(() => res.redirect('/pos/venda-caixa'));
        }
    } catch (err) {
        res.redirect('/pos/venda-caixa?erro=Erro+ao+pesquisar+cliente');
    }
};

// Mostrar formulário de criação (após clicar "Registar conta cliente")
posController.mostrarCriarCliente = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        if (pos.cliente && pos.cliente.novo === 'naoEncontrado') {
            pos.cliente.novo = 'criar';
        }
        req.session.save(() => res.redirect('/pos/venda-caixa'));
    } catch (err) {
        res.redirect('/pos/venda-caixa');
    }
};

// Criar cliente novo
posController.criarCliente = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        const { nome, email, telefone, nif, morada } = req.body;

        if (!nome || !email || !nif) return res.redirect('/pos/venda-caixa?erro=Nome+,+email+e+nif+são+obrigatórios');

        // Verificar novamente se já existe (proteção contra dupla submissão)
        let cliente = await User.findOne({ email: email.trim().toLowerCase(), tipo: 'cliente' });
        let clienteNif = await User.findOne({ nif: nif.trim().toLowerCase(), tipo: 'cliente' });

        if (cliente) {
            return res.redirect('/pos/venda-caixa?erro=Cliente+já+existe+com+esse+email');
        }
        if (clienteNif) {
            return res.redirect('/pos/venda-caixa?erro=Cliente+já+existe+com+esse+nif');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(nif, salt);

        if (!cliente) {
            cliente = new User({
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                password: hashedPassword,
                tipo: 'cliente',
                telefone: telefone ? telefone.trim() : '',
                nif: nif ? nif.trim() : '',
                morada: morada ? morada.trim() : '',
                validado: true
            });
            await cliente.save();
        }

        pos.cliente = {
            _id: String(cliente._id),
            nome: cliente.nome,
            email: cliente.email,
            telefone: cliente.telefone || '',
            novo: false
        };
        req.session.save(() => res.redirect('/pos/venda-caixa?sucesso=Cliente+registado+e+selecionado'));
    } catch (err) {
        res.redirect('/pos/venda-caixa?erro=Erro+ao+criar+cliente');
    }
};


// Limpar cliente da sessão
posController.limparCliente = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        pos.cliente = null;
        req.session.save(() => res.redirect('/pos/venda-caixa'));
    } catch (err) {
        res.redirect('/pos/venda-caixa');
    }
};


// Adicionar produto ao carrinho
posController.adicionarAoCarrinho = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        const { productId, quantidade } = req.body;
        const qty = Math.max(1, parseInt(quantidade) || 1);

        const produto = await Product.findOne({ _id: productId, supermercado: supermercado._id, ativo: { $ne: false } });
        if (!produto) return res.redirect('/pos/venda-caixa?erro=Produto+não+encontrado');

        const existente = pos.carrinho.find(i => i.productId === String(produto._id));
        const qtdTotal = existente ? existente.quantidade + qty : qty;

        if (qtdTotal > produto.stock) {
            return res.redirect('/pos/venda-caixa?erro=Stock+insuficiente+para+a+quantidade+pedida');
        }

        if (existente) {
            existente.quantidade = qtdTotal;
            existente.subtotal = Number((existente.preco * qtdTotal).toFixed(2));
        } else {
            pos.carrinho.push({
                productId: String(produto._id),
                nome: produto.nome,
                preco: produto.preco,
                quantidade: qty,
                subtotal: Number((produto.preco * qty).toFixed(2))
            });
        }

        req.session.save(() => res.redirect('/pos/venda-caixa'));
    } catch (err) {
        res.redirect('/pos/venda-caixa?erro=Erro+ao+adicionar+produto');
    }
};

// =========================
// Remover produto do carrinho
// =========================
posController.removerDoCarrinho = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        const idx = parseInt(req.params.idx);

        if (!isNaN(idx) && idx >= 0 && idx < pos.carrinho.length) {
            pos.carrinho.splice(idx, 1);
        }
        req.session.save(() => res.redirect('/pos/venda-caixa'));
    } catch (err) {
        res.redirect('/pos/venda-caixa');
    }
};

// =========================
// Limpar carrinho completo
// =========================
posController.limparCarrinho = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);
        pos.carrinho = [];
        req.session.save(() => res.redirect('/pos/venda-caixa'));
    } catch (err) {
        res.redirect('/pos/venda-caixa');
    }
};

// =========================
// Finalizar venda em caixa
// =========================
posController.finalizarVenda = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        const metodoEntrega = req.body.metodoEntrega;
        if (!supermercado) return res.redirect('/pos/venda-caixa');

        const pos = getPosSession(req, supermercado._id);

        if (!pos.cliente || !pos.cliente._id) {
            return res.redirect('/pos/venda-caixa?erro=Selecione+um+cliente+antes+de+finalizar');
        }
        if (!pos.carrinho || pos.carrinho.length === 0) {
            return res.redirect('/pos/venda-caixa?erro=O+carrinho+está+vazio');
        }

        // Verificar stock actualizado antes de finalizar
        for (const item of pos.carrinho) {
            const prod = await Product.findById(item.productId);
            if (!prod || prod.stock < item.quantidade) {
                return res.redirect(`/pos/venda-caixa?erro=Stock+insuficiente+para+${encodeURIComponent(item.nome)}`);
            }
        }

        const metodoPagamento = req.body.metodoPagamento || 'dinheiro';

        if (!['dinheiro', 'cartao'].includes(metodoPagamento)) {
            return res.redirect('/pos/venda-caixa?erro=Método+de+pagamento+inválido');
        }

        const total = Number(pos.carrinho.reduce((acc, i) => acc + i.subtotal, 0).toFixed(2));
        if (metodoEntrega == 'entrega') {
            const novaEncomenda = new Encomenda({
                cliente: pos.cliente._id,
                supermercado: supermercado._id,
                produtos: pos.carrinho.map(i => ({
                    product: i.productId,
                    nome: i.nome,
                    preco: i.preco,
                    quantidade: i.quantidade,
                    subtotal: i.subtotal
                })),
                metodoEntrega: 'entrega',
                custoEntrega: 3.00,
                valorTotal: total,
                estado: 'pronto',
                origem: 'loja'
            });

            await novaEncomenda.save();

        } else {
            const novaVenda = new VendaCaixa({
                cliente: pos.cliente._id,
                supermercado: supermercado._id,
                produtos: pos.carrinho.map(i => ({
                    product: i.productId,
                    nome: i.nome,
                    preco: i.preco,
                    quantidade: i.quantidade,
                    subtotal: i.subtotal
                })),
                valorTotal: total,
                metodoPagamento
            });
            await novaVenda.save();

        }
        // Descontar stock
        for (const item of pos.carrinho) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantidade } });
        }

        // Limpar sessão POS
        pos.carrinho = [];
        pos.cliente = null;
        await new Promise(resolve => req.session.save(resolve));

        if (metodoEntrega == 'entrega') {
            return res.redirect('/encomendas/supermercado?sucesso=Encomenda+registada!');
        } else {
            return res.redirect('/pos/historico-vendas?sucesso=Venda+registada!');
        }
    } catch (err) {
        return res.redirect(`/pos/venda-caixa?erro=Erro+ao+finalizar+venda:+${encodeURIComponent(err.message)}`);
    }
};


// Histórico de vendas POS
posController.historicoVendas = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.status(404).send('Supermercado não encontrado.');

        const vendas = await VendaCaixa.find({
            supermercado: supermercado._id
        }).populate('cliente').sort({ createdAt: -1 });

        return res.render('Menus/Super/historicoVendas', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            vendas,
            sucesso: req.query.sucesso || null
        });
    } catch (err) {
        return res.redirect('/pos/historico-vendas?erro=Erro+ao+listar+histórico');
    }
};

// =========================
// Detalhe de venda POS
// =========================
posController.detalheVenda = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });
        if (!supermercado) return res.status(404).send('Supermercado não encontrado.');

        const venda = await VendaCaixa.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        }).populate('cliente');

        if (!venda) return res.status(404).send('Venda não encontrada.');

        return res.render('Menus/Super/detalheVenda', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            venda
        });
    } catch (err) {
        return res.redirect('/pos/historico-vendas?erro=Erro+ao+abrir+detalhe');
    }
};

module.exports = posController;