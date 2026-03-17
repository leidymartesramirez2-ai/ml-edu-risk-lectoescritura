// ==================== TAILWIND CONFIG ====================
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                display: ['Crimson Pro', 'serif'],
                body: ['Inter', 'sans-serif'],
            },
            colors: {
                ink: {
                    50: '#fafaf9',
                    100: '#f5f5f4',
                    200: '#e7e5e4',
                    300: '#d6d3d1',
                    400: '#a8a29e',
                    500: '#78716c',
                    600: '#57534e',
                    700: '#44403c',
                    800: '#292524',
                    900: '#1c1917',
                },
                sage: {
                    50: '#f6f7f6',
                    100: '#e3e7e3',
                    200: '#c7d0c7',
                    300: '#a3b1a3',
                    400: '#7a8e7a',
                    500: '#5f745f',
                    600: '#4b5d4b',
                    700: '#3d4b3d',
                    800: '#323d32',
                    900: '#293329',
                },
                amber: {
                    50: '#fffbeb',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                    700: '#b45309',
                    800: '#92400e',
                    900: '#78350f',
                },
                rust: {
                    50: '#fef2f2',
                    100: '#fee2e2',
                    200: '#fecaca',
                    300: '#fca5a5',
                    400: '#f87171',
                    500: '#dc2626',
                    600: '#b91c1c',
                    700: '#991b1b',
                    800: '#7f1d1d',
                    900: '#450a0a',
                }
            }
        }
    }
};

// ==================== ACTUAL RESULTS ====================
const ACTUAL_RESULTS = {
    dataset: 395,
    accuracy: 84.7,
    f1Score: 82.3,
    silhouette: 0.41,
    clusters: 3,
    clusterDistribution: [142, 168, 85],
    confusionMatrix: {
        low: [124, 18, 3],
        medium: [14, 118, 22],
        high: [2, 12, 82]
    },
    metricsPerClass: {
        low: { precision: 0.89, recall: 0.86, f1: 0.87, support: 145 },
        medium: { precision: 0.80, recall: 0.77, f1: 0.78, support: 154 },
        high: { precision: 0.77, recall: 0.85, f1: 0.81, support: 96 }
    },
    featureImportance: {
        'Calif. Previas': 0.28,
        'Indicador Desemp.': 0.22,
        'Ausencias': 0.18,
        'Tiempo Estudio': 0.14,
        'Fallos Academicos': 0.10,
        'Edad': 0.05,
        'Apoyo Familiar': 0.03
    }
};

// ==================== DATA GENERATION ====================
function generateStudents(n) {
    const data = [];
    for (let i = 0; i < n; i++) {
        const cluster = i < 142 ? 0 : i < 310 ? 1 : 2;
        const base = cluster === 0 ? { calif: 16, aus: 4, tiempo: 14, fallos: 0 } :
                    cluster === 1 ? { calif: 12, aus: 12, tiempo: 8, fallos: 0.5 } :
                    { calif: 9, aus: 20, tiempo: 4, fallos: 1.5 };
        
        const califPrevias = Math.min(20, Math.max(0, base.calif + (Math.random() - 0.5) * 4));
        const ausencias = Math.max(0, Math.floor(base.aus + (Math.random() - 0.5) * 8));
        const tiempoEstudio = Math.max(0, base.tiempo + (Math.random() - 0.5) * 6);
        const fallos = Math.floor(Math.max(0, base.fallos + (Math.random() - 0.5) * 1));
        
        const riesgo = cluster === 0 ? (Math.random() > 0.1 ? 0 : 1) :
                      cluster === 1 ? (Math.random() > 0.6 ? 0 : Math.random() > 0.5 ? 1 : 2) :
                      (Math.random() > 0.3 ? 2 : 1);

        data.push({
            id: `EST-${String(i + 1).padStart(3, '0')}`,
            edad: Math.floor(Math.random() * 3) + 6,
            tiempoEstudio: tiempoEstudio.toFixed(1),
            ausencias,
            califPrevias: califPrevias.toFixed(1),
            fallos,
            indicador: Math.floor(Math.random() * 40) + (cluster === 0 ? 60 : cluster === 1 ? 40 : 20),
            cluster,
            riesgo
        });
    }
    return data;
}

const studentsData = generateStudents(ACTUAL_RESULTS.dataset);

// ==================== NAVIGATION ====================
function showSection(sectionId) {
    document.querySelectorAll('.section-content').forEach(s => s.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');
    
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll(`[data-tab="${sectionId}"]`).forEach(t => t.classList.add('active'));
    
    document.getElementById('mobileMenu').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== PREDICTION LOGIC ====================
function predictRisk(features) {
    let score = 0;
    score += features.ausencias > 15 ? 3 : features.ausencias > 8 ? 2 : 1;
    score += features.fallos * 2;
    score += features.califPrevias < 11 ? 3 : features.califPrevias < 14 ? 2 : 1;
    score += features.indicador < 50 ? 3 : features.indicador < 70 ? 2 : 1;
    score += features.tiempoEstudio < 5 ? 3 : features.tiempoEstudio < 10 ? 2 : 1;
    score += features.apoyoFamiliar === 0 ? 2 : 0;
    score += features.edad > 9 ? 1 : 0;

    let prediction;
    if (score <= 7) prediction = 0;
    else if (score <= 12) prediction = 1;
    else prediction = 2;

    const factors = [];
    if (features.ausencias > 15) factors.push({ name: 'Ausencias elevadas', value: `${features.ausencias} dias`, severity: 'high' });
    if (features.fallos > 0) factors.push({ name: 'Fallos academicos previos', value: features.fallos, severity: 'high' });
    if (features.califPrevias < 11) factors.push({ name: 'Calificaciones bajas', value: features.califPrevias, severity: 'high' });
    if (features.indicador < 50) factors.push({ name: 'Indicador de desempeno bajo', value: `${features.indicador}%`, severity: 'medium' });
    if (features.tiempoEstudio < 5) factors.push({ name: 'Tiempo de estudio insuficiente', value: `${features.tiempoEstudio}h/sem`, severity: 'medium' });
    if (features.apoyoFamiliar === 0) factors.push({ name: 'Sin apoyo familiar', value: 'No', severity: 'medium' });

    return { prediction, factors };
}

function handlePrediction(e) {
    e.preventDefault();
    
    const features = {
        edad: parseInt(document.getElementById('inputEdad').value),
        tiempoEstudio: parseFloat(document.getElementById('inputTiempo').value),
        ausencias: parseInt(document.getElementById('inputAusencias').value),
        fallos: parseInt(document.getElementById('inputFallos').value),
        califPrevias: parseFloat(document.getElementById('inputCalif').value),
        indicador: parseInt(document.getElementById('inputIndicador').value),
        apoyoFamiliar: parseInt(document.getElementById('inputApoyo').value)
    };

    const result = predictRisk(features);
    
    const indicator = document.getElementById('riskIndicator');
    const label = document.getElementById('riskLabel');
    const desc = document.getElementById('riskDescription');
    const details = document.getElementById('riskDetails');
    const factorsEl = document.getElementById('riskFactors');
    const recs = document.getElementById('recommendations');
    const recsList = document.getElementById('recommendationsList');

    const config = {
        0: { bg: '#5f745f', text: 'B', label: 'Riesgo Bajo', desc: 'El estudiante presenta un perfil favorable. Continue con el seguimiento regular.' },
        1: { bg: '#d97706', text: 'M', label: 'Riesgo Medio', desc: 'El estudiante requiere monitoreo cercano y apoyo pedagogico diferenciado.' },
        2: { bg: '#dc2626', text: 'A', label: 'Riesgo Alto', desc: 'El estudiante requiere intervencion inmediata y apoyo intensivo en lectoescritura.' }
    };

    const c = config[result.prediction];
    indicator.style.backgroundColor = c.bg;
    indicator.innerHTML = `<span class="text-3xl font-bold text-white">${c.text}</span>`;
    label.textContent = c.label;
    label.style.color = c.bg;
    desc.textContent = c.desc;

    details.classList.remove('hidden');
    factorsEl.innerHTML = result.factors.length > 0 ? result.factors.map(f => `
        <div class="flex items-center gap-2 p-2 rounded ${f.severity === 'high' ? 'bg-rust-50' : 'bg-amber-50'}">
            <div class="w-2 h-2 rounded-full ${f.severity === 'high' ? 'bg-rust-500' : 'bg-amber-500'}"></div>
            <span class="text-xs font-medium text-ink-700">${f.name}</span>
            <span class="ml-auto text-xs text-ink-500">${f.value}</span>
        </div>
    `).join('') : '<p class="text-xs text-ink-500">No se identificaron factores de riesgo significativos.</p>';

    const allRecs = {
        0: ['Mantener el nivel de apoyo actual.', 'Continuar fomentando habitos de lectura.', 'Evaluaciones periodicas de seguimiento.'],
        1: ['Implementar sesiones de refuerzo lectoescritor.', 'Incrementar tiempo de lectura supervisada.', 'Comunicacion regular con la familia.', 'Asignar companero tutor para actividades de lectura.'],
        2: ['Intervencion individualizada con especialista.', 'Reducir tamano de grupo para actividades de lectoescritura.', 'Reunion con padres para plan de apoyo en casa.', 'Evaluacion psicopedagogica complementaria.', 'Seguimiento semanal de progreso.']
    };

    recs.classList.remove('hidden');
    recsList.innerHTML = allRecs[result.prediction].map(r => `
        <div class="flex items-start gap-2 p-2 bg-ink-50 rounded">
            <svg class="w-4 h-4 text-sage-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
            </svg>
            <span class="text-xs text-ink-600">${r}</span>
        </div>
    `).join('');
}

// ==================== TABLE RENDERING ====================
function renderTable(filter = 'all') {
    const tbody = document.getElementById('studentsTable');
    let filtered = studentsData;
    
    if (filter !== 'all') {
        const riskMap = { low: 0, medium: 1, high: 2 };
        filtered = studentsData.filter(s => s.riesgo === riskMap[filter]);
    }

    const display = filtered.slice(0, 25);
    tbody.innerHTML = display.map(s => `
        <tr class="table-row">
            <td class="px-5 py-3 font-medium text-ink-700">${s.id}</td>
            <td class="px-5 py-3 text-ink-600">${s.edad}</td>
            <td class="px-5 py-3 text-ink-600">${s.tiempoEstudio}h</td>
            <td class="px-5 py-3 text-ink-600">${s.ausencias}</td>
            <td class="px-5 py-3 text-ink-600">${s.califPrevias}</td>
            <td class="px-5 py-3 text-ink-600">${s.fallos}</td>
            <td class="px-5 py-3">
                <span class="risk-badge ${s.cluster === 0 ? 'risk-low' : s.cluster === 1 ? 'risk-medium' : 'risk-high'}">
                    Perfil ${s.cluster + 1}
                </span>
            </td>
            <td class="px-5 py-3">
                <span class="risk-badge ${s.riesgo === 0 ? 'risk-low' : s.riesgo === 1 ? 'risk-medium' : 'risk-high'}">
                    ${s.riesgo === 0 ? 'Bajo' : s.riesgo === 1 ? 'Medio' : 'Alto'}
                </span>
            </td>
        </tr>
    `).join('');
}

// ==================== CHARTS ====================
let riskChart, featureChart, clusterPieChart, clusterRadarChart;

function initCharts() {
    // Risk Distribution
    const riskCtx = document.getElementById('riskChart').getContext('2d');
    const riskCounts = [145, 154, 96];
    
    riskChart = new Chart(riskCtx, {
        type: 'doughnut',
        data: {
            labels: ['Riesgo Bajo', 'Riesgo Medio', 'Riesgo Alto'],
            datasets: [{
                data: riskCounts,
                backgroundColor: ['#5f745f', '#d97706', '#dc2626'],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } }
            },
            cutout: '65%'
        }
    });

    // Feature Importance
    const featureCtx = document.getElementById('featureChart').getContext('2d');
    const features = Object.entries(ACTUAL_RESULTS.featureImportance);
    
    featureChart = new Chart(featureCtx, {
        type: 'bar',
        data: {
            labels: features.map(f => f[0]),
            datasets: [{
                label: 'Importancia',
                data: features.map(f => f[1]),
                backgroundColor: '#44403c',
                borderRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: { legend: { display: false } },
            scales: {
                x: { beginAtZero: true, max: 0.35, grid: { display: false } },
                y: { grid: { display: false } }
            }
        }
    });

    // Cluster Pie
    const clusterCtx = document.getElementById('clusterPieChart').getContext('2d');
    clusterPieChart = new Chart(clusterCtx, {
        type: 'pie',
        data: {
            labels: ['Perfil Avanzado', 'Perfil Intermedio', 'Perfil en Riesgo'],
            datasets: [{
                data: ACTUAL_RESULTS.clusterDistribution,
                backgroundColor: ['#5f745f', '#d97706', '#dc2626'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, font: { size: 11 } } }
            }
        }
    });

    // Cluster Radar
    const radarCtx = document.getElementById('clusterRadarChart').getContext('2d');
    clusterRadarChart = new Chart(radarCtx, {
        type: 'radar',
        data: {
            labels: ['Calificaciones', 'Desempeno', 'Asistencia', 'Estudio', 'Apoyo'],
            datasets: [
                {
                    label: 'Avanzado',
                    data: [79, 82, 86, 70, 75],
                    backgroundColor: 'rgba(95, 116, 95, 0.2)',
                    borderColor: '#5f745f',
                    borderWidth: 2
                },
                {
                    label: 'Intermedio',
                    data: [60, 55, 62, 40, 50],
                    backgroundColor: 'rgba(217, 119, 6, 0.2)',
                    borderColor: '#d97706',
                    borderWidth: 2
                },
                {
                    label: 'En Riesgo',
                    data: [46, 35, 34, 20, 30],
                    backgroundColor: 'rgba(220, 38, 38, 0.2)',
                    borderColor: '#dc2626',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: { beginAtZero: true, max: 100, ticks: { stepSize: 20 } }
            },
            plugins: {
                legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, font: { size: 11 } } }
            }
        }
    });
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initCharts();
    renderTable();
    
    document.getElementById('predictionForm').addEventListener('submit', handlePrediction);
    document.getElementById('filterRisk').addEventListener('change', e => renderTable(e.target.value));
    
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.toggle('hidden');
    });
});