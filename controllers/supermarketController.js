const mongoose = require('mongoose');
const Supermarket = require('../models/Supermarket');
const Product = require('../models/Product');
const Encomenda = require('../models/Encomenda');
const VendaCaixa = require('../models/VendaCaixa');

const supermarketController = {};

// Mostrar página de gestão da loja
supermarketController.showGerirLoja = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId }); // Buscar supermercado do utilizador

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.'); // Caso não exista
        }

        const totalProdutos = await Product.countDocuments({ supermercado: supermercado._id }); // Contar produtos

        return res.render('Menus/Super/gerirLoja', {
            userName: res.locals.userName || 'Supermercado', // Nome do utilizador
            supermercado,
            totalProdutos,
            erro: null,
            sucesso: null
        });
    } catch (err) {
        return res.status(500).send('Erro ao abrir gestão da loja: ' + err.message); // Erro interno
    }
};

// Atualizar dados da loja
supermarketController.atualizarLoja = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId }); // Buscar supermercado

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.'); // Validação
        }

        const { nomeLoja, descricao, localizacao, horario } = req.body; // Dados do formulário

        if (!nomeLoja || !localizacao || !horario) {
            const totalProdutos = await Product.countDocuments({ supermercado: supermercado._id }); // Recontar produtos

            return res.status(400).render('Menus/Super/gerirLoja', {
                userName: res.locals.userName || 'Supermercado',
                supermercado: {
                    ...supermercado.toObject(),
                    nomeLoja,
                    descricao,
                    localizacao,
                    horario
                },
                totalProdutos,
                erro: 'Preenche todos os campos obrigatórios.', // Mensagem de erro
                sucesso: null
            });
        }

        supermercado.nomeLoja = nomeLoja.trim(); // Atualizar nome
        supermercado.descricao = descricao ? descricao.trim() : ''; // Atualizar descrição
        supermercado.localizacao = localizacao.trim(); // Atualizar localização
        supermercado.horario = horario.trim(); // Atualizar horário

        await supermercado.save(); // Guardar alterações

        const totalProdutos = await Product.countDocuments({ supermercado: supermercado._id }); // Recontar produtos

        return res.render('Menus/Super/gerirLoja', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            totalProdutos,
            erro: null,
            sucesso: 'Dados da loja atualizados com sucesso.' // Mensagem sucesso
        });
    } catch (err) {
        return res.status(500).send('Erro ao atualizar loja: ' + err.message); // Erro interno
    }
};

// Estatísticas e relatórios
supermarketController.getEstatisticas = async (req, res) => {
    try {
        const supermercado = await Supermarket.findOne({ owner: req.userId }); // Buscar supermercado

        if (!supermercado) {
            return res.status(404).send('Supermercado não encontrado.'); // Validação
        }

        const supermarketId = new mongoose.Types.ObjectId(supermercado._id); // Converter ID

        const hoje = new Date(); // Data atual
        const inicio7Dias = new Date(); // Data inicial (7 dias)
        inicio7Dias.setDate(hoje.getDate() - 6);
        inicio7Dias.setHours(0, 0, 0, 0);

        const [statsVendasRaw, produtosMaisVendidos, vendasPeriodo, totalProdutos, encomendasPendentes] = await Promise.all([

            VendaCaixa.aggregate([ // Vendas por dia
                {
                    $match: {
                        supermercado: supermarketId,
                        createdAt: { $gte: inicio7Dias }
                    }
                },
                {
                    $group: {
                        _id: {
                            ano: { $year: '$createdAt' },
                            mes: { $month: '$createdAt' },
                            dia: { $dayOfMonth: '$createdAt' }
                        },
                        total: { $sum: '$valorTotal' }
                    }
                },
                {
                    $sort: {
                        '_id.ano': 1,
                        '_id.mes': 1,
                        '_id.dia': 1
                    }
                }
            ]),

            VendaCaixa.aggregate([ // Produtos mais vendidos
                { $match: { supermercado: supermarketId } },
                { $unwind: '$produtos' },
                {
                    $group: {
                        _id: '$produtos.nome',
                        quantidade: { $sum: '$produtos.quantidade' },
                        faturacao: { $sum: '$produtos.subtotal' }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        nome: '$_id',
                        quantidade: 1,
                        faturacao: 1
                    }
                },
                { $sort: { quantidade: -1, faturacao: -1 } },
                { $limit: 5 }
            ]),

            VendaCaixa.find({ // Vendas no período
                supermercado: supermercado._id,
                createdAt: { $gte: inicio7Dias }
            }).sort({ createdAt: -1 }),

            Product.countDocuments({ supermercado: supermercado._id }), // Total produtos

            Encomenda.countDocuments({ // Encomendas pendentes
                supermercado: supermercado._id,
                estado: 'pendente'
            })
        ]);

        const labelsDias = []; 
        const mapaTotais = {}; 

        for (let i = 6; i >= 0; i--) {
            const data = new Date();
            data.setDate(hoje.getDate() - i);

            const chave = `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}`;
            labelsDias.push(chave);
            mapaTotais[chave] = 0; // Inicializar a zero
        }

        statsVendasRaw.forEach(item => {
            const chave = `${String(item._id.dia).padStart(2, '0')}/${String(item._id.mes).padStart(2, '0')}`;
            if (Object.prototype.hasOwnProperty.call(mapaTotais, chave)) {
                mapaTotais[chave] = Number(item.total.toFixed(2)); 
            }
        });

        const statsVendas = labelsDias.map(label => ({
            dia: label,
            total: mapaTotais[label]
        }));

        const totalFaturadoPeriodo = vendasPeriodo.reduce((sum, venda) => sum + (venda.valorTotal || 0), 0); // Soma faturação
        const totalVendasPeriodo = vendasPeriodo.length; // Nº vendas
        const ticketMedio = totalVendasPeriodo > 0 ? totalFaturadoPeriodo / totalVendasPeriodo : 0; // Ticket médio

        return res.render('Menus/Super/estatisticas', {
            userName: res.locals.userName || 'Supermercado',
            supermercado,
            statsVendas,
            produtosMaisVendidos,
            totalFaturadoPeriodo: totalFaturadoPeriodo.toFixed(2),
            totalVendasPeriodo,
            ticketMedio: ticketMedio.toFixed(2),
            totalProdutos,
            encomendasPendentes
        });
    } catch (error) {
        return res.status(500).send('Erro interno ao carregar os dados.'); // Erro interno
    }
};

module.exports = supermarketController;