// Reads an exported LinkedIn PDF with PDF.js and fills the importer fields.
const SIDEBAR_WORDS = ['honors', 'awards', 'certifications', 'projects', 'publications', 'education'];

function isSidebarItem(item) {
    const x = item.transform ? item.transform[4] : 0;
    const s = item.str ? item.str.toLowerCase().trim() : "";
    return x < 210 && (s === "contact" || s === "top skills" || s === "languages" || SIDEBAR_WORDS.some(w => s.includes(w)));
}

// Pages with a narrow left sidebar are read as two columns (left x < 220 points).
function extractPageText(items, pageNumber) {
    if (pageNumber <= 2 || items.some(isSidebarItem)) {
        const left = items.filter(item => item.transform && item.transform[4] < 220);
        const right = items.filter(item => item.transform && item.transform[4] >= 220);
        return { leftText: reconstructTextWithLines(left), rightText: reconstructTextWithLines(right) };
    }
    return { leftText: "", rightText: reconstructTextWithLines(items) };
}

function fillImporterFields(parsed) {
    document.getElementById('headlineAbout').value = parsed.ha;
    document.getElementById('skillsList').value = parsed.skills;
    document.getElementById('endorsements').value = parsed.ends;
    document.getElementById('portfolio').value = parsed.port;
    document.getElementById('articles').value = parsed.arts;
    document.getElementById('liveBioInput').value = parsed.ha;
}

function applyPdfText(pageResults, logsBox) {
    const allLeftText = pageResults.map(r => r.leftText).filter(t => t.length > 0).join('\n');
    const allRightText = pageResults.map(r => r.rightText).filter(t => t.length > 0).join('\n');
    // The right pane goes first so the name and headline are read in the default state.
    const rawText = allRightText + '\n\n' + allLeftText;

    if (rawText.trim().length <= 50) {
        alert("Text extraction failed. Ensure your PDF is a standard LinkedIn exported PDF, not a scanned image.");
        return;
    }
    logsBox.innerHTML += `<div>▸ Content parsed successfully (${rawText.length} characters found). Initiating expert system heuristics...</div>`;

    const parsed = expertSystem.parseRawProfile(rawText);
    fillImporterFields(parsed);
    logsBox.innerHTML += parsed.log.map(l => `<div>▸ Heuristic: ${l}</div>`).join('');
    updateDashboardRealtime();
    saveSessionData();
    alert("Success! PDF parsed successfully. Scorecard matrices have updated dynamically!");
    document.getElementById('diagnostic-section').scrollIntoView({ behavior: 'smooth' });
}

function reportPdfError(spinner, label, message, err) {
    spinner.classList.add('hidden');
    console.error(label, err);
    alert(message + err.message);
}

async function parsePdfBytes(typedarray, spinner, logsBox) {
    let pdf;
    try {
        pdf = await pdfjsLib.getDocument(typedarray).promise;
    } catch (err) {
        return reportPdfError(spinner, "PDF load error: ", "Mozilla PDF engine failed to load PDF buffer: ", err);
    }
    logsBox.innerHTML += `<div>▸ PDF successfully loaded. Pages: ${pdf.numPages}. Initiating parsing sequence...</div>`;

    try {
        const pages = [];
        for (let j = 1; j <= pdf.numPages; j++) {
            pages.push(pdf.getPage(j).then(page => page.getTextContent()).then(content => extractPageText(content.items, j)));
        }
        const pageResults = await Promise.all(pages);
        spinner.classList.add('hidden');
        applyPdfText(pageResults, logsBox);
    } catch (err) {
        reportPdfError(spinner, "PDF page parse error: ", "Error parsing PDF page items: ", err);
    }
}

function parsePDFFile(file) {
    if (!file) return;

    const spinner = document.getElementById('pdfLoadingSpinner');
    const logsBox = document.getElementById('parserFeedbackLog');
    spinner.classList.remove('hidden');
    logsBox.classList.remove('hidden');
    logsBox.innerHTML = `<div>▸ Initializing PDF extractor engine...</div>`;

    const reader = new FileReader();
    reader.onerror = function () {
        spinner.classList.add('hidden');
        alert("Error reading PDF file from disk.");
    };
    reader.onload = function (e) {
        parsePdfBytes(new Uint8Array(e.target.result), spinner, logsBox);
    };
    reader.readAsArrayBuffer(file);
}
