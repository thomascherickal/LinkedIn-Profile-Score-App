// Role database loader and parser.
Object.assign(LinkedInExpertSystem.prototype, {
    async loadRolesDatabase() {
        try {
            const response = await fetch('roles_db.txt');
            if (!response.ok) {
                console.warn("Roles database fetch failed, using embedded dictionary.");
                return;
            }
            const text = await response.text();
            const parsedRoles = this.parseRolesDatabaseText(text);
            if (Object.keys(parsedRoles).length > 0) {
                // Copy parsed properties onto existing roles, but preserve custom keys
                Object.keys(parsedRoles).forEach(key => {
                    if (this.dictionaries.roles[key]) {
                        this.dictionaries.roles[key] = {
                            ...this.dictionaries.roles[key],
                            ...parsedRoles[key]
                        };
                    } else {
                        this.dictionaries.roles[key] = parsedRoles[key];
                    }
                });
                console.log(`Successfully loaded & merged ${Object.keys(parsedRoles).length} roles from roles_db.txt database!`);
            }
        } catch (err) {
            console.warn("Could not load roles_db.txt dynamically (CORS or server offline). Falling back safely to embedded dictionary.", err);
        }
    },

    parseRolesDatabaseText(text) {
        const roles = {};
        const lines = text.split('\n');
        let currentRoleKey = null;
        let currentRole = null;
        let parsingTasks = false;

        for (let line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            if (trimmed.startsWith('# ROLE_START:')) {
                currentRoleKey = trimmed.replace('# ROLE_START:', '').trim();
                currentRole = {
                    title: "",
                    required: [],
                    legacy: [],
                    marketDescription: "",
                    customChecklist: []
                };
                parsingTasks = false;
            } else if (trimmed === '# ROLE_END') {
                if (currentRoleKey && currentRole) {
                    roles[currentRoleKey] = currentRole;
                }
                currentRoleKey = null;
                currentRole = null;
                parsingTasks = false;
            } else if (currentRole) {
                if (trimmed.startsWith('## TITLE:')) {
                    currentRole.title = trimmed.replace('## TITLE:', '').trim();
                } else if (trimmed.startsWith('## MARKET_DESCRIPTION:')) {
                    currentRole.marketDescription = trimmed.replace('## MARKET_DESCRIPTION:', '').trim();
                } else if (trimmed.startsWith('## REQUIRED_SKILLS:')) {
                    const skillsStr = trimmed.replace('## REQUIRED_SKILLS:', '').trim();
                    currentRole.required = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
                } else if (trimmed.startsWith('## LEGACY_SKILLS:')) {
                    const legacyStr = trimmed.replace('## LEGACY_SKILLS:', '').trim();
                    currentRole.legacy = legacyStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
                } else if (trimmed.startsWith('## ROADMAP_TASKS:')) {
                    parsingTasks = true;
                } else if (parsingTasks && trimmed.startsWith('- Task:')) {
                    const taskPart = trimmed.replace('- Task:', '').trim();
                    const parts = taskPart.split('|');
                    const textVal = parts[0] ? parts[0].trim() : "";
                    const weightVal = parts[1] ? parseInt(parts[1].replace('Weight:', '').trim()) : 10;
                    if (textVal) {
                        currentRole.customChecklist.push({
                            text: textVal,
                            weight: weightVal
                        });
                    }
                }
            }
        }
        return roles;
    },
});
