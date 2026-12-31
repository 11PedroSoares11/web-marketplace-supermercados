const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, 'O nome é obrigatório'],
        maxlength: [100, 'O nome não pode exceder 100 caracteres'],
        match: [/^[a-zA-ZÀ-ÿ\s]*$/, 'O nome apenas pode conter letras']
    },
    email: {
        type: String,
        required: [true, 'O email é obrigatório'],
        unique: true,
        match: [/.+\@.+\..+/, 'Por favor insira um email válido']
    },
    password: {
        type: String,
        required: [true, 'A password é obrigatória'],
        minlength: [6, 'A password deve ter pelo menos 6 caracteres']
    },
    tipo: {
        type: String,
        enum: ['admin', 'supermercado', 'estafeta', 'cliente'],
        default: 'cliente',
        required: true
    },
    telefone: {
        type: String,
        default: '',
        match: [/^[0-9]{9}$|^$/, 'O telefone deve ter 9 dígitos']
    },
    morada: {
        type: String,
        default: '',
        maxlength: [200, 'A morada não pode exceder 200 caracteres']
    },
    nif: {
        type: String,
        default: '',
        match: [/^[0-9]{9}$|^$/, 'O NIF deve ter 9 dígitos']
    },
    validado: {
        type: Boolean,
        default: false
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);