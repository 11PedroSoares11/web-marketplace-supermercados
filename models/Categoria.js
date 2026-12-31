const mongoose = require('mongoose');

const CategoriaSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        maxlength: 150,
        unique: true
    },
    descricao: {
        type: String,
        required: true,
        maxlength: 100
    },
    criado_em: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Categoria', CategoriaSchema);