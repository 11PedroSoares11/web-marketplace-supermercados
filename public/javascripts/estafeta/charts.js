function inicializarGraficoGanhos(chartData) {
    google.charts.load('current', {'packages':['corechart']});
    google.charts.setOnLoadCallback(drawChart);

    function drawChart() {
        const data = new google.visualization.DataTable();
        data.addColumn('string', 'Dia');
        data.addColumn('number', 'Ganhos (€)');
        
        data.addRows(chartData);

        const options = {
            curveType: 'function',
            legend: { position: 'none' },
            colors: ['#198754'], 
            areaOpacity: 0.1,
            lineWidth: 4,
            chartArea: { width: '90%', height: '80%' },
            hAxis: { 
                textStyle: { color: '#888', fontSize: 11 },
                gridlines: { count: 0 } 
            },
            vAxis: { 
                gridlines: { color: '#f5f5f5' },
                textStyle: { color: '#aaa' },
                baselineColor: '#eee'
            },
            pointsVisible: true,
            pointSize: 8,
            animation: {
                startup: true,
                duration: 1000,
                easing: 'out'
            }
        };

        const container = document.getElementById('weekly_chart');
        if (container) {
            const chart = new google.visualization.AreaChart(container);
            chart.draw(data, options);
        }
    }

    // Redimensionar quando a janela mudar
    window.addEventListener('resize', drawChart);
}