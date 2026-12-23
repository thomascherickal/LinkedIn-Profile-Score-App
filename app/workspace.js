// Drag and drop, file picker and live input handlers.
function initWorkspaceHandlers() {
    const dumpText = document.getElementById('rawProfileDump');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('pdfFileInput');

    // Drag and drop events
    dumpText.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    dumpText.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
    });
    dumpText.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    dumpText.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            if (files[0].type === 'application/pdf' || files[0].name.toLowerCase().endsWith('.pdf')) {
                parsePDFFile(files[0]);
            }
        }
    });

    // Browse file selection changed
    fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
            parsePDFFile(files[0]);
        }
    });

    // Auto-sync bidirectional biography field
    document.getElementById('headlineAbout').addEventListener('input', (e) => {
        document.getElementById('liveBioInput').value = e.target.value;
    });
    document.getElementById('liveBioInput').addEventListener('input', (e) => {
        document.getElementById('headlineAbout').value = e.target.value;
    });

    // Bind REAL-TIME recalculations on every keystroke/change in any field!
    const interactiveInputs = [
        'headlineAbout', 'skillsList', 'endorsements', 'portfolio', 
        'articles', 'liveBioInput', 'postDraftInput'
    ];
    interactiveInputs.forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            updateDashboardRealtime();
            saveSessionData();
        });
    });
}
