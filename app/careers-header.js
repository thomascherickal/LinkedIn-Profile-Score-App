// Header career dropdown: open/close and the grouped checklist.
function renderCareersDropdown() {
    const container = document.getElementById('careersListContainer');
    container.innerHTML = '';

    const roles = expertSystem.dictionaries.roles;
    
    // Let's divide 80 roles into 4 groups for premium design aesthetics
    const groups = {
        "Technical & Architecture": [],
        "Leadership & Strategy": [],
        "Marketing, Sales & Creative": [],
        "Professional, Academic & Medical": []
    };

    // Heuristic routing into groups
    Object.keys(roles).forEach(key => {
        const r = roles[key];
        if (key === 'educator_teacher' || key === 'attorney_lawyer' || key === 'academic_professor' || key === 'historian' || key === 'medical_doctor' || key === 'medical_surgeon' || key === 'psychologist' || key === 'translator_linguist' || key === 'real_estate_broker') {
            groups["Professional, Academic & Medical"].push({ key, title: r.title });
        } else if (key === 'graphic_artist' || key === 'technical_writer_author' || key === 'journalist' || key === 'brand_strategist' || key === 'creative_director' || key === 'content_strategist' || key === 'public_relations' || key.includes('marketer') || key.includes('sales') || key === 'seo_specialist') {
            groups["Marketing, Sales & Creative"].push({ key, title: r.title });
        } else if (key.includes('engineer') || key.includes('dev') || key.includes('architect') || key === 'dba' || key.includes('admin') || key.includes('data') || key === 'mathematician' || key === 'physicist') {
            groups["Technical & Architecture"].push({ key, title: r.title });
        } else {
            groups["Leadership & Strategy"].push({ key, title: r.title });
        }
    });

    // Populate groups
    Object.keys(groups).forEach(gName => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'space-y-2';
        groupDiv.innerHTML = `<h4 class="text-xs font-bold uppercase tracking-wider text-brand-cyan">${gName}</h4>`;
        
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 gap-1.5';
        
        groups[gName].forEach(role => {
            const label = document.createElement('label');
            const isChecked = selectedCareerKeys.includes(role.key);
            
            label.className = `flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition select-none hover:bg-slate-800/80 text-slate-300 text-xs`;
            label.innerHTML = `
                <input type="checkbox" value="${role.key}" ${isChecked ? 'checked' : ''} onchange="toggleCareerSelection(event)" class="rounded border-slate-700 bg-brand-dark focus:ring-brand-cyan text-brand-cyan cursor-pointer w-4 h-4">
                <span class="truncate">${role.title}</span>
            `;
            grid.appendChild(label);
        });
        
        groupDiv.appendChild(grid);
        container.appendChild(groupDiv);
    });

    updateSelectedPills();
}
