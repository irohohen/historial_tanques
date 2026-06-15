document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    const TODAY = new Date('2026-06-15T00:00:00');

    const DATA = {
        summary: {
            totalPlanned: 151,
            totalDelivered: 45,
            smallPlanned: 131,
            largePlanned: 20,
            smallDelivered: 25,
            largeDelivered: 20,
        },
        distribution: [
            { name: 'Cañon', small: 42, large: 5, delivered: 11 },
            { name: 'Esperanza', small: 24, large: 10, delivered: 11 },
            { name: 'Saman', small: 28, large: 3, delivered: 11 },
            { name: 'Velutini', small: 37, large: 1, delivered: 11 },
            { name: 'Base de Misiones', small: 0, large: 1, delivered: 1 },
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

    // --- Timer Logic ---
    function calculateRelativeTime(eventDate) {
        const start = new Date(eventDate);
        const diff = TODAY - start;
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${days}d ${hours}h ${minutes}m`;
    }

    // --- Render Timeline ---
    const timelineContainer = document.getElementById('timeline-container');
    DATA.events.forEach(event => {
        const timeAgo = calculateRelativeTime(event.date);
        const item = document.createElement('div');
        item.className = 'timeline-node space-y-2';
        item.innerHTML = `
            <div class="flex justify-between items-start">
                <h3 class="text-xl font-bold text-cyan-300">${event.title}</h3>
                <span class="text-xs font-mono bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded border border-cyan-500/30">
                    Hace ${timeAgo}
                </span>
            </div>
            <p class="text-slate-400 text-sm opacity-80">${event.description}</p>
            <p class="text-xs text-slate-500 font-medium">${event.date}</p>
        `;
        timelineContainer.appendChild(item);
    });

    // --- Render Table ---
    const tableBody = document.getElementById('distribution-table-body');
    DATA.distribution.forEach(item => {
        const total = item.small + item.large;
        const row = document.createElement('tr');
        row.className = 'border-b border-white/5 hover:bg-white/5 transition-colors';
        row.innerHTML = `
            <td class="p-4 font-medium">${item.name}</td>
            <td class="p-4 opacity-80">${item.small}</td>
            <td class="p-4 opacity-80">${item.large}</td>
            <td class="p-4 font-bold text-cyan-400">${total}</td>
        `;
        tableBody.appendChild(row);
    });

    // --- Render Chart ---
    const ctx = document.getElementById('deliveryChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: DATA.distribution.map(d => d.name),
            datasets: [
                {
                    label: 'Planificado',
                    data: DATA.distribution.map(d => d.small + d.large),
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    borderRadius: 8,
                },
                {
                    label: 'Entregado',
                    data: DATA.distribution.map(d => d.delivered),
                    backgroundColor: '#00ffff',
                    borderRadius: 8,
                }
            ]
        },
        options: {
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
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.5)' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: 'rgba(255, 255, 255, 0.5)' }
                }
            }
        }
    });

    // --- Update Stats ---
    const perc = ((DATA.summary.totalDelivered / DATA.summary.totalPlanned) * 100).toFixed(1);
    document.getElementById('delivery-percentage').innerText = `${perc}% del total`;
});
