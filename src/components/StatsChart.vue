<template>
  <div class="charts">
    <div class="chart-card">
      <h4>Распределение по факультетам</h4>
      <canvas ref="facultyCanvas" width="400" height="240"></canvas>
    </div>
    <div class="chart-card">
      <h4>Распределение по кластерам</h4>
      <canvas ref="clusterCanvas" width="400" height="240"></canvas>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import Chart from 'chart.js/auto';

const props = defineProps({
  facultyData: { type: Object, default: () => ({}) },
  clusterData: { type: Object, default: () => ({}) },
});

const facultyCanvas = ref(null);
const clusterCanvas = ref(null);
let facultyChart = null;
let clusterChart = null;
let parallaxCleanup = null;

function buildFacultyChart() {
  if (!facultyCanvas.value) return;
  const labels = Object.keys(props.facultyData || {});
  const data = labels.map(l => props.facultyData[l] || 0);
  const colors = labels.map((_, i) => [
    ['#a5b4fc','#7dd3fc','#fdba74','#fda4af','#fcd34d','#6ee7b7','#c4b5fd','#99f6e4'][i % 8]
  ][0]);

  if (facultyChart) facultyChart.destroy();
  facultyChart = new Chart(facultyCanvas.value.getContext('2d'), {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 10,
        spacing: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } },
        tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', padding: 10, displayColors: true },
      },
      animation: { duration: 900, easing: 'easeOutQuart', animateScale: true }
    }
  });
}

function buildClusterChart() {
  if (!clusterCanvas.value) return;
  const labels = Object.keys(props.clusterData || {});
  const data = labels.map(l => props.clusterData[l] || 0);
  const colors = labels.map((_, i) => [
    ['#86efac', '#7dd3fc', '#d8b4fe', '#fdba74'][i % 4]
  ][0]);

  if (clusterChart) clusterChart.destroy();
  clusterChart = new Chart(clusterCanvas.value.getContext('2d'), {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 10,
        spacing: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } },
        tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', padding: 10, displayColors: true },
      },
      animation: { duration: 900, easing: 'easeOutQuart', animateScale: true }
    }
  });
}

onMounted(() => {
  buildFacultyChart();
  buildClusterChart();
  const cards = Array.from(document.querySelectorAll('.chart-card'));
  const listeners = cards.map((card) => {
    const onMove = (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--px', (x * 5).toFixed(2));
      card.style.setProperty('--py', (y * 5).toFixed(2));
    };
    const onLeave = () => {
      card.style.setProperty('--px', '0');
      card.style.setProperty('--py', '0');
    };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    return { card, onMove, onLeave };
  });
  parallaxCleanup = () => {
    listeners.forEach(({ card, onMove, onLeave }) => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
    });
  };
});

watch(() => props.facultyData, buildFacultyChart, { deep: true });
watch(() => props.clusterData, buildClusterChart, { deep: true });

onBeforeUnmount(() => {
  if (facultyChart) facultyChart.destroy();
  if (clusterChart) clusterChart.destroy();
  if (parallaxCleanup) parallaxCleanup();
});
</script>

<style scoped>
.charts { display:flex; gap:1rem; flex-wrap:wrap; }
.chart-card {
  flex:1 1 360px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 14px;
  height: 280px;
  box-sizing: border-box;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  position: relative;
  overflow: hidden;
  transform: perspective(900px) translate3d(calc(var(--px, 0) * 1px), calc(var(--py, 0) * 1px), 0);
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}
.chart-card::before {
  content: '';
  position: absolute;
  inset: -40%;
  background: radial-gradient(circle at 20% 20%, rgba(99,102,241,0.15), transparent 45%),
              radial-gradient(circle at 80% 10%, rgba(14,165,233,0.15), transparent 40%),
              radial-gradient(circle at 70% 80%, rgba(249,115,22,0.12), transparent 45%);
  opacity: 0.9;
  transform: translate3d(calc(var(--px, 0) * -0.35px), calc(var(--py, 0) * -0.35px), 0);
  transition: transform 0.22s ease;
  pointer-events: none;
}
.chart-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 14px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.8);
  pointer-events: none;
}
.chart-card:hover {
  border-color: #cbd5f5;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.12);
}
.chart-card h4 {
  margin: 0 0 8px 0;
  font-size: 1rem;
  color: #0f172a;
  position: relative;
  z-index: 1;
}
canvas {
  width: 100% !important;
  height: 210px !important;
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 8px 16px rgba(15, 23, 42, 0.08));
}
</style>
