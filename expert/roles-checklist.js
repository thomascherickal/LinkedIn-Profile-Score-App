// Role-specific optimisation checklists.
Object.assign(LinkedInExpertSystem.prototype, {
    getRoleSpecificChecklist(targetRoleKey) {
        const role = this.dictionaries.roles[targetRoleKey];
        if (!role) return [];

        const items = [];
        
        // If database loaded custom tasks, prioritize them!
        if (role.customChecklist && role.customChecklist.length > 0) {
            role.customChecklist.forEach(task => {
                items.push({
                    dimension: `Career Track: ${role.title}`,
                    text: task.text,
                    weight: task.weight
                });
            });
            return items;
        }

        // 1. Technical, Security & Infrastructure Categories
        if (targetRoleKey.includes('engineer') || targetRoleKey.includes('dev') || targetRoleKey.includes('architect') || targetRoleKey === 'dba' || targetRoleKey.includes('admin') || targetRoleKey === 'penetration_tester') {
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Pin your high-leverage technical skills (e.g. ${role.required.slice(0, 3).join(', ')}) to the very top of your profile skill matrix to optimize recruiter boolean matchings.`,
                weight: 12
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Prune legacy styling tags and basic office tools (e.g. ${role.legacy.slice(0, 3).join(', ')}) that dilute your senior technical authority.`,
                weight: 10
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: "Draft a specific case study block illustrating scaling throughput, high availability setups, or code-driven automation pipelines.",
                weight: 15
            });
        } 
        // 2. Executive Leadership & Agile Strategy Categories
        else if (targetRoleKey === 'cto' || targetRoleKey === 'ciso' || targetRoleKey === 'vpe' || targetRoleKey.includes('chief') || targetRoleKey.includes('director') || targetRoleKey.includes('leader') || targetRoleKey.includes('manager') || targetRoleKey.includes('coach') || targetRoleKey === 'scrum_master' || targetRoleKey.includes('program')) {
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Reframe your About summary from writing basic line-by-line code to establishing organizational scalability, executive strategies, and budget efficiencies (required competencies: ${role.required.slice(0, 3).join(', ')}).`,
                weight: 15
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Remove administrative baseline tags (e.g. ${role.legacy.slice(0, 3).join(', ')}) from your skills to raise your perceived professional status.`,
                weight: 8
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: "Add structural achievements showing developer team onboarding velocities, legacy risk mitigations, or agile scrum transformation metrics.",
                weight: 12
            });
        } 
        // 3. Analytics, Business Systems & Finance
        else if (targetRoleKey.includes('analyst') || targetRoleKey.includes('risk') || targetRoleKey.includes('writer')) {
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Highlight data pipeline modeling, documentation schemas, or enterprise risk forecasts (e.g. ${role.required.slice(0, 3).join(', ')}).`,
                weight: 14
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Prune simple spreadsheets or logging tools (e.g. ${role.legacy.slice(0, 3).join(', ')}) to reflect high-value analysis competence.`,
                weight: 10
            });
        }
        // 4. Marketing, Sales & Operations Default
        else {
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Showcase consumer insights, deal structuring, conversion growth metrics, or brand strategy keywords (e.g. ${role.required.slice(0, 3).join(', ')}).`,
                weight: 12
            });
            items.push({
                dimension: `Career Track: ${role.title}`,
                text: `Prune low-impact visual posting and cold outreach tags (e.g. ${role.legacy.slice(0, 3).join(', ')}) to position yourself as an authority.`,
                weight: 8
            });
        }

        return items;
    },
});
