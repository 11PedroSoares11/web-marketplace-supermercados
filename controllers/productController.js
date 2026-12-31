const Product = require('../models/Product');
const Supermarket = require('../models/Supermarket');
const Categoria = require('../models/Categoria');

const productController = {};

// Mostrar formulário de adicionar produto
productController.showAdicionar = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const categorias = await Categoria.find().sort({ nome: 1 });

        return res.render('Menus/Super/addProduto', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            categorias,
            erro: null,
            sucesso: null,
            old: {},
            editar: false,
            produtoId: null
        });
    } catch (err) {
        return res.status(500).send('Erro ao abrir formulário de produto: ' + err.message);
    }
};

// Guardar novo produto
productController.adicionarProduto = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const { nome, descricao, categoria, preco, stock, imagem } = req.body;

        if (!nome || !categoria || preco === undefined || stock === undefined) {
            const categorias = await Categoria.find().sort({ nome: 1 });
            return res.status(400).render('Menus/Super/addProduto', {
                userName: res.locals.userName || 'Supermercado',
                supermercado,
                categorias,
                erro: 'Preenche todos os campos obrigatórios.',
                sucesso: null,
                old: req.body,
                editar: false,
                produtoId: null
            });
        }

        const precoNumero = Number(preco);
        const stockNumero = Number(stock);

        if (Number.isNaN(precoNumero) || precoNumero < 0) {
            const categorias = await Categoria.find().sort({ nome: 1 });
            return res.status(400).render('Menus/Super/addProduto', {
                userName: res.locals.userName || 'Supermercado',
                supermercado,
                categorias,
                erro: 'O preço é inválido.',
                sucesso: null,
                old: req.body,
                editar: false,
                produtoId: null
            });
        }

        if (Number.isNaN(stockNumero) || stockNumero < 0) {
            const categorias = await Categoria.find().sort({ nome: 1 });
            return res.status(400).render('Menus/Super/addProduto', {
                userName: res.locals.userName || 'Supermercado',
                supermercado,
                categorias,
                erro: 'O stock é inválido.',
                sucesso: null,
                old: req.body,
                editar: false,
                produtoId: null
            });
        }

        const novoProduto = new Product({
            nome: nome.trim(),
            descricao: descricao ? descricao.trim() : '',
            categoria,
            preco: precoNumero,
            stock: stockNumero,
            imagem: imagem && imagem.trim() !== '' ? imagem.trim() : 'default-product.jpg',
            supermercado: supermercado._id
        });

        await novoProduto.save();

        return res.render('Menus/Super/addProduto', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            categorias: await Categoria.find().sort({ nome: 1 }),
            erro: null,
            sucesso: 'Produto adicionado com sucesso.',
            old: {},
            editar: false,
            produtoId: null
        });
    } catch (err) {
        return res.status(500).send('Erro ao adicionar produto: ' + err.message);
    }
};

// Listar produtos do supermercado autenticado
productController.listarMeusProdutos = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const produtos = await Product.find({ supermercado: supermercado._id })
            .populate('categoria')
            .sort({ created_at: -1, _id: -1 });

        return res.render('Menus/Super/meusProdutos', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            produtos
        });
    } catch (err) {
        return res.status(500).send('Erro ao listar produtos: ' + err.message);
    }
};

// Mostrar formulário de edição
productController.showEditarProduto = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const produto = await Product.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        });

        if (!produto) {
            return res.status(404).send('Produto não encontrado.');
        }

        const categorias = await Categoria.find().sort({ nome: 1 });

        return res.render('Menus/Super/addProduto', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            categorias,
            erro: null,
            sucesso: null,
            old: produto,
            editar: true,
            produtoId: produto._id
        });
    } catch (err) {
        return res.status(500).send('Erro ao abrir edição do produto: ' + err.message);
    }
};

// Guardar edição
productController.editarProduto = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const produto = await Product.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        });

        if (!produto) {
            return res.status(404).send('Produto não encontrado.');
        }

        const { nome, descricao, categoria, preco, stock, imagem } = req.body;
        const precoNumero = Number(preco);
        const stockNumero = Number(stock);

        if (!nome || !categoria || Number.isNaN(precoNumero) || precoNumero < 0 || Number.isNaN(stockNumero) || stockNumero < 0) {
            const categorias = await Categoria.find().sort({ nome: 1 });
            return res.status(400).render('Menus/Super/addProduto', {
                userName: res.locals.userName || 'Supermercado',
                supermercado,
                categorias,
                erro: 'Dados inválidos. Confirma os campos do formulário.',
                sucesso: null,
                old: req.body,
                editar: true,
                produtoId: req.params.id
            });
        }

        produto.nome = nome.trim();
        produto.descricao = descricao ? descricao.trim() : '';
        produto.categoria = categoria;
        produto.preco = precoNumero;
        produto.stock = stockNumero;
        produto.imagem = imagem && imagem.trim() !== ''
            ? imagem.trim()
            : 'default-product.jpg';

        await produto.save();

        return res.redirect('/products/meus-produtos');
    } catch (err) {
        return res.status(500).send('Erro ao editar produto: ' + err.message);
    }
};

// Remover produto
productController.removerProduto = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const produto = await Product.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        });

        if (!produto) {
            return res.status(404).send('Produto não encontrado.');
        }

        await Product.deleteOne({ _id: produto._id });

        return res.redirect('/products/meus-produtos');
    } catch (err) {
        return res.status(500).send('Erro ao remover produto: ' + err.message);
    }
};

module.exports = productController;