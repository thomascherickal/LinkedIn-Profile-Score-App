// Headline options, clipboard copy and passive word audit.
function renderHeadlineOptions() {
    const bioVal = document.getElementById('liveBioInput').value;
    const skillsVal = document.getElementById('skillsList').value;
    const headlineVal = document.getElementById('headlineAbout').value.split('\n')[0] || '';

    const options = expertSystem.generateHeadlineOptions(headlineVal, bioVal, skillsVal);
    const wrapper = document.getElementById('generatedHeadlinesWrapper');
    
    if (!bioVal.trim()) {
        wrapper.innerHTML = `
            <div class="glass-panel p-6 rounded-2xl text-center py-12 text-slate-500 text-xs sm:text-sm">
                Generated positioning blueprint copy templates will output dynamically here.
            </div>
        `;
        return;
    }

    wrapper.innerHTML = '';
    options.forEach((opt, idx) => {
        const card = document.createElement('div');
        card.className = 'glass-panel p-5 rounded-xl border border-slate-800 space-y-4';
        card.innerHTML = `
            <div class="flex justify-between items-center border-b border-slate-800/80 pb-2">
                <span class="text-xs font-bold uppercase text-brand-cyan tracking-wider font-outfit">${opt.style}</span>
                <button onclick="copyToClipboard(this, ${idx}, 'headline')" class="px-2.5 py-1 text-[11px] bg-brand-cyan/10 border border-brand-cyan/20 rounded font-bold hover:bg-brand-cyan/25 transition">Copy Headline</button>
            </div>
            <div class="space-y-3">
                <div class="p-3 bg-brand-dark rounded-lg border border-slate-800/50 text-xs font-semibold text-white leading-relaxed" id="headlineText-${idx}">${opt.headline}</div>
                <div class="p-3 bg-brand-dark/40 rounded-lg border border-slate-800/30 text-xs text-slate-400 leading-relaxed font-mono whitespace-pre-line" id="bioText-${idx}">${opt.bio}</div>
            </div>
            <div class="flex justify-end">
                <button onclick="copyToClipboard(this, ${idx}, 'bio')" class="px-2.5 py-1 text-[11px] bg-brand-blue/10 border border-brand-blue/20 text-brand-blue rounded font-bold hover:bg-brand-blue/25 transition">Copy Biography Body</button>
            </div>
        `;
        wrapper.appendChild(card);
    });
}

function copyToClipboard(button, idx, type) {
    const elementId = type === 'headline' ? `headlineText-${idx}` : `bioText-${idx}`;
    const text = document.getElementById(elementId).innerText;
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.innerText;
        button.innerText = "✓ Copied!";
        setTimeout(() => {
            button.innerText = originalText;
        }, 1500);
    });
}

function highlightPassiveWords() {
    const text = document.getElementById('liveBioInput').value;
    const resBox = document.getElementById('highlightedBioResult');
    
    if (!text || text.trim() === '') {
        resBox.innerHTML = `Type summary narrative to audit weak structural phrasing.`;
        return;
    }

    const passiveVerbs = expertSystem.dictionaries.passiveVerbs;
    let highlighted = text;
    let foundCount = 0;

    // Highlight matches
    passiveVerbs.forEach(verb => {
        const regex = new RegExp(`\\b${verb}\\b`, 'gi');
        highlighted = highlighted.replace(regex, match => {
            foundCount++;
            return `<span class="word-highlight-red text-rose-300 font-bold">${match}</span>`;
        });
    });

    if (foundCount > 0) {
        resBox.innerHTML = `
            <div class="font-bold text-xs uppercase text-rose-400 mb-1">Detected ${foundCount} Legacy/Passive Framing elements:</div>
            <div class="p-3 bg-brand-dark/50 border border-slate-800 rounded-lg max-h-48 overflow-y-auto leading-relaxed text-slate-300 whitespace-pre-line font-mono text-[11px]">${highlighted}</div>
            <p class="text-[11px] text-slate-500 mt-2">Replace highlighted weak terms with high-impact action verbs (e.g. 'architected', 'optimized') to signal executive authority.</p>
        `;
    } else {
        resBox.innerHTML = `
            <div class="font-bold text-xs uppercase text-emerald-400 mb-1">Framing Assessment: Perfect!</div>
            <p class="text-[11px] text-slate-400">No passive phrases detected. Your bio copy successfully broadcasts outcome-focused executive authority.</p>
        `;
    }
}
