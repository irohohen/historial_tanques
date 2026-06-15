document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    const TODAY = () => new Date();

    const DATA = {
        summary: {
            totalPlanned: 151,
            smallPlanned: 131,
            largePlanned: 20,
        },
        distribution: [
            { 
                name: 'Cañon', 
                small: 42, 
                large: 5, 
                deliveries: [
                    { date: '2026-06-06', small: 6, large: 5 }
                ] 
            },
            { 
                name: 'Esperanza', 
                small: 24, 
                large: 10, 
                deliveries: [
                    { date: '2026-06-06', small: 1, large: 10 }
                ] 
            },
            { 
                name: 'Saman', 
                small: 28, 
                large: 3, 
                deliveries: [
                    { date: '2026-06-06', small: 8, large: 3 }
                ] 
            },
            { 
                name: 'Velutini', 
                small: 37, 
                large: 1, 
                deliveries: [
                    { date: '2026-06-06', small: 10, large: 1 }
                ] 
            },
            { 
                name: 'Base de Misiones', 
                small: 0, 
                large: 1, 
                deliveries: [
                    { date: '2026-06-06', small: 0, large: 1 }
                ] 
            },
        ],
        events: [
            { 
                date: '2026-03-24', 
                title: 'Compra de Tanques', 
                description: 'Adquisición de 151 tanques (131 pequeños y 20 grandes) para el proyecto.',
                icon: 'shopping-cart'
            },
            { 
                date: '2026-04-13', 
                title: 'Fecha Límite de Entrega', 
                description: 'Plazo establecido de 20 días posteriores a la compra para la entrega total.',
                icon: 'alert-circle'
            },
            { 
                date: '2026-06-06', 
                title: 'Primera Entrega Parcial', 
                description: 'Entrega de 45 tanques: 11 para cada comunidad principal y 1 para la base de misiones.',
                icon: 'truck'
            },
        ]
    };

    // --- Helper Functions ---
    function getTotalsForCommunity(community) {
        return community.deliveries.reduce((acc, curr) => {
            acc.small += curr.small;
            acc.large += curr.large;
            acc.total += (curr.small + curr.large);
            return acc;
        }, { small: 0, large: 0, total: 0 });
    }

    function getGlobalTotals() {
        return DATA.distribution.reduce((acc, community) => {
            const totals = getTotalsForCommunity(community);
            acc.small += totals.small;
            acc.large += totals.large;
            acc.total += totals.total;
            return acc;
        }, { small: 0, large: 0, total: 0 });
    }

    function calculateRelativeTime(eventDate) {
        const start = new Date(eventDate);
        const diff = TODAY() - start;
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${days}d ${hours}h ${minutes}m`;
    }

    // --- Render Timeline ---
    const timelineContainer = document.getElementById('timeline-container');
    DATA.events.forEach((event, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-node space-y-2';
        item.innerHTML = `
            <div class="flex justify-between items-start">
                <h3 class="text-xl font-bold text-cyan-300">${event.title}</h3>
                <span id="timer-${index}" class="text-xs font-mono bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded border border-cyan-500/30">
                    Calculando...
                </span>
            </div>
            <p class="text-slate-400 text-sm opacity-80">${event.description}</p>
            <p class="text-xs text-slate-500 font-medium">${event.date}</p>
        `;
        timelineContainer.appendChild(item);
    });

    function updateTimers() {
        DATA.events.forEach((event, index) => {
            const timerEl = document.getElementById(`timer-${index}`);
            if (timerEl) {
                timerEl.innerText = `Hace ${calculateRelativeTime(event.date)}`;
            }
        });
    }

    // --- Render Table ---
    const tableBody = document.getElementById('distribution-table-body');
    DATA.distribution.forEach(community => {
        const totals = getTotalsForCommunity(community);
        const row = document.createElement('tr');
        row.className = 'border-b border-white/5 hover:bg-white/5 transition-colors';
        row.innerHTML = `
            <td class="p-4 font-medium">${community.name}</td>
            <td class="p-4 opacity-80">${community.small} <span class="text-xs text-cyan-400 ml-2">(${totals.small} entregados)</span></td>
            <td class="p-4 opacity-80">${community.large} <span class="text-xs text-cyan-400 ml-2">(${totals.large} entregados)</span></td>
            <td class="p-4 font-bold text-cyan-400">${community.small + community.large} <span class="text-xs text-white/50 ml-2">(${totals.total} entregados)</span></td>
        `;
        tableBody.appendChild(row);
    });

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: 'rgba(255, 255, 255, 0.7)',
                    font: { family: 'Inter, sans-serif', size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(10, 25, 47, 0.9)',
                titleColor: '#00ffff',
                bodyColor: '#fff',
                borderColor: 'rgba(0, 255, 255, 0.3)',
                borderWidth: 1
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                stacked: true,
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            },
            x: {
                stacked: true,
                grid: { display: false },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            }
        }
    };

    // --- Small Tanks Chart ---
    const ctxSmall = document.getElementById('deliveryChart').getContext('2d');
    new Chart(ctxSmall, {
        type: 'bar',
        data: {
            labels: DATA.distribution.map(d => d.name),
            datasets: [
                {
                    label: 'Pequeños Entregados',
                    data: DATA.distribution.map(d => getTotalsForCommunity(d).small),
                    backgroundColor: '#00ffff',
                    borderRadius: 8,
                },
                {
                    label: 'Pequeños Pendientes',
                    data: DATA.distribution.map(d => d.small - getTotalsForCommunity(d).small),
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    borderRadius: 8,
                }
            ]
        },
        options: chartOptions
    });

    // --- Total Delivery Chart (Small + Large) ---
    const ctxTotal = document.getElementById('totalDeliveryChart').getContext('2d');
    new Chart(ctxTotal, {
        type: 'bar',
        data: {
            labels: DATA.distribution.map(d => d.name),
            datasets: [
                {
                    label: 'Total Entregados',
                    data: DATA.distribution.map(d => getTotalsForCommunity(d).total),
                    backgroundColor: '#3b82f6',
                    borderRadius: 8,
                },
                {
                    label: 'Total Pendientes',
                    data: DATA.distribution.map(d => (d.small + d.large) - getTotalsForCommunity(d).total),
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    borderRadius: 8,
                }
            ]
        },
        options: chartOptions
    });

    // --- Update Stats & Dashboard ---
    const globalTotals = getGlobalTotals();
    
    document.getElementById('stat-total').innerText = DATA.summary.totalPlanned;
    document.getElementById('stat-delivered').innerText = globalTotals.total;
    
    const perc = ((globalTotals.total / DATA.summary.totalPlanned) * 100).toFixed(1);
    document.getElementById('delivery-percentage').innerText = `${perc}% del total`;

    // Badge for Large Tanks
    if (globalTotals.large >= DATA.summary.largePlanned) {
        document.getElementById('badge-large-tanks').classList.remove('hidden');
    }

    // Start Timers
    updateTimers();
    setInterval(updateTimers, 60000);
});
