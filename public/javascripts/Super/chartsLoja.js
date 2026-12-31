// public/js/supermercado/chartsLoja.js

google.charts.load('current', { 'packages': ['corechart'] });
google.charts.setOnLoadCallback(initCharts);

function initCharts() {
    const vendasRaw = document.getElementById('vendas-data').getAttribute('data-stats');
    const produtosRaw = document.getElementById('produtos-data').getAttribute('data-stats');

    const statsVendas = JSON.parse(vendasRaw || '[]');
    const statsProdutos = JSON.parse(produtosRaw || '[]');

    drawVendasChart(statsVendas);
    drawProdutosChart(statsProdutos);
}

function drawVendasChart(stats) {
    const dataArray = [['Dia', 'Vendas (€)']];

    if (stats.length > 0) {
        stats.forEach(s => dataArray.push([s._id, s.total]));
    } else {
        dataArray.push(['Sem dados', 0]);
    }

    const data = google.visualization.arrayToDataTable(dataArray);
    const options = {
        title: 'Evolução de Faturação Diária',
        hAxis: { title: 'Dia' },
        vAxis: { minValue: 0, format: 'currency' },
        colors: ['#198754'],
        areaOpacity: 0.3,
        chartArea: { left: '10%', top: '15%', width: '85%', height: '70%' },
        legend: { position: 'bottom' },
        pointSize: 5
    };

    const chart = new google.visualization.AreaChart(document.getElementById('chart_vendas_area'));
    chart.draw(data, options);
}

function drawProdutosChart(stats) {
    const dataArray = [['Produto', 'Quantidade']];

    if (stats.length > 0) {
        stats.forEach(p => dataArray.push([p.nome, p.quantidade]));
    } else {
        dataArray.push(['Sem dados', 0]);
    }

    const data = google.visualization.arrayToDataTable(dataArray);
    const options = {
        title: 'Produtos mais Populares (Volume)',
        colors: ['#0d6efd'],
        areaOpacity: 0.4,
        chartArea: { left: '10%', top: '15%', width: '85%', height: '70%' },
        legend: { position: 'bottom' },
        pointSize: 5
    };

    const chart = new google.visualization.AreaChart(document.getElementById('chart_produtos_area'));
    chart.draw(data, options);
}

// Tornar responsivo
window.addEventListener('resize', initCharts);