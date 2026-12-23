// Draft post analysis: combines the hook, formatting, emoji and call-to-action scores.
const EMPTY_POST_RESULT = {
    overallScore: 0,
    hookScore: 0,
    formattingScore: 0,
    emojiScore: 0,
    ctaScore: 0,
    analysis: 'Enter a post draft to evaluate metrics.',
    suggestions: [],
};

function describeOverall(overallScore) {
    const prefix = `Overall draft strength is ${overallScore}%. `;
    if (overallScore > 80) return prefix + 'Excellent readability and high engagement hook structure.';
    if (overallScore > 60) return prefix + 'Solid structure, but minor adjustments to hook or line breaks will significantly raise conversion.';
    return prefix + 'Low impact. It risks being scrolled past or ignored due to formatting friction and legacy hooks.';
}

Object.assign(LinkedInExpertSystem.prototype, {
    analyzePostHook(postText) {
        if (!postText || postText.trim() === '') return { ...EMPTY_POST_RESULT, suggestions: [] };

        const hook = scoreHook(postText);
        const formatting = scoreFormatting(postText);
        const emoji = scoreEmoji(postText);
        const cta = scoreCta(postText);
        const overallScore = Math.round((hook.score + formatting.score + emoji.score + cta.score) / 4);

        return {
            overallScore,
            hookScore: hook.score,
            formattingScore: formatting.score,
            emojiScore: emoji.score,
            ctaScore: cta.score,
            analysis: describeOverall(overallScore),
            suggestions: [hook, formatting, emoji, cta].flatMap((part) => part.suggestions),
        };
    },
});
