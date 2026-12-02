(() => {
    /* ==========================================================================
       Theme Persistence & Toggle
       ========================================================================== */
    const root = document.documentElement;
    const themeStore = {
        get: () => {
            try { return localStorage.getItem("theme"); } catch { return null; }
        },
        set: (value) => {
            try { localStorage.setItem("theme", value); } catch { /* Ignore */ }
        }
    };

    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        themeToggle.onclick = () => {
            const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = nextTheme;
            themeStore.set(nextTheme);
        };
    }

    matchMedia("(prefers-color-scheme: dark)").onchange = (event) => {
        if (!themeStore.get()) {
            root.dataset.theme = event.matches ? "dark" : "light";
        }
    };

    /* ==========================================================================
       Code Block Copy Button
       ========================================================================== */
    const COPY_ICONS = {
        copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        done: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>'
    };

    /**
     * Wraps code blocks and attaches a copy-to-clipboard button,
     * stripping Chroma line numbers before copying.
     */
    function initCopyButtons() {
        document.querySelectorAll("pre > code").forEach((code) => {
            const target = code.parentElement.closest(".highlight") || code.parentElement;
            if (target.parentElement?.classList.contains("code-wrapper")) return;

            const codeEl = target.querySelector(".lntd:last-child code") || code;
            const wrapper = Object.assign(document.createElement("div"), { className: "code-wrapper" });
            target.replaceWith(wrapper);

            const button = Object.assign(document.createElement("button"), {
                type: "button",
                className: "copy-code-btn",
                innerHTML: COPY_ICONS.copy
            });
            button.setAttribute("aria-label", "Copy code");

            button.onclick = async () => {
                const clone = codeEl.cloneNode(true);
                clone.querySelectorAll(".ln, .lnt").forEach((el) => el.remove());
                const text = clone.textContent.replace(/\n$/, "");

                try {
                    await navigator.clipboard.writeText(text);
                } catch {
                    const textarea = Object.assign(document.createElement("textarea"), { value: text });
                    document.body.append(textarea);
                    textarea.select();
                    document.execCommand("copy");
                    textarea.remove();
                }

                button.innerHTML = COPY_ICONS.done;
                button.classList.add("copied");
                clearTimeout(button.resetTimer);
                button.resetTimer = setTimeout(() => {
                    button.innerHTML = COPY_ICONS.copy;
                    button.classList.remove("copied");
                }, 2000);
            };

            wrapper.append(target, button);
        });
    }

    document.readyState === "loading"
        ? document.addEventListener("DOMContentLoaded", initCopyButtons)
        : initCopyButtons();
    document.addEventListener("spa:navigate", initCopyButtons);

    /* ==========================================================================
       Vanilla JS SPA Router (#app-main)
       ========================================================================== */
    const CONTAINER_SELECTOR = "#app-main";
    const MAX_CACHE_SIZE = 50;
    const pageCache = new Map();

    let currentPage = location.pathname + location.search;
    let activeController = null;
    let navigationToken = 0;

    /**
     * Returns a normalized URL string with the hash fragment removed.
     * @param {string | URL} rawUrl
     * @returns {string}
     */
    function stripHash(rawUrl) {
        const url = new URL(rawUrl);
        url.hash = "";
        return url.href;
    }

    /**
     * Stores fetched page HTML in memory with a FIFO cap.
     * @param {string} key
     * @param {{ finalCleanUrl: string, html: string }} value
     */
    function setCache(key, value) {
        if (pageCache.size >= MAX_CACHE_SIZE) {
            pageCache.delete(pageCache.keys().next().value);
        }
        pageCache.set(key, value);
    }

    /**
     * Scrolls to the target anchor element or resets scroll position to the top.
     * @param {string} hash
     */
    function scrollToHash(hash) {
        if (!hash) return window.scrollTo(0, 0);
        try {
            const id = decodeURIComponent(hash.slice(1));
            const targetEl = document.getElementById(id) || document.getElementsByName(id)[0];
            targetEl ? targetEl.scrollIntoView() : window.scrollTo(0, 0);
        } catch {
            window.scrollTo(0, 0);
        }
    }

    /**
     * Determines whether a link click should bypass SPA interception.
     * @param {MouseEvent} event
     * @param {HTMLAnchorElement | null} link
     * @returns {boolean}
     */
    function shouldIgnoreClick(event, link) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return true;
        }
        if (!link || link.target === "_blank" || link.hasAttribute("download")) {
            return true;
        }

        const href = link.getAttribute("href");
        if (!href || /^(#|mailto:|tel:)/.test(href)) {
            return true;
        }

        try {
            const url = new URL(link.href, location.origin);
            return url.origin !== location.origin ||
                (url.pathname === location.pathname && url.search === location.search && Boolean(url.hash));
        } catch {
            return true;
        }
    }

    /**
     * Fetches and caches HTML for a given URL, rejecting non-HTML responses.
     * @param {string} cleanUrl
     * @param {AbortSignal} signal
     * @returns {Promise<{ finalCleanUrl: string, html: string }>}
     */
    async function fetchHtml(cleanUrl, signal) {
        if (pageCache.has(cleanUrl)) return pageCache.get(cleanUrl);

        const response = await fetch(cleanUrl, { headers: { "X-Requested-With": "fetch" }, signal });
        if (!response.ok || !(response.headers.get("content-type") || "").includes("text/html")) {
            throw new Error("Invalid HTML response");
        }

        const result = {
            finalCleanUrl: stripHash(response.url || cleanUrl),
            html: await response.text()
        };

        setCache(cleanUrl, result);
        if (result.finalCleanUrl !== cleanUrl) {
            setCache(result.finalCleanUrl, result);
        }
        return result;
    }

    /**
     * Navigates to an internal URL by swapping #app-main content without a full reload.
     * @param {string} rawUrl
     * @param {boolean} [pushState=true]
     */
    async function navigate(rawUrl, pushState = true) {
        const parsedUrl = new URL(rawUrl, location.origin);
        const token = ++navigationToken;

        activeController?.abort();
        activeController = new AbortController();

        try {
            const { finalCleanUrl, html } = await fetchHtml(stripHash(parsedUrl), activeController.signal);
            if (token !== navigationToken) return;

            const doc = new DOMParser().parseFromString(html, "text/html");
            const currentContainer = document.querySelector(CONTAINER_SELECTOR);
            const nextContainer = doc.querySelector(CONTAINER_SELECTOR);
            if (!currentContainer || !nextContainer) {
                location.href = finalCleanUrl;
                return;
            }

            const finalUrl = Object.assign(new URL(finalCleanUrl), { hash: parsedUrl.hash }).href;
            currentContainer.innerHTML = nextContainer.innerHTML;
            document.title = doc.title;

            if (pushState) {
                history.pushState({ url: finalUrl }, "", finalUrl);
            }
            currentPage = new URL(finalUrl).pathname + new URL(finalUrl).search;
            scrollToHash(parsedUrl.hash);
            document.dispatchEvent(new CustomEvent("spa:navigate", { detail: { url: finalUrl } }));
        } catch (err) {
            if (err?.name !== "AbortError" && token === navigationToken) {
                location.href = parsedUrl.href;
            }
        }
    }

    document.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (shouldIgnoreClick(event, link)) return;
        event.preventDefault();
        navigate(link.href, true);
    });

    window.addEventListener("popstate", () => {
        if (location.pathname + location.search !== currentPage) {
            navigate(location.href, false);
        }
    });
})();