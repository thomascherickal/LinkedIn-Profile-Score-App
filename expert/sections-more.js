// Portfolio, thought leadership and the diagnostic runner.
Object.assign(LinkedInExpertSystem.prototype, {
    analyzePortfolio(text) {
        let score = 20;
        let analysis = "";
        let edits = [];

        if (!text || text.trim() === '') {
            analysis = "Your profile severely lacks external validation artifacts. A modern professional cannot rely solely on a resume; you must provide a 'Proof of Work' portfolio. Without links, you are asking visitors to take your expertise on blind faith.";
            edits.push("Urgent: Create a central hub (Notion page, personal website, Linktree) to house your case studies and projects.");
            edits.push("Add external links to your LinkedIn 'Featured' section immediately.");
            return { score, analysis, edits };
        }

        const lowerText = text.toLowerCase();
        if (lowerText.includes('http') || lowerText.includes('www') || lowerText.includes('.com')) {
            score = 100;
            analysis = "You have successfully integrated external portfolio links, which is a critical differentiator. Providing tangible proof of work instantly separates you from the noise. This proves that you are a builder and a creator.";
            
            if (!lowerText.includes('github') && !lowerText.includes('gitlab')) {
                edits.push("While you have links, adding a link to a code repository (like GitHub) significantly boosts technical credibility, even if you are mostly in strategy.");
            }
            if (!lowerText.includes('substack') && !lowerText.includes('medium') && !lowerText.includes('blog')) {
                edits.push("Consider linking to a long-form writing platform (like Substack) to prove your ability to articulate complex futurist concepts.");
            }
            edits.push("Ensure every link in your Featured section is accompanied by a compelling 1-2 sentence hook explaining the *business impact* of the project.");
        } else {
            score = 40;
            analysis = "You have mentioned portfolio items, but have not provided direct, clickable URLs. Friction kills conversion. If a recruiter has to search for your work, they won't.";
            edits.push("Convert all mentions of projects into direct `https://` links so the algorithm and human readers can easily navigate to them.");
        }

        return { score, analysis, edits };
    },

    analyzeArticles(text) {
        let score = 20;
        let analysis = "";
        let edits = [];

        if (!text || text.trim() === '') {
            analysis = "Your profile is completely silent. You are consuming content but not creating it, meaning you are invisible to the broader network. Thought leadership is mandatory for high-level personal branding.";
            edits.push("Start a 'Hub and Spoke' content strategy. Write one deep-dive technical article per month.");
            edits.push("Leave 5 high-value, insightful comments on industry leaders' posts every single day to start generating organic impressions.");
            return { score, analysis, edits };
        }

        if (text.length > 200) {
            score = 100;
            analysis = "You are actively generating thought leadership content, which is the ultimate lever for organic growth and inbound opportunities. Your content acts as an automated networking engine, working for you 24/7.";
            edits.push("Analyze your highest-performing posts and double down on those specific formatting styles (e.g., listicles, contrarian takes).");
            edits.push("Ensure every post ends with a strong Call to Action driving readers to your proprietary ecosystem (e.g., an email capture or consulting booking link).");
        } else {
            score = 60;
            analysis = "You have some content activity, but it appears sparse. To truly dominate the algorithm, you must maintain a consistent publishing cadence. Sporadic posting will not build the required compounding momentum.";
            edits.push("Increase your publishing frequency to at least two original short-form posts per week.");
            edits.push("Vary your content formats: mix personal narratives, technical breakdowns, and contrarian industry predictions to see what resonates.");
        }

        return { score, analysis, edits };
    },

    runDiagnostic(data) {
        return [
            { name: "Identity & Narrative", data: this.analyzeIdentity(data.ha) },
            { name: "Skill Architecture", data: this.analyzeSkills(data.skills) },
            { name: "Social Proof Engine", data: this.analyzeSocialProof(data.ends) },
            { name: "Proof of Work (Portfolio)", data: this.analyzePortfolio(data.port) },
            { name: "Thought Leadership", data: this.analyzeArticles(data.arts) }
        ];
    },
});
