export function createTemperatureChart() {
  return Highcharts.chart('chart-temperature', {
    chart: { type: 'line', zoomType: 'x' },
    title: { text: 'Nhiệt Độ' },
    xAxis: { type: 'datetime', title: { text: 'Thời gian' } },
    yAxis: { title: { text: 'Nhiệt độ (°C)' } },
    series: [{ name: 'Temperature', data: [] }]
  });
}

export function createHumidityChart() {
  return Highcharts.chart('chart-humidity', {
    chart: { type: 'line', zoomType: 'x' },
    title: { text: 'Độ Ẩm' },
    xAxis: { type: 'datetime', title: { text: 'Thời gian' } },
    yAxis: { title: { text: 'Độ ẩm (%)' } },
    series: [{ name: 'Humidity', data: [] }]
  });
}

export function createPressureChart() {
  return Highcharts.chart('chart-pressure', {
    chart: { type: 'line', zoomType: 'x' },
    title: { text: 'Áp Suất' },
    xAxis: { type: 'datetime', title: { text: 'Thời gian' } },
    yAxis: { title: { text: 'Áp suất (hPa)' } },
    series: [{ name: 'Pressure', data: [] }]
  });
}