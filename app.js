require('dotenv').config();

const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const session = require('express-session');

const usersRouter = require('./routes/users');
const productRouter = require('./routes/products');
const adminRouter = require('./routes/admin');
const estafetaRouter = require('./routes/estafeta');
const supermercadoRouter = require('./routes/supermarket');
const encomendasRouter = require('./routes/encomendas');
const posRouter = require('./routes/pos');

const app = express();

mongoose.Promise = global.Promise;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Atlas ligado!');
    })
    .catch((err) => {
        console.error('Erro ao ligar ao MongoDB:', err);
    });

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'pos_session_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 horas
}));

app.use((req, res, next) => {
    const token = req.cookies?.auth_token;

    res.locals.userName = null;
    res.locals.userType = null;

    if (token) {
        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET || 'chave_provisoria'
            );

            res.locals.userName = decoded.nome || null;
            res.locals.userType = decoded.tipo || null;
        } catch (err) {
            res.locals.userName = null;
            res.locals.userType = null;
        }
    }

    next();
});

app.get('/', (req, res) => {
    res.render('Menus/menu');
});

app.use('/admin', adminRouter);
app.use('/users', usersRouter);
app.use('/products', productRouter);
app.use('/estafeta', estafetaRouter);
app.use('/supermercado', supermercadoRouter);
app.use('/encomendas', encomendasRouter);
app.use('/pos', posRouter);

app.use((req, res, next) => {
    next(createError(404));
});

app.use((err, req, res, next) => {
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    res.status(err.status || 500);
    res.render('error', {
        numError: err.status || 500,
        message: err.message,
        error: req.app.get('env') === 'development' ? err : {}
    });
});

module.exports = app;