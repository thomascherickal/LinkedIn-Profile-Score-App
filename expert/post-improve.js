// Post cleanup and reformatting.
Object.assign(LinkedInExpertSystem.prototype, {
    improvePost(postText) {
        if (!postText || postText.trim() === '') return '';

        // Heuristic Post Refactoring
        let lines = postText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

        let improved = [];
        
        // 1. Check Hook Line
        let primaryHook = lines[0];
        if (primaryHook.length > 100) {
            // Cut or generate a punchier starter
            improved.push("🚀 Here is a perspective most builders miss:");
            improved.push("");
            improved.push(primaryHook);
        } else {
            // Enhance the current hook
            if (!primaryHook.startsWith('💡') && !primaryHook.startsWith('🔥') && !primaryHook.startsWith('🎯') && !primaryHook.startsWith('🚀')) {
                improved.push("💡 " + primaryHook);
            } else {
                improved.push(primaryHook);
            }
        }
        improved.push(""); // empty space

        // 2. Process remaining lines, breaking heavy texts
        for (let i = 1; i < lines.length; i++) {
            let line = lines[i];

            // If it's a huge line, split it by sentences
            if (line.length > 150 && !line.includes('http')) {
                let sentences = line.match(/[^.!?]+[.!?]+(\s|$)/g) || [line];
                sentences.forEach(s => {
                    if (s.trim().length > 5) {
                        improved.push(s.trim());
                        improved.push(""); // Spacing out sentences
                    }
                });
            } else {
                // If it looks like a list item, give it a beautiful emoji bullet
                if (line.startsWith('-') || line.startsWith('*') || /^\d+\./.test(line)) {
                    let cleaned = line.replace(/^[-*\d.]+\s*/, '');
                    const bullets = ['▸', '⚡', '✔', '💎', '▹'];
                    const chosen = bullets[(i % bullets.length)];
                    improved.push(`${chosen} ${cleaned}`);
                } else {
                    improved.push(line);
                    improved.push("");
                }
            }
        }

        // 3. Add high impact CTA if absent
        const textLower = postText.toLowerCase();
        if (!textLower.includes('?') && !textLower.includes('comment') && !textLower.includes('thoughts')) {
            if (improved[improved.length - 1] !== "") improved.push("");
            improved.push("💬 Agree or disagree? Drop your thoughts below.");
        }

        // Clean up double empty rows
        let cleanResult = [];
        let wasEmpty = false;
        improved.forEach(l => {
            if (l === "") {
                if (!wasEmpty) {
                    cleanResult.push("");
                    wasEmpty = true;
                }
            } else {
                cleanResult.push(l);
                wasEmpty = false;
            }
        });

        return cleanResult.join('\n');
    },
});
