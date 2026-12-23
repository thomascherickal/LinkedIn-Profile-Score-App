// Overall score, dimension cards and the verdict text.
function renderDimensionCard(dim) {
    const card = document.createElement('div');
    card.className = 'glass-panel p-6 rounded-2xl flex flex-col space-y-4';

    let editsHtml = '';
    if (dim.data.edits && dim.data.edits.length > 0) {
        const editsList = dim.data.edits.map(edit => `<li class="flex items-start text-xs"><span class="text-brand-cyan mr-2 mt-0.5">▹</span><span>${edit}</span></li>`).join('');
        editsHtml = `
            <div class="mt-2 pt-3 border-t border-slate-800/80">
                <h5 class="text-brand-blue font-bold text-[11px] uppercase tracking-wider mb-2 flex items-center">
                    <svg class="w-3.5 h-3.5 mr-1 text-brand-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg> 
                    Heuristics Action Directives
                </h5>
                <ul class="text-slate-400 space-y-2.5">
                    ${editsList}
                </ul>
            </div>
        `;
    }

    card.innerHTML = `
        <div class="flex justify-between items-center border-b border-[#00f2fe]/10 pb-3">
            <span class="font-bold text-white font-outfit text-base">${dim.name}</span>
            <span class="gradient-text font-black text-lg">${dim.data.score}%</span>
        </div>
        <div class="text-slate-300 text-xs sm:text-sm leading-relaxed space-y-2">
            <h4 class="text-brand-cyan font-bold uppercase tracking-wider text-[10px]">Diagnostic Audit</h4>
            <p>${dim.data.analysis}</p>
        </div>
        ${editsHtml}
    `;
    return card;
}

function displayDiagnosticResults(avg, dims) {
    document.getElementById('scoreText').innerText = avg + "%";
    renderScoreChart(avg);

    const container = document.getElementById('dimensionBreakdown');
    container.innerHTML = '';
    dims.forEach((dim) => container.appendChild(renderDimensionCard(dim)));

    const verdict = VERDICTS.find(v => avg >= v.min);
    const scoreLabel = document.getElementById('scoreLabel');
    scoreLabel.className = verdict.labelClass;
    scoreLabel.innerText = verdict.level;
    document.getElementById('verdictHeadline').innerText = verdict.level;
    document.getElementById('finalVerdict').innerText = verdict.desc;
}
