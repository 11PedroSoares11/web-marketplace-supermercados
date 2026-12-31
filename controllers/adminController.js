const User = require('../models/User');
const Supermarket = require('../models/Supermarket');
const Categoria = require('../models/Categoria');

const adminController = {};

// Mostrar menu admin
adminController.showDashboard = function(req, res) {
    res.render('Menus/Admin/menuAdmin');
};


// Mostrar Utilizadores Pendentes de Validação
adminController.showValidacoes = async function(req, res, next) {
    try {
        const pendentes = await User.find({ validado: false });

        const supermercadosPendentes = pendentes.filter(u => u.tipo === 'supermercado');
        const estafetasPendentes = pendentes.filter(u => u.tipo === 'estafeta');

        // Buscar lojas associadas aos utilizadores supermercado pendentes
        const supermercadosComLoja = await Promise.all(
            supermercadosPendentes.map(async (u) => {
                const loja = await Supermarket.findOne({ owner: u._id });

                return {
                    _id: u._id,
                    nome: u.nome,
                    email: u.email,
                    telefone: u.telefone,
                    tipo: u.tipo,
                    nomeLoja: loja ? loja.nomeLoja : 'Sem nome de loja',
                    localizacao: loja ? loja.localizacao : 'Sem localização'
                };
            })
        );

        const inputs = {
            lista: supermercadosComLoja,
            estafetas: estafetasPendentes
        };

        res.render('Menus/Admin/validacoes', inputs);
    } catch (err) {
        next(err);
    }
};


// Aprovar Utilizador
adminController.aprovarUtilizador = async function(req, res, next) {
    try {
        const userId = req.params.id;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { validado: true },
            { new: true }
        );

        if (!updatedUser) {
            return next(new Error('Utilizador não encontrado'));
        }

        if (updatedUser.tipo === 'supermercado') {
            await Supermarket.findOneAndUpdate(
                { owner: updatedUser._id },
                { aprovado: true },
                { new: true }
            );
        }

        res.redirect('/admin/validacoes');
    } catch (err) {
        next(err);
    }
};


// Mostrar Lista de Utilizadores Validados
adminController.showUtilizadores = async function(req, res, next) {
    try {
        const utilizadores = await User.find({ validado: true });

        res.render('Menus/Admin/utilizadores', {
            users: utilizadores,
            msg: req.query.msg || null,
            erro: req.query.erro || null
        });
    } catch (err) {
        next(err);
    }
};

// Rejeitar Utilizador
// Se for supermercado, apaga também Supermercado
adminController.rejeitarUtilizador = async function(req, res, next) {
    try {
        const userId = req.params.id;

        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            return next(new Error('Utilizador não encontrado'));
        }

        if (deletedUser.tipo === 'supermercado') {
            await Supermarket.findOneAndDelete({ owner: deletedUser._id });
        }

        res.redirect('/admin/utilizadores?msg=Utilizador removido');
    } catch (err) {
        next(err);
    }
};

// Mostrar Supermercados Ativos
adminController.showSupermercados = async function(req, res, next) {
    try {
        const lojas = await Supermarket.find({ aprovado: true }).populate('owner');

        res.render('Menus/Admin/lojas', {
            lojas
        });
    } catch (err) {
        next(err);
    }
};


// Mostrar Estatísticas
adminController.showEstatisticas = async function(req, res, next) {
    try {
        const users = await User.find({});

        const stats = {
            totalUtilizadores: users.length,
            totalClientes: users.filter(u => u.tipo === 'cliente').length,
            totalEstafetas: users.filter(u => u.tipo === 'estafeta').length,
            totalSupermercados: users.filter(u => u.tipo === 'supermercado').length,
            totalAdmins: users.filter(u => u.tipo === 'admin').length,
            ativos: users.filter(u => u.validado === true).length,
            pendentes: users.filter(u => u.validado === false).length
        };

        res.render('Menus/Admin/estatisticas', { stats });
    } catch (err) {
        next(err);
    }
};

// =========================
// Mostrar Categorias
// =========================
adminController.showCategorias = async function(req, res, next) {
    try {
        const categorias = await Categoria.find().sort({ criado_em: -1 });
        res.render('Menus/Admin/categorias', { categorias });
    } catch (err) {
        next(err);
    }
};

// =========================
// Criar Categoria
// =========================
adminController.createCategoria = async function(req, res, next) {
    try {
        const { nome, descricao } = req.body;
        
        const novaCategoria = new Categoria({
            nome: nome.trim(),
            descricao: descricao.trim()
        });
        
        await novaCategoria.save();
        res.redirect('/admin/categorias');
    } catch (err) {
        next(err);
    }
};

// =========================
// Apagar Categoria
// =========================
adminController.deleteCategoria = async function(req, res, next) {
    try {
        await Categoria.findByIdAndDelete(req.params.id);
        res.redirect('/admin/categorias');
    } catch (err) {
        next(err);
    }
};

module.exports = adminController;