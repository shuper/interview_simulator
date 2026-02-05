// content.js
(function () {
    console.log("LeetCode Simulator Content Script Running...");

    // Helper to check if an element or its children indicates "Solved"
    function isSolved(element) {
        if (!element) return false;
        const html = element.innerHTML || "";
        // Common indicators of solved status
        return html.includes('text-green') ||
            html.includes('check') ||
            (element.getAttribute('class') || '').includes('text-green') ||
            !!element.querySelector('svg[class*="text-green"]');
    }

    let problems = [];

    // Strategy for Study Plan Page
    // The study plan page is a list of groups.

    // 1. Get all anchors that look like problem links
    const allLinks = document.querySelectorAll('a[href*="/problems/"]');

    allLinks.forEach(link => {
        const href = link.getAttribute('href');
        // Ignore solution links
        if (href.includes('/solution')) return;

        // Extract slug to ensure we force /description
        // Typical format: /problems/slug/ or /problems/slug/submissions/ etc.
        const match = href.match(/\/problems\/([^/]+)/);
        if (!match) return;

        const slug = match[1];
        const fullUrl = `https://leetcode.com/problems/${slug}/description/`;

        // Attempt to find the container row to check status
        // Heuristic: Go up to 3 levels to find a container that might have the status icon
        let parent = link.parentElement;
        let foundStatus = false;
        let markedAsSolved = false;

        // Check the immediate vicinity (up to 5 parents) for a "Solved" indicator
        let current = link;
        for (let i = 0; i < 5; i++) {
            if (!current) break;

            // Check content of this container for green ticks
            if (isSolved(current)) {
                markedAsSolved = true;
                break;
            }
            // If we hit a very large container (like the whole list), stop to avoid false positives
            if (current.tagName === 'SECTION' || current.id === '__next') break;

            current = current.parentElement;
        }

        if (!markedAsSolved) {
            problems.push(fullUrl);
        }
    });

    // Deduplicate
    const uniqueProblems = [...new Set(problems)];

    console.log(`Found ${allLinks.length} items, filtered to ${uniqueProblems.length} unsolved.`);

    return {
        count: uniqueProblems.length,
        links: uniqueProblems,
        debug_total: allLinks.length
    };
})();
