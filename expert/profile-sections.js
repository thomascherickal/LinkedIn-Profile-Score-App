// Rules for spotting LinkedIn section headers and routing each line of a pasted profile.
const SECTION_RULES = [
    ['contact', 'Contact', (l) => ['contact', 'contact info', 'personal info', 'personal details'].includes(l)],
    ['about', 'About', (l) => ['about', 'summary', 'profile', 'professional summary'].includes(l)],
    ['experience', 'Experience', (l) => ['experience', 'work history', 'employment history'].includes(l)],
    ['skills', 'Skills', (l) => ['skills', 'skills & endorsements', 'skills &amp; endorsements'].includes(l) || l.includes('top skills')],
    ['endorsements', 'Endorsements', (l) => ['endorsements', 'recommendations'].includes(l)],
    ['posts', 'Posts/Activity', (l) => ['activity', 'articles & activity', 'posts', 'publications'].includes(l)],
    ['awards', 'Honors & Awards', (l) => (l.includes('honors') && (l.includes('award') || l.includes('honors-'))) || l === 'awards'],
    ['ignored_sidebar_sections', null, (l) => ['organizations', 'projects'].includes(l) || ['certifications', 'languages', 'education'].some((w) => l.includes(w))],
];

const DATE_ONLY = [/^\s*\d{4}\s*$/, /^\s*[a-zA-Z]+,?\s+\d{4}\s*$/, /^\s*\d{4}\s*-\s*\d{4}\s*$/, /^\s*[a-zA-Z]+\s+\d{4}\s*-\s*[a-zA-Z]+\s+\d{4}\s*$/];

/** Returns { section, log } when the line is a section header, otherwise null. */
function detectSection(line, lowerLine, index) {
    const rule = SECTION_RULES.find(([, , test]) => test(lowerLine));
    if (!rule) return null;
    const [section, label] = rule;
    const log = label
        ? `Detected Section: '${label}' on line ${index}`
        : `Closing sidebar parse target: encountered '${line}' on line ${index}`;
    return { section, log };
}

const LINE_HANDLERS = {
    headline_about: (s, line) => (s.headline.length < 5 ? s.headline : s.about).push(line),
    about: (s, line) => s.about.push(line),
    experience: (s, line) => s.experience.push(line),
    skills: (s, line, lower) => {
        if (line.includes(',')) {
            line.split(',').forEach((skill) => s.skills.push(skill.trim()));
        } else if (line.length < 40 && !lower.includes('endorsement') && !lower.includes('shared') && !/\d+/.test(line)) {
            s.skills.push(line);
        }
    },
    endorsements: (s, line) => {
        const match = line.match(/(\d+)/);
        if (match) s.endorsements += parseInt(match[0]);
    },
    awards: (s, line, lower) => {
        if (!lower.includes('page') && !DATE_ONLY.some((re) => re.test(line)) && line.length > 2) s.awards.push(line);
    },
    posts: (s, line) => s.posts.push(line),
};
