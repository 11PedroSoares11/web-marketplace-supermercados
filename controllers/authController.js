const User = require('../models/User');
const Supermarket = require('../models/Supermarket');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const authController = {};

// --- GET: Mostrar Páginas ---
authController.showEscolhaRegisto = (req, res) => res.render('registo/registo');
authController.showRegistoEstafeta = (req, res) => res.render('registo/registoEstafeta', { errorMessage: req.query.error, old: {} });
authController.showRegistoSuper = (req, res) => res.render('registo/registoSuper', { errorMessage: req.query.error, old: {} });
authController.showLogin = (req, res) => res.render('login', { errorMessage: req.query.error });


// --- POST: Registo de Estafeta ---
authController.registarEstafeta = async (req, res) => {
    try {
        const { nome, email, password, telefone } = req.body;
        const oldData = { nome, email, telefone };

        if (!nome || !email || !password || !telefone) {
            return res.render('registo/registoEstafeta', {
                errorMessage: 'Todos os campos são obrigatórios.',
                old: oldData
            });
        }
        // Validação formato email
        const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.render('registo/registoEstafeta', {
                errorMessage: 'Por favor insira um email válido (ex: nome@dominio.pt).',
                old: oldData
            });
        }
        const userExistente = await User.findOne({ email });
        if (userExistente) {
            return res.render('registo/registoEstafeta', {
                errorMessage: 'Este email já está registado. Utilize outro email.',
                old: oldData
            });
        }

        if (!/^[0-9]{9}$/.test(telefone)) {
            return res.render('registo/registoEstafeta', {
                errorMessage: 'Telefone inválido. Deve ter exatamente 9 dígitos.',
                old: oldData
            });
        }

        if (password.length < 6) {
            return res.render('registo/registoEstafeta', {
                errorMessage: 'A password deve ter pelo menos 6 caracteres.',
                old: oldData
            });
        }
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const novoUser = new User({
            nome, email, password: hashedPassword,
            tipo: 'estafeta', telefone, validado: false
        });
        await novoUser.save();
        res.redirect('/users/login');
    } catch (err) {
        console.error(err);
        let errorMessage = 'Erro interno. Tente novamente mais tarde.';
        if (err.name === 'ValidationError') {
            const firstError = Object.values(err.errors)[0];
            errorMessage = firstError.message;
        }
        const oldData = { ...req.body };
        delete oldData.password;
        res.render('registo/registoEstafeta', { errorMessage, old: oldData });
    }
};

// --- POST: Registo de Supermercado ---
authController.registarSuper = async (req, res) => {
    try {
        const {
            nome, email, password, telefone,
            nomeLoja, descricao, localizacao,
            abertura, fecho
        } = req.body;

        const oldData = {
            nome, email, telefone,
            nomeLoja, descricao: descricao || '', localizacao,
            abertura, fecho
        };

        if (!nome || !email || !password || !telefone || !nomeLoja || !localizacao || !abertura || !fecho) {
            return res.render('registo/registoSuper', {
                errorMessage: 'Todos os campos obrigatórios devem ser preenchidos.',
                old: oldData
            });
        }
        const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.render('registo/registoSuper', {
                errorMessage: 'Por favor insira um email válido (ex: nome@dominio.pt).',
                old: oldData
            });
        }
        const userExistente = await User.findOne({ email });
        if (userExistente) {
            return res.render('registo/registoSuper', {
                errorMessage: 'Este email já está registado. Utilize outro email.',
                old: oldData
            });
        }

        if (!/^[0-9]{9}$/.test(telefone)) {
            return res.render('registo/registoSuper', {
                errorMessage: 'Telefone inválido. Deve ter exatamente 9 dígitos.',
                old: oldData
            });
        }

        if (password.length < 6) {
            return res.render('registo/registoSuper', {
                errorMessage: 'A password deve ter pelo menos 6 caracteres.',
                old: oldData
            });
        }

        if (abertura >= fecho) {
            return res.render('registo/registoSuper', {
                errorMessage: 'A hora de abertura deve ser anterior à hora de fecho.',
                old: oldData
            });
        }
        const horario = `${abertura} - ${fecho}`;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const novoUser = new User({
            nome, email, password: hashedPassword,
            tipo: 'supermercado', telefone: telefone || '', validado: false
        });
        const userGuardado = await novoUser.save();

        const novoSuper = new Supermarket({
            owner: userGuardado._id, nomeLoja, descricao: descricao || '',
            localizacao, horario, aprovado: false
        });
        await novoSuper.save();
        res.redirect('/users/login');
    } catch (err) {
        console.error(err);
        let errorMessage = 'Erro interno. Tente novamente mais tarde.';
        if (err.name === 'ValidationError') {
            const firstError = Object.values(err.errors)[0];
            errorMessage = firstError.message;
        }
        const oldData = { ...req.body };
        delete oldData.password;
        res.render('registo/registoSuper', { errorMessage, old: oldData });
    }
};

// --- POST: Login ---
authController.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.redirect('/users/login?error=Credenciais inválidas');

        // Comparar Hash
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.redirect('/users/login?error=Credenciais inválidas');

        // Verificar aprovação (Exceto Clientes)
        if (user.tipo !== 'cliente' && user.validado === false) {
            return res.redirect('/users/login?error=Conta não validada pelo administrador.');
        }

        const token = jwt.sign(
            { userId: user._id, nome: user.nome, tipo: user.tipo },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.cookie('auth_token', token, { httpOnly: true, path: '/' });

        switch (user.tipo) {
            case 'admin': return res.redirect('/admin/menuAdmin');
            case 'supermercado': return res.redirect('/users/menuSuper');
            case 'estafeta': return res.redirect('/estafeta/menuEstafeta');
            default: return res.redirect('/');
        }
    } catch (err) {
        res.redirect('/users/login?error=' + err.message);
    }
};

// --- GET: Logout ---
authController.logout = (req, res) => {
    res.clearCookie('auth_token', { path: '/' });
    res.redirect('/users/login');
};



module.exports = authController;