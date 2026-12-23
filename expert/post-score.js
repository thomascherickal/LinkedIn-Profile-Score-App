// Scoring rules for a draft LinkedIn post: hook, formatting, emojis and call to action.
const EMOJI_PATTERN = /[\uD800-\uDBFF][\uDC00-\uDFFF]|\p{Emoji_Presentation}|\p{Emoji_Modifier_Base}/gu;
const CTA_WORDS = ['?', 'comment', 'agree', 'thoughts', 'link', 'http'];

function scoreHook(postText) {
    const lines = postText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    const hook = (lines[0] + ' ' + (lines[1] || '')).trim();
    const lower = hook.toLowerCase();
    const suggestions = [];
    let score = 50;
    if (/\d+%|\d+x|\$\d+/.test(hook)) score += 25;
    if (hook.includes('?') || lower.includes('why') || lower.includes('how')) score += 15;
    if (hook.length > 100) {
        score -= 20;
        suggestions.push('Your hook line is too long. LinkedIn cut-off occurs after 140 chars. Aim for a punchy, single-sentence first line.');
    }
    if (hook.length < 30) {
        score -= 10;
        suggestions.push('Your hook is too short to build tension. Add a strong hook setup.');
    }
    return { score, suggestions };
}

function paragraphLengths(postText) {
    const lengths = [];
    let current = 0;
    postText.split('\n').forEach((line) => {
        const text = line.trim();
        if (text !== '') current += text.length;
        else if (current > 0) {
            lengths.push(current);
            current = 0;
        }
    });
    if (current > 0) lengths.push(current);
    return lengths;
}

function scoreFormatting(postText) {
    const paragraphs = paragraphLengths(postText);
    const suggestions = [];
    let score = 100;
    if (Math.max(0, ...paragraphs) > 250) {
        score -= 40;
        suggestions.push("Warning: You have 'walls of text' (paragraphs longer than 250 characters). Break them into isolated, single-sentence assertions to enhance mobile readability.");
    }
    if (paragraphs.length < 3 && postText.length > 200) {
        score -= 30;
        suggestions.push('Increase line-breaks. LinkedIn readers skim. Add a line break after nearly every assertion.');
    }
    return { score, suggestions };
}

function scoreEmoji(postText) {
    const found = postText.match(EMOJI_PATTERN) || [];
    if (found.length === 0) {
        return { score: 50, suggestions: ['Add visual punctuation. Adding 2-4 strategic emojis (e.g. 🎯, 🚀, 💡) as list bullet points boosts engagement.'] };
    }
    if (found.length / postText.split(/\s+/).length > 0.08) {
        return { score: 40, suggestions: ['Excessive Emojis! You are spamming emoticons. This triggers spam filters and dilutes executive authority. Restrict emojis to 1-2 per section.'] };
    }
    return { score: 100, suggestions: [] };
}

function scoreCta(postText) {
    const lower = postText.toLowerCase();
    if (CTA_WORDS.every((word) => !lower.includes(word))) {
        return { score: 30, suggestions: ["Add a concluding conversion driver. End with a provoking question (e.g. 'What's your take?') or resource driver ('Link in comments')."] };
    }
    return { score: 100, suggestions: [] };
}
