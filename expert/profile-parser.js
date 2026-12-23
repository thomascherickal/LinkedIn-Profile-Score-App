// Turns a pasted LinkedIn profile into headline/about, skills, endorsements, portfolio and posts.
const URL_PATTERN = /https?:\/\/[^\s]+/g;

function collectLinks(line, links) {
    (line.match(URL_PATTERN) || []).forEach((url) => {
        if (!links.includes(url)) links.push(url);
    });
}

function assembleProfile(s, log) {
    const awards = s.awards.filter((a) => a.length > 2).slice(0, 8).join(', ');
    const ha = (s.headline.join('\n') + '\n\n' + s.about.join('\n')).trim();
    let ends = (s.endorsements > 0 ? `${s.endorsements} skill endorsements registered.` : '') + (awards ? ` Honors & Awards: ${awards}.` : '');
    if (!ends && s.experience.length > 0) ends = s.experience.join('\n').substring(0, 300);
    log.push(`Extraction Summary: Headline/About (${ha.length} chars), Skills (${s.skills.length} items found), Awards (${s.awards.length} items found), Links (${s.links.length} URLs extracted).`);
    return { ha, skills: s.skills.filter((k) => k.length > 2).slice(0, 40).join(', '), ends, port: s.links.join(', '), arts: s.posts.slice(0, 10).join('\n'), log };
}

Object.assign(LinkedInExpertSystem.prototype, {
    parseRawProfile(rawText) {
        if (!rawText || rawText.trim() === '') return null;

        const s = { headline: [], about: [], experience: [], skills: [], endorsements: 0, links: [], posts: [], awards: [] };
        const log = [];
        let section = 'headline_about';

        rawText.split('\n').map((l) => l.trim()).forEach((line, index) => {
            if (line.length === 0) return;
            const lower = line.toLowerCase();
            const header = detectSection(line, lower, index);
            if (header) {
                section = header.section;
                log.push(header.log);
                return;
            }
            const handler = LINE_HANDLERS[section];
            if (handler) handler(s, line, lower);
            collectLinks(line, s.links);
        });

        return assembleProfile(s, log);
    },
});
