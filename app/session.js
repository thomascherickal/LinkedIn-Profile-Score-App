// Saving and restoring the session in local storage.
function saveSessionData() {
    const session = {
        ha: document.getElementById('headlineAbout').value,
        skills: document.getElementById('skillsList').value,
        ends: document.getElementById('endorsements').value,
        port: document.getElementById('portfolio').value,
        arts: document.getElementById('articles').value,
        draft: document.getElementById('postDraftInput').value,
        bioDraft: document.getElementById('liveBioInput').value,
        careerTracks: selectedCareerKeys,
        completedTasks: Array.from(completedTaskIndexes),
        diagnosticScore,
        checklistTasks
    };
    localStorage.setItem('authority_suite_session_v4', JSON.stringify(session));
}

function loadSessionData() {
    const dataStr = localStorage.getItem('authority_suite_session_v4');
    if (!dataStr) return;

    try {
        const session = JSON.parse(dataStr);
        
        document.getElementById('headlineAbout').value = session.ha || '';
        document.getElementById('skillsList').value = session.skills || '';
        document.getElementById('endorsements').value = session.ends || '';
        document.getElementById('portfolio').value = session.port || '';
        document.getElementById('articles').value = session.arts || '';
        document.getElementById('postDraftInput').value = session.draft || '';
        document.getElementById('liveBioInput').value = session.bioDraft || '';
        
        selectedCareerKeys = session.careerTracks || ['ai_ml_engineer'];
        
        diagnosticScore = session.diagnosticScore || 0;
        checklistTasks = session.checklistTasks || [];
        completedTaskIndexes = new Set(session.completedTasks || []);

        // Re-render multi select checklist targets checkmarks
        renderCareersDropdown();

        if (diagnosticScore > 0) {
            updateDashboardRealtime();
            // Restore custom checkmarks precisely
            completedTaskIndexes = new Set(session.completedTasks || []);
            renderChecklist();
        }
    } catch (err) {
        console.error("Session restore failure: ", err);
    }
}
