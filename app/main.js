// Loads the data files, then starts the page once everything has loaded.
async function fetchJson(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Could not load ${path} (${response.status}).`);
    }
    return response.json();
}

async function startApp() {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
    const [dictionaries, blueprints] = await Promise.all([
        fetchJson('data/dictionaries.json'),
        fetchJson('data/blueprints.json'),
    ]);
    expertSystem = new LinkedInExpertSystem(dictionaries);
    viralBlueprints = blueprints;

    // Asynchronously fetch and merge the plaintext roles database
    await expertSystem.loadRolesDatabase();

    renderCareersDropdown();
    initWorkspaceHandlers();
    loadSessionData();
    renderBlueprints();
    renderSectionCareerPickers();
    updateDashboardRealtime();
    setupScrollSpy();
    window.addEventListener('click', closeCareerMenus);
}

window.addEventListener('load', () => {
    startApp().catch(error => {
        console.error('Could not start the app: ', error);
        alert('Could not start the app: ' + error.message);
    });
});
