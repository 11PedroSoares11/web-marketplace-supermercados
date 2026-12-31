const mongoose = require('mongoose');

const VendaCaixaSchema = new mongoose.Schema({
    supermercado: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Supermarket',
        required: true
    },
    cliente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    produtos: [
        {
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            nome:      { type: String, required: true },
            quantidade:{ type: Number, default: 1, min: 1 },
            preco:     { type: Number, required: true },
            subtotal:  { type: Number, default: 0 }
        }
    ],
    valorTotal:      { type: Number, required: true, default: 0 },
    metodoPagamento: { type: String, enum: ['dinheiro', 'cartao'], required: true, default: 'dinheiro' }
}, {
    collection: 'vendas_caixa',
    timestamps: true
});

module.exports = mongoose.models.VendaCaixa || mongoose.model('VendaCaixa', VendaCaixaSchema);