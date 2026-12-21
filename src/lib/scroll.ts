/**
 * Scrolls to an element in a long list whose off-screen rows have estimated heights.
 * Rows get their real height as they come near, so it corrects itself until it settles.
 * Stops at once if the reader touches the page.
 */
export function scrollToSettled(id: string): () => void {
    let stopped = false;
    let tries = 0;
    let timer = 0;
    const stop = () => {
        stopped = true;
        window.clearTimeout(timer);
        ["wheel", "touchstart", "keydown"].forEach((name) => window.removeEventListener(name, stop));
    };
    ["wheel", "touchstart", "keydown"].forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const step = () => {
        const target = document.getElementById(id);
        if (stopped || !target || tries >= 15) return stop();
        tries += 1;
        target.scrollIntoView({ block: "start", behavior: "instant" });
        timer = window.setTimeout(step, 120);
    };
    step();
    return stop;
}
