// Middleware para ProdutoEncomendaSchema
const calcularSubtotal = function () {
    this.subtotal = this.preco * this.quantidade;
};

const calcularSubtotalUpdate = function () {
    const update = this.getUpdate();
    if (update.$set && update.$set.preco && update.$set.quantidade) {
        update.$set.subtotal = update.$set.preco * update.$set.quantidade;
    }
};

module.exports = {
    calcularSubtotal,
    calcularSubtotalUpdate
};
