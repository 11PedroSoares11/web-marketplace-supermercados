const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
    {
        nome: {
            type: String,
            required: [true, 'O nome do produto é obrigatório'],
            maxlength: [100, 'O nome não pode exceder 100 caracteres'],
            trim: true
        },
        descricao: {
            type: String,
            default: '',
            maxlength: [500, 'A descrição não pode exceder 500 caracteres'],
            trim: true
        },
        preco: {
            type: Number,
            required: [true, 'O preço é obrigatório'],
            min: [0, 'O preço não pode ser negativo']
        },
        stock: {
            type: Number,
            required: [true, 'O stock é obrigatório'],
            min: [0, 'O stock não pode ser negativo'],
            default: 0
        },
        categoria: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Categoria',
            required: [true, 'A categoria é obrigatória']
        },
        supermercado: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supermarket',
            required: true
        },
        imagem: {
            type: String,
            default: 'default-product.jpg',
            trim: true
        },
        ativo: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: {
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        }
    }
);

module.exports = mongoose.models.Product || mongoose.model('Product', ProductSchema);