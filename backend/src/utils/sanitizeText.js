const { Parser } = require("htmlparser2");

function sanitizeText(value) {
    const text = [];
    const discardedTags = new Set(["script", "style", "textarea", "option"]);
    let discardedDepth = 0;
    const parser = new Parser({
        onopentag(name) {
            if (discardedTags.has(name)) discardedDepth += 1;
        },
        onclosetag(name) {
            if (discardedTags.has(name) && discardedDepth > 0) discardedDepth -= 1;
        },
        ontext(content) {
            if (discardedDepth === 0) text.push(content);
        }
    }, { decodeEntities: true });

    parser.end(value);
    return text.join("").trim();
}

module.exports = sanitizeText;