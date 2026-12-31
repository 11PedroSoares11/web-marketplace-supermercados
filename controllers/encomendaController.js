const Encomenda = require('../models/Encomenda');
const Supermarket = require('../models/Supermarket');

const encomendaController = {};


// Listar encomendas do supermercado autenticado
encomendaController.listarEncomendasSuper = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const estadoSelecionado = req.query.estado ? req.query.estado.trim() : '';

        const filtro = {
            supermercado: supermercado._id
        };

        if (estadoSelecionado) {
            filtro.estado = estadoSelecionado;
        }

        const encomendas = await Encomenda.find(filtro)
            .populate('cliente')
            .sort({ createdAt: -1, _id: -1 });

        return res.render('Menus/Super/verEncomendas', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            encomendas,
            estadoSelecionado
        });
    } catch (err) {
        return res.status(500).send('Erro ao listar encomendas: ' + err.message);
    }
};

// Ver detalhe de uma encomenda
encomendaController.detalheEncomendaSuper = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const encomenda = await Encomenda.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        }).populate('cliente');

        if (!encomenda) {
            return res.status(404).send('Encomenda não encontrada.');
        }

        return res.render('Menus/Super/detalheEncomenda', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            encomenda,
            erro: null,
            sucesso: null
        });
    } catch (err) {
        return res.status(500).send('Erro ao abrir encomenda: ' + err.message);
    }
};

// Atualizar estado da encomenda
encomendaController.atualizarEstadoEncomenda = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const encomenda = await Encomenda.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        }).populate('cliente');

        if (!encomenda) {
            return res.status(404).send('Encomenda não encontrada.');
        }

        const { estado } = req.body;

        const estadosValidos = [
            'pendente',
            'aceite',
            'em_preparacao',
            'pronto',
            'em_entrega',
            'entregue',
            'cancelada'
        ];

        if (!estadosValidos.includes(estado)) {
            return res.status(400).render('Menus/Super/detalheEncomenda', {
                userName: res.locals.userName || 'Supermercado',
                supermercado,
                encomenda,
                erro: 'Estado inválido.',
                sucesso: null
            });
        }

        encomenda.estado = estado;
        await encomenda.save();

        return res.render('Menus/Super/detalheEncomenda', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            encomenda,
            erro: null,
            sucesso: 'Estado da encomenda atualizado com sucesso.'
        });
    } catch (err) {
        return res.status(500).send('Erro ao atualizar estado da encomenda: ' + err.message);
    }
};


// Aceitar encomenda diretamente
encomendaController.aceitarEncomenda = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId });

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.');
        }

        const encomenda = await Encomenda.findOne({
            _id: req.params.id,
            supermercado: supermercado._id
        });

        if (!encomenda) {
            return res.status(404).send('Encomenda não encontrada.');
        }

        encomenda.estado = 'aceite';
        await encomenda.save();

        return res.redirect('/encomendas/supermercado/' + encomenda._id);
    } catch (err) {
        return res.status(500).send('Erro ao aceitar encomenda: ' + err.message);
    }
};

module.exports = encomendaController;