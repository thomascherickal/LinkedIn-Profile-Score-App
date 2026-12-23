// Shared page state. The expert system and blueprints are filled in by main.js once their data loads.
let chartInstance = null;
let diagnosticScore = 0;
let checklistTasks = [];
let completedTaskIndexes = new Set();

// Multi-select career targets (the default role is chosen first).
let selectedCareerKeys = ['ai_ml_engineer'];
let expertSystem = null;

// The LinkedIn viral post blueprints from data/blueprints.json.
let viralBlueprints = [];
