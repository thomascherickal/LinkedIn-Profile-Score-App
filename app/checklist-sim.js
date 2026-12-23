// Ticking tasks and the simulated score.
function toggleTask(idx) {
    if (completedTaskIndexes.has(idx)) {
        completedTaskIndexes.delete(idx);
    } else {
        completedTaskIndexes.add(idx);
    }
    renderChecklist();
    saveSessionData();
}

function updateSimulatedScores() {
    let simScore = diagnosticScore;
    
    // Sum completed weights
    completedTaskIndexes.forEach(idx => {
        const task = checklistTasks[idx];
        if (task) simScore += task.weight;
    });
    
    simScore = Math.min(simScore, 100);

    // Update DOM widgets
    document.getElementById('quickSimScore').innerText = simScore + "%";
    document.getElementById('roadmapSimScore').innerText = simScore + "%";
}
