// Rebuilds readable lines from PDF.js text items.
function reconstructTextWithLines(items) {
    if (!items || items.length === 0) return "";
    
    // Sort primarily by Y descending (top to bottom), then by X ascending (left to right)
    items.sort((a, b) => {
        const yDiff = b.transform[5] - a.transform[5];
        if (Math.abs(yDiff) > 3) return yDiff; // separate lines (3 points threshold)
        return a.transform[4] - b.transform[4]; // same line left to right
    });

    let lines = [];
    let currentLine = [];
    let currentY = null;

    for (let item of items) {
        if (!item.str || item.str.trim() === '') continue;
        
        if (currentY === null) {
            currentY = item.transform[5];
            currentLine.push(item);
        } else if (Math.abs(currentY - item.transform[5]) <= 3) {
            currentLine.push(item);
        } else {
            // New line
            lines.push(currentLine);
            currentLine = [item];
            currentY = item.transform[5];
        }
    }
    if (currentLine.length > 0) {
        lines.push(currentLine);
    }

    // Join items on the same line with a space, and join different lines with \n
    return lines.map(lineItems => {
        lineItems.sort((a, b) => a.transform[4] - b.transform[4]);
        return lineItems.map(item => item.str).join(' ');
    }).join('\n');
}
