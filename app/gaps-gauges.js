// Circular gauges: one match score per selected career.
function matchLabelFor(score) {
    if (score >= 80) return { cls: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", text: "Excellent Match" };
    if (score >= 50) return { cls: "text-brand-blue bg-brand-blue/10 border-brand-blue/20", text: "Moderate Match" };
    return { cls: "text-rose-500 bg-rose-500/10 border-rose-500/20", text: "Mismatch" };
}

function renderGapGauge(results) {
    const card = document.createElement('div');
    card.className = 'glass-panel p-5 rounded-2xl flex flex-col justify-center items-center text-center';
    const { cls: matchLabelClass, text: matchLabelText } = matchLabelFor(results.score);

    // Gauge dashoffset calculation
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (results.score / 100) * circumference;

    card.innerHTML = `
                <h4 class="text-xs font-bold text-slate-300 line-clamp-1 mb-2 font-outfit h-5">${results.roleTitle}</h4>
                <div class="relative w-28 h-28 flex items-center justify-center mb-2">
                    <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="35" stroke="rgba(255,255,255,0.05)" stroke-width="7" fill="transparent"/>
                        <circle cx="50" cy="50" r="35" stroke="url(#cyanBlueGrad)" stroke-width="7" fill="transparent" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" class="progress-ring-circle"/>
                    </svg>
                    <span class="absolute text-2xl font-black font-outfit text-white">${results.score}%</span>
                </div>
                <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded border ${matchLabelClass}">${matchLabelText}</span>
            `;
    return card;
}

function renderGapGauges(skillsVal) {
    const container = document.getElementById('selectedCareersGaugesContainer');
    container.innerHTML = '';
    selectedCareerKeys.forEach(roleKey => {
        container.appendChild(renderGapGauge(expertSystem.runGapAnalysis(skillsVal, roleKey)));
    });
}
