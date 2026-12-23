// Skill tag lists under the gauges: matched, missing (click to add) and legacy (click to prune).
function renderMatchTags(matchSet) {
    // Match Skills tags
    const matchWrapper = document.getElementById('matchSkillsWrapper');
    document.getElementById('matchSkillsCount').innerText = matchSet.size;
    if (matchSet.size > 0) {
        matchWrapper.innerHTML = Array.from(matchSet).map(s => `
            <span class="pill-tag px-2.5 py-1 text-xs text-slate-300 border border-emerald-500/20 rounded-md font-semibold select-none flex items-center gap-1">
                <span class="text-emerald-400 font-bold">✓</span> ${s}
            </span>
        `).join('');
    } else {
        matchWrapper.innerHTML = `<span class="text-xs text-slate-500">No alignments found. Expand your profile skills.</span>`;
    }
}

function renderMissingTags(missingMap) {
    // Missing skills tags (interactive + role-tags helper!)
    const missingWrapper = document.getElementById('missingSkillsWrapper');
    document.getElementById('missingSkillsCount').innerText = missingMap.size;
    if (missingMap.size > 0) {
        missingWrapper.innerHTML = Array.from(missingMap.keys()).map(s => {
            const rolesText = missingMap.get(s).join(', ');
            return `
                <button onclick="addSkillFromGap('${s.replace(/'/g, "\\'")}')" title="Required by: ${rolesText}" class="pill-tag px-2.5 py-1 text-xs text-slate-300 border border-brand-cyan/20 hover:border-brand-cyan rounded-md font-semibold flex items-center gap-1 transition">
                    <span class="text-brand-cyan font-bold">+</span> <span>${s}</span>
                    <span class="text-[10px] text-slate-500 font-normal truncate max-w-[80px]">(${missingMap.get(s)[0]})</span>
                </button>
            `;
        }).join('');
    } else {
        missingWrapper.innerHTML = `<span class="text-xs text-emerald-400 font-medium font-outfit">Perfect target alignment achieved across all selected tracks!</span>`;
    }
}

function renderLegacyTags(legacySet) {
    // Legacy Fluff to prune (interactive)
    const legacyWrapper = document.getElementById('legacySkillsWrapper');
    document.getElementById('legacySkillsCount').innerText = legacySet.size;
    if (legacySet.size > 0) {
        legacyWrapper.innerHTML = Array.from(legacySet).map(s => `
            <button onclick="pruneSkillFromGap('${s.replace(/'/g, "\\'")}')" class="pill-tag px-2.5 py-1 text-xs text-slate-300 border border-rose-500/20 hover:border-rose-500 rounded-md font-semibold flex items-center gap-1 transition">
                <span class="text-rose-500 font-bold">×</span> ${s}
            </button>
        `).join('');
    } else {
        legacyWrapper.innerHTML = `<span class="text-xs text-slate-500">Your profile contains no dilution keywords.</span>`;
    }
}
