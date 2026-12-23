// Selecting career targets from the header list or a section picker.
function applyCareerToggle(e, key) {
    if (e.target.checked) {
        if (!selectedCareerKeys.includes(key)) {
            selectedCareerKeys.push(key);
        }
    } else if (selectedCareerKeys.length > 1) {
        selectedCareerKeys = selectedCareerKeys.filter(k => k !== key);
    } else {
        e.target.checked = true;
        alert("A minimum of one target career path must remain selected.");
    }

    updateSelectedPills();
    syncCheckboxesState();
    updateDashboardRealtime();
    saveSessionData();
}

function toggleCareerSelection(e) {
    applyCareerToggle(e, e.target.value);
}

function toggleCareerSelectionMini(e, roleKey) {
    applyCareerToggle(e, roleKey);
}
