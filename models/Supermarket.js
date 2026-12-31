const mongoose = require('mongoose');

const SupermarketSchema = new mongoose.Schema(
    {
        nomeLoja: {
            type: String,
            required: [true, 'O nome da loja é obrigatório'],
            maxlength: [50, 'O nome da loja não pode exceder 50 caracteres'],
            trim: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        descricao: {
            type: String,
            default: '',
            maxlength: [500, 'A descrição não pode exceder 500 caracteres'],
            trim: true
        },
        localizacao: {
            type: String,
            required: [true, 'A localização é obrigatória'],
            trim: true
        },
        horario: {
            type: String,
            default: '09:00 - 20:00',
            trim: true
        },
        aprovado: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: {
            createdAt: 'createdAt',
            updatedAt: 'updatedAt'
        }
    }
);

module.exports = mongoose.models.Supermarket || mongoose.model('Supermarket', SupermarketSchema);