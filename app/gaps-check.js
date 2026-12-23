// Gap check across every selected career, plus the click-to-add and click-to-prune helpers.
function aggregateGaps(skillsVal) {
    const matchSet = new Set();
    const missingMap = new Map(); // skill name -> roles requesting it
    const legacySet = new Set();

    selectedCareerKeys.forEach(roleKey => {
        const results = expertSystem.runGapAnalysis(skillsVal, roleKey);
        results.matching.forEach(s => matchSet.add(s));
        results.legacyToPrune.forEach(s => legacySet.add(s));
        results.missing.forEach(s => {
            if (!missingMap.has(s)) missingMap.set(s, []);
            missingMap.get(s).push(results.roleTitle);
        });
    });
    return { matchSet, missingMap, legacySet };
}

function runCareerGapCheck() {
    const skillsVal = document.getElementById('skillsList').value;
    renderGapGauges(skillsVal);
    const { matchSet, missingMap, legacySet } = aggregateGaps(skillsVal);
    renderMatchTags(matchSet);
    renderMissingTags(missingMap);
    renderLegacyTags(legacySet);
}

function updateSkillsList(change) {
    const listInput = document.getElementById('skillsList');
    const skills = listInput.value ? listInput.value.split(',').map(s => s.trim()) : [];
    const updated = change(skills);
    if (updated) {
        listInput.value = updated.join(', ');
        updateDashboardRealtime();
        saveSessionData();
    }
}

function addSkillFromGap(skillName) {
    updateSkillsList(skills => skills.some(s => s.toLowerCase() === skillName.toLowerCase()) ? null : [...skills, skillName]);
}

function pruneSkillFromGap(skillName) {
    updateSkillsList(skills => skills.filter(s => s.toLowerCase() !== skillName.toLowerCase()));
}
