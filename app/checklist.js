// The roadmap checklist.
function generateChecklist(dimensions) {
    checklistTasks = [];
    completedTaskIndexes.clear();

    // 1. Get generic diagnostics tasks
    dimensions.forEach((dim) => {
        if (dim.data.edits && dim.data.edits.length > 0) {
            dim.data.edits.forEach((edit) => {
                checklistTasks.push({
                    dimension: dim.name,
                    text: edit,
                    weight: Math.ceil((100 - dim.data.score) / dim.data.edits.length / 5.5) || 2
                });
            });
        }
    });

    // 2. ADD MORE ROADMAP DYNAMIC VARIATIONS BASED ON SELECTED CAREERS
    selectedCareerKeys.forEach(roleKey => {
        const roleItems = expertSystem.getRoleSpecificChecklist(roleKey);
        roleItems.forEach(item => {
            // Check duplicate text to prevent roadmap cluttering
            if (!checklistTasks.some(t => t.text === item.text)) {
                checklistTasks.push(item);
            }
        });
    });

    renderChecklist();
}

function renderChecklist() {
    const wrapper = document.getElementById('activeChecklistWrapper');
    
    if (checklistTasks.length === 0) {
        wrapper.innerHTML = `
            <div class="glass-panel p-6 rounded-2xl text-center py-12 text-slate-500 text-xs sm:text-sm">
                Audit items will populate dynamically once data coordinates are entered.
            </div>
        `;
        return;
    }

    wrapper.innerHTML = '';
    checklistTasks.forEach((task, idx) => {
        const row = document.createElement('div');
        const isChecked = completedTaskIndexes.has(idx);
        
        row.className = `glass-panel p-4 rounded-xl flex items-center justify-between gap-4 transition-all duration-300 ${isChecked ? 'opacity-60 bg-brand-cyan/5 border-emerald-500/20' : ''}`;
        row.innerHTML = `
            <div class="flex items-center gap-3">
                <div onclick="toggleTask(${idx})" class="checkbox-custom shrink-0 ${isChecked ? 'checked' : ''}"></div>
                <div class="space-y-0.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">${task.dimension}</span>
                    <p class="text-xs text-slate-300 leading-relaxed ${isChecked ? 'line-through text-slate-500' : ''}">${task.text}</p>
                </div>
            </div>
            <span class="text-[11px] font-bold text-brand-cyan bg-brand-cyan/5 px-2 py-0.5 rounded shrink-0">+${task.weight}% Simulated Score</span>
        `;
        wrapper.appendChild(row);
    });

    updateSimulatedScores();
}
