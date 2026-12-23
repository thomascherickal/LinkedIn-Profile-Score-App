// Identity and narrative analysis.
Object.assign(LinkedInExpertSystem.prototype, {
    analyzeIdentity(text) {
        let score = 0;
        let analysis = [];
        let edits = [];

        if (!text || text.trim() === '') {
            return {
                score: 0,
                analysis: "Your Identity section is completely blank. This is the most critical part of your profile.",
                edits: ["Write a 3-4 paragraph summary focusing on your value proposition, technical expertise, and vision for the future."]
            };
        }

        const lowerText = text.toLowerCase();

        // 1. Length Check
        if (text.length > 600) {
            score += 40;
            analysis.push("Your Headline and About section demonstrate a strong structural foundation with adequate length. In the digital economy, having a comprehensive summary is critical because it acts as your primary sales letter. The length allows the LinkedIn algorithm to parse multiple semantic relationships, increasing your surface area for discovery.");
        } else if (text.length > 300) {
            score += 20;
            analysis.push("Your About section is of average length. While it covers the basics, in the modern digital landscape, your About section is your primary sales page. Expanding it will give the algorithm more semantic data.");
            edits.push("Expand your About section to at least 3-4 paragraphs. Add a specific 'Vision' or 'Philosophy' section detailing how you view the future of your industry.");
        } else {
            score += 10;
            analysis.push("Your Headline and About section are currently too brief to make a lasting impact. You must expand this significantly to give human readers a deeper understanding of your narrative.");
            edits.push("Your summary is too short. Aim for a minimum of 100 words. Describe not just what you do, but *how* and *why* you do it.");
        }

        // 2. Keyword Check
        let foundKeywords = this.dictionaries.futuristKeywords.filter(kw => new RegExp('\\b' + kw + '\\b', 'i').test(text));
        if (foundKeywords.length >= 2) {
            score += 30;
            analysis.push(`You are successfully utilizing high-leverage, futuristic keywords (e.g., ${foundKeywords.join(', ')}). This linguistic alignment positions you as a forward-thinking architect, essential for commanding premium rates.`);
        } else {
            score += 10;
            analysis.push("Your profile currently lacks high-leverage, futuristic keywords. Without these, you risk being categorized alongside legacy professionals.");
            edits.push(`Inject futuristic terminology into your summary. Consider adding terms like: ${this.dictionaries.futuristKeywords.slice(0, 5).join(', ')} (if applicable).`);
        }

        // 3. Verb Analysis
        let foundPassive = this.dictionaries.passiveVerbs.filter(verb => lowerText.includes(verb));
        let foundActive = this.dictionaries.highImpactVerbs.filter(verb => lowerText.includes(verb));

        if (foundPassive.length > 0) {
            score += 10;
            analysis.push(`Your narrative is weakened by passive, legacy verbs like "${foundPassive[0]}". This subtle psychological framing positions you as an employee rather than a high-impact creator and leader.`);
            foundPassive.forEach(verb => {
                edits.push(`Replace the weak phrase "${verb}" with a strong action verb like "Architected", "Spearheaded", or "Scaled".`);
            });
        } else if (foundActive.length > 0) {
            score += 30;
            analysis.push(`You have excellent action-oriented vocabulary (e.g., ${foundActive.join(', ')}). This shifts the focus from passive responsibilities to active, measurable outcomes—exactly what elite headhunters look for.`);
        } else {
            score += 20;
            analysis.push("Your verb usage is neutral. While not actively harmful, you are missing an opportunity to frame your experience with power and authority.");
            edits.push("Audit your achievements and ensure every bullet point or sentence begins with a high-impact action verb (e.g., Engineered, Delivered, Optimized).");
        }

        // 4. CTA Check
        if (!lowerText.includes('contact') && !lowerText.includes('reach out') && !lowerText.includes('newsletter') && !lowerText.includes('substack') && !lowerText.includes('http')) {
            edits.push("Add a Call To Action (CTA) at the end of your About section. Tell the reader exactly what to do next (e.g., 'Subscribe to my Substack at [Link]', or 'DM me to discuss AI architecture').");
        }

        return { score: Math.min(score, 100), analysis: analysis.join(" "), edits: edits };
    },
});
