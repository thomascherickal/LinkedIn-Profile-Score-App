// Master recalculation after every edit.
function updateDashboardRealtime() {
    const data = {
        ha: document.getElementById('headlineAbout').value,
        skills: document.getElementById('skillsList').value,
        ends: document.getElementById('endorsements').value,
        port: document.getElementById('portfolio').value,
        arts: document.getElementById('articles').value
    };

    // 1. Run Core Diagnostics
    if (data.ha.trim().length > 0) {
        const dimensions = expertSystem.runDiagnostic(data);
        
        // CALCULATE COMPOSITE ALIGNMENT RATING across all selected roles!
        let sumGaps = 0;
        selectedCareerKeys.forEach(roleKey => {
            const gaps = expertSystem.runGapAnalysis(data.skills, roleKey);
            sumGaps += gaps.score;
        });
        const compositeGap = Math.round(sumGaps / selectedCareerKeys.length);

        // Overall rating = 50% core diagnostics + 50% target job alignments
        const coreAvg = Math.round(dimensions.reduce((acc, curr) => acc + curr.data.score, 0) / 5);
        diagnosticScore = Math.round((coreAvg + compositeGap) / 2);

        displayDiagnosticResults(diagnosticScore, dimensions);
        
        // Regenerate roadmap tasks including role-specific items
        generateChecklist(dimensions);
    } else {
        displayDiagnosticResetState();
    }

    // 2. Run Headline Generator & Weak Verb Audit
    renderHeadlineOptions();
    highlightPassiveWords();

    // 3. Run Post Draft Hook Metrics
    analyzeDraftPost();

    // 4. Run Target Career Competency Gaps
    runCareerGapCheck();
}
