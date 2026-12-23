// Selected career pills and their removal.
function updateSelectedPills() {
    const wrapper = document.getElementById('selectedPillsWrapper');
    wrapper.innerHTML = '';
    const roles = expertSystem.dictionaries.roles;

    // Populate pills
    selectedCareerKeys.forEach(key => {
        const pill = document.createElement('span');
        pill.className = "px-2.5 py-1 text-xs rounded-full border border-brand-cyan bg-brand-cyan/10 text-brand-cyan font-semibold flex items-center gap-1 select-none animate-delay-100";
        pill.innerHTML = `
            <span>${roles[key].title}</span>
            <button onclick="removeCareerPill('${key}')" class="text-brand-cyan hover:text-white font-bold ml-1 text-xs select-none">×</button>
        `;
        wrapper.appendChild(pill);
    });
}

function removeCareerPill(key) {
    if (selectedCareerKeys.length > 1) {
        selectedCareerKeys = selectedCareerKeys.filter(k => k !== key);
        
        // Uncheck in dropdown menu list
        const container = document.getElementById('careersListContainer');
        const checkbox = container.querySelector(`input[value="${key}"]`);
        if (checkbox) checkbox.checked = false;

        updateSelectedPills();
        updateDashboardRealtime();
        saveSessionData();
    } else {
        alert("A minimum of one target career path must remain selected.");
    }
}
