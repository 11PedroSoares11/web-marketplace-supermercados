
const calcularValorTotal = function () {
    this.valorTotal = this.produtos.reduce((total, produto) => {
        return total + (produto.subtotal || 0);
    }, 0) + (this.custoEntrega || 0);
};

module.exports = {
    calcularValorTotal
};
