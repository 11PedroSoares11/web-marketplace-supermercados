const User = require('../models/User');
const Encomenda = require('../models/Encomenda');

const estafetaController = {};

//Controller para mostrar menu estafeta
estafetaController.showMenu = async function (req, res, next) {
    try {
        const totalEntregas = await Encomenda.countDocuments({
            estafeta: req.userId,
            estado: 'entregue'
        });

        const encomendasFinalizadas = await Encomenda.find({
            estafeta: req.userId,
            estado: 'entregue'
        });

        let ganhosTotais = 0;
        encomendasFinalizadas.forEach(enc => {
            ganhosTotais += enc.custoEntrega || 0;
        });

        res.render('Menus/Estafeta/menuEstafeta', {
            userName: req.userName,
            totalEntregas: totalEntregas,
            ganhos: ganhosTotais.toFixed(2)
        });
    } catch (err) {
        next(err);
    }
};

//Controller para mostrar encomendas disponiveis
estafetaController.showDisponiveis = async function (req, res, next) {
    try {
        const entregaAtiva = await Encomenda.findOne({
            estado: 'em_entrega',
            estafeta: req.userId
        });

        const encomendas = await Encomenda.find({
            estado: 'pronto',
            estafeta: null,
            metodoEntrega: 'entrega'
        }).populate('cliente').populate('supermercado');

        res.render('Menus/Estafeta/disponiveis', {
            encomendas,
            userName: req.userName,
            temEntregaAtiva: !!entregaAtiva
        });
    } catch (err) {
        next(err);
    }
};

//Controller para aceitar encomendas
estafetaController.aceitarEncomenda = async function (req, res, next) {
    try {
        // Verificar se o estafeta já tem uma entrega ativa
        const entregaAtiva = await Encomenda.findOne({
            estado: 'em_entrega',
            estafeta: req.userId
        });
        if (entregaAtiva) {
            return res.redirect('/estafeta/ativa');
        }

        const encomenda = await Encomenda.findById(req.params.id);
        if (!encomenda || encomenda.estado !== 'pronto' || encomenda.estafeta) {
            return res.redirect('/estafeta/disponiveis');
        }
        encomenda.estafeta = req.userId;
        encomenda.estado = 'em_entrega';
        await encomenda.save();
        res.redirect('/estafeta/ativa');
    } catch (err) {
        next(err);
    }
};

//Controller para recusar encomendas
estafetaController.recusarEncomenda = async function (req, res, next) {
    try {
        const encomenda = await Encomenda.findById(req.params.id);
        encomenda.estado = 'pronto';
        encomenda.estafeta = null;
        await encomenda.save();
        res.redirect('/estafeta/disponiveis');
    } catch (err) {
        next(err);
    }
};

//Controller para mostrar encomendas ativas
estafetaController.showAtivas = async function (req, res, next) {
    try {
        const entrega = await Encomenda.findOne({
            estado: 'em_entrega',
            estafeta: req.userId
        }).populate('cliente').populate('supermercado');
        res.render('Menus/Estafeta/ativa', { entrega, userName: req.userName });
    } catch (err) {
        next(err);
    }
};

//Controller para mostrar encomendas entregues
estafetaController.showEntregues = async function (req, res, next) {
    try {
        const encomendas = await Encomenda.find({
            estado: 'entregue',
            estafeta: req.userId
        }).populate('cliente').populate('supermercado');
        res.render('Menus/Estafeta/entregues', { encomendas, userName: req.userName });
    } catch (err) {
        next(err);
    }
};

//Controller para mostrar histórico
estafetaController.showHistorico = async function (req, res, next) {
    try {
        const encomendas = await Encomenda.find({
            estado: 'entregue',
            estafeta: req.userId
        }).populate('cliente').populate('supermercado');

        // Preparar dados para o template historico.ejs
        const historico = encomendas.map(enc => ({
            data: new Date(enc.createdAt || enc._id.getTimestamp()).toLocaleDateString('pt-PT'),
            custoEntrega: enc.custoEntrega || 0,
            valorTotal: enc.valorTotal || 0,
            supermercado: enc.supermercado ? enc.supermercado.nomeLoja : 'N/A',
            cliente: enc.cliente ? enc.cliente.nome : 'N/A',
            _id: enc._id
        }));

        res.render('Menus/Estafeta/historico', { historico, userName: req.userName });
    } catch (err) {
        next(err);
    }
};


//Controller para concluir entrega
estafetaController.concluirEntrega = async function (req, res, next) {
    try {
        const encomenda = await Encomenda.findOne({
            _id: req.params.id,
            estafeta: req.userId
        });

        if (!encomenda) {
            return res.status(404).send('Encomenda não encontrada ou não pertence a este estafeta.');
        }

        encomenda.estado = 'entregue';
        await encomenda.save();
        res.redirect('/estafeta/entregues');
    } catch (err) {
        next(err);
    }
};


estafetaController.showGanhos = async function (req, res, next) {
    try {
        const hoje = new Date();
        const Semana = new Date();
        Semana.setDate(hoje.getDate() - 6);
        Semana.setHours(0, 0, 0, 0);

        // Buscar todas as entregas entregues (sem filtro de data no servidor)
        const todasEntregas = await Encomenda.find({
            estafeta: req.userId,
            estado: 'entregue'
        }).sort({ _id: 1 });

        // Filtrar por data usando createdAt ou _id timestamp (consistente com historico)
        const entregas = todasEntregas.filter(e => {
            const data = e.createdAt || e._id.getTimestamp();
            return new Date(data) >= Semana;
        });

        // Criar um mapa dos últimos 7 dias com valor 0
        const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];
        const ultimos7Dias = {};

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(hoje.getDate() - i);
            const diaNome = diasSemana[d.getDay()];
            if (!ultimos7Dias[diaNome]) ultimos7Dias[diaNome] = 0;
        }

        // Preencher com os ganhos reais (baseado no custo da entrega)
        entregas.forEach(e => {
            const data = e.createdAt || e._id.getTimestamp();
            const diaNome = diasSemana[new Date(data).getDay()];
            if (ultimos7Dias.hasOwnProperty(diaNome)) {
                ultimos7Dias[diaNome] += (e.custoEntrega || 0);
            }
        });

        const chartData = Object.entries(ultimos7Dias).map(([dia, valor]) => [dia, valor]);

        res.render('Menus/Estafeta/ganhos', {
            chartData,
            totalEntregas: entregas.length,
            totalGanhos: entregas.reduce((acc, curr) => acc + (curr.custoEntrega || 0), 0),
            userName: req.userName
        });
    } catch (err) { next(err); }
};
module.exports = estafetaController;
