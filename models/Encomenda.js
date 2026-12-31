const mongoose = require('mongoose');

const { calcularSubtotal, calcularSubtotalUpdate } = require('../public/javascripts/produtoEncomenda');

const { calcularValorTotal } = require('../public/javascripts/encomenda');



const ProdutoEncomendaSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    nome: { type: String, required: true },
    preco: { type: Number, required: true },
    quantidade: { type: Number, default: 1, min: 1 },
    subtotal: { type: Number, default: 0 }
}, { _id: false });

ProdutoEncomendaSchema.pre('save', calcularSubtotal);

ProdutoEncomendaSchema.pre('findOneAndUpdate', calcularSubtotalUpdate);



const EncomendaSchema = new mongoose.Schema({

    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    supermercado: { type: mongoose.Schema.Types.ObjectId, ref: 'Supermarket', required: true },
    produtos: [ProdutoEncomendaSchema],
    valorTotal: { type: Number, required: true, default: 0 },
    metodoEntrega: {
        type: String,
        enum: ['levantamento', 'entrega'],
        default: 'levantamento'
    },
    custoEntrega: { type: Number, default: 0 },
    estado: {
        type: String,
        enum: ['pendente', 'aceite', 'em_preparacao', 'pronto', 'em_entrega', 'entregue', 'cancelada'],
        default: 'pendente'
    },
    estafeta: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // FUNDAMENTAL
    origem: { type: String, enum: ['online', 'loja'], default: 'online' } // "Roubado" do Order

}, {
    collection: 'encomendas',
    timestamps: true

});

// Calcular valorTotal com custo de entrega 
EncomendaSchema.pre('save', calcularValorTotal);

module.exports = mongoose.models.EncomendaSchema || mongoose.model('Encomenda', EncomendaSchema);