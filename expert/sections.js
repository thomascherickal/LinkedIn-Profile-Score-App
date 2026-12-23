// Skills and social proof analysis.
Object.assign(LinkedInExpertSystem.prototype, {
    analyzeSkills(text) {
        let score = 0;
        let analysis = [];
        let edits = [];

        if (!text || text.trim() === '') {
            return {
                score: 0,
                analysis: "Your skill section is critically empty. This acts as the primary keyword repository for LinkedIn's backend matching system.",
                edits: ["Brainstorm and add at least 15-20 highly relevant technical, strategic, and industry-specific tools immediately."]
            };
        }

        const skills = text.split(',').map(s => s.trim()).filter(s => s.length > 0);
        const count = skills.length;

        if (count >= 20) {
            score = 100;
            analysis.push("You have listed a robust array of skills, which provides excellent data density for the LinkedIn search algorithm. This is vital for appearing in specialized, niche searches.");
        } else if (count >= 10) {
            score = 70;
            analysis.push("You have a foundational list of skills, but there is significant room for expansion. By only listing a handful of skills, you are leaving massive algorithmic visibility on the table.");
            edits.push(`You have ${count} skills listed. Expand this list to at least 25-30 highly relevant tags to maximize your search appearances.`);
        } else {
            score = 30;
            analysis.push("Your skill section is critically under-utilized. A sparse skills matrix renders your profile nearly invisible to recruiter boolean searches.");
            edits.push(`You only have ${count} skills listed. You must aggressively expand this to include specific technical frameworks, soft skills, and strategic methodologies.`);
        }

        // Dictionary checks
        let foundBasic = skills.filter(skill => this.dictionaries.basicSkills.some(basic => skill.toLowerCase().includes(basic.toLowerCase())));
        if (foundBasic.length > 0) {
            score = Math.max(score - 10, 0);
            analysis.push(`You are listing baseline, legacy skills that dilute your premium positioning.`);
            foundBasic.forEach(skill => {
                edits.push(`Remove the legacy skill "${skill}". Baseline proficiencies are assumed for senior roles; listing them lowers your perceived status.`);
            });
        }

        let foundFuturistic = skills.filter(skill => this.dictionaries.futuristKeywords.some(fut => skill.toLowerCase().includes(fut.toLowerCase())));
        if (foundFuturistic.length === 0) {
            edits.push("Your skills list lacks 'Tier-1' future-proof tags. Add highly specific, modern competencies like 'LLM Fine-Tuning', 'AI Strategy', or 'Distributed Systems'.");
        } else {
            edits.push(`Ensure your top 3 pinned skills include your highest-value competencies like "${foundFuturistic[0]}" rather than generic management tags.`);
        }

        return { score, analysis: analysis.join(" "), edits };
    },

    analyzeSocialProof(text) {
        let score = 10;
        let analysis = "";
        let edits = [];

        if (!text || text.trim() === '') {
            analysis = "Social proof is the currency of the digital economy, and your profile currently shows zero registered endorsements or recommendations. When high-ticket clients view a profile devoid of peer validation, psychological friction is introduced.";
            edits.push("Identify 5 former managers or high-status colleagues and write them a thoughtful recommendation today. This leverages reciprocity, prompting them to return the favor.");
            return { score, analysis, edits };
        }

        const lowerText = text.toLowerCase();
        let awardsBonus = 0;
        let hasAwards = false;
        
        if (lowerText.includes('honors & awards:')) {
            hasAwards = true;
            awardsBonus = 35; // Significant boost for winning structured awards!
        }

        const matches = text.match(/\d+/g) || [];
        const total = matches.reduce((a, b) => a + parseInt(b), 0);
        score = Math.min((total * 2 || 40) + awardsBonus, 100);

        if (score >= 80) {
            analysis = `Your social proof engine is operating at a high level.${hasAwards ? ' Having validated Honors & Awards positions you in the top tier of authority.' : ''} With peer validations, you have established a strong baseline. This lowers the barrier for trust.`;
            edits.push("Transition your focus from sheer quantity of skill endorsements to high-quality, written narrative recommendations.");
            edits.push("Ask your recommenders to specifically highlight your strategic vision and technical execution, rather than generic 'good to work with' platitudes.");
        } else if (score >= 40) {
            analysis = `You have a moderate level of social proof${hasAwards ? ' bolstered by recognized industry Honors & Awards' : ''}, but it is not yet sufficient to establish top-tier authority. Social proof operates on a power law; the more you have, the faster you acquire more.`;
            edits.push("Systematize your social proof engine. Spend 15 minutes every Friday endorsing the skills of 5 network connections.");
            edits.push("Target your requests: Ask colleagues to endorse your most 'futuristic' skills, not just the generic ones at the bottom of the list.");
        } else {
            analysis = "Your social proof is currently too low to establish market authority. You must immediately execute an endorsement strategy to validate your claims.";
            edits.push("Send this exact message to 10 colleagues: 'Hey [Name], I'm updating my LinkedIn and trying to highlight my skills in [Skill]. Would you be open to endorsing me for that? Happy to endorse you for [Their Skill] in return!'");
        }

        return { score, analysis, edits };
    },
});
