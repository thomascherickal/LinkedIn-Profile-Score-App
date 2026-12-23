// The score ring and the empty state.
function displayDiagnosticResetState() {
    const container = document.getElementById('dimensionBreakdown');
    container.innerHTML = `
        <div class="glass-panel p-8 rounded-3xl text-center py-16 space-y-4">
            <div class="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-600">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            </div>
            <p class="text-xs sm:text-sm text-slate-500 font-medium font-outfit">Scorecard metrics will compile dynamically when data is entered in the Importer.</p>
        </div>
    `;
    document.getElementById('scoreText').innerText = "0%";
    document.getElementById('scoreLabel').innerText = "AWAITING DATA";
    document.getElementById('scoreLabel').className = "inline-block px-3 py-1 rounded-full text-xs font-black uppercase text-slate-500 bg-slate-500/10 border border-slate-500/20";
    document.getElementById('verdictHeadline').innerText = "Input Narrative Draft";
    document.getElementById('finalVerdict').innerText = "Provide profile data details in the fields above to automatically run heuristic scanner matrices.";
    
    renderScoreChart(0);
}

function renderScoreChart(score) {
    const ctx = document.getElementById('scoreChart').getContext('2d');
    if (chartInstance) chartInstance.destroy();
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, '#00f2fe');
    gradient.addColorStop(1, '#4facfe');

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [score, 100 - score],
                backgroundColor: [gradient, 'rgba(255, 255, 255, 0.05)'],
                borderWidth: 0,
                circumference: 240,
                rotation: 240,
                borderRadius: 8,
            }]
        },
        options: { 
            cutout: '84%', 
            plugins: { legend: { display: false } }, 
            animation: false,
            responsive: true,
            maintainAspectRatio: false
        }
    });
}
