// Post drafting workspace.
function renderBlueprints() {
    const container = document.getElementById('blueprintsWrapper');
    container.innerHTML = '';
    
    viralBlueprints.forEach((bp, idx) => {
        const card = document.createElement('div');
        card.className = 'p-3 bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800 rounded-xl cursor-pointer transition flex items-center justify-between';
        card.onclick = () => loadBlueprint(idx);
        card.innerHTML = `
            <div class="space-y-0.5 pointer-events-none">
                <span class="text-xs font-bold text-slate-200 block">${bp.title}</span>
                <span class="text-[11px] text-slate-500 line-clamp-1">${bp.hook.substring(0, 50)}...</span>
            </div>
            <span class="text-xs text-brand-cyan bg-brand-cyan/5 px-2 py-1 rounded border border-brand-cyan/15 font-bold">Load</span>
        `;
        container.appendChild(card);
    });
}

function loadBlueprint(idx) {
    const bp = viralBlueprints[idx];
    document.getElementById('postDraftInput').value = bp.hook + bp.body + "\n\n" + bp.cta;
    updateDashboardRealtime();
    saveSessionData();
    
    // Scroll user smoothly to post workspace so they can edit
    document.getElementById('postDraftInput').scrollIntoView({ behavior: 'smooth' });
}

function analyzeDraftPost() {
    const text = document.getElementById('postDraftInput').value;
    const feedback = expertSystem.analyzePostHook(text);

    // Update meters
    document.getElementById('hookMeterVal').innerText = feedback.hookScore + "%";
    document.getElementById('whiteMeterVal').innerText = feedback.formattingScore + "%";
    document.getElementById('emojiMeterVal').innerText = feedback.emojiScore + "%";
    document.getElementById('ctaMeterVal').innerText = feedback.ctaScore + "%";

    // Update details
    const detailBox = document.getElementById('postFeedbackDetails');
    
    if (feedback.suggestions.length > 0) {
        const list = feedback.suggestions.map(s => `<li class="flex items-start gap-1"><span class="text-amber-400">▹</span><span>${s}</span></li>`).join('');
        detailBox.innerHTML = `
            <p class="font-bold text-[11px] uppercase text-brand-cyan mb-2">${feedback.analysis}</p>
            <ul class="space-y-1.5 text-slate-400 font-sans text-[11px]">
                ${list}
            </ul>
        `;
    } else if (text.trim().length > 0) {
        detailBox.innerHTML = `
            <p class="font-bold text-[11px] uppercase text-emerald-400 mb-1">Draft Evaluation: High Quality</p>
            <p class="text-[11px] text-slate-400">Excellent balance of short paragraphs, optimal emojis, curiosity hook triggers, and CTA conversion paths. Tailored for LinkedIn organic distribution.</p>
        `;
    } else {
        detailBox.innerText = "Draft post to activate algorithm conversion analysis.";
    }
}

function improvePostFormat() {
    const text = document.getElementById('postDraftInput').value;
    if (!text || text.trim() === '') {
        alert("Provide a post draft in the workspace field first.");
        return;
    }
    const improved = expertSystem.improvePost(text);
    document.getElementById('postDraftInput').value = improved;
    updateDashboardRealtime();
    saveSessionData();
}
