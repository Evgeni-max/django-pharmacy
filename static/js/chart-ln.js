// Chart.js: ln(1 - x)
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('chart-ln');
  if (!canvas || typeof Chart === 'undefined') return;

  const ctx = canvas.getContext('2d');
  const saveBtn = document.getElementById('chart-save');
  const nInput = document.getElementById('chart-n');

  function generateData(n) {
    const xs = [];
    const series = [];
    const math = [];
    for (let x = -0.9; x <= 0.9; x += 0.1) {
      xs.push(Number(x.toFixed(2)));
      // Ряд: ln(1 - x) = - Σ x^k / k
      let sum = 0;
      for (let k = 1; k <= n; k += 1) {
        sum -= Math.pow(x, k) / k;
      }
      series.push(sum);
      math.push(Math.log(1 - x));
    }
    return { xs, series, math };
  }

  let n = Number(nInput.value) || 5;
  let { xs, series, math } = generateData(n);

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: xs,
      datasets: [
        {
          label: `Ряд ln(1 - x), n = ${n}`,
          data: series,
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.2,
        },
        {
          label: 'Math.log(1 - x)',
          data: math,
          borderColor: 'rgba(255, 99, 132, 1)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.2,
        },
      ],
    },
    options: {
      responsive: true,
      animation: {
        duration: 1500,
      },
      plugins: {
        legend: {
          display: true,
        },
        title: {
          display: true,
          text: 'Сравнение разложения ln(1 - x) в ряд и функции Math.log(1 - x)',
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'x',
          },
        },
        y: {
          title: {
            display: true,
            text: 'F(x)',
          },
        },
      },
    },
  });

  nInput.addEventListener('change', () => {
    n = Number(nInput.value) || 5;
    ({ xs, series, math } = generateData(n));
    chart.data.labels = xs;
    chart.data.datasets[0].data = series;
    chart.data.datasets[0].label = `Ряд ln(1 - x), n = ${n}`;
    chart.data.datasets[1].data = math;
    chart.update();
  });

  saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'ln1x_chart.png';
    link.click();
  });
});

