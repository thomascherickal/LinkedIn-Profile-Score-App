// Keeps the career checkboxes in step across the page.
function selectedTitles() {
    const roles = expertSystem.dictionaries.roles;
    return selectedCareerKeys.map(k => roles[k].title).join(', ');
}

function syncCheckboxesState() {
    // Update header checkboxes
    document.querySelectorAll('#careersListContainer input[type="checkbox"]').forEach(cb => {
        cb.checked = selectedCareerKeys.includes(cb.value);
    });

    // Update all section mini-dropdown checkboxes and texts
    document.querySelectorAll('.section-career-picker').forEach(container => {
        const sectionId = container.getAttribute('data-section-id');
        document.querySelectorAll(`#menu-${sectionId} input[type="checkbox"]`).forEach(cb => {
            cb.checked = selectedCareerKeys.includes(cb.value);
        });
        document.getElementById(`text-${sectionId}`).innerText = selectedTitles();
    });
}

function renderMiniCheckboxesMarkup(sectionId) {
    const roles = expertSystem.dictionaries.roles;
    let markup = '';
    
    Object.keys(roles).forEach(key => {
        const r = roles[key];
        const isChecked = selectedCareerKeys.includes(key);
        markup += `
            <label class="flex items-center gap-2.5 p-1.5 rounded hover:bg-slate-800/80 cursor-pointer transition select-none text-slate-300 font-sans font-medium text-[11px]">
                <input type="checkbox" value="${key}" ${isChecked ? 'checked' : ''} onchange="toggleCareerSelectionMini(event, '${key}')" class="rounded border-slate-700 bg-brand-dark focus:ring-brand-cyan text-brand-cyan cursor-pointer w-3.5 h-3.5 shrink-0">
                <span class="truncate">${r.title}</span>
            </label>
        `;
    });
    return markup;
}

function renderSectionCareerPickers() {
    const containers = document.querySelectorAll('.section-career-picker');
    
    containers.forEach(container => {
        const sectionId = container.getAttribute('data-section-id');
        const menuId = `menu-${sectionId}`;
        const textId = `text-${sectionId}`;
        const arrowId = `arrow-${sectionId}`;
        
        
        container.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-brand-dark-card border border-brand-cyan/15 rounded-2xl text-[11px] relative z-30 mb-2 glass-panel">
                <div class="space-y-0.5 shrink-0">
                    <span class="text-slate-400 font-bold uppercase tracking-wider block font-outfit text-xs">🎯 Target Careers in this Section:</span>
                    <span class="text-slate-500 font-sans block">Modify targets below to recalculate section alignments dynamically</span>
                </div>
                
                <!-- Compact Dropdown trigger -->
                <div class="relative flex-1 sm:max-w-xs z-30">
                    <button type="button" onclick="toggleMiniDropdown(event, '${menuId}', '${arrowId}')" class="w-full bg-brand-dark/95 border border-brand-cyan/20 rounded-xl px-3 py-2 text-slate-300 font-semibold flex items-center justify-between text-left hover:border-brand-cyan select-none transition">
                        <span class="truncate pr-1 text-slate-300" id="${textId}">${selectedTitles()}</span>
                        <svg class="w-3.5 h-3.5 text-brand-cyan shrink-0 transition-transform duration-200" id="${arrowId}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    
                    <!-- Checkbox list menu -->
                    <div id="${menuId}" class="hidden absolute top-[110%] right-0 w-[280px] bg-brand-dark/95 backdrop-blur-2xl border border-brand-cyan/25 rounded-xl p-2.5 shadow-2xl z-50 max-h-[180px] overflow-y-auto space-y-1.5 scrollbar-thin">
                        ${renderMiniCheckboxesMarkup(sectionId)}
                    </div>
                </div>
            </div>
        `;
    });
}
