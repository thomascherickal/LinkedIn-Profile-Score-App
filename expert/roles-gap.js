// Career role gap analysis.
Object.assign(LinkedInExpertSystem.prototype, {
    runGapAnalysis(skillsText, targetRoleKey) {
        const role = this.dictionaries.roles[targetRoleKey];
        if (!role) {
            return {
                score: 0,
                roleTitle: "Unknown Role",
                matching: [],
                missing: [],
                legacyToPrune: [],
                description: ""
            };
        }

        const skills = skillsText ? skillsText.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0) : [];
        
        let matching = [];
        let missing = [];
        let legacyToPrune = [];

        // Check required skills
        role.required.forEach(req => {
            const reqLower = req.toLowerCase();
            const found = skills.some(skill => skill.includes(reqLower) || reqLower.includes(skill));
            if (found) {
                matching.push(req);
            } else {
                missing.push(req);
            }
        });

        // Check legacy dilution skills
        role.legacy.forEach(leg => {
            const legLower = leg.toLowerCase();
            const found = skills.some(skill => skill.includes(legLower));
            if (found) {
                legacyToPrune.push(leg);
            }
        });

        const totalReq = role.required.length;
        const matchesCount = matching.length;
        // score scale: percentage of required skills matched (capped at 100)
        let score = Math.round((matchesCount / Math.max(totalReq, 1)) * 100);

        // Adjust score down slightly if legacy skills dilution exists
        if (legacyToPrune.length > 0) {
            score = Math.max(score - (legacyToPrune.length * 8), 10);
        }

        return {
            score,
            roleTitle: role.title,
            matching,
            missing,
            legacyToPrune,
            description: role.marketDescription
        };
    },
});
