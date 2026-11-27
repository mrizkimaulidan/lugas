{
    /* ==========================================================================
       Theme Persistence & Toggle
       ========================================================================== */
    const root = document.documentElement;
    const toggle = document.getElementById("theme-toggle");

    // Safe localStorage wrapper for restricted environments (e.g., private browsing)
    const store = {
        get() {
            try { return localStorage.getItem("theme"); } catch { return null; }
        },
        set(value) {
            try { localStorage.setItem("theme", value); } catch { /* Ignore */ }
        }
    };

    if (toggle) {
        toggle.onclick = () => {
            const next = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = next;
            store.set(next);
        };
    }

    // Sync with OS color scheme changes when no manual preference is saved
    matchMedia("(prefers-color-scheme: dark)").onchange = (e) => {
        if (!store.get()) {
            root.dataset.theme = e.matches ? "dark" : "light";
        }
    };

    /* ==========================================================================
       Code Block Copy Button
       ========================================================================== */
    const icons = {
        copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        done: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>'
    };

    document.querySelectorAll("pre > code").forEach((code) => {
        const pre = code.parentElement;
        const target = pre.closest(".highlight") || pre;
        if (target.parentElement?.classList.contains("code-wrapper")) return;

        // Support both table-based Chroma line numbers and plain code blocks
        const codeEl = target.querySelector(".lntd:last-child code") || code;
        const wrapper = document.createElement("div");
        wrapper.className = "code-wrapper";
        target.replaceWith(wrapper);
        wrapper.append(target);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "copy-code-btn";
        btn.setAttribute("aria-label", "Copy code");
        btn.innerHTML = icons.copy;

        btn.onclick = async () => {
            // Clone node to strip inline line numbers before copying
            const clone = codeEl.cloneNode(true);
            clone.querySelectorAll(".ln, .lnt").forEach((el) => el.remove());
            const text = clone.textContent.replace(/\n$/, "");

            try {
                await navigator.clipboard.writeText(text);
            } catch {
                // Fallback for older browsers or non-HTTPS contexts
                const ta = Object.assign(document.createElement("textarea"), { value: text });
                document.body.append(ta);
                ta.select();
                document.execCommand("copy");
                ta.remove();
            }

            btn.innerHTML = icons.done;
            btn.classList.add("copied");
            clearTimeout(btn._t);
            btn._t = setTimeout(() => {
                btn.innerHTML = icons.copy;
                btn.classList.remove("copied");
            }, 2000);
        };

        wrapper.append(btn);
    });
}