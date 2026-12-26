const button = document.getElementById("header_btn");
const sidebar = document.getElementById("sidebar");

let startX = 0;

button.addEventListener("click", function () {
    sidebar.classList.toggle("show");
  
});

sidebar.addEventListener("touchstart", function(event) {
    startX = event.touches[0].clientX;
});

sidebar.addEventListener("touchend", function(event) {
    let endX = event.changedTouches[0].clientX;

    if (startX - endX > 100) {
        sidebar.classList.remove("show");
    }
});

/* The menu closes when you tap outside it, press Escape or swipe it away */
function closeSidebar() {
    sidebar.classList.remove("show");
}

/* Side menu: site name, a line, then the links (built here so every page shares one list) */
const SIDEBAR_ICON = function (paths) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
};
const SIDEBAR_LINKS = [
    { label: "Home", href: "index.html", icon: SIDEBAR_ICON('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>') },
    { label: "News", href: "news.html", icon: SIDEBAR_ICON('<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 01-3.4 0"/>') },
    { label: "Library", href: "library.html", icon: SIDEBAR_ICON('<path d="M5 3h14v18l-7-4-7 4z"/>') },
    { label: "Finder", href: "filter.html?focus=search", icon: SIDEBAR_ICON('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>') },
    { label: "FAQ", href: "faq.html", icon: SIDEBAR_ICON('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/>') }
];

sidebar.textContent = "";

const sidebarHead = document.createElement("div");
sidebarHead.className = "sidebar-head";
sidebarHead.innerHTML = '<img src="favicon.svg" alt="" width="28" height="28"><span>Panel Atlas</span>';
sidebar.appendChild(sidebarHead);

const thisPage = window.location.pathname.split("/").pop() || "index.html";
SIDEBAR_LINKS.forEach(function (item) {
    const link = document.createElement("a");
    link.className = "sidebar-link";
    link.href = item.href;
    link.innerHTML = item.icon + "<span></span>";
    link.lastChild.textContent = item.label;
    if (item.href.split("?")[0] === thisPage) {
        link.classList.add("current");
        link.setAttribute("aria-current", "page");
    }
    if (item.label === "Finder") {
        /* Finder opens the search bar, the same as the search button in the header */
        link.addEventListener("click", function (event) {
            if (document.getElementById("search-input")) {
                event.preventDefault();
                closeSidebar();
                focusSearchBox();
            }
        });
    }
    sidebar.appendChild(link);
});

/* Admin link in the menu: shown only to the site owner (the page itself checks again) */
window.addEventListener("load", function () {
    function addAdminLink() {
        if (sidebar.querySelector(".sidebar-admin")) { return; }
        const link = document.createElement("a");
        link.className = "sidebar-link sidebar-admin";
        link.href = "admin.html";
        link.innerHTML = SIDEBAR_ICON('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>') + "<span>Admin</span>";
        const anchor = sidebar.querySelector(".sidebar-theme");
        sidebar.insertBefore(link, anchor);
    }
    try {
        if (localStorage.getItem("mp_is_admin") === "1") { addAdminLink(); }
    } catch (error) { /* no storage: skip */ }
    if (typeof isSignedIn === "function" && isSignedIn()) {
        sbUser("GET", "admins?select=user_id").then(function (rows) {
            const yes = !!(rows && rows.length);
            try { localStorage.setItem("mp_is_admin", yes ? "1" : "0"); } catch (error) { /* ignore */ }
            if (yes) { addAdminLink(); }
        }).catch(function () {});
    } else {
        try { localStorage.setItem("mp_is_admin", "0"); } catch (error) { /* ignore */ }
    }
});

/* Light | Dark choice inside the menu */
const menuThemeRow = document.createElement("div");
menuThemeRow.className = "sidebar-theme";
menuThemeRow.setAttribute("role", "group");
menuThemeRow.setAttribute("aria-label", "Theme");

const menuLightButton = document.createElement("button");
menuLightButton.type = "button";
menuLightButton.className = "theme-side";
menuLightButton.textContent = "Light";

const menuDarkButton = document.createElement("button");
menuDarkButton.type = "button";
menuDarkButton.className = "theme-side";
menuDarkButton.textContent = "Dark";

menuThemeRow.appendChild(menuLightButton);
menuThemeRow.appendChild(menuDarkButton);
sidebar.appendChild(menuThemeRow);

/* Colour themes: these appear only while Dark is chosen */
const MENU_COLOURS = [
    { value: "", name: "Black", from: "#1E1E1E", to: "#3A3A3A" },
    { value: "blue", name: "Ocean", from: "#3B82F6", to: "#22D3EE" },
    { value: "green", name: "Forest", from: "#22C55E", to: "#14B8A6" },
    { value: "purple", name: "Royal", from: "#8B5CF6", to: "#EC4899" },
    { value: "red", name: "Crimson", from: "#F43F5E", to: "#F97316" },
    { value: "orange", name: "Sunset", from: "#FBBF24", to: "#F97316" }
];
const menuColourRow = document.createElement("div");
menuColourRow.className = "sidebar-colours";
menuColourRow.setAttribute("role", "group");
menuColourRow.setAttribute("aria-label", "Colour theme");
menuColourRow.hidden = true;

const menuColourLabel = document.createElement("div");
menuColourLabel.className = "sidebar-colours-label";
menuColourLabel.textContent = "Colour";
menuColourRow.appendChild(menuColourLabel);

const menuSwatches = document.createElement("div");
menuSwatches.className = "sidebar-swatches";
MENU_COLOURS.forEach(function (colour) {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "swatch";
    swatch.dataset.accent = colour.value;
    swatch.style.setProperty("--sw1", colour.from);
    swatch.style.setProperty("--sw2", colour.to);
    swatch.setAttribute("aria-label", colour.name);
    swatch.title = colour.name;
    swatch.addEventListener("click", function () {
        try {
            const current = JSON.parse(localStorage.getItem("mp_settings") || "{}");
            current.accent = colour.value;
            localStorage.setItem("mp_settings", JSON.stringify(current));
        } catch (error) {}
        chooseMenuTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    });
    menuSwatches.appendChild(swatch);
});
menuColourRow.appendChild(menuSwatches);
sidebar.appendChild(menuColourRow);

function savedMenuAccent() {
    try {
        return JSON.parse(localStorage.getItem("mp_settings") || "{}").accent || "";
    } catch (error) {
        return "";
    }
}

function showThemeSide() {
    const actual = document.documentElement.getAttribute("data-theme");
    menuLightButton.classList.toggle("active", actual === "light");
    menuDarkButton.classList.toggle("active", actual === "dark");
    menuLightButton.setAttribute("aria-pressed", actual === "light" ? "true" : "false");
    menuDarkButton.setAttribute("aria-pressed", actual === "dark" ? "true" : "false");

    menuColourRow.hidden = actual !== "dark" && actual !== "light";
    const accent = savedMenuAccent();
    menuSwatches.querySelectorAll(".swatch").forEach(function (swatch) {
        const on = swatch.dataset.accent === accent;
        swatch.classList.toggle("active", on);
        swatch.setAttribute("aria-pressed", on ? "true" : "false");
    });
}
showThemeSide();

/* Keeps the choice right when the Settings page or the device changes the theme */
new MutationObserver(showThemeSide).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });

function chooseMenuTheme(name) {
    try {
        const current = JSON.parse(localStorage.getItem("mp_settings") || "{}");
        current.theme = name;
        localStorage.setItem("mp_settings", JSON.stringify(current));
    } catch (error) {}
    if (window.applyTheme) {
        window.applyTheme(name);
    }
    const pageThemeSelect = document.getElementById("theme-select");
    if (pageThemeSelect) {
        pageThemeSelect.value = name;
    }
}

menuLightButton.addEventListener("click", function () { chooseMenuTheme("light"); });
menuDarkButton.addEventListener("click", function () { chooseMenuTheme("dark"); });

/* Close when tapping outside the sidebar */
document.addEventListener("click", function (event) {
    if (!event.target.closest("#sidebar, #header_btn")) {
        closeSidebar();
    }
});

/* Close with the Escape key */
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeSidebar();
    }
});



/* ---------- Build the Home sections and Filter cards from titles.js ---------- */
function statusText(item) {
    return item.status.charAt(0).toUpperCase() + item.status.slice(1);
}
/* A one-shot is a finished story with exactly one chapter */
function isOneShot(item) {
    return item.status === "Completed" && Array.isArray(item.chapters) && item.chapters.length === 1;
}
function slugOf(name) {
    return name.toLowerCase().replace(/ /g, "-");
}
/* The lists used by the creator form, the edit cards and the Admin */
const GENRE_OPTIONS = ["Action", "Adventure", "Comedy", "Crime", "Drama", "Fantasy", "Historical", "Horror", "Isekai", "Martial Arts", "Mystery", "Psychological", "Romance", "School Life", "Sci-Fi", "Slice of Life", "Sports", "Superhero", "Supernatural", "Thriller", "Tragedy", "Wuxia", "Xianxia", "Xuanhuan"];
const FORMAT_OPTIONS = ["Full Color", "Black & White", "Long Strip", "4-koma", "Adaptation", "Anthology"];
const TAG_OPTIONS = ["Medieval", "Modern Day", "Post-Apocalyptic", "Dystopian", "Cyberpunk", "Steampunk", "Space", "Virtual World", "Dungeon", "Kingdom", "Urban Fantasy", "Parallel World", "Underworld", "Academy", "Island", "Small Town", "Futuristic", "Wild West", "Reincarnation", "Time Travel", "Transported to Another World", "Villainess", "Revenge", "Survival", "Tournament", "Time Loop", "Regression", "Hidden Identity", "Amnesia", "Apocalypse", "Rags to Riches", "Quest", "Heist", "Conspiracy", "Betrayal", "Rebellion", "War", "Political Intrigue", "Royalty", "Contract", "Body Swap", "Fake Relationship", "Treasure Hunt", "Escape", "Curse", "Prophecy", "Chosen One", "Secret Organization", "Rivalry", "Game System", "Magic", "Cultivation", "Superpowers", "Dragons", "Demons", "Monsters", "Ghosts", "Vampires", "Zombies", "Gods", "Necromancy", "Mecha", "Robots", "Aliens", "Angels", "Elves", "Werewolves", "Witches", "Spirits", "Yokai", "Beast Tamer", "Swordsmanship", "Alchemy", "Summoning", "Shapeshifting", "Telepathy", "Immortality", "Artifacts", "Strong Female Lead", "Strong Male Lead", "Anti-Hero", "Villain Protagonist", "Genius", "Overpowered Main Character", "Weak to Strong", "Animals", "Child Protagonist", "Gender Swap", "Orphan", "Siblings", "Twins", "Ensemble Cast", "Mentor", "Pets", "Talking Animals", "Cold Protagonist", "Clumsy Protagonist", "Elderly Protagonist", "Cooking", "Music", "Medical", "Office Life", "Art", "Gaming", "Detective", "Police", "Military", "Idol", "Delinquents", "Business", "Fashion", "Photography", "Travel", "Farming", "Teacher", "Lawyer", "Courtroom", "Journalism", "Theatre", "Dance", "Football", "Basketball", "Baseball", "Boxing", "Swimming", "Racing", "Board Games", "Esports", "Mafia", "Assassin", "Pirates", "Samurai", "Ninja", "Knights", "Hunters", "Thieves", "Love Triangle", "Enemies to Lovers", "Childhood Friends", "Arranged Marriage", "Slow Burn", "Age Gap", "Unrequited Love", "First Love", "Marriage", "Dark", "Wholesome", "Heartwarming", "Tearjerker", "Bittersweet", "Cozy", "Lighthearted", "Satire", "Parody", "Dark Comedy", "Slapstick", "Suspense", "Surreal", "Philosophical", "Inspirational", "Fast-Paced", "Family", "Friendship", "Coming of Age", "Found Family", "Grief", "Redemption", "Identity", "Class Difference", "Social Issues", "Politics", "Religion", "Mythology", "Folklore", "Technology", "Artificial Intelligence", "Memory"];
const MAX_CREATOR_TAGS = 8;
/* How many tag votes a reader may use on one series, by level. Below level 2 a reader cannot vote. */
function tagVotesFor(level) {
    return { 2: 5, 3: 10, 4: 15, 5: 20 }[level] || 0;
}
/* Tags that match what was typed: names that start with it first, then words that start with it, then the rest */
function tagMatches(typed, skip) {
    return listMatches(typed, TAG_OPTIONS, skip, 8);
}
/* The same ranking for any list of names (tags, genres, formats) */
function listMatches(typed, list, skip, max) {
    const needle = typed.trim().toLowerCase();
    if (!needle) { return []; }
    const found = [];
    list.forEach(function (name) {
        if (skip && skip(name)) { return; }
        const low = name.toLowerCase();
        let rank = -1;
        if (low.indexOf(needle) === 0) { rank = 0; }
        else if (low.split(/[^a-z0-9]+/).some(function (word) { return word.indexOf(needle) === 0; })) { rank = 1; }
        else if (low.indexOf(needle) !== -1) { rank = 2; }
        if (rank >= 0) { found.push({ name: name, rank: rank }); }
    });
    found.sort(function (a, b) { return a.rank - b.rank || a.name.localeCompare(b.name); });
    return found.slice(0, max).map(function (x) { return x.name; });
}
/* A search box that suggests tags while you type. Picking one calls onPick(name). skip(name) hides tags already chosen. */
function tagBox(placeholder, skip, onPick) {
    const wrap = document.createElement("div");
    wrap.className = "tag-box";
    const input = document.createElement("input");
    input.type = "text";
    input.className = "pf-input tag-input";
    input.placeholder = placeholder;
    input.setAttribute("aria-label", placeholder);
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    const list = document.createElement("div");
    list.className = "tag-suggest";
    list.hidden = true;
    function pick(name) {
        onPick(name);
        input.value = "";
        show();
    }
    function show() {
        const typed = input.value.trim();
        list.textContent = "";
        if (!typed) { list.hidden = true; return; }
        const found = tagMatches(typed, skip);
        if (!found.length) {
            const none = document.createElement("p");
            none.className = "note";
            none.textContent = "No tag matches. Tags come from the list.";
            list.appendChild(none);
        }
        found.forEach(function (name) {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "tag-opt";
            option.textContent = name;
            option.addEventListener("mousedown", function (event) { event.preventDefault(); });
            option.addEventListener("click", function () { pick(name); input.focus(); });
            list.appendChild(option);
        });
        list.hidden = false;
    }
    input.addEventListener("input", show);
    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            const found = tagMatches(input.value, skip);
            if (found.length) { pick(found[0]); }
        } else if (event.key === "Escape") {
            input.value = "";
            show();
        }
    });
    wrap.appendChild(input);
    wrap.appendChild(list);
    return { el: wrap, input: input };
}
/* A row of chosen tags, each with a cross to remove it. Used by the creator form and the edit card. */
function drawTagChips(box, set, onChange) {
    box.textContent = "";
    Array.from(set).forEach(function (name) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "rep-reason active";
        chip.textContent = name + " \u2715";
        chip.setAttribute("aria-label", "Remove tag " + name);
        chip.addEventListener("click", function () { set.delete(name); drawTagChips(box, set, onChange); if (onChange) { onChange(); } });
        box.appendChild(chip);
    });
}
/* Looks up a typed word by its slug: is it a tag, a genre or a format? */
const SEARCH_SLUGS = { tag: {}, genre: {}, format: {} };
function buildSearchSlugs() {
    TAG_OPTIONS.forEach(function (name) { SEARCH_SLUGS.tag[formatSlug(name)] = name; });
    GENRE_OPTIONS.forEach(function (name) { SEARCH_SLUGS.genre[formatSlug(name)] = name; });
    FORMAT_OPTIONS.forEach(function (name) { SEARCH_SLUGS.format[formatSlug(name)] = name; });
}
/* Same idea for formats, which can hold a "&" (Black & White) */
function formatSlug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
buildSearchSlugs();
function lastChapter(item) {
    return item.chapters[item.chapters.length - 1];
}
function textEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) { el.className = className; }
    el.textContent = text;
    return el;
}
function detailsHref(item) {
    return item.chapters.length ? "details.html?title=" + item.id : "#";
}
/* Wrap a cover or name in a link to the details page (only when the series has chapters) */
function linkToDetails(el, item) {
    if (!item.chapters.length) { return el; }
    const a = document.createElement("a");
    a.href = detailsHref(item);
    a.className = "cover-link";
    a.appendChild(el);
    return a;
}

/* One small cover card, used on the Home page and in Related Series */
function buildHomeCard(item, asCompleted) {
        const card = document.createElement("div");
        card.className = "home-card";
        if (item.cover) {
            const image = document.createElement("img");
            image.src = item.cover;
            image.className = "home-img";
            image.alt = "";
            card.appendChild(linkToDetails(image, item));
        } else {
            card.appendChild(textEl("div", "cover-placeholder", "No Cover"));
        }
        const name = document.createElement("h3");
        name.textContent = item.name;
        const label = document.createElement("p");
        const bold = document.createElement("b");
        const last = lastChapter(item);
        bold.textContent = asCompleted ? "Completed" : "Ch-" + (last ? last.number : 0);
        label.appendChild(bold);
        if (item.chapters.length) {
            const link = document.createElement("a");
            link.href = detailsHref(item);
            link.className = "detail-btn";
            link.appendChild(name);
            card.appendChild(link);
            const read = document.createElement("a");
            read.href = last ? chapterHref(item.id, last.number) : "#";
            read.className = "reader-btn";
            read.appendChild(label);
            card.appendChild(read);
        } else {
            card.appendChild(name);
            card.appendChild(label);
        }
    return card;
}

document.querySelectorAll("[data-home]").forEach(function (box) {
    const all = (window.TITLES || []).filter(function (item) { return item.chapters.length; });
    const by = box.dataset.home;
    let list;
    let moreLink;
    if (by === "new") {
        list = all.sort(function (a, b) { return b.added.localeCompare(a.added); });
        moreLink = "filter.html?sort=added";
    } else if (by === "popular") {
        list = all.sort(function (a, b) { return (b.views || 0) - (a.views || 0); });
        moreLink = "filter.html?sort=views";
    } else if (by === "updated") {
        /* only series that already existed and got a new chapter, not brand new ones */
        list = all.filter(function (item) { return item.updated > item.added; }).sort(function (a, b) { return b.updated.localeCompare(a.updated); });
        moreLink = "filter.html?sort=updated";
    } else {
        list = all.filter(function (item) { return item.status.toLowerCase() === "completed"; }).sort(function (a, b) { return b.updated.localeCompare(a.updated); });
        moreLink = "filter.html?status=completed&sort=updated";
    }
    box.classList.add("home-swipe");
    if (!list.length) {
        box.appendChild(textEl("p", "note", "Nothing here yet."));
    }
    list.slice(0, 10).forEach(function (item) {
        box.appendChild(buildHomeCard(item, by === "completed"));
    });
    if (list.length) {
        const more = document.createElement("a");
        more.href = moreLink;
        more.className = "home-card home-more";
        more.appendChild(textEl("span", "", "More"));
        more.appendChild(textEl("small", "", list.length > 10 ? "See all " + list.length : "Open the filter"));
        box.appendChild(more);
    }
});


const filterListBox = document.getElementById("novel-list");
if (filterListBox) {
    const holder = document.getElementById("no-results");
    (window.TITLES || []).forEach(function (item) {
        const card = document.createElement("div");
        card.className = "novel-card";
        card.dataset.status = item.status.toLowerCase();
        card.dataset.type = item.type.toLowerCase();
        card.dataset.ai = item.ai || "unknown";
        card.dataset.length = isOneShot(item) ? "oneshot" : "series";
        card.dataset.genres = item.genres.map(slugOf).join(" ");
        card.dataset.formats = (item.formats || []).map(formatSlug).join(" ");
        card.dataset.id = item.id;
        card.dataset.ctags = (item.tags || []).map(formatSlug).join(" ");
        card.dataset.rtags = "";
        card.dataset.added = item.added;
        card.dataset.updated = item.updated;
        card.dataset.views = String(item.views || 0);
        card.dataset.chapters = String(item.chapters.length);
        card.dataset.rating = String(item.rating);
        card.dataset.reviews = String(item.reviews);
        const first = item.chapters[0];
        const rating = item.rating ? Number(item.rating).toFixed(1) + " ★" + (item.reviews ? " (" + item.reviews + ")" : "") : "N/A";
        card.innerHTML = '<h2 class="novel-title"></h2><hr><div class="novel-top"></div><div class="main-bottom"><div class="genres"></div><p><b>Description:</b> <span class="desc"></span></p></div>';
        const titleEl = card.querySelector(".novel-title");
        titleEl.appendChild(linkToDetails(document.createTextNode(item.name), item));
        const top = card.querySelector(".novel-top");
        if (item.cover) {
            const image = document.createElement("img");
            image.className = "img-placeholder";
            image.src = item.cover;
            image.alt = "Cover";
            top.appendChild(linkToDetails(image, item));
        } else {
            top.appendChild(textEl("div", "cover-box", "No Cover"));
        }
        const info = document.createElement("div");
        info.className = "novel-info";
        const grid = document.createElement("div");
        grid.className = "stat-grid";
        [["Status", statusText(item)], ["Views", String(item.views || 0)], ["Chapters", String(item.chapters.length)], ["Rating", rating]].forEach(function (row) {
            const tile = document.createElement("div");
            tile.className = "stat-tile";
            tile.appendChild(textEl("span", "stat-label", row[0]));
            const value = textEl("span", "stat-value", row[1]);
            if (row[0] === "Status") { value.classList.add(/ongoing/i.test(row[1]) ? "st-ongoing" : "st-other"); }
            tile.appendChild(value);
            grid.appendChild(tile);
        });
        info.appendChild(grid);
        const libBtn = textEl("button", "card-lib-btn", "");
        libBtn.type = "button";
        function refreshLib() {
            libBtn.textContent = getLibrary().includes(item.id) ? "\u2713 " + categoryName(item.id) + " \u25BE" : "+ Add to Library";
        }
        libBtn.textContent = "+ Add to Library";
        setTimeout(refreshLib, 0); /* the library data is ready once the whole script has loaded */
        libBtn.addEventListener("click", function () { openLibrarySheet(libBtn, item.id, refreshLib, "below"); });
        info.appendChild(libBtn);
        const resumeAt = resumeFor(item.id);
        const start = textEl("a", "card-go-btn", resumeAt ? "Continue Reading" : "Start Reading");
        if (resumeAt) { start.appendChild(textEl("span", "card-go-tag", "ch." + resumeAt.ch)); }
        start.href = resumeAt ? chapterHref(item.id, resumeAt.ch) : (first ? chapterHref(item.id, first.number) : "#");
        info.appendChild(start);
        top.appendChild(info);
        const genreRow = card.querySelector(".genres");
        genreRow.classList.add("chip-row");
        item.genres.forEach(function (name) { genreRow.appendChild(textEl("span", "chip", name)); });
        const descEl = card.querySelector(".desc");
        descEl.textContent = item.summary;
        if ((item.summary || "").length > 150) {
            const para = descEl.parentNode;
            para.classList.add("desc-clamp");
            const more = textEl("button", "desc-more", "Show more");
            more.type = "button";
            more.addEventListener("click", function () {
                const open = para.classList.toggle("desc-clamp");
                more.textContent = open ? "Show more" : "Show less";
            });
            para.parentNode.appendChild(more);
        }
        filterListBox.insertBefore(card, holder);
    });
}

/* Search, order and filters (Filter page only) */
const novelList = document.getElementById("novel-list");

if (novelList) {
    const cards = Array.from(novelList.querySelectorAll(".novel-card"));
    const noResults = document.getElementById("no-results");
    const panel = document.getElementById("filter-panel");
    const editButton = document.getElementById("edit-filters");
    const chipBox = document.getElementById("filter-chips");
    const searchInput = document.getElementById("search-input");
    const orderBy = document.getElementById("order-by");
    const chapterMode = document.getElementById("chapter-mode");
    const chapterCount = document.getElementById("chapter-count");
    const minRating = document.getElementById("min-rating");
    const minReviews = document.getElementById("min-reviews");
    const typeSelect = document.getElementById("type-select");
    const resultCount = document.getElementById("result-count");
    const resetButton = document.getElementById("reset-btn");
    const genreButtons = Array.from(panel.querySelectorAll(".tri[data-genre]"));
    const formatButtons = Array.from(panel.querySelectorAll(".tri[data-format]"));
    const NEXT_STATE = { off: "include", include: "exclude", exclude: "off" };
    const STATE_WORDS = { off: "not selected", include: "included", exclude: "excluded" };
    const EMPTY_STATE = {
        text: "", status: "all", ai: "all", length: "all", type: "all", sort: "added", direction: "desc",
        chapterMode: "min", chapterCount: "", rating: "0", reviews: "0",
        genreMode: "and", genres: {}, formatMode: "and", formats: {},
        tagMode: "and", tagSource: "both", tags: {}
    };

    /* The filters that are currently applied to the list */
    let applied = EMPTY_STATE;

    function radioValue(name) {
        return panel.querySelector('input[name="' + name + '"]:checked').value;
    }

    function setRadio(name, value) {
        panel.querySelector('input[name="' + name + '"][value="' + value + '"]').checked = true;
    }

    function radioText(name, value) {
        return panel.querySelector('label[for="' + name + "-" + value + '"]').textContent;
    }

    function optionText(select, value) {
        return Array.from(select.options).find(function (option) { return option.value === value; }).text;
    }

    function readNumber(text) {
        if (text.trim() === "") {
            return null;
        }
        const number = Number(text);
        return isNaN(number) || number < 0 ? null : number;
    }

    function genreButton(slug) {
        return genreButtons.find(function (button) { return button.dataset.genre === slug; });
    }

    function genreName(slug) {
        return genreButton(slug).querySelector(".tri-name").textContent;
    }

    function formatButton(slug) {
        return formatButtons.find(function (button) { return button.dataset.format === slug; });
    }

    function formatName(slug) {
        return formatButton(slug).querySelector(".tri-name").textContent;
    }

    /* Works for both genre and format boxes */
    function setGenreState(button, state) {
        button.dataset.state = state;
        button.setAttribute("aria-label", button.querySelector(".tri-name").textContent + ": " + STATE_WORDS[state]);
    }

    /* Tags: a search box adds them here. slug -> "include" or "exclude" */
    const TAG_BY_SLUG = {};
    TAG_OPTIONS.forEach(function (name) { TAG_BY_SLUG[formatSlug(name)] = name; });
    let tagPick = {};
    const tagPickedBox = document.getElementById("tag-picked");
    const tagSearchHolder = document.getElementById("tag-search");

    function drawTagPick() {
        if (!tagPickedBox) { return; }
        tagPickedBox.textContent = "";
        Object.keys(tagPick).forEach(function (slug) {
            const out = tagPick[slug] === "exclude";
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "rep-reason" + (out ? " tag-not" : " active");
            chip.textContent = (out ? "Not " : "") + (TAG_BY_SLUG[slug] || slug) + " \u2715";
            chip.setAttribute("aria-label", (TAG_BY_SLUG[slug] || slug) + ": " + (out ? "excluded, tap to remove" : "included, tap to exclude"));
            chip.addEventListener("click", function () {
                if (tagPick[slug] === "include") { tagPick[slug] = "exclude"; } else { delete tagPick[slug]; }
                drawTagPick();
            });
            tagPickedBox.appendChild(chip);
        });
    }
    if (tagSearchHolder) {
        tagSearchHolder.appendChild(tagBox("Search tags, e.g. magic", function (name) { return !!tagPick[formatSlug(name)]; }, function (name) {
            tagPick[formatSlug(name)] = "include";
            drawTagPick();
        }).el);
    }
    function tagsWith(state, wanted) {
        const all = state.tags || {};
        return Object.keys(all).filter(function (slug) { return all[slug] === wanted; });
    }
    function tagName(slug) { return TAG_BY_SLUG[slug] || slug; }

    /* Read the form into a plain object, and write an object back into the form */
    function readState() {
        const genres = {};
        genreButtons.forEach(function (button) {
            if (button.dataset.state !== "off") {
                genres[button.dataset.genre] = button.dataset.state;
            }
        });
        const formats = {};
        formatButtons.forEach(function (button) {
            if (button.dataset.state !== "off") {
                formats[button.dataset.format] = button.dataset.state;
            }
        });
        return {
            text: searchInput.value.trim(),
            status: radioValue("status"),
            ai: radioValue("ai"),
            length: radioValue("length"),
            type: typeSelect.value,
            sort: orderBy.value,
            direction: radioValue("order"),
            chapterMode: chapterMode.value,
            chapterCount: chapterCount.value.trim(),
            rating: minRating.value,
            reviews: minReviews.value,
            genreMode: radioValue("genre-mode"),
            genres: genres,
            formatMode: radioValue("format-mode"),
            formats: formats,
            tagMode: radioValue("tag-mode"),
            tagSource: radioValue("tag-source"),
            tags: Object.assign({}, tagPick)
        };
    }

    function writeState(state) {
        searchInput.value = state.text;
        setRadio("status", state.status);
        setRadio("ai", state.ai || "all");
        setRadio("length", state.length || "all");
        typeSelect.value = state.type;
        orderBy.value = state.sort;
        setRadio("order", state.direction);
        chapterMode.value = state.chapterMode;
        chapterCount.value = state.chapterCount;
        minRating.value = state.rating;
        minReviews.value = state.reviews;
        setRadio("genre-mode", state.genreMode);
        genreButtons.forEach(function (button) {
            setGenreState(button, state.genres[button.dataset.genre] || "off");
        });
        setRadio("format-mode", state.formatMode || "and");
        formatButtons.forEach(function (button) {
            setGenreState(button, (state.formats || {})[button.dataset.format] || "off");
        });
        setRadio("tag-mode", state.tagMode || "and");
        setRadio("tag-source", state.tagSource || "both");
        tagPick = Object.assign({}, state.tags || {});
        drawTagPick();
    }

    function formatsWith(state, wanted) {
        const all = state.formats || {};
        return Object.keys(all).filter(function (slug) { return all[slug] === wanted; });
    }

    function genresWith(state, wanted) {
        return Object.keys(state.genres).filter(function (slug) { return state.genres[slug] === wanted; });
    }

    /* The only place the list is filtered: runs when Apply Filters is pressed */
    function applyState(state) {
        applied = state;
        /* Keep the filters for this visit, so a reload or the Back button does not lose them */
        try { sessionStorage.setItem("mp_filter_state", JSON.stringify(state)); } catch (error) { /* storage blocked */ }

        const text = state.text.toLowerCase();
        const chapterLimit = readNumber(state.chapterCount);
        const ratingMin = Number(state.rating);
        const reviewsMin = Number(state.reviews);
        const included = genresWith(state, "include");
        const excluded = genresWith(state, "exclude");
        const formatIn = formatsWith(state, "include");
        const formatOut = formatsWith(state, "exclude");
        const tagIn = tagsWith(state, "include");
        const tagOut = tagsWith(state, "exclude");
        const tagSource = state.tagSource || "both";

        let shown = 0;

        cards.forEach(function (card) {
            const title = card.querySelector(".novel-title").textContent.toLowerCase();
            const cardGenres = card.dataset.genres.split(" ");
            const cardFormats = (card.dataset.formats || "").split(" ");
            const cardTags = (tagSource === "creator" ? card.dataset.ctags : tagSource === "reader" ? card.dataset.rtags : (card.dataset.ctags || "") + " " + (card.dataset.rtags || "")).split(" ");

            let visible = title.includes(text);

            if (visible && state.status !== "all") {
                visible = card.dataset.status === state.status;
            }
            if (visible && state.length && state.length !== "all") {
                visible = card.dataset.length === state.length;
            }
            if (visible && state.ai && state.ai !== "all") {
                visible = card.dataset.ai === state.ai;
            }
            if (visible && state.type !== "all") {
                visible = card.dataset.type === state.type;
            }
            if (visible && chapterLimit !== null) {
                const chapters = Number(card.dataset.chapters);
                visible = state.chapterMode === "min" ? chapters >= chapterLimit : chapters <= chapterLimit;
            }
            if (visible) {
                visible = Number(card.dataset.rating) >= ratingMin && Number(card.dataset.reviews) >= reviewsMin;
            }
            if (visible && included.length > 0) {
                visible = state.genreMode === "and"
                    ? included.every(function (genre) { return cardGenres.includes(genre); })
                    : included.some(function (genre) { return cardGenres.includes(genre); });
            }
            if (visible && excluded.length > 0) {
                visible = !excluded.some(function (genre) { return cardGenres.includes(genre); });
            }
            if (visible && formatIn.length > 0) {
                visible = state.formatMode === "and"
                    ? formatIn.every(function (f) { return cardFormats.includes(f); })
                    : formatIn.some(function (f) { return cardFormats.includes(f); });
            }
            if (visible && formatOut.length > 0) {
                visible = !formatOut.some(function (f) { return cardFormats.includes(f); });
            }
            if (visible && tagIn.length > 0) {
                visible = (state.tagMode || "and") === "and"
                    ? tagIn.every(function (tg) { return cardTags.includes(tg); })
                    : tagIn.some(function (tg) { return cardTags.includes(tg); });
            }
            if (visible && tagOut.length > 0) {
                visible = !tagOut.some(function (tg) { return cardTags.includes(tg); });
            }

            card.hidden = !visible;
            if (visible) {
                shown++;
            }
        });

        /* Sort every card, then keep the "No titles found" message last */
        cards
            .map(function (card, index) {
                return { card: card, index: index, time: state.sort === "views" ? Number(card.dataset.views) || 0 : Date.parse(card.dataset[state.sort]) || 0 };
            })
            .sort(function (a, b) {
                const difference = state.direction === "asc" ? a.time - b.time : b.time - a.time;
                return difference !== 0 ? difference : a.index - b.index;
            })
            .forEach(function (item) {
                novelList.insertBefore(item.card, noResults);
            });

        resultCount.textContent = "Showing " + shown + " titles";
        noResults.hidden = shown !== 0;
        buildChips(state);
    }

    function commit() {
        applyState(readState());
    }

    function addChip(label, clear) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.textContent = label + " ✕";
        chip.setAttribute("aria-label", "Remove filter: " + label);
        chip.addEventListener("click", function () {
            writeState(applied);
            clear();
            commit();
        });
        chipBox.appendChild(chip);
    }

    function buildChips(state) {
        chipBox.textContent = "";

        if (state.text !== "") {
            addChip('Search: "' + state.text + '"', function () { searchInput.value = ""; });
        }
        if (state.status !== "all") {
            addChip("Status: " + radioText("status", state.status), function () { setRadio("status", "all"); });
        }
        if (state.length && state.length !== "all") {
            addChip("Length: " + radioText("length", state.length), function () { setRadio("length", "all"); });
        }
        if (state.ai && state.ai !== "all") {
            addChip("AI generated: " + radioText("ai", state.ai), function () { setRadio("ai", "all"); });
        }
        if (state.type !== "all") {
            addChip("Type: " + optionText(typeSelect, state.type), function () { typeSelect.value = "all"; });
        }
        if (state.sort !== "added" || state.direction !== "desc") {
            addChip("Order: " + optionText(orderBy, state.sort) + ", " + radioText("order", state.direction), function () {
                orderBy.value = "added";
                setRadio("order", "desc");
            });
        }
        if (readNumber(state.chapterCount) !== null) {
            addChip("Chapters: " + optionText(chapterMode, state.chapterMode) + " " + readNumber(state.chapterCount), function () {
                chapterCount.value = "";
            });
        }
        if (state.rating !== "0") {
            addChip("Rating: " + optionText(minRating, state.rating), function () { minRating.value = "0"; });
        }
        if (state.reviews !== "0") {
            addChip("Reviews: " + optionText(minReviews, state.reviews), function () { minReviews.value = "0"; });
        }

        const included = genresWith(state, "include");
        if (included.length > 0) {
            const joiner = state.genreMode === "and" ? " and " : " or ";
            addChip("Genres: " + included.map(genreName).join(joiner), function () {
                included.forEach(function (slug) { setGenreState(genreButton(slug), "off"); });
            });
        }
        const excluded = genresWith(state, "exclude");
        if (excluded.length > 0) {
            addChip("Not: " + excluded.map(genreName).join(", "), function () {
                excluded.forEach(function (slug) { setGenreState(genreButton(slug), "off"); });
            });
        }
        const formatIncluded = formatsWith(state, "include");
        if (formatIncluded.length > 0) {
            const joiner = state.formatMode === "and" ? " and " : " or ";
            addChip("Format: " + formatIncluded.map(formatName).join(joiner), function () {
                formatIncluded.forEach(function (slug) { setGenreState(formatButton(slug), "off"); });
            });
        }
        const sourceWord = { creator: "Creator tags", reader: "Reader tags" }[state.tagSource] || "Tags";
        const tagIncluded = tagsWith(state, "include");
        if (tagIncluded.length > 0) {
            const joiner = (state.tagMode || "and") === "and" ? " and " : " or ";
            addChip(sourceWord + ": " + tagIncluded.map(tagName).join(joiner), function () {
                tagIncluded.forEach(function (slug) { delete tagPick[slug]; });
                drawTagPick();
            });
        }
        const tagExcluded = tagsWith(state, "exclude");
        if (tagExcluded.length > 0) {
            addChip("Not " + sourceWord.toLowerCase() + ": " + tagExcluded.map(tagName).join(", "), function () {
                tagExcluded.forEach(function (slug) { delete tagPick[slug]; });
                drawTagPick();
            });
        }
        const formatExcluded = formatsWith(state, "exclude");
        if (formatExcluded.length > 0) {
            addChip("Not format: " + formatExcluded.map(formatName).join(", "), function () {
                formatExcluded.forEach(function (slug) { setGenreState(formatButton(slug), "off"); });
            });
        }
    }

    function setPanel(open) {
        panel.hidden = !open;
        editButton.setAttribute("aria-expanded", open ? "true" : "false");
        editButton.textContent = open ? "Close Filters" : "Edit Filters";
    }

    /* Closing the panel without pressing Apply drops the unapplied changes */
    editButton.addEventListener("click", function () {
        if (!panel.hidden) {
            writeState(applied);
        }
        setPanel(panel.hidden);
    });

    genreButtons.concat(formatButtons).forEach(function (button) {
        button.addEventListener("click", function () {
            setGenreState(button, NEXT_STATE[button.dataset.state]);
        });
    });

    panel.addEventListener("submit", function (event) {
        event.preventDefault();
        absorbTagQuery();
        commit();
        setPanel(false);
        resultCount.scrollIntoView({ block: "start" });
    });

    resetButton.addEventListener("click", function () {
        writeState(EMPTY_STATE);
        commit();
    });

    /* The name box also understands a tag list: "tag: magic+, romance+, war-"  (+ include, - leave out, no sign = include).
       Text before "tag:" is still a name search, e.g. "dragon tag: magic+". */
    function parseTagQuery(text) {
        const match = /(^|\s)tags?\s*:\s*([\s\S]*)$/i.exec(text);
        if (!match) { return null; }
        const found = [];
        const unknown = [];
        match[2].split(",").forEach(function (piece) {
            let word = piece.trim();
            if (!word) { return; }
            let state = "include";
            if (/[+]$/.test(word)) { word = word.slice(0, -1).trim(); }
            else if (/[-]$/.test(word)) { state = "exclude"; word = word.slice(0, -1).trim(); }
            if (!word) { return; }
            const slug = formatSlug(word);
            if (TAG_BY_SLUG[slug]) { found.push({ kind: "tag", slug: slug, state: state }); return; }
            /* a genre or a format name works too, e.g. "tag: romance+" */
            if (genreButton(slug)) { found.push({ kind: "genre", slug: slug, state: state }); return; }
            if (formatButton(slug)) { found.push({ kind: "format", slug: slug, state: state }); return; }
            const near = tagMatches(word);
            if (near.length === 1) { found.push({ kind: "tag", slug: formatSlug(near[0]), state: state }); } else { unknown.push(piece.trim()); }
        });
        return { rest: text.slice(0, match.index).trim(), found: found, unknown: unknown };
    }
    /* Turn a "tag:" list in the name box into chips, and keep only the name part in the box. Words that are not a tag are dropped with a note. */
    function absorbTagQuery() {
        const parsed = parseTagQuery(searchInput.value);
        if (!parsed) { return; }
        parsed.found.forEach(function (tag) {
            if (tag.kind === "genre") { setGenreState(genreButton(tag.slug), tag.state); }
            else if (tag.kind === "format") { setGenreState(formatButton(tag.slug), tag.state); }
            else { tagPick[tag.slug] = tag.state; }
        });
        drawTagPick();
        searchInput.value = parsed.rest;
        if (parsed.unknown.length) { showToast("Not a tag: " + parsed.unknown.join(", ")); }
    }

    /* Typing in the name box also suggests matching tags. Tapping one filters by that tag. */
    const searchTagBox = document.createElement("div");
    searchTagBox.className = "tag-suggest search-tags";
    searchTagBox.hidden = true;
    searchInput.parentNode.insertAdjacentElement("afterend", searchTagBox);
    searchInput.addEventListener("input", function () {
        const typed = searchInput.value;
        const listMatch = /(^|\s)tags?\s*:/i.exec(typed);
        const inList = !!listMatch;
        /* inside a "tag:" list, suggest for the word being typed after the last comma */
        const afterColon = inList ? typed.indexOf(":", listMatch.index) + 1 : 0;
        const listStart = inList ? Math.max(afterColon, typed.lastIndexOf(",") + 1) : 0;
        const word = (inList ? typed.slice(listStart).replace(/[+-]\s*$/, "") : typed).trim();
        searchTagBox.textContent = "";
        /* tags, genres and formats that match what is typed (best matches first, a few of each) */
        const found = [];
        /* only after "tag:" is typed */
        if (inList && word.length >= 2) {
            tagMatches(word, function (name) { return !!tagPick[formatSlug(name)]; }).slice(0, 3).forEach(function (name) { found.push({ kind: "tag", name: name }); });
            listMatches(word, GENRE_OPTIONS, function (name) { const b = genreButton(formatSlug(name)); return !b || b.dataset.state !== "off"; }, 2).forEach(function (name) { found.push({ kind: "genre", name: name }); });
            listMatches(word, FORMAT_OPTIONS, function (name) { const b = formatButton(formatSlug(name)); return !b || b.dataset.state !== "off"; }, 2).forEach(function (name) { found.push({ kind: "format", name: name }); });
        }
        found.slice(0, 6).forEach(function (hit) {
            const name = hit.name;
            const option = document.createElement("button");
            option.type = "button";
            option.className = "tag-opt";
            option.textContent = { tag: "Tag: ", genre: "Genre: ", format: "Format: " }[hit.kind] + name;
            option.addEventListener("mousedown", function (event) { event.preventDefault(); });
            option.addEventListener("click", function () {
                if (inList) {
                    /* put the full name in place of the half-typed word, keep typing for more */
                    searchInput.value = typed.slice(0, listStart) + " " + name + "+";
                    searchTagBox.hidden = true;
                    searchInput.focus();
                    return;
                }
                if (hit.kind === "genre") { setGenreState(genreButton(formatSlug(name)), "include"); }
                else if (hit.kind === "format") { setGenreState(formatButton(formatSlug(name)), "include"); }
                else { tagPick[formatSlug(name)] = "include"; drawTagPick(); }
                searchInput.value = "";
                searchTagBox.hidden = true;
                commit();
                setPanel(false);
                resultCount.scrollIntoView({ block: "start" });
            });
            searchTagBox.appendChild(option);
        });
        searchTagBox.hidden = found.length === 0;
    });

    /* Come back with the filters you had, unless a link brought its own (genre, format, tag, type, status, length, ai, sort) */
    const hasLinkFilter = ["genre", "format", "tag", "type", "status", "length", "ai", "sort", "q"].some(function (key) {
        return !!new URLSearchParams(window.location.search).get(key);
    });
    if (!hasLinkFilter) {
        try {
            const saved = JSON.parse(sessionStorage.getItem("mp_filter_state") || "null");
            if (saved && typeof saved === "object") { writeState(Object.assign({}, EMPTY_STATE, saved)); }
        } catch (error) { /* nothing saved, or storage blocked */ }
    }

    /* Open with a genre already included, e.g. filter.html?genre=action */
    const wanted = new URLSearchParams(window.location.search).get("genre");
    if (wanted && genreButton(wanted.toLowerCase())) {
        const genres = {};
        genres[wanted.toLowerCase()] = "include";
        writeState(Object.assign({}, EMPTY_STATE, { genres: genres }));
    }
    /* Or with a format, e.g. filter.html?format=full-color (an old ?genre=full-color link works too) */
    const wantedFormat = (new URLSearchParams(window.location.search).get("format") || wanted || "").toLowerCase();
    if (wantedFormat && formatButton(wantedFormat)) {
        const formats = {};
        formats[wantedFormat] = "include";
        writeState(Object.assign({}, EMPTY_STATE, { formats: formats }));
    }

    /* Or with a tag, e.g. filter.html?tag=time-travel */
    const wantedTag = (new URLSearchParams(window.location.search).get("tag") || "").toLowerCase();
    if (wantedTag && TAG_BY_SLUG[wantedTag]) {
        const tags = {};
        tags[wantedTag] = "include";
        writeState(Object.assign({}, EMPTY_STATE, { tags: tags }));
    }

    /* Or with a type already chosen, e.g. filter.html?type=manhwa */
    const wantedType = new URLSearchParams(window.location.search).get("type");
    if (wantedType && Array.from(typeSelect.options).some(function (o) { return o.value === wantedType.toLowerCase(); })) {
        writeState(Object.assign({}, applied === EMPTY_STATE ? EMPTY_STATE : readState(), { type: wantedType.toLowerCase() }));
    }

    /* Or with the status and order chosen, e.g. filter.html?status=completed&sort=views (from the Home page "More" cards) */
    const query = new URLSearchParams(window.location.search);
    const fromHome = {};
    ["status", "length", "ai"].forEach(function (key) {
        const value = (query.get(key) || "").toLowerCase();
        if (value && panel.querySelector('input[name="' + key + '"][value="' + value + '"]')) { fromHome[key] = value; }
    });
    const wantedSort = (query.get("sort") || "").toLowerCase();
    if (Array.from(orderBy.options).some(function (o) { return o.value === wantedSort; })) { fromHome.sort = wantedSort; }
    if (Object.keys(fromHome).length) {
        writeState(Object.assign({}, readState(), fromHome));
    }

    /* Or with the words from the search page, e.g. filter.html?q=dragon tag: magic+ ("Open in filters") */
    const wantedQuery = (query.get("q") || "").trim();
    if (wantedQuery) {
        writeState(EMPTY_STATE);
        searchInput.value = wantedQuery;
        absorbTagQuery();
    }

    /* The phone keyboard's Enter key searches, instead of jumping to the next box */
    searchInput.setAttribute("enterkeyhint", "search");
    searchInput.addEventListener("keydown", function (event) {
        if (event.key !== "Enter") { return; }
        event.preventDefault();
        if (panel.requestSubmit) { panel.requestSubmit(); } else { panel.dispatchEvent(new Event("submit", { cancelable: true })); }
        searchInput.blur();
    });

    commit();

    /* Reader tags come from the server after the page is up; filter again once they are here */
    if (window.sbGet) {
        window.sbGet("tag_counts?select=title_id,tag&limit=5000").then(function (rows) {
            const byTitle = {};
            (rows || []).forEach(function (row) {
                (byTitle[row.title_id] = byTitle[row.title_id] || []).push(formatSlug(row.tag));
            });
            cards.forEach(function (card) { card.dataset.rtags = (byTitle[card.dataset.id] || []).join(" "); });
            applyState(applied);
        }).catch(function () {});
    }
}


/* ---------- Saved data (stored in the visitor's own browser) ---------- */
const CATALOG = {};
(window.TITLES || []).forEach(function (item) {
    const last = item.chapters[item.chapters.length - 1];
    CATALOG[item.id] = {
        title: item.name,
        cover: item.cover,
        link: "details.html?title=" + item.id,
        chapter: last ? last.title : ""
    };
});

/* Which title and chapter this page is about (from the address, e.g. ?title=blue-will&ch=2) */
const PAGE_PARAMS = new URLSearchParams(window.location.search);
/* A link to a series that is gone (deleted, or not approved) must not open a different series. Only a page with no ?title= at all uses the first one. */
const ACTIVE_TITLE = PAGE_PARAMS.has("title")
    ? (window.TITLES || []).find(function (item) { return item.id === PAGE_PARAMS.get("title"); })
    : (window.TITLES || [])[0];
/* On the details page, say so instead of showing an empty page */
if (PAGE_PARAMS.has("title") && !ACTIVE_TITLE && document.querySelector(".manhua-details") && window.TITLES_SOURCE !== "backup") {
    const gone = document.querySelector(".manhua-details");
    gone.textContent = "";
    gone.appendChild(makeEl("p", "note", "This series is no longer here. It may have been removed."));
    const back = makeEl("a", "page-btn", "Back to home");
    back.href = "index.html";
    gone.appendChild(back);
}
const ACTIVE_CHAPTER = ACTIVE_TITLE
    ? (ACTIVE_TITLE.chapters.find(function (c) { return String(c.number) === PAGE_PARAMS.get("ch"); }) || ACTIVE_TITLE.chapters[0])
    : null;
function chapterHref(titleId, number) {
    return "reader.html?title=" + titleId + "&ch=" + number;
}

/* Related Series on the details page: same genres, best match first, at most 5 */
(function () {
    const box = document.getElementById("related-box");
    if (!box || typeof ACTIVE_TITLE === "undefined" || !ACTIVE_TITLE) { return; }
    const mine = new Set((ACTIVE_TITLE.genres || []).map(slugOf));
    const scored = (window.TITLES || []).filter(function (item) { return item.id !== ACTIVE_TITLE.id && item.chapters.length; }).map(function (item) {
        const shared = (item.genres || []).map(slugOf).filter(function (g) { return mine.has(g); }).length;
        return { item: item, shared: shared };
    }).filter(function (x) { return x.shared > 0; }).sort(function (a, b) {
        return b.shared - a.shared || (b.item.views || 0) - (a.item.views || 0);
    }).slice(0, 5);
    box.classList.add("home-swipe");
    if (!scored.length) { box.appendChild(textEl("p", "note", "No related series yet.")); return; }
    scored.forEach(function (x) { box.appendChild(buildHomeCard(x.item, false)); });
})();



function loadData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        return fallback;
    }
}

var dataSyncTimer = null;
const ACCOUNT_KEYS = ["mp_history", "mp_stats", "mp_progress", "mp_lib_meta", "mp_folders", "mp_profile", "mp_creator_tag"];
function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        /* storage blocked: the site still works, it just cannot remember */
    }
    if (key === "mp_library" && typeof scheduleLibraryPush === "function") {
        scheduleLibraryPush();
    }
    if (ACCOUNT_KEYS.indexOf(key) >= 0 && typeof scheduleDataSync === "function") {
        scheduleDataSync();
    }
}

const BASE_CATS = [["all", "All"], ["reading", "Reading"], ["later", "Read Later"], ["completed", "Completed"], ["trash", "Trash"]];
function getLibrary() {
    const list = loadData("mp_library", []);
    return Array.isArray(list) ? list.filter(function (id) { return CATALOG[id]; }) : [];
}

function getSettings() {
    const saved = loadData("mp_settings", {});
    return {
        remember: saved.remember !== false,
        width: saved.width === "medium" ? "medium" : "full",
        theme: ["grey", "dark", "light", "system"].includes(saved.theme) ? saved.theme : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").media !== "not all" ? "system" : "light"),
        readerType: saved.readerType === "single" ? "single" : (saved.readerType === "chapter" ? "chapter" : "infinite"),
        accent: ["blue", "green", "purple", "red", "orange"].includes(saved.accent) ? saved.accent : ""
    };
}

/* ---------- Details page: Back and Add to Library ---------- */
const backButton = document.querySelector(".back-btn");
if (backButton) {
    backButton.addEventListener("click", function (event) {
        if (window.history.length > 1 && document.referrer.indexOf(window.location.origin) === 0) {
            event.preventDefault();
            window.history.back();
        }
    });
}

const libraryButton = document.querySelector(".library-btn");
if (libraryButton) {
    /* The title id is filled in later by the details code, so always read it when needed */
    function currentBookId() { return libraryButton.dataset.id; }

    function updateLibraryButton() {
        const bookId = currentBookId();
        const saved = !!bookId && getLibrary().includes(bookId);
        libraryButton.textContent = saved ? "\u2713 " + categoryName(bookId) + " \u25BE" : "Add to Library \u25BE";
    }
    window.refreshLibraryButton = updateLibraryButton;

    libraryButton.addEventListener("click", function () {
        if (!currentBookId()) { return; }
        openLibrarySheet(libraryButton, currentBookId(), updateLibraryButton, "below");
    });

    updateLibraryButton();

    const startButton = document.querySelector(".start-reading-btn");
    const progress = loadData("mp_progress", {});
    if (startButton && getSettings().remember && progress[currentBookId() + "-ch1"] > 0) {
        startButton.textContent = "Continue Reading";
    }
}

/* Where did you stop in a title? Uses your history, or the furthest chapter you finished. */
function resumeFor(id) {
    const item = (window.TITLES || []).find(function (t) { return t.id === id; });
    if (!item || !item.chapters.length) { return null; }
    const hist = getHistory()[id];
    let ch = hist ? hist.ch : 0;
    if (!ch) {
        getStats().read.forEach(function (key) {
            if (key.indexOf(id + "-ch") === 0) { ch = Math.max(ch, Number(key.slice((id + "-ch").length)) || 0); }
        });
    }
    if (!ch || !item.chapters.some(function (c) { return c.number === ch; })) { return null; }
    return { ch: ch, total: item.chapters.length };
}

/* Send a row to a public table (reports, messages). Signed-in people send as themselves, guests send anonymously. */
function sendToServer(table, row) {
    if (!window.SUPABASE) { return Promise.reject(new Error("No server")); }
    if (isSignedIn()) { return sbUser("POST", table, row, "return=minimal"); }
    return fetch(window.SUPABASE.url + "/rest/v1/" + table, {
        method: "POST",
        headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(row)
    }).then(function (response) {
        if (!response.ok) { throw new Error("Server answered " + response.status); }
        return null;
    });
}

/* ---------- Library page ---------- */

function getFolders() {
    const list = loadData("mp_folders", []);
    return Array.isArray(list) ? list.slice(0, 3) : [];
}
function getMeta() {
    const meta = loadData("mp_lib_meta", {});
    return meta && typeof meta === "object" ? meta : {};
}
function getHistory() {
    const hist = loadData("mp_history", {});
    return hist && typeof hist === "object" ? hist : {};
}
function agoText(ms) {
    if (!ms || isNaN(ms)) { return "unknown"; }
    const s = (Date.now() - ms) / 1000;
    if (s < 60) { return "just now"; }
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s") + " ago"; }
    if (s < 3600) { return Math.floor(s / 60) + " min ago"; }
    if (s < 86400) { return plural(Math.floor(s / 3600), "hour"); }
    if (s < 86400 * 30) { return plural(Math.floor(s / 86400), "day"); }
    return plural(Math.floor(s / (86400 * 30)), "month");
}
/* Dates on the series page: 20/11/2026, and "3 days ago" style update text */
function dayStart(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function fullDate(value) {
    const d = dayStart(value);
    if (!d) { return ""; }
    const two = function (n) { return (n < 10 ? "0" : "") + n; };
    return two(d.getDate()) + "/" + two(d.getMonth() + 1) + "/" + d.getFullYear();
}
function releasedText(item) {
    const r = String(item.released || "").trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(r)) { return fullDate(r); }
    /* old series only stored the year: show the full day it was added when it is the same year */
    if (/^\d{4}$/.test(r) && item.added && String(item.added).slice(0, 4) === r) { return fullDate(item.added); }
    return r || (item.added ? fullDate(item.added) : "");
}
function updatedText(item) {
    if (String(item.status || "").toLowerCase() === "completed") { return "Completed"; }
    const from = dayStart(item.updated) || dayStart(item.added);
    if (!from) { return ""; }
    const now = new Date();
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - from) / 86400000);
    const ago = function (n, word) { return n + " " + word + (n === 1 ? "" : "s") + " ago"; };
    if (days <= 0) { return "Today"; }
    if (days <= 7) { return ago(days, "day"); }
    if (days < 14) { return "1 week ago"; }
    if (days < 28) { return ago(Math.floor(days / 7), "week"); }
    if (days < 365) { return ago(Math.min(11, Math.max(1, Math.floor(days / 30))), "month"); }
    return ago(Math.floor(days / 365), "year");
}
function readCount(titleId) {
    return seriesChapters(getStats(), titleId);
}
function titleItem(id) {
    return (window.TITLES || []).find(function (t) { return t.id === id; });
}

const libraryTabs = document.getElementById("lib-tabs");
if (libraryTabs) {
    let activeCat = "all";
    const catBox = document.getElementById("lib-cats");
    const listBox = document.getElementById("lib-list");

    function categoryOf(id) {
        return catsOf(id).join(" ");
    }
    function allCats() {
        return BASE_CATS.concat(getFolders().map(function (f) { return [f.id, f.name]; }));
    }

    function makeCover(item) {
        if (item && item.cover) {
            const image = document.createElement("img");
            image.className = "lib-cover";
            image.src = item.cover;
            image.alt = "";
            return image;
        }
        const box = document.createElement("div");
        box.className = "lib-cover lib-nocover";
        box.textContent = "No Cover";
        return box;
    }

    function renderCats() {
        catBox.textContent = "";
        allCats().forEach(function (c) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "lib-cat" + (c[0] === activeCat ? " active" : "");
            button.textContent = c[1];
            button.addEventListener("click", function () { activeCat = c[0]; renderLibrary(); renderUpdates(); });
            catBox.appendChild(button);
        });
        if (getFolders().length < 3) {
            const add = document.createElement("button");
            add.type = "button";
            add.className = "lib-cat";
            add.textContent = "+ Add New Folder";
            add.addEventListener("click", function () {
                const name = (window.prompt("Folder name (up to 20 letters):") || "").trim().slice(0, 20);
                if (!name) { return; }
                const folders = getFolders();
                folders.push({ id: "f" + Date.now(), name: name });
                saveData("mp_folders", folders);
                renderLibrary();
                renderUpdates();
            });
            catBox.appendChild(add);
        }
    }

    function renderLibrary() {
        renderCats();
        listBox.textContent = "";
        const ids = getLibrary().filter(function (id) {
            const cats = catsOf(id);
            return activeCat === "all" ? cats.indexOf("trash") === -1 : cats.indexOf(activeCat) !== -1;
        });

        const folder = getFolders().find(function (f) { return f.id === activeCat; });
        if (folder) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "page-btn";
            del.textContent = "Delete folder \"" + folder.name + "\"";
            del.addEventListener("click", function () {
                if (!window.confirm("Delete this folder? Its titles move to Reading.")) { return; }
                saveData("mp_folders", getFolders().filter(function (f) { return f.id !== folder.id; }));
                activeCat = "all";
                renderLibrary();
                renderUpdates();
            });
            listBox.appendChild(del);
        }

        if (ids.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.innerHTML = "<p><b>Nothing here.</b></p><p>Open a title and press \"Add to Library\" to save it.</p>";
            const browse = document.createElement("a");
            browse.href = "filter.html";
            browse.className = "page-btn";
            browse.textContent = "Browse Series";
            empty.appendChild(browse);
            listBox.appendChild(empty);
            return;
        }

        ids.forEach(function (id) {
            const item = titleItem(id);
            const hist = getHistory()[id];
            const total = item ? item.chapters.length : 0;
            const done = readCount(id);
            const card = document.createElement("div");
            card.className = "lib-card";

            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));

            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = CATALOG[id].title;
            info.appendChild(name);
            if (item && item.rating) {
                info.appendChild(textEl("span", "lib-rating", Number(item.rating).toFixed(1) + " ★"));
            }
            info.appendChild(textEl("div", "lib-line", "Last Read At: " + (hist ? agoText(hist.time) : "never")));
            info.appendChild(textEl("div", "lib-line", "Novel Updated: " + ((item && updatedText(item)) || "unknown")));
            const progress = textEl("div", "lib-progress", "Progress: " + done + "/" + total);
            const bar = document.createElement("div");
            bar.className = "pf-bar";
            const fill = document.createElement("div");
            fill.className = "lib-fill";
            fill.style.width = total ? Math.min(100, Math.round(done / total * 100)) + "%" : "0%";
            bar.appendChild(fill);
            info.appendChild(progress);
            info.appendChild(bar);
            top.appendChild(info);
            card.appendChild(top);

            const row = document.createElement("div");
            row.className = "lib-row";
            const go = document.createElement("a");
            go.className = "lib-go";
            const resume = resumeFor(id);
            const startAt = resume ? resume.ch : (item && item.chapters[0] ? item.chapters[0].number : 1);
            go.href = item && item.chapters.length ? chapterHref(id, startAt) : CATALOG[id].link;
            go.textContent = resume ? "Continue " + resume.ch + "/" + resume.total : "Start reading";
            row.appendChild(go);

            const select = document.createElement("button");
            select.type = "button";
            select.className = "lib-select";
            select.textContent = categoryName(id) + " \u25BE";
            select.addEventListener("click", function () {
                openLibrarySheet(select, id, function () { renderLibrary(); renderUpdates(); }, "below");
            });
            row.appendChild(select);
            card.appendChild(row);
            listBox.appendChild(card);
        });
    }

    function renderUpdates() {
        const box = document.getElementById("lib-updates");
        box.textContent = "";
        const stats = getStats();
        let any = false;
        getLibrary().forEach(function (id) {
            /* Same categories as the Library tab: All hides Trash, the others show only their own titles */
            const cats = catsOf(id);
            if (activeCat === "all" ? cats.indexOf("trash") !== -1 : cats.indexOf(activeCat) === -1) { return; }
            const item = titleItem(id);
            if (!item) { return; }
            /* Updates are the chapters after the furthest one you finished, the same rule the Progress line uses */
            const furthest = furthestRead(stats, id, item);
            const unread = item.chapters.filter(function (c) { return c.number > furthest; });
            if (!unread.length) { return; }
            any = true;
            const card = document.createElement("div");
            card.className = "lib-card";
            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));
            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = item.name;
            info.appendChild(name);
            info.appendChild(textEl("div", "lib-line", unread.length + (unread.length === 1 ? " chapter" : " chapters") + " you have not read"));
            info.appendChild(textEl("div", "lib-line", "Updated: " + (updatedText(item) || "unknown")));
            const next = document.createElement("a");
            next.className = "lib-go lib-go-solo";
            next.href = chapterHref(id, unread[0].number);
            next.textContent = "Read " + unread[0].title;
            info.appendChild(next);
            top.appendChild(info);
            card.appendChild(top);
            box.appendChild(card);
        });
        if (!any) {
            box.innerHTML = activeCat === "all"
                ? '<div class="empty-state"><p><b>You are all caught up.</b></p><p>Titles in your library with chapters you have not read show here.</p></div>'
                : '<div class="empty-state"><p><b>No updates here.</b></p><p>Nothing in this list has chapters you have not read.</p></div>';
        }
    }

    function renderHistory() {
        const box = document.getElementById("lib-history");
        const clear = document.getElementById("lib-clear-history");
        box.textContent = "";
        const hist = getHistory();
        const ids = Object.keys(hist).filter(function (id) { return titleItem(id); }).sort(function (a, b) { return hist[b].time - hist[a].time; });
        clear.hidden = ids.length === 0;
        if (!ids.length) {
            box.innerHTML = '<div class="empty-state"><p><b>No history yet.</b></p><p>Series you read show up here.</p></div>';
            return;
        }
        ids.forEach(function (id) {
            const item = titleItem(id);
            const card = document.createElement("div");
            card.className = "lib-card";
            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));
            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = item.name;
            info.appendChild(name);
            info.appendChild(textEl("div", "lib-line", "Last read chapter " + hist[id].ch + ", " + agoText(hist[id].time)));
            const go = document.createElement("a");
            go.className = "lib-go lib-go-solo";
            go.href = chapterHref(id, hist[id].ch);
            go.textContent = "Continue";
            info.appendChild(go);
            top.appendChild(info);
            card.appendChild(top);
            box.appendChild(card);
        });
    }

    document.getElementById("lib-clear-history").addEventListener("click", function () {
        if (window.confirm("Clear your reading history?")) {
            saveData("mp_history", {});
            renderHistory();
            renderLibrary();
        }
    });

    const libTabButtons = Array.from(libraryTabs.querySelectorAll(".pf-tab"));
    libTabButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            libTabButtons.forEach(function (other) { other.classList.toggle("active", other === button); });
            document.querySelectorAll("[data-libpanel]").forEach(function (panel) { panel.hidden = panel.dataset.libpanel !== button.dataset.lib; });
            /* The category bar is shared by Library and Updates; History does not use it */
            catBox.hidden = button.dataset.lib === "history";
            /* Remember the tab in the address, so a reload stays on it (library.html#history) */
            try { window.history.replaceState(null, "", button.dataset.lib === "library" ? window.location.pathname + window.location.search : "#" + button.dataset.lib); } catch (error) { /* ignore */ }
            if (button.dataset.lib === "updates") { renderUpdates(); }
            if (button.dataset.lib === "history") { renderHistory(); }
        });
    });

    renderLibrary();

    /* Open the tab named in the address, e.g. library.html#history */
    const wantedTab = (window.location.hash || "").slice(1);
    const startTab = libTabButtons.find(function (button) { return button.dataset.lib === wantedTab; });
    if (startTab && wantedTab !== "library") { startTab.click(); }
}

/* ---------- Settings page ---------- */
const clearButton = document.getElementById("clear-library");
if (clearButton) {
    const rememberBox = document.getElementById("remember-chapter");
    const widthSelect = document.getElementById("reader-width");
    const themeSelect = document.getElementById("theme-select");
    const typeSelect = document.getElementById("reader-type");
    const settings = getSettings();

    rememberBox.checked = settings.remember;
    widthSelect.value = settings.width;
    themeSelect.value = settings.theme;
    typeSelect.value = settings.readerType;

    function saveSettings() {
        const current = loadData("mp_settings", {});
        current.remember = rememberBox.checked;
        current.width = widthSelect.value;
        current.theme = themeSelect.value;
        current.readerType = typeSelect.value;
        saveData("mp_settings", current);
    }

    rememberBox.addEventListener("change", saveSettings);
    widthSelect.addEventListener("change", saveSettings);
    typeSelect.addEventListener("change", saveSettings);
    themeSelect.addEventListener("change", function () {
        saveSettings();
        if (window.applyTheme) {
            window.applyTheme(themeSelect.value);
        }
    });

    clearButton.addEventListener("click", function () {
        if (window.confirm("Remove everything from your library?")) {
            saveData("mp_library", []);
        }
    });
}

/* ---------- Reader page: fill the page from titles.js ---------- */
if (document.querySelector(".reader-content") && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const list = ACTIVE_TITLE.chapters;
    const at = list.indexOf(ACTIVE_CHAPTER);
    document.title = ACTIVE_CHAPTER.title + " - " + ACTIVE_TITLE.name + " - Panel Atlas";
    const historyNow = loadData("mp_history", {});
    historyNow[ACTIVE_TITLE.id] = { ch: ACTIVE_CHAPTER.number, time: Date.now() };
    saveData("mp_history", historyNow);
    const titleLink = document.getElementById("reader-title-link");
    titleLink.textContent = ACTIVE_TITLE.name;
    titleLink.href = "details.html?title=" + ACTIVE_TITLE.id;
    const content = document.querySelector(".reader-content");
    ACTIVE_CHAPTER.pages.forEach(function (src, index) {
        const image = document.createElement("img");
        image.className = "reader-img";
        image.src = src;
        image.alt = ACTIVE_CHAPTER.title + " page " + (index + 1);
        content.appendChild(image);
    });
    document.querySelectorAll(".chapter-nav").forEach(function (bar) {
        const links = bar.querySelectorAll("a");
        const steps = [list[at - 1], list[at + 1]];
        [0, 1].forEach(function (n) {
            if (steps[n]) {
                links[n].href = chapterHref(ACTIVE_TITLE.id, steps[n].number);
                links[n].classList.remove("disabled");
                links[n].removeAttribute("aria-disabled");
            }
        });
        bar.querySelector("span").textContent = chapterHead(ACTIVE_CHAPTER);
    });
    document.querySelector(".reader-end p").textContent = "End of " + ACTIVE_CHAPTER.title;
    document.querySelector(".reader-end a").href = "details.html?title=" + ACTIVE_TITLE.id;
    const card = document.querySelector(".rp-card");
    if (card) {
        card.href = "details.html?title=" + ACTIVE_TITLE.id;
        card.querySelector("img").src = ACTIVE_TITLE.cover;
        card.querySelector("b").textContent = ACTIVE_TITLE.name;
        card.querySelector("small").textContent = ACTIVE_TITLE.type.toUpperCase();
    }
    const libraryBtn = document.getElementById("rp-library");
    if (libraryBtn) { libraryBtn.dataset.id = ACTIVE_TITLE.id; }
}

/* ---------- Reader page: width and remembering where you stopped ---------- */
const readerContent = document.querySelector(".reader-content");
if (readerContent && !(ACTIVE_TITLE && ACTIVE_CHAPTER)) {
    readerContent.appendChild(makeEl("p", "note", "This chapter could not be found. It may have been removed, or the site could not reach the server. Go back to the home page and try again."));
}
if (readerContent && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const chapterKey = ACTIVE_TITLE.id + "-ch" + ACTIVE_CHAPTER.number;

    window.applyReaderWidth = function () {
        const medium = getSettings().width === "medium";
        readerContent.querySelectorAll(".reader-img").forEach(function (image) {
            image.style.maxWidth = medium ? "600px" : "";
        });
    };
    window.applyReaderWidth();

    /* Go back to where you stopped. This runs now (not on the load event, which may already be over) and waits for the pictures to get their size. */
    if (getSettings().remember && getSettings().readerType !== "single") {
        (function () {
            const saved = loadData("mp_progress", {})[chapterKey];
            if (!(saved > 0)) { return; }
            const pictures = Array.from(readerContent.querySelectorAll(".reader-img"));
            let tries = 0;
            function attempt() {
                tries += 1;
                if (pictures.some(function (p) { return !p.complete; }) && tries < 40) { setTimeout(attempt, 150); return; }
                /* A saved spot near the very end means the chapter was finished: start from the top */
                const room = document.documentElement.scrollHeight - window.innerHeight;
                if (saved < room * 0.9) { window.scrollTo(0, saved); }
            }
            attempt();
        })();
    }

    let timer = null;
    window.addEventListener("scroll", function () {
        if (!getSettings().remember || getSettings().readerType === "single") {
            return;
        }
        clearTimeout(timer);
        timer = setTimeout(function () {
            const progress = loadData("mp_progress", {});
            /* Only the chapter this page opened with is saved. Once you scroll into the next chapter, this one counts as finished. */
            const nextBlock = readerContent.querySelector(".next-chapter");
            const limit = nextBlock ? nextBlock.getBoundingClientRect().top + window.scrollY : Infinity;
            if (window.scrollY > 50 && window.scrollY < limit - window.innerHeight) {
                progress[chapterKey] = Math.round(window.scrollY);
            } else {
                progress[chapterKey] = 0;
            }
            saveData("mp_progress", progress);
        }, 250);
    });
}


/* ---------- Header buttons ---------- */
function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

const headerSearchButton = document.getElementById("search-btn");
const pageSearchBox = document.getElementById("search-input");

function focusSearchBox() {
    const panel = document.getElementById("filter-panel");
    if (panel && panel.hidden) {
        document.getElementById("edit-filters").click();
    }
    pageSearchBox.scrollIntoView({ block: "center" });
    pageSearchBox.focus();
}

/* ---------- The search page: opens from the header search button on every page ---------- */
/* Reads "dragon tag: magic+, romance+, war-": the name part, and a list of tags, genres and formats to include (+) or leave out (-) */
function parseSearchQuery(text) {
    const out = { name: String(text || "").trim(), tags: [], genres: [], formats: [], unknown: [] };
    const match = /(^|\s)tags?\s*:\s*([\s\S]*)$/i.exec(out.name);
    if (!match) { return out; }
    out.name = out.name.slice(0, match.index).trim();
    match[2].split(",").forEach(function (piece) {
        let word = piece.trim();
        if (!word) { return; }
        let exclude = false;
        if (/\+$/.test(word)) { word = word.slice(0, -1).trim(); }
        else if (/-$/.test(word)) { exclude = true; word = word.slice(0, -1).trim(); }
        if (!word) { return; }
        const slug = formatSlug(word);
        if (SEARCH_SLUGS.tag[slug]) { out.tags.push({ slug: slug, exclude: exclude }); return; }
        if (SEARCH_SLUGS.genre[slug]) { out.genres.push({ slug: slug, exclude: exclude }); return; }
        if (SEARCH_SLUGS.format[slug]) { out.formats.push({ slug: slug, exclude: exclude }); return; }
        const near = tagMatches(word);
        if (near.length === 1) { out.tags.push({ slug: formatSlug(near[0]), exclude: exclude }); } else { out.unknown.push(piece.trim()); }
    });
    return out;
}

let READER_TAGS = null;
function ensureReaderTags() {
    if (READER_TAGS) { return Promise.resolve(READER_TAGS); }
    if (!window.sbGet) { READER_TAGS = {}; return Promise.resolve(READER_TAGS); }
    return window.sbGet("tag_counts?select=title_id,tag&limit=5000").then(function (rows) {
        const byTitle = {};
        (rows || []).forEach(function (row) { (byTitle[row.title_id] = byTitle[row.title_id] || []).push(formatSlug(row.tag)); });
        READER_TAGS = byTitle;
        return READER_TAGS;
    }).catch(function () { READER_TAGS = {}; return READER_TAGS; });
}

function searchTitles(parsed) {
    const needle = parsed.name.toLowerCase();
    const readerTags = READER_TAGS || {};
    const hits = [];
    (window.TITLES || []).forEach(function (item) {
        if (needle && item.name.toLowerCase().indexOf(needle) === -1) { return; }
        const have = {};
        (item.tags || []).concat(readerTags[item.id] || []).forEach(function (t) { have[formatSlug(t)] = true; });
        (item.genres || []).forEach(function (g) { have["g:" + formatSlug(g)] = true; });
        (item.formats || []).forEach(function (f) { have["f:" + formatSlug(f)] = true; });
        const ok = parsed.tags.every(function (t) { return !!have[t.slug] !== t.exclude; })
            && parsed.genres.every(function (g) { return !!have["g:" + g.slug] !== g.exclude; })
            && parsed.formats.every(function (f) { return !!have["f:" + f.slug] !== f.exclude; });
        if (ok) { hits.push(item); }
    });
    hits.sort(function (a, b) {
        const aStart = needle && a.name.toLowerCase().indexOf(needle) === 0 ? 0 : 1;
        const bStart = needle && b.name.toLowerCase().indexOf(needle) === 0 ? 0 : 1;
        return aStart - bStart || a.name.localeCompare(b.name);
    });
    return hits;
}

let searchOverlay = null;
let searchPushed = false;

function closeSearch() {
    if (!searchOverlay || searchOverlay.hidden) { return; }
    searchOverlay.hidden = true;
    if (searchPushed) {
        searchPushed = false;
        try { window.history.back(); } catch (error) { /* ignore */ }
    }
}
window.addEventListener("popstate", function () {
    if (searchOverlay && !searchOverlay.hidden) {
        searchPushed = false;
        searchOverlay.hidden = true;
    }
});

function openSearch() {
    if (!searchOverlay) { searchOverlay = buildSearchOverlay(); }
    if (!searchOverlay.hidden) { return; }
    searchOverlay.hidden = false;
    /* The phone's Back button closes the search page, not the whole site */
    try { window.history.pushState({ mpSearch: 1 }, ""); searchPushed = true; } catch (error) { searchPushed = false; }
    searchOverlay.sizePanel();
    searchOverlay.querySelector(".so-input").focus();
}

function buildSearchOverlay() {
    const box = makeEl("div", "search-overlay");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Search");
    box.hidden = true;
    const bar = makeEl("div", "so-bar");
    const back = makeEl("button", "so-back", "");
    back.type = "button";
    back.setAttribute("aria-label", "Back");
    back.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
    back.addEventListener("click", closeSearch);
    const input = document.createElement("input");
    input.type = "search";
    input.className = "so-input";
    input.placeholder = "Search...";
    input.setAttribute("enterkeyhint", "search");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("aria-label", "Search by name, or tag: magic+, war-");
    bar.appendChild(back);
    bar.appendChild(input);
    box.appendChild(bar);
    /* Only the bar shows until you type, so the page you are on stays visible. Results drop down under it. */
    const panel = makeEl("div", "so-panel");
    panel.hidden = true;
    const hint = makeEl("p", "so-hint", "Tip: add tags like  dragon tag: magic+, war-   (+ include, - leave out)");
    const sugg = makeEl("div", "so-sugg");
    const count = makeEl("p", "so-count", "");
    const results = makeEl("div", "so-results");
    const more = makeEl("a", "so-more", "Open in filters \u2192");
    more.href = "filter.html";
    panel.appendChild(sugg);
    panel.appendChild(count);
    panel.appendChild(results);
    panel.appendChild(hint);
    panel.appendChild(more);
    box.appendChild(panel);
    document.body.appendChild(box);
    /* keep the results above the phone keyboard */
    function sizePanel() {
        const viewport = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        panel.style.maxHeight = Math.max(160, viewport - bar.offsetHeight - 8) + "px";
    }
    box.sizePanel = sizePanel;
    if (window.visualViewport) { window.visualViewport.addEventListener("resize", sizePanel); }

    function draw() {
        const raw = input.value;
        const parsed = parseSearchQuery(raw);
        /* results show from 3 letters on */
        const asking = raw.trim().length >= 3;
        panel.hidden = !asking;
        hint.hidden = !asking || /(^|\s)tags?\s*:/i.test(raw);
        more.hidden = !asking;
        sizePanel();
        more.href = "filter.html?q=" + encodeURIComponent(raw.trim());

        /* suggestions for the word being typed: tags, genres and formats */
        sugg.textContent = "";
        const listAt = /(^|\s)tags?\s*:/i.exec(raw);
        const afterColon = listAt ? raw.indexOf(":", listAt.index) + 1 : 0;
        const listStart = listAt ? Math.max(afterColon, raw.lastIndexOf(",") + 1) : 0;
        const word = (listAt ? raw.slice(listStart).replace(/[+-]\s*$/, "") : raw).trim();
        const used = {};
        /* words already finished before the one being typed */
        const done = parseSearchQuery(listAt ? raw.slice(0, listStart) : "");
        done.tags.concat(done.genres, done.formats).forEach(function (x) { used[x.slug] = true; });
        const free = function (name) { return !!used[formatSlug(name)]; };
        const found = [];
        /* tag, genre and format suggestions show only after you type "tag:" */
        if (listAt && word.length >= 2) {
            tagMatches(word, free).slice(0, 3).forEach(function (n) { found.push(["Tag: ", n]); });
            listMatches(word, GENRE_OPTIONS, free, 2).forEach(function (n) { found.push(["Genre: ", n]); });
            listMatches(word, FORMAT_OPTIONS, free, 2).forEach(function (n) { found.push(["Format: ", n]); });
        }
        found.slice(0, 6).forEach(function (hit) {
            const chip = makeEl("button", "so-chip", hit[0] + hit[1]);
            chip.type = "button";
            chip.addEventListener("mousedown", function (event) { event.preventDefault(); });
            chip.addEventListener("click", function () {
                input.value = listAt ? raw.slice(0, listStart) + " " + hit[1] + "+" : "tag: " + hit[1] + "+";
                draw();
                input.focus();
            });
            sugg.appendChild(chip);
        });

        results.textContent = "";
        count.textContent = "";
        if (!asking) { return; }
        if (parsed.unknown.length) { count.textContent = "Not a tag: " + parsed.unknown.join(", ") + ". "; }
        /* Reader tags are fetched once; draw again when they arrive */
        if (parsed.tags.length && !READER_TAGS) { ensureReaderTags().then(function () { if (input.value === raw) { draw(); } }); }
        const hits = searchTitles(parsed);
        count.textContent += hits.length ? hits.length + (hits.length === 1 ? " result" : " results") : "Nothing found.";
        hits.slice(0, 40).forEach(function (item) {
            const row = makeEl(item.chapters.length ? "a" : "div", "so-row");
            if (item.chapters.length) { row.href = detailsHref(item); }
            if (item.cover) {
                const image = document.createElement("img");
                image.src = item.cover;
                image.alt = "";
                image.loading = "lazy";
                row.appendChild(image);
            } else {
                row.appendChild(makeEl("span", "so-nocover", "No Cover"));
            }
            const text = makeEl("div", "so-text");
            text.appendChild(makeEl("b", "", item.name));
            text.appendChild(makeEl("small", "", [item.type, item.status, item.chapters.length + (item.chapters.length === 1 ? " chapter" : " chapters")].join(" \u00B7 ")));
            row.appendChild(text);
            results.appendChild(row);
        });
    }
    input.addEventListener("input", draw);
    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") { event.preventDefault(); input.blur(); }
        else if (event.key === "Escape") { closeSearch(); }
    });
    return box;
}

if (headerSearchButton) {
    headerSearchButton.addEventListener("click", openSearch);
}

if (pageSearchBox && new URLSearchParams(window.location.search).get("focus") === "search") {
    focusSearchBox();
}

/* ---------- Header popups: Notifications and Profile ---------- */
const headerBar = document.querySelector("header");
let openPopup = null;

function closePopup() {
    if (openPopup) {
        openPopup.popup.hidden = true;
        openPopup.button.setAttribute("aria-expanded", "false");
        openPopup = null;
    }
}

function makePopup(button, popup) {
    popup.className = "header-popup";
    popup.hidden = true;
    document.body.appendChild(popup);
    button.setAttribute("aria-haspopup", "true");
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", function () {
        const wasOpen = openPopup && openPopup.popup === popup;
        closePopup();
        if (wasOpen) {
            return;
        }
        popup.style.top = (headerBar.getBoundingClientRect().bottom + 6) + "px";
        popup.hidden = false;
        button.setAttribute("aria-expanded", "true");
        openPopup = { popup: popup, button: button };
    });
}

document.addEventListener("click", function (event) {
    if (openPopup && !event.target.closest(".header-popup, .right-buttons button")) {
        closePopup();
    }
});
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closePopup();
    }
});

const ICON_PROFILE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>';
const ICON_SETTINGS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>';

function getNotifications() {
    const list = loadData("mp_notifications", []);
    return Array.isArray(list) ? list.filter(function (item) {
        return item && typeof item.text === "string" && item.text;
    }) : [];
}

function notificationTime(item) {
    const date = new Date(item.time);
    return isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function timeAgo(value) {
    const t = new Date(value).getTime();
    if (isNaN(t)) { return ""; }
    const ago = function (n, word) { return n + " " + word + (n === 1 ? "" : "s") + " ago"; };
    const minutes = Math.floor((Date.now() - t) / 60000);
    if (minutes < 1) { return "just now"; }
    if (minutes < 60) { return ago(minutes, "minute"); }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) { return ago(hours, "hour"); }
    const days = Math.floor(hours / 24);
    if (days < 7) { return ago(days, "day"); }
    if (days < 30) { return ago(Math.floor(days / 7), "week"); }
    if (days < 365) { return ago(Math.floor(days / 30), "month"); }
    return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
/* Each notification has its own page: news by its number, messages by their id */
function noteKey(item, index) { return item.id || ("i" + index); }
function noteHref(item, index) {
    return item.news ? "news.html?id=" + encodeURIComponent(item.news) : "news.html?n=" + encodeURIComponent(noteKey(item, index));
}
function clearedAt() {
    try { return Number(localStorage.getItem("mp_notif_cleared") || 0); } catch (error) { return 0; }
}

/* Red dot on the bell: shows while there are notifications you have not looked at yet */
function notificationSeen() {
    try { return Number(localStorage.getItem("mp_notif_seen") || 0); } catch (error) { return 0; }
}
/* "New" tags in the list use what was seen when this page opened, so they stay visible while you read */
const SEEN_AT_START = notificationSeen();
function isUnread(item) {
    const t = new Date(item.time).getTime();
    return !isNaN(t) && t > notificationSeen();
}
function isNewInList(item) {
    const t = new Date(item.time).getTime();
    return !isNaN(t) && t > SEEN_AT_START;
}
function updateBell() {
    const bell = document.getElementById("notification-btn");
    if (!bell) { return; }
    const count = getNotifications().filter(isUnread).length;
    bell.classList.toggle("has-new", count > 0);
    bell.setAttribute("aria-label", count > 0 ? "Notifications (" + count + " new)" : "Notifications");
}
function markNotificationsSeen() {
    try {
        let newest = notificationSeen();
        getNotifications().forEach(function (item) {
            const t = new Date(item.time).getTime();
            if (!isNaN(t) && t > newest) { newest = t; }
        });
        localStorage.setItem("mp_notif_seen", String(newest));
    } catch (error) { /* ignore */ }
    updateBell();
}

/* Messages from the site owner (for example why a series was rejected) arrive in your notifications */
function loadNotices() {
    try {
        const session = currentSession();
        if (!isSignedIn() || !window.SUPABASE || !session || !session.user) { return; }
        const last = Number(localStorage.getItem("mp_notices_time") || 0);
        if (Date.now() - last < 120000) { return; }
        sbUser("GET", "notices?select=id,body,created_at&order=created_at.desc&limit=30").then(function (rows) {
            localStorage.setItem("mp_notices_time", String(Date.now()));
            if (!Array.isArray(rows) || !rows.length) { return; }
            const list = getNotifications();
            const have = {};
            list.forEach(function (item) { if (item.id) { have[item.id] = true; } });
            let added = 0;
            rows.forEach(function (r) {
                const key = "n" + r.id;
                if (!have[key] && r.body && new Date(r.created_at).getTime() > clearedAt()) { list.unshift({ id: key, text: String(r.body), time: r.created_at }); added++; }
            });
            if (added) {
                list.sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
                saveData("mp_notifications", list.slice(0, 50));
                document.dispatchEvent(new Event("notices-updated"));
            }
        }).catch(function () {});
    } catch (error) { /* ignore */ }
}

/* News posted by the site owner (changelogs, giveaways, announcements): anyone can see them, no login needed */
/* minGap is how many milliseconds must have passed since the last check (default 2 minutes; 0 checks right now) */
function loadNews(minGap) {
    try {
        if (!window.SUPABASE || !window.sbGet) { return; }
        const last = Number(localStorage.getItem("mp_news_time") || 0);
        if (Date.now() - last < (typeof minGap === "number" ? minGap : 120000)) { return; }
        window.sbGet("news?select=id,category,title,created_at&order=created_at.desc&limit=30").then(function (rows) {
            localStorage.setItem("mp_news_time", String(Date.now()));
            if (!Array.isArray(rows)) { return; }
            const before = getNotifications();
            const firstVisit = localStorage.getItem("mp_notif_seen") === null && !before.length;
            const live = {};
            rows.forEach(function (r) { live["news" + r.id] = true; });
            /* news the owner deleted disappears here too */
            const list = before.filter(function (item) { return !(item.news && !live[item.id]); });
            let changed = list.length !== before.length;
            const have = {};
            list.forEach(function (item) { if (item.id) { have[item.id] = true; } });
            const cleared = clearedAt();
            rows.forEach(function (r) {
                const key = "news" + r.id;
                if (!have[key] && new Date(r.created_at).getTime() > cleared) {
                    list.push({ id: key, news: r.id, category: r.category, text: r.title, time: r.created_at });
                    changed = true;
                }
            });
            if (!changed) { return; }
            list.sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
            saveData("mp_notifications", list.slice(0, 50));
            /* A brand new visitor does not get a red dot for old news */
            if (firstVisit && rows.length) { localStorage.setItem("mp_notif_seen", String(new Date(rows[0].created_at).getTime())); }
            document.dispatchEvent(new Event("notices-updated"));
        }).catch(function () {});
    } catch (error) { /* ignore */ }
}

const notificationButton = document.getElementById("notification-btn");
if (notificationButton) {
    const notificationPopup = document.createElement("div");
    notificationPopup.id = "notification-popup";

    const popHead = document.createElement("div");
    popHead.className = "np-head";
    const notificationTitle = document.createElement("span");
    notificationTitle.className = "np-title";
    notificationTitle.textContent = "Notifications";
    const popClose = document.createElement("button");
    popClose.type = "button";
    popClose.className = "np-close";
    popClose.setAttribute("aria-label", "Close");
    popClose.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
    popClose.addEventListener("click", function () { closePopup(); });
    popHead.appendChild(notificationTitle);
    popHead.appendChild(popClose);
    notificationPopup.appendChild(popHead);

    let noteFilter = "all";
    const filterRow = document.createElement("div");
    filterRow.className = "np-filters";
    notificationPopup.appendChild(filterRow);
    const noteBox = document.createElement("div");
    noteBox.className = "np-list";
    function fillNotes() {
        const all = getNotifications().map(function (item, index) { return { item: item, index: index }; });
        const counts = { all: all.length, news: all.filter(function (x) { return x.item.news; }).length };
        counts.mine = counts.all - counts.news;
        filterRow.textContent = "";
        [["all", "All"], ["news", "News"], ["mine", "Messages"]].forEach(function (pair) {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "np-chip" + (noteFilter === pair[0] ? " on" : "");
            chip.appendChild(document.createTextNode(pair[1] + " "));
            const count = document.createElement("b");
            count.textContent = counts[pair[0]];
            chip.appendChild(count);
            chip.addEventListener("click", function (event) {
                /* the list is rebuilt, so stop this tap from looking like a tap outside the panel */
                event.stopPropagation();
                noteFilter = pair[0];
                fillNotes();
            });
            filterRow.appendChild(chip);
        });
        noteBox.textContent = "";
        const shown = all.filter(function (x) {
            return noteFilter === "all" || (noteFilter === "news") === !!x.item.news;
        }).slice(0, 20);
        if (shown.length === 0) {
            const empty = document.createElement("p");
            empty.className = "popup-empty";
            empty.textContent = "No notifications.";
            noteBox.appendChild(empty);
            return;
        }
        shown.forEach(function (x) {
            const card = document.createElement("a");
            card.className = "np-card" + (isNewInList(x.item) ? " new" : "");
            card.href = noteHref(x.item, x.index);
            const text = document.createElement("span");
            text.className = "np-text";
            text.textContent = x.item.text;
            const when = document.createElement("small");
            when.textContent = timeAgo(x.item.time);
            card.appendChild(text);
            card.appendChild(when);
            noteBox.appendChild(card);
        });
    }
    fillNotes();
    document.addEventListener("notices-updated", fillNotes);
    notificationPopup.appendChild(noteBox);

    const seeAll = document.createElement("a");
    seeAll.href = "profile.html#notifications";
    seeAll.className = "np-all";
    seeAll.textContent = "View All Notifications";
    notificationPopup.appendChild(seeAll);

    makePopup(notificationButton, notificationPopup);
    /* Opening the bell counts as looking at them */
    notificationButton.addEventListener("click", function () {
        fillNotes();
        setTimeout(markNotificationsSeen, 0);
        /* Check for deleted or new news now, not only every 2 minutes; the list redraws when it changes */
        loadNews(15000);
    });
}

function getProfile() {
    const saved = loadData("mp_profile", {});
    return {
        name: typeof saved.name === "string" ? saved.name.trim().slice(0, 24) : "",
        bio: typeof saved.bio === "string" ? saved.bio.trim().slice(0, 120) : ""
    };
}

const profileButton = document.getElementById("profile-btn");
if (profileButton) {
    const profilePopup = document.createElement("div");
    profilePopup.id = "profile-popup";

    const popupName = document.createElement("div");
    popupName.className = "popup-title";
    popupName.innerHTML = levelIcon(levelNow(currentXp(getStats()))) + " ";
    popupName.appendChild(document.createTextNode(getProfile().name || "Guest reader"));
    profilePopup.appendChild(popupName);

    [["profile.html", ICON_PROFILE, "Profile"], ["profile.html#settings", ICON_SETTINGS, "Settings"]].forEach(function (item) {
        const link = document.createElement("a");
        link.href = item[0];
        link.className = "popup-link";
        link.innerHTML = item[1];
        const label = document.createElement("span");
        label.textContent = item[2];
        link.appendChild(label);
        profilePopup.appendChild(link);
    });
    const authLink = document.createElement("a");
    authLink.className = "popup-link";
    authLink.href = "profile.html#settings";
    const authLabel = document.createElement("span");
    authLabel.textContent = isSignedIn() ? "Account and log out" : "Log in or sign up";
    authLink.appendChild(authLabel);
    profilePopup.appendChild(authLink);
    makePopup(profileButton, profilePopup);
}


/* Show an email as a grey bar. Tap to show it, tap again to hide it. */
function hideableEmail(el, email) {
    if (!el) { return; }
    let shown = false;
    el.classList.add("email-mask");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    function draw() {
        el.textContent = shown ? email : "Tap to show email";
        el.classList.toggle("is-hidden", !shown);
    }
    el.addEventListener("click", function () { shown = !shown; draw(); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shown = !shown; draw(); } });
    draw();
}

/* ---------- Reading stats and levels ---------- */
/* Today's date on your own clock (not UTC), so a day ends at your midnight */
function localDay() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function getStats() {
    const saved = loadData("mp_stats", {});
    return {
        seconds: Number(saved.seconds) > 0 ? Number(saved.seconds) : 0,
        read: Array.isArray(saved.read) ? saved.read : [],
        days: saved.days && typeof saved.days === "object" ? saved.days : {},
        pg: saved.pg && typeof saved.pg === "object" ? saved.pg : {},
        dp: saved.dp && typeof saved.dp === "object" ? saved.dp : {}
    };
}
/* Every 10 pages read count as 1 chapter. A chapter read before page counting existed counts as 10 pages. */
function pagesRead(stats) {
    let total = 0;
    Object.keys(stats.pg).forEach(function (key) { total += Number(stats.pg[key]) || 0; });
    stats.read.forEach(function (key) { if (!(key in stats.pg)) { total += 10; } });
    return total;
}
function chaptersCounted(stats) {
    return Math.floor(pagesRead(stats) / 10);
}
/* Chapters of one series you have read. Each chapter counts as 1, however many pages it has:
   it counts when you finished it, or when you have seen about 80% of its pages. */
function seriesChapters(stats, id, item) {
    item = item || (window.TITLES || []).find(function (t) { return t.id === id; });
    const prefix = id + "-ch";
    const done = {};
    stats.read.forEach(function (key) { if (key.indexOf(prefix) === 0) { done[key] = true; } });
    if (item && item.chapters) {
        item.chapters.forEach(function (c) {
            const key = prefix + c.number;
            const total = Array.isArray(c.pages) ? c.pages.length : 0;
            const seen = Number(stats.pg[key]) || 0;
            if (total > 0 && seen >= Math.ceil(total * 0.8)) { done[key] = true; }
        });
    }
    /* Reading goes in order, so every chapter before the furthest one you finished counts too */
    if (item && item.chapters) {
        let furthest = 0;
        item.chapters.forEach(function (c) { if (done[prefix + c.number] && c.number > furthest) { furthest = c.number; } });
        return item.chapters.filter(function (c) { return c.number <= furthest; }).length;
    }
    return Object.keys(done).length;
}

/* The furthest chapter number you finished in a series (marked read, or 80% of its pages seen), or 0.
   Same rule as Progress: everything before it counts as read too. */
function furthestRead(stats, id, item) {
    item = item || (window.TITLES || []).find(function (t) { return t.id === id; });
    if (!item || !item.chapters) { return 0; }
    const prefix = id + "-ch";
    const marked = {};
    stats.read.forEach(function (key) { if (key.indexOf(prefix) === 0) { marked[key] = true; } });
    let furthest = 0;
    item.chapters.forEach(function (c) {
        const key = prefix + c.number;
        const total = Array.isArray(c.pages) ? c.pages.length : 0;
        const seen = Number(stats.pg[key]) || 0;
        if ((marked[key] || (total > 0 && seen >= Math.ceil(total * 0.8))) && c.number > furthest) { furthest = c.number; }
    });
    return furthest;
}

/* Levels. Level 0 is a guest (not signed in). Signing in starts you at level 1. */
function isSignedIn() {
    return !!loadData("mp_user", null) && !!loadData("mp_session", null);
}
function levelFloors() {
    return [0, 0, 100, 500, 1500, 3000];
}
/* XP from reading: 1 XP for every 10 pages you read, at most 10 XP a day */
function readingXp(stats) {
    let xp = 0;
    const allDays = {};
    Object.keys(stats.days).forEach(function (day) { allDays[day] = true; });
    Object.keys(stats.dp).forEach(function (day) { allDays[day] = true; });
    Object.keys(allDays).forEach(function (day) {
        const oldCount = Array.isArray(stats.days[day]) ? stats.days[day].length : 0;
        const pages = Number(stats.dp[day]) || 0;
        xp += Math.min(10, Math.floor(Math.max(oldCount * 10, pages) / 10));
    });
    return xp;
}
/* Author XP is a separate track. It opens when you upload your first series:
   1 XP for every 100 views on your own works, with no limit.
   Later this comes from the server; for now there are no uploads. */
function authorData() {
    return loadData("mp_author", null);
}
function isAuthor() {
    const data = authorData();
    return isSignedIn() && !!data && Number(data.titles) > 0;
}
function authorXp() {
    const data = authorData();
    return isAuthor() ? Math.floor((Number(data.views) || 0) / 100) : 0;
}
function currentXp(stats) {
    return readingXp(stats);
}
function levelFor(xp) {
    const floors = levelFloors();
    let level = 1;
    for (let n = 2; n <= 5; n += 1) {
        if (xp >= floors[n]) { level = n; }
    }
    return level;
}
function levelNow(xp) {
    if (!isSignedIn()) { return 0; }
    return levelFor(xp);
}
/* Level colours: 1 blue, 2 green, 3 yellow, 4 red, 5 black. Each shield is a top-to-bottom gradient with a bright rim. */
function levelLook(level) {
    return [
        null,
        { top: "#7dd3fc", bottom: "#1d4ed8", rim: "#bfdbfe", text: "#ffffff" },
        { top: "#86efac", bottom: "#15803d", rim: "#bbf7d0", text: "#ffffff" },
        { top: "#fef08a", bottom: "#eab308", rim: "#fef9c3", text: "#3b2300" },
        { top: "#fca5a5", bottom: "#b91c1c", rim: "#fecaca", text: "#ffffff" },
        { top: "#52525b", bottom: "#000000", rim: "#fbbf24", text: "#fde68a" }
    ][level] || null;
}
function levelColour(level) {
    const look = levelLook(level);
    return look ? look.bottom : "#8a8a8a";
}
function levelIcon(level) {
    const look = levelLook(level) || { top: "#bbbbbb", bottom: "#6b6b6b", rim: "#dddddd", text: "#ffffff" };
    levelIcon.count = (levelIcon.count || 0) + 1;
    const gid = "lvg" + levelIcon.count;
    return '<svg class="lv-icon" viewBox="0 0 24 24" width="22" height="22" role="img" aria-label="Level ' + level + '">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + look.top + '"/><stop offset="1" stop-color="' + look.bottom + '"/></linearGradient></defs>' +
        '<path d="M12 1.6l8.6 3.2v6.4c0 5.2-3.6 9.4-8.6 11.2-5-1.8-8.6-6-8.6-11.2V4.8z" fill="url(#' + gid + ')" stroke="' + look.rim + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M12 3.4l6.8 2.5v1.2C15.6 6.4 8.4 6.4 5.2 7.1V5.9z" fill="#fff" opacity=".28"/>' +
        '<text x="12" y="15.8" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + look.text + '" font-family="sans-serif">' + level + '</text></svg>';
}
/* How many chapters of a series must be read before a review (series with fewer chapters: all of them) */
function reviewNeeds(level) {
    return { 1: 15, 2: 10, 3: 7, 4: 5, 5: 3 }[level] || 0;
}
function canReview(level, chaptersInSeries, readInSeries) {
    if (level < 1) { return false; }
    return readInSeries >= Math.min(reviewNeeds(level), chaptersInSeries);
}

/* Count reading time and finished chapters (reader page only) */
if (document.getElementById("reader-bar") && typeof ACTIVE_TITLE !== "undefined" && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    setInterval(function () {
        if (document.visibilityState !== "visible") { return; }
        const stats = getStats();
        stats.seconds += 10;
        saveData("mp_stats", stats);
    }, 10000);

    function markRead(key) {
        const stats = getStats();
        let changed = false;
        if (stats.read.indexOf(key) === -1) {
            stats.read.push(key);
            changed = true;
        }
        const today = localDay();
        if (!Array.isArray(stats.days[today])) { stats.days[today] = []; }
        if (stats.days[today].indexOf(key) === -1) {
            stats.days[today].push(key);
            changed = true;
        }
        if (changed) { saveData("mp_stats", stats); }
    }
    function markCurrent() {
        trackPages();
        const label = document.querySelector(".chapter-nav span");
        const number = label ? label.textContent.replace(/\D/g, "") : ACTIVE_CHAPTER.number;
        markRead(ACTIVE_TITLE.id + "-ch" + number);
    }
    const endBox = document.querySelector(".reader-end");
    if (endBox && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) { markCurrent(); }
        }).observe(endBox);
    }
    /* Count pages quietly: a page counts once its top has been on screen */
    function trackPages() {
        const bottom = window.scrollY + window.innerHeight;
        const seen = {};
        const index = {};
        readerContent.querySelectorAll(".reader-img").forEach(function (img) {
            const block = img.closest(".next-chapter");
            const num = block ? block.dataset.num : ACTIVE_CHAPTER.number;
            if (!num) { return; }
            index[num] = (index[num] || 0) + 1;
            /* The furthest loaded page that has been on screen counts, and so does every page before it (fast swipes skip pages) */
            if (img.complete && img.naturalHeight && img.getBoundingClientRect().top + window.scrollY < bottom) { seen[num] = index[num]; }
        });
        const stats = getStats();
        const today = localDay();
        let changed = false;
        Object.keys(seen).forEach(function (num) {
            const key = ACTIVE_TITLE.id + "-ch" + num;
            const before = Number(stats.pg[key]) || 0;
            if (seen[num] > before) {
                stats.dp[today] = (Number(stats.dp[today]) || 0) + (seen[num] - before);
                stats.pg[key] = seen[num];
                changed = true;
            }
        });
        if (changed) { saveData("mp_stats", stats); }
    }
    let pageTimer = null;
    window.addEventListener("scroll", function () {
        clearTimeout(pageTimer);
        pageTimer = setTimeout(trackPages, 400);
    }, { passive: true });
    window.addEventListener("load", function () { setTimeout(trackPages, 800); });
    /* Also count a chapter once you have scrolled past about 80% of it */
    let counted = false;
    window.addEventListener("scroll", function () {
        if (counted) { return; }
        const total = document.documentElement.scrollHeight;
        if (total > window.innerHeight * 2 && (window.scrollY + window.innerHeight) / total >= 0.8) {
            counted = true;
            markCurrent();
        }
    }, { passive: true });
}

function makeBadgeStrip(who, isMine) {
const box = textEl("span", "rv-badges", "");
who = who || {};
let level = Number(who.level) || 0;
let clevel = Number(who.creator_level) || 0;
if (isMine) {
    level = levelNow(currentXp(getStats()));
    clevel = isAuthor() && creatorTagShown() ? levelFor(authorXp()) : 0;
}
if (who.badge) { box.appendChild(textEl("span", "rv-dev", String(who.badge).slice(0, 16))); }
if (clevel >= 1 && clevel <= 5) { box.appendChild(textEl("span", "rv-creator c" + clevel, "C" + clevel)); }
if (level >= 1 && level <= 5) {
    const icon = document.createElement("span");
    icon.className = "rv-lv";
    icon.innerHTML = levelIcon(level);
    box.appendChild(icon);
}
return box;
}


/* Review profile: stats card, rating breakdown, filters and one card per review. Used on your own profile and on public profiles. */
function renderReviewProfile(box, uid, mine) {
    const base = window.SUPABASE.url + "/rest/v1/";
    const head = { headers: { apikey: window.SUPABASE.key } };
    function get(path) { return fetch(base + path, head).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("no")); }); }
    box.textContent = "Loading...";
    const revs = get("reviews?user_id=eq." + encodeURIComponent(uid) + "&select=rating,body,created_at,updated_at,title_id,titles(name,cover),review_likes(user_id),review_replies(id)&order=created_at.desc&limit=200");
    const prof = get("profiles?id=eq." + encodeURIComponent(uid) + "&select=username,level,creator_level,badge")
        .catch(function () { return get("profiles?id=eq." + encodeURIComponent(uid) + "&select=username"); })
        .catch(function () { return []; });
    Promise.all([revs, prof]).then(function (both) {
        const rows = both[0];
        const who = both[1][0] || {};
        const shownName = mine ? (getProfile().name || who.username || "Reader") : (who.username || "Reader");
        box.textContent = "";
        if (!rows.length) { box.appendChild(makeEl("p", "note", mine ? "No reviews yet. Open a series and write one." : "No reviews yet.")); return; }

        const total = rows.length;
        const sum = rows.reduce(function (n, r) { return n + r.rating; }, 0);
        const likes = rows.reduce(function (n, r) { return n + (r.review_likes || []).length; }, 0);
        const replies = rows.reduce(function (n, r) { return n + (r.review_replies || []).length; }, 0);
        const withText = rows.filter(function (r) { return r.body && r.body.trim(); }).length;

        const card = makeEl("div", "rp-stats-card");
        card.appendChild(makeEl("div", "rp-stats-head", "\u2605  Review Stats"));
        const grid = makeEl("div", "rp-grid");
        [[String(total), "REVIEWS"], ["\u2605 " + (sum / total).toFixed(2), "AVG RATING"], [String(likes), "LIKES RECEIVED"], [String(replies), "REPLIES RECEIVED"]].forEach(function (pair) {
            const cell = makeEl("div", "rp-cell");
            cell.appendChild(makeEl("b", "", pair[0]));
            cell.appendChild(makeEl("span", "", pair[1]));
            grid.appendChild(cell);
        });
        const wide = makeEl("div", "rp-cell rp-wide");
        wide.appendChild(makeEl("b", "", String(withText)));
        wide.appendChild(makeEl("span", "", "WITH COMMENTS"));
        grid.appendChild(wide);
        card.appendChild(grid);
        card.appendChild(makeEl("div", "rp-sub", "RATING BREAKDOWN"));
        const colours = { 5: "#22c55e", 4: "#84cc16", 3: "#eab308", 2: "#f97316", 1: "#ef4444" };
        [5, 4, 3, 2, 1].forEach(function (star) {
            const n = rows.filter(function (r) { return r.rating === star; }).length;
            const line = makeEl("div", "rp-bar-row");
            line.appendChild(makeEl("span", "rp-bar-label", star + " \u2605"));
            const track = makeEl("div", "rp-track");
            const fill = makeEl("div", "rp-fill");
            fill.style.width = Math.round(n / total * 100) + "%";
            fill.style.background = colours[star];
            track.appendChild(fill);
            line.appendChild(track);
            line.appendChild(makeEl("span", "rp-bar-count", String(n)));
            card.appendChild(line);
        });
        box.appendChild(card);

        /* filters */
        let onlyText = false;
        let sortBy = "new";
        const filterBtn = makeEl("button", "rp-filter-btn", "Review Filters");
        filterBtn.type = "button";
        const panel = makeEl("div", "rp-filter-panel");
        panel.hidden = true;
        const textBox = makeEl("label", "pf-check");
        const textCheck = document.createElement("input");
        textCheck.type = "checkbox";
        textBox.appendChild(textCheck);
        textBox.appendChild(document.createTextNode(" Only reviews with comments"));
        const sortSel = makeEl("select", "pf-input");
        [["new", "Newest first"], ["old", "Oldest first"], ["high", "Highest rating"], ["low", "Lowest rating"]].forEach(function (pair) {
            const o = makeEl("option", "", pair[1]);
            o.value = pair[0];
            sortSel.appendChild(o);
        });
        panel.appendChild(textBox);
        panel.appendChild(sortSel);
        filterBtn.addEventListener("click", function () { panel.hidden = !panel.hidden; });
        box.appendChild(filterBtn);
        box.appendChild(panel);
        const list = makeEl("div", "");
        box.appendChild(list);

        function draw() {
            list.textContent = "";
            const shown = rows.filter(function (r) { return !onlyText || (r.body && r.body.trim()); });
            shown.sort(function (a, b) {
                if (sortBy === "high") { return b.rating - a.rating; }
                if (sortBy === "low") { return a.rating - b.rating; }
                const x = new Date(a.created_at), y = new Date(b.created_at);
                return sortBy === "old" ? x - y : y - x;
            });
            if (!shown.length) { list.appendChild(makeEl("p", "note", "No reviews match.")); return; }
            shown.forEach(function (r) {
                const t = r.titles || {};
                const series = makeEl("a", "rp-series");
                series.href = "details.html?title=" + encodeURIComponent(r.title_id);
                if (t.cover) {
                    const img = document.createElement("img");
                    img.src = t.cover;
                    img.alt = "";
                    img.loading = "lazy";
                    series.appendChild(img);
                }
                const nameBox = makeEl("div", "");
                nameBox.appendChild(makeEl("b", "", t.name || r.title_id));
                nameBox.appendChild(makeEl("span", "", r.updated_at ? "Edited " + new Date(r.updated_at).toLocaleDateString() : "Reviewed " + new Date(r.created_at).toLocaleDateString()));
                series.appendChild(nameBox);
                list.appendChild(series);

                const item = makeEl("div", "rp-review");
                const top = makeEl("div", "rp-top");
                const who2 = makeEl("span", "rp-who");
                who2.appendChild(makeBadgeStrip(who, mine));
                who2.appendChild(makeEl("b", "", shownName));
                top.appendChild(who2);
                top.appendChild(makeEl("span", "rp-date", new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })));
                item.appendChild(top);
                item.appendChild(makeEl("div", "rp-stars", "\u2605".repeat(r.rating) + "\u2606".repeat(5 - r.rating)));
                if (r.body && r.body.trim()) {
                    const text = makeEl("p", "rp-text", r.body);
                    item.appendChild(text);
                    if (r.body.length > 160) {
                        text.classList.add("clamp");
                        const more = makeEl("button", "rp-more", "Show more");
                        more.type = "button";
                        more.addEventListener("click", function () {
                            const open = text.classList.toggle("clamp");
                            more.textContent = open ? "Show more" : "Show less";
                        });
                        item.appendChild(more);
                    }
                }
                const foot = makeEl("div", "rp-foot");
                const rc = (r.review_replies || []).length;
                const link = makeEl("a", "", "VIEW " + rc + (rc === 1 ? " REPLY" : " REPLIES"));
                link.href = "details.html?title=" + encodeURIComponent(r.title_id);
                foot.appendChild(link);
                foot.appendChild(makeEl("span", "rp-likes", "\uD83D\uDC4D " + (r.review_likes || []).length));
                item.appendChild(foot);
                list.appendChild(item);
            });
        }
        textCheck.addEventListener("change", function () { onlyText = textCheck.checked; draw(); });
        sortSel.addEventListener("change", function () { sortBy = sortSel.value; draw(); });
        draw();
    }).catch(function () { box.textContent = "Could not load reviews."; });
}

/* ---------- Profile page ---------- */
const profileForm = document.getElementById("profile-form");
if (profileForm) {
    const nameInput = document.getElementById("profile-name");
    const shownName = document.getElementById("profile-shown-name");
    const profile = getProfile();

    nameInput.value = profile.name;

    function showProfile() {
        const name = nameInput.value.trim() || "Guest reader";
        shownName.textContent = name;
    }
    showProfile();
    nameInput.addEventListener("input", showProfile);


    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const old = loadData("mp_profile", {});
        saveData("mp_profile", { name: nameInput.value.trim(), bio: "", joined: old.joined || new Date().toISOString(), t: Date.now() });
        if (typeof pushProfileName === "function") { pushProfileName(); }
        showToast("Saved.");
        showProfile();
    });

    /* First visit: remember the day the profile started */
    const stored = loadData("mp_profile", {});
    if (!stored.joined) {
        stored.joined = new Date().toISOString();
        saveData("mp_profile", stored);
    }
    document.getElementById("pf-joined").textContent = "Joined " + new Date(stored.joined).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });


    /* My reviews, from the server */
    (function () {
        const box = document.getElementById("pf-my-reviews");
        if (!box) { return; }
        const session = currentSession();
        if (!isSignedIn() || !session || !session.user || !window.SUPABASE) { box.textContent = "Log in to see your reviews."; return; }
        renderReviewProfile(box, session.user.id, true);
    })();

    /* Stats, level and badges */
    const stats = getStats();
    const xp = currentXp(stats);
    const level = levelNow(xp);
    const floors = levelFloors();
    const hours = stats.seconds / 3600;
    document.getElementById("pf-hours").textContent = hours < 10 ? hours.toFixed(1) : String(Math.round(hours));
    document.getElementById("pf-chapters").textContent = String(chaptersCounted(stats));
    document.getElementById("pf-name-icon").innerHTML = levelIcon(level);
    document.getElementById("pf-badge").textContent = level === 0 ? "Guest" : "Level " + level;
    const fill = document.getElementById("pf-bar-fill");
    if (level === 0) {
        document.getElementById("pf-level").textContent = "LV 0 (Guest)";
        document.getElementById("pf-xp").textContent = "Sign in to start";
        fill.style.width = "0%";
        document.getElementById("pf-perk-level").textContent = "Level 0 (Guest)";
        document.getElementById("pf-perk-next").textContent = "Sign in to start at level 1. Guests can read chapters but cannot comment or review.";
    } else if (level === 5) {
        document.getElementById("pf-level").textContent = "LV 5";
        document.getElementById("pf-xp").textContent = xp + " XP (max level)";
        fill.style.width = "100%";
        document.getElementById("pf-perk-level").textContent = "Level 5";
        document.getElementById("pf-perk-next").textContent = "(max level)";
    } else {
        document.getElementById("pf-level").textContent = "LV " + level;
        document.getElementById("pf-xp").textContent = xp + " / " + floors[level + 1] + " XP";
        (function () {
            const day = localDay();
            const todayPages = Math.max(Number(stats.dp[day]) || 0, (Array.isArray(stats.days[day]) ? stats.days[day].length : 0) * 10);
            const line = document.getElementById("pf-xp-today");
            if (line) { line.textContent = "Today: " + Math.min(10, Math.floor(todayPages / 10)) + " / 10 XP. Total XP adds up every day."; }
        })();
        fill.style.width = Math.min(100, Math.round((xp - floors[level]) / (floors[level + 1] - floors[level]) * 100)) + "%";
        document.getElementById("pf-perk-level").textContent = "Level " + level;
        document.getElementById("pf-perk-next").textContent = "(" + (floors[level + 1] - xp) + " XP to level " + (level + 1) + ")";
    }

    const authorBox = document.getElementById("pf-author-box");
    if (isAuthor()) {
        const axp = authorXp();
        const alevel = levelFor(axp);
        authorBox.hidden = false;
        document.getElementById("pf-author-level").textContent = "CREATOR LV " + alevel;
        document.getElementById("pf-author-xp").textContent = alevel === 5 ? axp + " XP (max level)" : axp + " / " + floors[alevel + 1] + " XP";
        document.getElementById("pf-author-fill").style.width = alevel === 5 ? "100%" : Math.min(100, Math.round((axp - floors[alevel]) / (floors[alevel + 1] - floors[alevel]) * 100)) + "%";
    }

    const badgeBox = document.getElementById("pf-badges");
    [["First chapter", chaptersCounted(stats) >= 1], ["10 chapters", chaptersCounted(stats) >= 10], ["1 hour reader", stats.seconds >= 3600], ["Collector", getLibrary().length >= 3]].forEach(function (b) {
        const chip = document.createElement("span");
        chip.className = "pf-chip" + (b[1] ? " on" : "");
        chip.textContent = b[0];
        badgeBox.appendChild(chip);
    });

    /* Reports saved on this device */
    const reportList = document.getElementById("pf-report-list");
    const reportEmpty = document.getElementById("pf-report-empty");
    const mine = loadData("mp_reports", []);
    const reports = Array.isArray(mine) ? mine.slice().reverse() : [];
    reports.forEach(function (r) {
        const row = document.createElement("div");
        row.className = "setting-row notification-item";
        const what = r.title ? "Series: " + r.title : "Chapter: " + (r.chapter || "");
        const text = document.createElement("span");
        text.textContent = r.reason + " (" + what + ")" + (r.note ? " - " + r.note : "");
        row.appendChild(text);
        if (r.time) {
            const time = document.createElement("small");
            time.textContent = new Date(r.time).toLocaleDateString();
            row.appendChild(time);
        }
        reportList.appendChild(row);
    });
    reportEmpty.hidden = reports.length > 0;

    /* Sliding tabs, and the address (#settings) opens a tab directly */
    const tabButtons = Array.from(document.querySelectorAll(".pf-tab"));
    const tabPanels = Array.from(document.querySelectorAll(".pf-panel"));
    function openTab(name, scrollTab) {
        const exists = tabButtons.some(function (b) { return b.dataset.pf === name; });
        if (!exists) { name = "profile"; }
        if (name === "notifications") { markNotificationsSeen(); }
        tabButtons.forEach(function (b) {
            const on = b.dataset.pf === name;
            b.classList.toggle("active", on);
            if (on && scrollTab) { b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }
        });
        tabPanels.forEach(function (p) { p.hidden = p.dataset.pfpanel !== name; });
    }
    tabButtons.forEach(function (b) {
        b.addEventListener("click", function () {
            history.replaceState(null, "", "#" + b.dataset.pf);
            openTab(b.dataset.pf, true);
        });
    });
    window.addEventListener("hashchange", function () { openTab(window.location.hash.slice(1), true); });
    openTab(window.location.hash.slice(1), true);
}

/* ---------- Notifications page ---------- */
const notificationList = document.getElementById("notification-list");
if (notificationList) {
    const emptyBox = document.getElementById("notification-empty");
    const clearNotifications = document.getElementById("clear-notifications");

    function renderNotifications() {
        const items = getNotifications();
        notificationList.textContent = "";
        items.forEach(function (item, index) {
            const row = document.createElement("a");
            row.className = "setting-row notification-item";
            row.href = noteHref(item, index);
            const text = document.createElement("span");
            if (isNewInList(item)) {
                const tag = document.createElement("b");
                tag.className = "new-tag";
                tag.textContent = "New";
                text.appendChild(tag);
                text.appendChild(document.createTextNode(" "));
            }
            text.appendChild(document.createTextNode(item.text));
            row.appendChild(text);
            const when = timeAgo(item.time);
            if (when) {
                const time = document.createElement("small");
                time.textContent = when;
                row.appendChild(time);
            }
            notificationList.appendChild(row);
        });
        emptyBox.hidden = items.length > 0;
        clearNotifications.hidden = items.length === 0;
    }
    renderNotifications();
    document.addEventListener("notices-updated", function () {
        renderNotifications();
        const panel = document.querySelector('[data-pfpanel="notifications"]');
        if (panel && !panel.hidden) { markNotificationsSeen(); } else { updateBell(); }
    });

    clearNotifications.addEventListener("click", function () {
        if (window.confirm("Clear all notifications?")) {
            saveData("mp_notifications", []);
            localStorage.setItem("mp_notif_cleared", String(Date.now()));
            renderNotifications();
            updateBell();
        }
    });
}

/* ---------- Header hides when you scroll down and comes back when you scroll up ---------- */
if (headerBar) {
    let lastScrollY = window.scrollY;
    let scrollTicking = false;

    function updateHeader() {
        const y = window.scrollY;
        const headerHeight = headerBar.offsetHeight;
        if (y <= headerHeight) {
            headerBar.classList.remove("header-hidden");
        } else if (y > lastScrollY + 8) {
            headerBar.classList.add("header-hidden");
            closePopup();
        } else if (y < lastScrollY - 8) {
            headerBar.classList.remove("header-hidden");
        }
        if (Math.abs(y - lastScrollY) > 8 || y <= headerHeight) {
            lastScrollY = y;
        }
        scrollTicking = false;
    }

    window.addEventListener("scroll", function () {
        if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(updateHeader);
        }
    }, { passive: true });
}

/* ---------- Reader page: bottom bar and sliding panel ---------- */
const readerBar = document.getElementById("reader-bar");
if (readerBar && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const readerPanel = document.getElementById("reader-panel");
    const readerOverlay = document.getElementById("reader-overlay");
    const readerTabs = Array.from(readerBar.querySelectorAll("button[data-tab]"));
    const panelTabs = Array.from(readerPanel.querySelectorAll(".rp-tab"));
    const percentText = document.getElementById("rp-percent");
    let activeTab = null;

    /* The chapters of this title come from titles.js */
    const CHAPTERS = ACTIVE_TITLE.chapters.map(function (chapter) {
        return { number: chapter.number, title: chapter.title, href: chapterHref(ACTIVE_TITLE.id, chapter.number) };
    });
    const CURRENT_CHAPTER = ACTIVE_CHAPTER.number;
    const currentIndex = CHAPTERS.findIndex(function (chapter) { return chapter.number === CURRENT_CHAPTER; });

    document.getElementById("rp-chapter").textContent = "Ch. " + CURRENT_CHAPTER + " / " + CHAPTERS.length;

    /* Prev and Next work as soon as there is another chapter */
    function setupStep(id, chapter) {
        const link = document.getElementById(id);
        if (chapter) {
            link.href = chapter.href;
            link.classList.remove("disabled");
            link.removeAttribute("aria-disabled");
        }
    }
    setupStep("rp-prev", CHAPTERS[currentIndex - 1]);
    setupStep("rp-next", CHAPTERS[currentIndex + 1]);

    /* Contents drawer: slides in from the left */
    const contentsDrawer = document.getElementById("contents-drawer");
    const contentsOverlay = document.getElementById("contents-overlay");
    const contentsList = document.getElementById("contents-list");

    CHAPTERS.forEach(function (chapter) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = chapter.href;
        link.textContent = chapter.title;
        if (chapter.number === CURRENT_CHAPTER) {
            link.className = "current";
            link.setAttribute("aria-current", "page");
            link.addEventListener("click", function (event) {
                event.preventDefault();
                closeContents();
            });
        }
        item.appendChild(link);
        contentsList.appendChild(item);
    });

    function openContents() {
        closeReaderPanel();
        contentsDrawer.classList.add("open");
        contentsDrawer.setAttribute("aria-hidden", "false");
        contentsOverlay.classList.add("open");
    }

    function closeContents() {
        contentsDrawer.classList.remove("open");
        contentsDrawer.setAttribute("aria-hidden", "true");
        contentsOverlay.classList.remove("open");
    }

    document.getElementById("rp-contents-btn").addEventListener("click", openContents);
    document.getElementById("contents-close").addEventListener("click", closeContents);
    contentsOverlay.addEventListener("click", closeContents);

    const hideButton = document.getElementById("rp-hide");
    const progressBar = document.getElementById("rp-bar");
    let lastTab = "read";

    function updatePercent() {
        /* Measure only the chapter on screen: infinite scroll adds more chapters below */
        const top = window.scrollY;
        const firstImg = readerContent.querySelector(".reader-img");
        const starts = [firstImg ? firstImg.getBoundingClientRect().top + top : 0];
        readerContent.querySelectorAll(".next-chapter").forEach(function (el) { starts.push(el.getBoundingClientRect().top + top); });
        const endBoxEl = document.querySelector(".reader-end");
        starts.push(endBoxEl ? endBoxEl.getBoundingClientRect().top + top : document.documentElement.scrollHeight);
        let n = 0;
        for (let i = 0; i < starts.length - 1; i++) { if (top + window.innerHeight * 0.4 >= starts[i]) { n = i; } }
        const range = starts[n + 1] - starts[n] - window.innerHeight;
        const percent = range > 0 ? Math.min(100, Math.max(0, Math.round((top - starts[n]) / range * 100))) : (top >= starts[n] ? 100 : 0);
        percentText.textContent = percent + "%";
        progressBar.style.width = percent + "%";
    }

    function showTab(name) {
        lastTab = name;
        activeTab = name;
        panelTabs.forEach(function (tab) {
            tab.hidden = tab.dataset.panel !== name;
        });
        readerTabs.forEach(function (tab) {
            const on = tab.dataset.tab === name;
            tab.classList.toggle("active", on);
            tab.setAttribute("aria-expanded", on ? "true" : "false");
        });
        if (name === "read") {
            updatePercent();
        }
    }

    /* The menu is hidden while you read. Tapping the page slides it up from below. */
    function openReaderPanel(name) {
        showTab(name || lastTab);
        readerPanel.classList.add("open");
        readerPanel.setAttribute("aria-hidden", "false");
        readerBar.classList.add("open");
        readerOverlay.classList.add("open");
    }

    function closeReaderPanel() {
        activeTab = null;
        readerPanel.classList.remove("open");
        readerPanel.setAttribute("aria-hidden", "true");
        readerBar.classList.remove("open");
        readerOverlay.classList.remove("open");
    }

    window.readerMenu = { open: openReaderPanel, close: closeReaderPanel };

    readerTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            showTab(tab.dataset.tab);
        });
    });
    hideButton.addEventListener("click", closeReaderPanel);

    /* Tap outside the panel (on the dimmed page) to close it */
    readerOverlay.addEventListener("click", closeReaderPanel);
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeReaderPanel();
            closeContents();
        }
    });

    /* A greyed-out Prev or Next does nothing */
    readerPanel.querySelectorAll(".rp-nav .rp-btn").forEach(function (link) {
        link.addEventListener("click", function (event) {
            if (link.classList.contains("disabled")) {
                event.preventDefault();
            }
        });
    });

    /* Add to Library */
    const panelLibraryButton = document.getElementById("rp-library");
    function updatePanelLibraryButton() {
        const saved = getLibrary().includes(panelLibraryButton.dataset.id);
        panelLibraryButton.textContent = saved ? "\u2713 " + categoryName(panelLibraryButton.dataset.id) + " \u25BE" : "+ Add to Library \u25BE";
        panelLibraryButton.title = saved ? "Change or remove" : "Add to Library";
        panelLibraryButton.classList.toggle("saved", saved);
    }
    panelLibraryButton.addEventListener("click", function () {
        openLibrarySheet(panelLibraryButton, panelLibraryButton.dataset.id, updatePanelLibraryButton, "above");
    });
    updatePanelLibraryButton();

    window.addEventListener("scroll", function () {
        if (activeTab === "read") {
            updatePercent();
        }
    }, { passive: true });
}

/* ---------- Reader page: Display and Settings tabs, Single page or Infinite scrolling ---------- */
if (document.getElementById("reader-bar") && readerContent && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const panelBox = document.getElementById("reader-panel");
    const pageImages = Array.from(readerContent.querySelectorAll(".reader-img"));
    let pageIndex = 0;

    function saveReaderSetting(key, value) {
        const current = loadData("mp_settings", {});
        current[key] = value;
        saveData("mp_settings", current);
    }

    /* Page buttons for Single page mode */
    const pageNav = document.createElement("div");
    pageNav.className = "page-nav";
    pageNav.hidden = true;
    pageNav.innerHTML = '<button type="button" class="page-btn" id="pn-prev"></button><span id="pn-count"></span><button type="button" class="page-btn" id="pn-next"></button>';
    readerContent.insertAdjacentElement("afterend", pageNav);
    const pnPrev = document.getElementById("pn-prev");
    const pnNext = document.getElementById("pn-next");
    const pnCount = document.getElementById("pn-count");

    function chapterLink(id) {
        const link = document.getElementById(id);
        return link && !link.classList.contains("disabled") ? link.getAttribute("href") : null;
    }

    /* Put the page in the middle of the screen. A page taller than the screen starts at its top. */
    function centerPage() {
        const img = pageImages[pageIndex];
        if (!img || img.hidden || getSettings().readerType !== "single") { return; }
        const box = img.getBoundingClientRect();
        const top = box.top + window.scrollY;
        const target = box.height < window.innerHeight - 90 ? top + box.height / 2 - window.innerHeight / 2 : top - 8;
        window.scrollTo(0, Math.max(0, Math.round(target)));
    }
    function showPage() {
        pageImages.forEach(function (image, index) {
            image.hidden = index !== pageIndex;
        });
        const shown = pageImages[pageIndex];
        if (shown && getSettings().readerType === "single") {
            if (shown.complete && shown.naturalHeight) { centerPage(); } else { shown.addEventListener("load", centerPage, { once: true }); }
        }
        pnCount.textContent = "Page " + (pageIndex + 1) + " / " + pageImages.length;

        const prevChapter = chapterLink("rp-prev");
        const nextChapter = chapterLink("rp-next");
        pnPrev.textContent = pageIndex > 0 ? "‹ Prev page" : "‹ Prev chapter";
        pnPrev.disabled = pageIndex === 0 && !prevChapter;
        pnNext.textContent = pageIndex < pageImages.length - 1 ? "Next page ›" : "Next chapter ›";
        pnNext.disabled = pageIndex === pageImages.length - 1 && !nextChapter;
    }

    const pageKey = ACTIVE_TITLE.id + "-ch" + ACTIVE_CHAPTER.number + ":page";
    function rememberPage() {
        if (!getSettings().remember) { return; }
        const progress = loadData("mp_progress", {});
        /* Stopping on the last page counts as finished, so the next visit starts at page 1 */
        progress[pageKey] = pageIndex < pageImages.length - 1 ? pageIndex : 0;
        saveData("mp_progress", progress);
    }
    function goPage(step) {
        const target = pageIndex + step;
        if (target >= 0 && target < pageImages.length) {
            pageIndex = target;
            rememberPage();
            showPage();
            readerContent.scrollIntoView({ block: "start" });
        } else {
            const link = chapterLink(step < 0 ? "rp-prev" : "rp-next");
            if (link) {
                window.location.href = link;
            }
        }
    }
    pnPrev.addEventListener("click", function () { goPage(-1); });
    pnNext.addEventListener("click", function () { goPage(1); });

    /* Tap the page to show the menu. In Single page mode the left side goes back a page, the right side goes forward, and the middle shows the menu. */
    readerContent.addEventListener("click", function (event) {
        if (getSettings().readerType === "single") {
            const box = readerContent.getBoundingClientRect();
            const across = (event.clientX - box.left) / box.width;
            if (across < 0.3) {
                goPage(-1);
                return;
            }
            if (across > 0.7) {
                goPage(1);
                return;
            }
        }
        window.readerMenu.open();
    });

    function applyReaderType() {
        const single = getSettings().readerType === "single";
        document.body.classList.toggle("reader-single", single);
        pageNav.hidden = !single;
        if (single) {
            pageNav.style.background = getComputedStyle(document.body).backgroundColor;
            showPage();
            readerContent.scrollIntoView({ block: "start" });
        } else {
            pageImages.forEach(function (image) { image.hidden = false; });
        }
    }
    if (getSettings().readerType === "single" && getSettings().remember) {
        const savedPage = Number(loadData("mp_progress", {})[pageKey]) || 0;
        if (savedPage > 0 && savedPage < pageImages.length) { pageIndex = savedPage; }
    }
    applyReaderType();

    /* Segmented choices (Light | Dark, Single page | Infinite scrolling, Full | Medium) */
    function currentChoice(name) {
        if (name === "theme") {
            return document.documentElement.getAttribute("data-theme");
        }
        return getSettings()[name];
    }

    function showChoices() {
        panelBox.querySelectorAll(".seg").forEach(function (group) {
            const now = currentChoice(group.dataset.seg);
            group.querySelectorAll(".seg-btn").forEach(function (button) {
                const on = button.dataset.value === now;
                button.classList.toggle("active", on);
                button.setAttribute("aria-pressed", on ? "true" : "false");
            });
        });
        const darkNow = document.documentElement.getAttribute("data-theme") !== "grey";
        panelBox.querySelectorAll(".swatch").forEach(function (swatch) {
            const on = darkNow && swatch.dataset.accent === getSettings().accent;
            swatch.classList.toggle("active", on);
            swatch.setAttribute("aria-pressed", on ? "true" : "false");
        });
        panelBox.querySelectorAll("input[data-setting]").forEach(function (box) {
            box.checked = getSettings()[box.dataset.setting];
        });
    }
    showChoices();
    new MutationObserver(showChoices).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });

    panelBox.addEventListener("click", function (event) {
        const swatch = event.target.closest(".swatch");
        if (swatch) {
            /* A colour theme is a Dark mode with a colour, so picking one switches to Dark */
            saveReaderSetting("accent", swatch.dataset.accent);
            chooseMenuTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
            showChoices();
            return;
        }
        const button = event.target.closest(".seg-btn");
        if (!button) {
            return;
        }
        const name = button.closest(".seg").dataset.seg;
        if (name === "theme") {
            chooseMenuTheme(button.dataset.value);
        } else {
            const oldType = getSettings().readerType;
            let keepIndex = -1;
            if (name === "readerType" && oldType !== "single" && button.dataset.value === "single") {
                /* Going to Page mode: start on the page that is on screen now */
                const mid = window.innerHeight / 2;
                keepIndex = pageImages.findIndex(function (image) { return image.getBoundingClientRect().bottom > mid; });
                if (keepIndex < 0) { keepIndex = pageImages.length - 1; }
            }
            saveReaderSetting(name, button.dataset.value);
            if (name === "readerType") {
                if (keepIndex >= 0) { pageIndex = keepIndex; rememberPage(); }
                applyReaderType();
                if (oldType === "single" && button.dataset.value !== "single") {
                    /* Leaving Page mode: scroll to the page you were on */
                    const here = pageImages[pageIndex];
                    if (here) { window.scrollTo(0, Math.max(0, Math.round(here.getBoundingClientRect().top + window.scrollY - 70))); }
                }
            } else if (name === "width") {
                window.applyReaderWidth();
            }
        }
        showChoices();
    });

    panelBox.addEventListener("change", function (event) {
        const box = event.target.closest("input[data-setting]");
        if (box) {
            saveReaderSetting(box.dataset.setting, box.checked);
        }
    });
}

/* ---------- Reader page: More tab (Report, Share link, Back to top, Novel page) ---------- */
if (document.getElementById("reader-bar") && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const moreGrid = document.getElementById("more-grid");
    const reportForm = document.getElementById("report-form");
    const reportDone = document.getElementById("report-done");
    const reportNote = document.getElementById("report-note");
    const reportSend = document.getElementById("report-send");
    const reasonButtons = Array.from(reportForm.querySelectorAll(".rep-reason"));
    let chosenReason = "";

    function showMoreView(view) {
        moreGrid.hidden = view !== "grid";
        reportForm.hidden = view !== "form";
        reportDone.hidden = view !== "done";
    }

    function resetReport() {
        chosenReason = "";
        reasonButtons.forEach(function (button) {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        });
        reportNote.value = "";
        reportSend.disabled = true;
        showMoreView("grid");
    }

    /* Go back to the four buttons whenever the menu is closed or another tab is used */
    ["rp-hide", "reader-overlay"].forEach(function (id) {
        document.getElementById(id).addEventListener("click", resetReport);
    });
    document.querySelectorAll("#reader-bar button[data-tab]").forEach(function (tab) {
        tab.addEventListener("click", resetReport);
    });

    document.getElementById("more-report").addEventListener("click", function () {
        showMoreView("form");
    });
    document.getElementById("report-back").addEventListener("click", resetReport);
    document.getElementById("report-ok").addEventListener("click", function () {
        resetReport();
        window.readerMenu.close();
    });

    reasonButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            chosenReason = button.dataset.value;
            reasonButtons.forEach(function (other) {
                const on = other === button;
                other.classList.toggle("active", on);
                other.setAttribute("aria-pressed", on ? "true" : "false");
            });
            reportSend.disabled = false;
        });
    });

    reportForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!chosenReason) {
            return;
        }
        const saved = loadData("mp_reports", []);
        const list = Array.isArray(saved) ? saved : [];
        list.push({
            chapter: ACTIVE_TITLE.id + "-ch" + ACTIVE_CHAPTER.number,
            reason: chosenReason,
            note: reportNote.value.trim().slice(0, 300),
            time: new Date().toISOString()
        });
        saveData("mp_reports", list.slice(-50));
        sendToServer("reports", { title_id: ACTIVE_TITLE.id, chapter: ACTIVE_CHAPTER.number, reason: chosenReason.slice(0, 100), note: reportNote.value.trim().slice(0, 300) || null })
            .catch(function () { showToast("Report saved on this device only. Could not reach the server."); });
        showMoreView("done");
    });

    document.getElementById("more-top").addEventListener("click", function () {
        window.readerMenu.close();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("more-share").addEventListener("click", function () {
        const address = window.location.href;
        if (navigator.share) {
            navigator.share({ title: document.title, url: address }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(address).then(function () {
                showToast("Link copied.");
            }, function () {
                window.prompt("Copy this link:", address);
            });
        } else {
            window.prompt("Copy this link:", address);
        }
    });
}

/* ---------- Details page: tabs and Report ---------- */
if (document.getElementById("details-report-btn")) {
    const dTabs = Array.from(document.querySelectorAll(".d-tab"));
    const dPanels = Array.from(document.querySelectorAll(".d-panel"));
    dTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            dTabs.forEach(function (other) { other.classList.toggle("active", other === tab); });
            dPanels.forEach(function (panel) { panel.hidden = panel.dataset.dpanel !== tab.dataset.dtab; });
        });
    });

    const dForm = document.getElementById("d-report");
    const dNote = document.getElementById("d-report-note");
    const dSend = document.getElementById("d-report-send");
    const dReasons = Array.from(dForm.querySelectorAll(".rep-reason"));
    let dChosen = "";

    function closeDetailsReport() {
        dChosen = "";
        dReasons.forEach(function (b) { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
        dNote.value = "";
        dSend.disabled = true;
        dForm.hidden = true;
    }
    document.getElementById("details-report-btn").addEventListener("click", function () {
        dForm.hidden = !dForm.hidden;
    });
    document.getElementById("d-report-cancel").addEventListener("click", closeDetailsReport);
    dReasons.forEach(function (button) {
        button.addEventListener("click", function () {
            dChosen = button.dataset.value;
            dReasons.forEach(function (other) {
                const on = other === button;
                other.classList.toggle("active", on);
                other.setAttribute("aria-pressed", on ? "true" : "false");
            });
            dSend.disabled = false;
        });
    });
    dForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!dChosen) { return; }
        const saved = loadData("mp_reports", []);
        const list = Array.isArray(saved) ? saved : [];
        list.push({ title: ACTIVE_TITLE.id, reason: dChosen, note: dNote.value.trim().slice(0, 300), time: new Date().toISOString() });
        saveData("mp_reports", list.slice(-50));
        const sendReason = dChosen.slice(0, 100);
        const sendNote = dNote.value.trim().slice(0, 300) || null;
        closeDetailsReport();
        sendToServer("reports", { title_id: ACTIVE_TITLE.id, chapter: null, reason: sendReason, note: sendNote })
            .then(function () { showToast("Report sent. Thank you."); })
            .catch(function () { showToast("Report saved on this device only. Could not reach the server."); });
    });
}

/* ---------- Details page: fill from titles.js ---------- */
if (document.getElementById("details-report-btn") && ACTIVE_TITLE) {
    const item = ACTIVE_TITLE;
    function fill(name, text) {
        const el = document.querySelector('[data-f="' + name + '"]');
        if (el) { el.textContent = text; }
    }
    document.title = item.name + " - Panel Atlas";
    fill("name", item.name);
    fill("status", item.status);
    fill("count", String(item.chapters.length));
    fill("views", String(item.views || 0));
    fill("summary", item.summary);
    ["type", "status", "author", "artist", "language"].forEach(function (key) { fill("i-" + key, item[key]); });
    fill("i-released", releasedText(item));
    fill("i-updated", updatedText(item));
    fill("i-count", String(item.chapters.length));
    fill("i-license", item.license || "Not stated");
    fill("i-length", isOneShot(item) ? "One-shot (1 chapter, complete)" : "Series");
    fill("i-ai", { yes: "Yes, made with AI", mix: "Mix, some parts use AI" }[item.ai] || "");
    const aiRow = document.querySelector('[data-f="i-ai"]');
    if (aiRow && aiRow.parentElement) { aiRow.parentElement.hidden = !{ yes: 1, mix: 1 }[item.ai]; }
    const sourceBox = document.querySelector('[data-f="i-source"]');
    if (item.source && /^https?:\/\//.test(item.source)) {
        const link = document.createElement("a");
        link.href = item.source;
        link.textContent = "Open source";
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        sourceBox.textContent = "";
        sourceBox.appendChild(link);
    } else {
        sourceBox.textContent = item.source || "Not stated";
    }
    const linkRow = document.getElementById("d-links-row");
    const linksBox = document.querySelector('[data-f="i-links"]');
    const goodLinks = (item.links || []).filter(function (l) { return l && /^https?:\/\//i.test(l.url || ""); });
    if (linkRow && linksBox && goodLinks.length) {
        goodLinks.forEach(function (l) {
            const a = document.createElement("a");
            a.href = l.url;
            a.textContent = String(l.label || "Link").slice(0, 30);
            a.rel = "noopener noreferrer nofollow";
            a.target = "_blank";
            a.className = "chip";
            linksBox.appendChild(a);
            linksBox.appendChild(document.createTextNode(" "));
        });
        linkRow.hidden = false;
    }
    const cover = document.querySelector('[data-f="cover"]');
    cover.src = item.cover;
    cover.alt = item.name + " cover";
    if (item.chapters.length) {
        const startBtn = document.querySelector('[data-f="start"]');
        const resumeHere = resumeFor(item.id);
        startBtn.href = chapterHref(item.id, resumeHere ? resumeHere.ch : item.chapters[0].number);
        startBtn.textContent = resumeHere ? "Continue " + resumeHere.ch + "/" + resumeHere.total : "Start Reading";
    }
    document.querySelector(".library-btn").dataset.id = item.id;
    if (window.refreshLibraryButton) { window.refreshLibraryButton(); }
    const chips = document.querySelector('[data-f="genres"]');
    item.genres.forEach(function (name) {
        const chip = document.createElement("span");
        chip.textContent = name;
        chips.appendChild(chip);
    });
    const formatChips = document.querySelector('[data-f="formats"]');
    if (formatChips && (item.formats || []).length) {
        item.formats.forEach(function (name) {
            const chip = document.createElement("span");
            chip.textContent = name;
            formatChips.appendChild(chip);
        });
        formatChips.hidden = false;
        document.querySelector('[data-f="formats-head"]').hidden = false;
    }
    const creatorChips = document.querySelector('[data-f="ctags"]');
    if (creatorChips && (item.tags || []).length) {
        item.tags.forEach(function (name) {
            const chip = document.createElement("span");
            chip.textContent = name;
            creatorChips.appendChild(chip);
        });
        creatorChips.hidden = false;
        document.querySelector('[data-f="ctags-head"]').hidden = false;
    }
    readerTags(item);
    const links = document.getElementById("chapter-links");
    item.chapters.slice().reverse().forEach(function (chapter) {
        const link = document.createElement("a");
        link.href = chapterHref(item.id, chapter.number);
        link.textContent = chapter.title;
        links.appendChild(link);
    });
}

/* ---------- Reader page: Infinite scrolling loads the next chapter below ---------- */
if (document.getElementById("reader-bar") && readerContent && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const allChapters = ACTIVE_TITLE.chapters;
    let loadedIndex = allChapters.indexOf(ACTIVE_CHAPTER);

    function showChapterEnd(chapter) {
        const at = allChapters.indexOf(chapter);
        const before = allChapters[at - 1];
        const after = allChapters[at + 1];
        document.querySelector(".reader-end p").textContent = "End of " + chapter.title;
        document.querySelectorAll(".chapter-nav").forEach(function (bar) {
            const links = bar.querySelectorAll("a");
            [before, after].forEach(function (step, n) {
                if (step) {
                    links[n].href = chapterHref(ACTIVE_TITLE.id, step.number);
                    links[n].classList.remove("disabled");
                    links[n].removeAttribute("aria-disabled");
                } else {
                    links[n].removeAttribute("href");
                    links[n].classList.add("disabled");
                    links[n].setAttribute("aria-disabled", "true");
                }
            });
            bar.querySelector("span").textContent = chapterHead(chapter);
        });
        const menuPrev = document.getElementById("rp-prev");
        const menuNext = document.getElementById("rp-next");
        [[menuPrev, before], [menuNext, after]].forEach(function (pair) {
            if (pair[1]) {
                pair[0].href = chapterHref(ACTIVE_TITLE.id, pair[1].number);
                pair[0].classList.remove("disabled");
                pair[0].removeAttribute("aria-disabled");
            } else {
                pair[0].removeAttribute("href");
                pair[0].classList.add("disabled");
                pair[0].setAttribute("aria-disabled", "true");
            }
        });
        document.getElementById("rp-chapter").textContent = "Ch. " + chapter.number + " / " + allChapters.length;
    }

    function loadNextChapter() {
        const next = allChapters[loadedIndex + 1];
        if (!next) {
            return;
        }
        loadedIndex += 1;
        const block = document.createElement("div");
        block.className = "next-chapter";
        block.dataset.num = String(next.number);
        const heading = document.createElement("div");
        heading.className = "chapter-divider";
        heading.textContent = next.title;
        block.appendChild(heading);
        next.pages.forEach(function (src, index) {
            const image = document.createElement("img");
            image.className = "reader-img";
            image.src = src;
            image.alt = next.title + " page " + (index + 1);
            block.appendChild(image);
        });
        readerContent.appendChild(block);
        if (window.applyReaderWidth) {
            window.applyReaderWidth();
        }
        blocks.push({ chapter: next, el: block });
        showVisibleChapter();
    }

    /* The top bar, the address and your history follow the chapter that is on screen, not the last one loaded */
    const blocks = [{ chapter: ACTIVE_CHAPTER, el: readerContent.querySelector(".reader-img") || readerContent }];
    let shownChapter = ACTIVE_CHAPTER;
    function showVisibleChapter() {
        let current = blocks[0];
        const line = window.innerHeight * 0.4;
        blocks.forEach(function (entry) {
            if (entry.el.getBoundingClientRect().top <= line) { current = entry; }
        });
        if (current.chapter === shownChapter) { return; }
        shownChapter = current.chapter;
        showChapterEnd(shownChapter);
        const historyNext = loadData("mp_history", {});
        historyNext[ACTIVE_TITLE.id] = { ch: shownChapter.number, time: Date.now() };
        saveData("mp_history", historyNext);
        history.replaceState(null, "", chapterHref(ACTIVE_TITLE.id, shownChapter.number));
    }

    window.addEventListener("scroll", function () {
        if (getSettings().readerType !== "infinite") {
            return;
        }
        showVisibleChapter();
        const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
        if (left < 1500) {
            loadNextChapter();
        }
    }, { passive: true });
}

/* ---------- Connection test: open any page with ?sbtest=1 ---------- */
if (new URLSearchParams(window.location.search).get("sbtest") && window.sbGet) {
    window.sbGet("titles?select=id,name,approved").then(function (rows) {
        showToast("Connected. Titles on the server: " + rows.length + ". Using: " + (window.TITLES_SOURCE || "backup"));
    }, function (error) {
        showToast("Not connected: " + error.message);
    });
}

/* ---------- Creator tab: upload form (layout and checks only; sending comes with sign in) ---------- */
const creatorForm = document.getElementById("cr-form");
if (creatorForm) {
    const MIN_PAGES = 1; /* the 10-page minimum is switched off for now */
    const MAX_PAGES = 150;
    const MAX_CHAPTER_BYTES = 100 * 1024 * 1024; /* all pictures of one chapter together */
    function totalSize(files) { return Array.from(files).reduce(function (sum, f) { return sum + f.size; }, 0); }
    const MAX_PAGE_BYTES = 10 * 1024 * 1024; /* before we shrink it */
    const MAX_COVER_BYTES = 10 * 1024 * 1024;
    const OK_TYPES = ["image/webp", "image/jpeg", "image/png"];
    const chosen = new Set();
    const chosenFormats = new Set();
    const formatBox = document.getElementById("cr-formats");
    const chosenTags = new Set();
    const tagChipBox = document.getElementById("cr-tags");
    const tagSearchBox = document.getElementById("cr-tag-search");
    if (tagChipBox && tagSearchBox) {
        tagSearchBox.appendChild(tagBox("Search tags, e.g. magic", function (name) { return chosenTags.has(name); }, function (name) {
            if (chosenTags.size >= MAX_CREATOR_TAGS) { showToast("You can pick up to " + MAX_CREATOR_TAGS + " tags."); return; }
            chosenTags.add(name);
            drawTagChips(tagChipBox, chosenTags);
        }).el);
    }
    const genreBox = document.getElementById("cr-genres");
    const submit = document.getElementById("cr-submit");
    const problems = document.getElementById("cr-problems");
    const signInNote = document.getElementById("cr-signin-note");

    function makeChips(box, names, set) {
      names.forEach(function (name) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "rep-reason";
        chip.setAttribute("aria-pressed", "false");
        chip.textContent = name;
        chip.addEventListener("click", function () {
            if (set.has(name)) { set.delete(name); } else { set.add(name); }
            chip.classList.toggle("active", set.has(name));
            chip.setAttribute("aria-pressed", set.has(name) ? "true" : "false");
            check();
        });
        box.appendChild(chip);
      });
    }
    makeChips(genreBox, GENRE_OPTIONS, chosen);
    if (formatBox) { makeChips(formatBox, FORMAT_OPTIONS, chosenFormats); }

    function badFiles(list, limit) {
        return Array.from(list).filter(function (f) { return OK_TYPES.indexOf(f.type) === -1 || f.size > limit; });
    }

    function check() {
        const list = [];
        const val = function (id) { return document.getElementById(id).value.trim(); };
        const needsArtist = document.getElementById("cr-license").value !== "I made it and I own it";
        document.getElementById("cr-artist-box").hidden = !needsArtist;
        if (!val("cr-title")) { list.push("Add a title."); }
        if (needsArtist && !val("cr-artist")) { list.push("Write the creator's name."); }
        if (chosen.size === 0) { list.push("Pick at least one genre."); }
        if (val("cr-summary").length < 20) { list.push("Write a summary of at least 20 letters."); }
        const cover = document.getElementById("cr-cover").files;
        if (cover.length !== 1) { list.push("Add one cover image."); }
        else if (badFiles(cover, MAX_COVER_BYTES).length) { list.push("The cover must be WebP, JPG or PNG, up to 10 MB."); }
        const pages = document.getElementById("cr-pages").files;
        const zipFiles = document.getElementById("cr-zip").files;
        if (zipFiles.length) {
            if (pages.length) { list.push("Use pictures or a ZIP, not both."); }
            else if (!zipReady) { list.push("Reading the ZIP..."); }
            else if (!formPlan.length) { list.push("No pictures found in this ZIP."); }
        }
        const pageTotal = pieceTotal === null ? pages.length : pieceTotal;
        document.getElementById("cr-page-count").textContent = pages.length + (pages.length === 1 ? " file" : " files") + " added = " + pageTotal + (pageTotal === 1 ? " page" : " pages") + " (tall pictures are cut into pages)";
        if (zipFiles.length) { /* the ZIP brings the chapters */ }
        else if (pageTotal < MIN_PAGES) { list.push("Chapter 1 needs at least " + MIN_PAGES + " pages (you have " + pageTotal + ")."); }
        else if (pageTotal > MAX_PAGES) { list.push("A chapter can have at most " + MAX_PAGES + " pages."); }
        else if (badFiles(pages, MAX_PAGE_BYTES).length) { list.push("Every page must be WebP, JPG or PNG, up to 10 MB."); }
        else if (totalSize(pages) > MAX_CHAPTER_BYTES) { list.push("A chapter can be 100 MB in total. Yours is " + Math.round(totalSize(pages) / 1048576) + " MB."); }
        if (creatorLinks().some(function (l) { return !/^https:\/\/\S+\.\S+/i.test(l.url); })) { list.push("Creator links must start with https://"); }
        if (!document.getElementById("cr-rights").checked) { list.push("Confirm that you own this work or have permission."); }
        problems.textContent = "";
        if (uploadError) { list.unshift(uploadError); }
        list.forEach(function (text) {
            const line = document.createElement("li");
            line.textContent = text;
            problems.appendChild(line);
        });
        const signedIn = isSignedIn();
        signInNote.hidden = signedIn;
        submit.disabled = !(signedIn && list.length === 0);
    }

    let zipReady = false;
    let formPlan = [];
    let uploadError = "";
    document.getElementById("cr-zip").addEventListener("change", function () {
        const zf = this.files[0];
        zipReady = false;
        formPlan = [];
        const note = document.getElementById("cr-zip-note");
        note.textContent = "";
        document.getElementById("cr-zip-previews").textContent = "";
        check();
        if (!zf) { return; }
        readZipList(zf).then(function (entries) {
            formPlan = planZip(entries, []);
            zipReady = true;
            const prev = document.getElementById("cr-zip-previews");
            prev.textContent = "";
            formPlan.forEach(function (c) { prev.appendChild(smallBtn("Preview chapter " + c.number, function () { previewZipChapter(zf, c); })); });
            note.textContent = formPlan.length + " chapters found in the ZIP (" + formPlan.map(function (c) { return c.files.length; }).join(", ") + " pictures).";
            check();
        }).catch(function (e) { zipReady = true; note.textContent = e.message; check(); });
    });
    /* One upload box: pictures go to the pages list, a ZIP goes to the ZIP list */
    document.getElementById("cr-any").addEventListener("change", function () {
        const all = Array.from(this.files);
        const zips = all.filter(function (f) { return /\.zip$/i.test(f.name); });
        const pics = all.filter(function (f) { return !/\.zip$/i.test(f.name); });
        const pagesDt = new DataTransfer();
        const zipDt = new DataTransfer();
        if (zips.length && pics.length) {
            showToast("Pick pictures or one ZIP, not both.");
            this.value = "";
        } else {
            pics.forEach(function (f) { pagesDt.items.add(f); });
            if (zips[0]) { zipDt.items.add(zips[0]); }
            if (zips.length > 1) { showToast("Only the first ZIP is used."); }
        }
        document.getElementById("cr-pages").files = pagesDt.files;
        document.getElementById("cr-zip").files = zipDt.files;
        document.getElementById("cr-pages").dispatchEvent(new Event("change"));
        document.getElementById("cr-zip").dispatchEvent(new Event("change"));
    });
    let pieceTotal = null;
    document.getElementById("cr-pages").addEventListener("change", function () {
        pieceTotal = null;
        countPieces(this.files).then(function (n) { pieceTotal = n; check(); });
    });
    creatorForm.addEventListener("input", check);
    creatorForm.addEventListener("change", check);
    creatorForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (submit.disabled) { return; }
        const val = function (id) { return document.getElementById(id).value.trim(); };
        const session = currentSession();
        if (!session || !session.user) { return; }
        const uid = session.user.id;
        const who = getProfile().name || (session.user.email || "").split("@")[0] || "Reader";
        const needsArtist = val("cr-license") !== "I made it and I own it";
        const slug = (val("cr-title").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "series") + "-" + Math.random().toString(36).slice(2, 6);
        const cover = document.getElementById("cr-cover").files[0];
        const pages = sortedFiles(document.getElementById("cr-pages").files);
        const zipFile = document.getElementById("cr-zip").files[0];
        uploadError = "";
        submit.disabled = true;
        const progress = function (done, total) { submit.textContent = "Uploading " + done + " of " + total + "..."; };
        const total = (pieceTotal === null ? pages.length : pieceTotal) + 1;
        const titleRow = function (coverUrl) {
            return {
                id: slug, name: val("cr-title"), type: val("cr-type"), status: val("cr-status"),
                author: who, artist: needsArtist ? val("cr-artist") : who,
                released: String(new Date().getFullYear()), genres: Array.from(chosen), summary: val("cr-summary"),
                license: val("cr-license"), ai: "no", source: val("cr-source") || null, cover: coverUrl,
                approved: false, uploaded_by: uid
            };
        };
        const withFormats = function (row) {
            if (chosenFormats.size) { row.formats = Array.from(chosenFormats); }
            if (chosenTags.size) { row.tags = Array.from(chosenTags); }
            return row;
        };
        const withLinks = function (row) { const l = creatorLinks(); if (l.length) { row.links = l; } return row; };
        shrinkImage(cover, 700, 1024 * 1024).then(function (small) {
            return uploadToStorage(uid + "/" + slug + "/cover" + fileExt(small), small);
        }).then(function (coverUrl) {
            progress(1, total);
            if (zipFile) {
                return sbUser("POST", "titles", withLinks(withFormats(titleRow(coverUrl))), "return=minimal").catch(function (error) { return dropIfRefused([coverUrl], error); }).then(function () {
                    return uploadZipChapters(zipFile, uid, slug, formPlan, function (t) { submit.textContent = t; });
                }).catch(function (error) {
                    error.message = error.message + " The series was created. Open My uploads and pick the same ZIP again to continue. Finished chapters are skipped.";
                    throw error;
                });
            }
            return uploadPages(uid + "/" + slug + "/ch-1", pages, function (n) { progress(n + 1, total); }).then(function (urls) {
                return sbUser("POST", "titles", withLinks(withFormats({
                    id: slug, name: val("cr-title"), type: val("cr-type"), status: val("cr-status"),
                    author: who, artist: needsArtist ? val("cr-artist") : who,
                    released: String(new Date().getFullYear()), genres: Array.from(chosen), summary: val("cr-summary"),
                    license: val("cr-license"), ai: "no", source: val("cr-source") || null, cover: coverUrl,
                    approved: false, uploaded_by: uid
                })), "return=minimal").then(function () {
                    return sbUser("POST", "chapters", Object.assign({ title_id: slug, number: 1, title: chapterTitle(1, val("cr-chname"), val("cr-chlabel")), pages: urls }, publishAtOf(document.getElementById("cr-publish"))), "return=minimal");
                }).catch(function (error) {
                    /* No empty series: if the chapter did not save, remove the series too */
                    return sbUser("DELETE", "titles?id=eq." + slug).catch(function () {}).then(function () { return dropIfRefused(urls.concat([coverUrl]), error); });
                });
            }, function (error) {
                /* A page failed (its pages are already cleaned up): remove the cover too */
                return deleteStoredFiles([coverUrl]).then(function () { throw error; });
            });
        }).then(function () {
            showToast("Sent! We will check it before it goes live.");
            creatorForm.reset();
            zipReady = false;
            formPlan = [];
            pieceTotal = null;
            document.getElementById("cr-zip-note").textContent = "";
            showCreatorSection("mine");
            chosen.clear();
            chosenFormats.clear();
            chosenTags.clear();
            if (tagChipBox) { drawTagChips(tagChipBox, chosenTags); }
            document.querySelectorAll("#cr-genres .rep-reason, #cr-formats .rep-reason").forEach(function (chip) { chip.classList.remove("active"); chip.setAttribute("aria-pressed", "false"); });
            submit.textContent = "Submit for approval";
            check();
            loadMyUploads();
        }).catch(function (error) {
            submit.textContent = "Submit for approval";
            uploadError = "Upload failed: " + error.message;
            showToast("Upload failed. Read the red message under the button.");
            check();
        });
    });
    check();
}

/* Creator tab: switch between My uploads and New upload */
function showCreatorSection(name) {
    const mine = document.getElementById("cr-sec-mine");
    const fresh = document.getElementById("cr-sec-new");
    const chap = document.getElementById("cr-sec-chapter");
    if (!mine || !fresh) { return; }
    if (chap) { chap.hidden = name !== "chapter"; }
    mine.hidden = name !== "mine";
    fresh.hidden = name !== "new";
    document.querySelectorAll("#cr-switch .pf-switch-btn").forEach(function (b) {
        b.classList.toggle("active", b.dataset.cr === name);
    });
}
document.querySelectorAll("#cr-switch .pf-switch-btn").forEach(function (b) {
    b.addEventListener("click", function () { showCreatorSection(b.dataset.cr); });
});

/* ---------- Creator uploads: storage helpers and "My uploads" ---------- */
function fileExt(file) { return file.type === "image/webp" ? ".webp" : (file.type === "image/png" ? ".png" : ".jpg"); }
/* Save a canvas as WebP. Safari cannot do WebP, so it falls back to JPG (same quality number). */
function encodeCanvas(canvas, quality, done) {
    canvas.toBlob(function (blob) {
        if (blob && blob.type === "image/webp") { done(blob); return; }
        canvas.toBlob(done, "image/jpeg", quality);
    }, "image/webp", quality);
}
function isShrunk(blob) { return blob && (blob.type === "image/webp" || blob.type === "image/jpeg"); }
function shrunkName(base, blob) { return base + (blob.type === "image/webp" ? ".webp" : ".jpg"); }
/* Shrink a picture in the browser before uploading: at most maxWidth wide, saved as WebP, under maxBytes. */
function shrinkImage(file, maxWidth, maxBytes) {
    return new Promise(function (resolve, reject) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function () {
            URL.revokeObjectURL(url);
            const scale = Math.min(1, maxWidth / img.naturalWidth);
            const w = Math.max(1, Math.round(img.naturalWidth * scale));
            const h = Math.max(1, Math.round(img.naturalHeight * scale));
            if (h > 16000) { /* too tall for the browser to redraw safely */
                if (file.size <= maxBytes) { resolve(file); } else { reject(new Error(file.name + " is too tall and too big. Cut it into smaller pages.")); }
                return;
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const qualities = [0.82, 0.7, 0.58, 0.46];
            function attempt(i) {
                encodeCanvas(canvas, qualities[i], function (blob) {
                    if (isShrunk(blob) && (blob.size <= maxBytes || i === qualities.length - 1)) {
                        if (blob.size > maxBytes) { reject(new Error(file.name + " is still too big after shrinking.")); return; }
                        if (file.type === "image/webp" && file.size <= blob.size && file.size <= maxBytes) { resolve(file); return; }
                        resolve(new File([blob], shrunkName(file.name.replace(/\.[^.]+$/, ""), blob), { type: blob.type }));
                    } else if (!isShrunk(blob)) {
                        if (file.size <= maxBytes) { resolve(file); } else { reject(new Error("This browser cannot shrink " + file.name + ".")); }
                    } else {
                        attempt(i + 1);
                    }
                });
            }
            attempt(0);
        };
        img.onerror = function () {
            URL.revokeObjectURL(url);
            if (file.size <= maxBytes) { resolve(file); } else { reject(new Error("Could not read " + file.name + ".")); }
        };
        img.src = url;
    });
}
/* Long pictures (like a whole comic in one tall strip) are cut into pages automatically */
const SLICE_HEIGHT = 1500;
const PAGE_WIDTH = 1000;
function imageSize(file) {
    return new Promise(function (resolve) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
        img.onerror = function () { URL.revokeObjectURL(url); resolve({ w: 1, h: 1 }); };
        img.src = url;
    });
}
function piecesFor(size) {
    const scale = Math.min(1, PAGE_WIDTH / size.w);
    const scaledHeight = Math.round(size.h * scale);
    return scaledHeight > SLICE_HEIGHT * 1.25 ? Math.ceil(scaledHeight / SLICE_HEIGHT) : 1;
}
function countPieces(files) {
    return Promise.all(Array.from(files).map(imageSize)).then(function (sizes) {
        return sizes.reduce(function (sum, size) { return sum + piecesFor(size); }, 0);
    });
}
/* Shrink one picture to WebP. A tall one comes back as several pieces, cut at fixed heights. */
function shrinkToPieces(file, maxBytes) {
    return imageSize(file).then(function (size) {
        const count = piecesFor(size);
        if (count === 1) { return shrinkImage(file, PAGE_WIDTH, maxBytes).then(function (small) { return [small]; }); }
        return new Promise(function (resolve, reject) {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("Could not read " + file.name + ".")); };
            img.onload = function () {
                URL.revokeObjectURL(url);
                const scale = Math.min(1, PAGE_WIDTH / img.naturalWidth);
                const width = Math.round(img.naturalWidth * scale);
                const total = Math.round(img.naturalHeight * scale);
                const base = file.name.replace(/\.[^.]+$/, "");
                const out = [];
                function piece(i) {
                    if (i === count) { resolve(out); return; }
                    const top = i * SLICE_HEIGHT;
                    const height = Math.min(SLICE_HEIGHT, total - top);
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const sctx = canvas.getContext("2d");
                    sctx.fillStyle = "#fff";
                    sctx.fillRect(0, 0, width, height);
                    sctx.drawImage(img, 0, top / scale, img.naturalWidth, height / scale, 0, 0, width, height);
                    const qualities = [0.82, 0.7, 0.58, 0.46];
                    (function attempt(q) {
                        encodeCanvas(canvas, qualities[q], function (blob) {
                            if (!isShrunk(blob)) { reject(new Error("This browser cannot shrink " + file.name + ".")); return; }
                            if (blob.size > maxBytes && q < qualities.length - 1) { attempt(q + 1); return; }
                            if (blob.size > maxBytes) { reject(new Error(file.name + " is too big even after shrinking.")); return; }
                            out.push(new File([blob], shrunkName(base + "-" + String(i + 1).padStart(2, "0"), blob), { type: blob.type }));
                            piece(i + 1);
                        });
                    })(0);
                }
                piece(0);
            };
            img.src = url;
        });
    });
}
/* The title readers see. A label like "Prologue" or "1.1" replaces "Chapter N". */
function chapterTitle(number, name, label) {
    const clean = (name || "").trim().slice(0, 80);
    let head = (label || "").trim().slice(0, 30);
    if (/^[\d.]+$/.test(head)) { head = "Chapter " + head; }
    if (!head) { head = "Chapter " + number; }
    return clean ? head + ": " + clean : head;
}
/* The short heading for a chapter, like "Prologue" or "Chapter 1.1" */
function chapterHead(ch) {
    const text = String((ch && ch.title) || "");
    const at = text.indexOf(":");
    const head = (at === -1 ? text : text.slice(0, at)).trim();
    return head || "Chapter " + (ch ? ch.number : "");
}
/* Split a saved title back into its label and its name */
function splitTitle(title) {
    const text = String(title || "");
    const at = text.indexOf(":");
    const head = (at === -1 ? text : text.slice(0, at)).trim();
    const name = at === -1 ? "" : text.slice(at + 1).trim();
    const plain = head.match(/^Chapter ([\d.]+)$/);
    return { label: plain ? plain[1] : head, name: name };
}
/* The next label to suggest: one more than the biggest chapter number already used */
function suggestLabel(chapters) {
    let top = 0;
    (chapters || []).forEach(function (c) {
        const m = String(c.title || "").match(/^Chapter (\d+)/);
        const n = m ? Number(m[1]) : 0;
        if (n > top) { top = n; }
    });
    return String(top + 1);
}
/* Preview: show the chosen pictures like the reader does, before anything is sent */
/* Scheduled publishing: a date box value becomes an ISO time, or nothing */
function publishAtOf(input) {
    if (!input || !input.value) { return {}; }
    const when = new Date(input.value);
    return isNaN(when.getTime()) ? {} : { publish_at: when.toISOString() };
}
function niceDate(iso) {
    return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function dateBox() {
    const box = makeEl("input", "pf-input");
    box.type = "datetime-local";
    return box;
}

function previewBtn(picker) {
    const button = makeEl("button", "page-btn", "Preview pages");
    button.type = "button";
    button.addEventListener("click", function () { previewPages(picker.files); });
    return button;
}
function showPreview(urls, title, cleanup) {
    const box = makeEl("div", "preview-box");
    const bar = makeEl("div", "preview-bar");
    bar.appendChild(makeEl("span", "", title));
    const close = makeEl("button", "page-btn", "Close");
    close.type = "button";
    bar.appendChild(close);
    const strip = makeEl("div", "preview-strip");
    urls.forEach(function (url, i) {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "Page " + (i + 1);
        img.className = "reader-img";
        strip.appendChild(img);
    });
    box.appendChild(bar);
    box.appendChild(strip);
    document.body.appendChild(box);
    document.body.classList.add("preview-open");
    close.addEventListener("click", function () {
        if (cleanup) { cleanup(); }
        box.remove();
        document.body.classList.remove("preview-open");
    });
}
function previewPages(files) {
    const list = sortedFiles(files).filter(function (f) { return ["image/webp", "image/jpeg", "image/png"].indexOf(f.type) >= 0; });
    if (!list.length) { showToast("Add some pages first."); return; }
    const urls = list.map(function (f) { return URL.createObjectURL(f); });
    showPreview(urls, "Preview: " + list.length + " files, nothing is sent", function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); });
}
/* Preview one chapter of a ZIP: open its pictures here in the browser, nothing is uploaded */
function previewZipChapter(zf, chapter) {
    showToast("Opening the chapter...");
    Promise.all(chapter.files.map(function (e) {
        return readZipEntry(zf, e).then(function (blob) {
            const ext = e.name.split(".").pop().toLowerCase();
            return new File([blob], e.name.split("/").pop(), { type: ZIP_TYPES[ext] });
        });
    })).then(previewPages).catch(function (e) { showToast(e.message); });
}
function timeZoneNote() {
    let zone = "your device time";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || zone; } catch (e) {}
    const off = -new Date().getTimezoneOffset();
    const sign = off < 0 ? "-" : "+";
    const abs = Math.abs(off);
    return "Time zone: " + zone + " (UTC" + sign + Math.floor(abs / 60) + (abs % 60 ? ":" + String(abs % 60).padStart(2, "0") : "") + "). The chapter goes live at that time.";
}

function sortedFiles(list) {
    return Array.from(list).sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
}
function uploadToStorage(path, file) {
    const session = currentSession();
    if (!session) { return Promise.reject(new Error("Not signed in")); }
    return fetch(window.SUPABASE.url + "/storage/v1/object/comics/" + path, {
        method: "POST",
        headers: { apikey: window.SUPABASE.key, Authorization: "Bearer " + session.access_token, "Content-Type": file.type, "x-upsert": "false" },
        body: file
    }).then(function (response) {
        if (!response.ok) { return response.text().then(function (t) { throw new Error("Storage answered " + response.status + " " + t.slice(0, 120)); }); }
        return window.SUPABASE.url + "/storage/v1/object/public/comics/" + path;
    });
}
/* Upload pages one by one, in order (tall pictures are cut into pieces first). Returns the list of public addresses. */
function uploadPages(folder, files, onEach) {
    /* Every try gets its own folder, so trying again never hits files left by a failed try */
    folder += "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const urls = [];
    const tried = [];
    let chain = Promise.resolve();
    files.forEach(function (file) {
        chain = chain.then(function () {
            return shrinkToPieces(file, 2 * 1024 * 1024).then(function (pieces) {
                let inner = Promise.resolve();
                pieces.forEach(function (piece) {
                    inner = inner.then(function () {
                        const name = String(urls.length + 1).padStart(3, "0") + fileExt(piece);
                        tried.push(window.SUPABASE.url + "/storage/v1/object/public/comics/" + folder + "/" + name);
                        return uploadToStorage(folder + "/" + name, piece).then(function (url) { urls.push(url); onEach(urls.length); });
                    });
                });
                return inner;
            });
        });
    });
    return chain.then(function () { return urls; }, function (error) {
        return deleteStoredFiles(tried).then(function () { throw error; });
    });
}
/* After a failed save: delete the files only if the server clearly refused it. If the connection dropped, the save may have worked. */
function dropIfRefused(urls, error) {
    if (!/^Server answered 4/.test(error.message)) { return Promise.reject(error); }
    return deleteStoredFiles(urls).then(function () { throw error; });
}

/* Delete files from storage. Takes the public addresses we saved. */
/* Ask twice before anything is deleted for good */
function confirmTwice(name) {
    return window.confirm("Delete \"" + name + "\" and all its chapters? This cannot be undone.")
        && window.confirm("Last check: really delete \"" + name + "\" for good? There is no way to get it back.");
}

function deleteStoredFiles(urls) {
    const marker = "/object/public/comics/";
    const paths = urls.filter(function (u) { return typeof u === "string" && u.indexOf(marker) >= 0; }).map(function (u) { return decodeURIComponent(u.split(marker)[1]); });
    const session = currentSession();
    if (!paths.length || !session) { return Promise.resolve(); }
    return fetch(window.SUPABASE.url + "/storage/v1/object/comics", {
        method: "DELETE",
        headers: { apikey: window.SUPABASE.key, Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: paths })
    }).then(function () {}).catch(function () {});
}

function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) { el.className = className; }
    if (text !== undefined) { el.textContent = text; }
    return el;
}
function smallBtn(label, onClick) {
    const b = makeEl("button", "rv-act", label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
}

/* ---------- Bulk upload from a ZIP (read in the browser, one chapter at a time) ---------- */
function readZipList(file) {
    const tailSize = Math.min(file.size, 70000);
    return file.slice(file.size - tailSize).arrayBuffer().then(function (buf) {
        const v = new DataView(buf);
        let end = -1;
        for (let i = buf.byteLength - 22; i >= 0; i--) { if (v.getUint32(i, true) === 0x06054b50) { end = i; break; } }
        if (end < 0) { throw new Error("This is not a ZIP file."); }
        const count = v.getUint16(end + 10, true);
        const size = v.getUint32(end + 12, true);
        const offset = v.getUint32(end + 16, true);
        if (count === 0xffff || offset === 0xffffffff) { throw new Error("This ZIP is too big or has too many files. Split it in two."); }
        return file.slice(offset, offset + size).arrayBuffer().then(function (cd) {
            const d = new DataView(cd);
            const out = [];
            let p = 0;
            while (p + 46 <= cd.byteLength && d.getUint32(p, true) === 0x02014b50) {
                const flags = d.getUint16(p + 8, true);
                const nameLen = d.getUint16(p + 28, true);
                const extraLen = d.getUint16(p + 30, true);
                const commentLen = d.getUint16(p + 32, true);
                out.push({
                    name: new TextDecoder().decode(new Uint8Array(cd, p + 46, nameLen)),
                    method: d.getUint16(p + 10, true),
                    packed: d.getUint32(p + 20, true),
                    encrypted: (flags & 1) === 1,
                    offset: d.getUint32(p + 42, true)
                });
                p += 46 + nameLen + extraLen + commentLen;
            }
            return out;
        });
    });
}
function readZipEntry(file, entry) {
    if (entry.encrypted) { return Promise.reject(new Error("The ZIP has a password. Make one without a password.")); }
    return file.slice(entry.offset, entry.offset + 30).arrayBuffer().then(function (head) {
        const h = new DataView(head);
        const start = entry.offset + 30 + h.getUint16(26, true) + h.getUint16(28, true);
        const data = file.slice(start, start + entry.packed);
        if (entry.method === 0) { return data; }
        if (entry.method !== 8 || typeof DecompressionStream === "undefined") { throw new Error("This browser cannot open that ZIP. Try Chrome."); }
        return new Response(data.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
    });
}
const ZIP_TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
/* Group the pictures by folder. Each folder is one chapter. */
function planZip(entries, existing) {
    const groups = {};
    const order = [];
    entries.forEach(function (e) {
        const parts = e.name.split("/");
        const base = parts[parts.length - 1];
        const ext = (base.split(".").pop() || "").toLowerCase();
        if (!base || base.charAt(0) === "." || e.name.indexOf("__MACOSX") === 0 || !ZIP_TYPES[ext]) { return; }
        const folder = parts.length > 1 ? parts[parts.length - 2] : "";
        if (!groups[folder]) { groups[folder] = []; order.push(folder); }
        groups[folder].push(e);
    });
    const used = existing.slice();
    const plan = order.sort(function (a, b) { return a.localeCompare(b, undefined, { numeric: true }); }).map(function (folder) {
        const m = folder.match(/^\s*(?:chapter|episode|ep|ch|c)?[\s._-]*(\d+)[\s._:)-]*(.*)$/i);
        return { folder: folder, number: m ? Number(m[1]) : 0, name: m ? m[2].replace(/[_]+/g, " ").trim() : folder.replace(/[_]+/g, " ").trim(), files: groups[folder].sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); }) };
    });
    /* A folder with more than 60 pictures is split into parts of about 100 pages (a chapter can have 150 pages at most) */
    const split = [];
    plan.forEach(function (c) {
        if (c.files.length <= 150) { split.push(c); return; }
        const parts = Math.ceil(c.files.length / 100);
        const size = Math.ceil(c.files.length / parts);
        const label = c.name || c.folder || "Chapter";
        for (let k = 0; k < parts; k++) {
            split.push({ folder: c.folder, number: 0, name: label + " part " + (k + 1), files: c.files.slice(k * size, (k + 1) * size) });
        }
    });
    plan.length = 0;
    split.forEach(function (c) { plan.push(c); });
    const seen = {};
    plan.forEach(function (c) {
        if (c.number && !seen[c.number]) { seen[c.number] = true; } else { c.number = 0; }
    });
    let next = Math.max.apply(null, used.concat([0]).concat(plan.map(function (c) { return c.number; }))) + 1;
    plan.forEach(function (c) {
        if (!c.number) { c.number = next; next++; }
        c.skip = used.indexOf(c.number) >= 0;
    });
    return plan.sort(function (a, b) { return a.number - b.number; });
}

/* Uploads the planned chapters of a ZIP one after another. Resolves with how many were done. */
function uploadZipChapters(zf, uid, titleId, todo, setMsg) {
    let done = 0;
    let chain = Promise.resolve();
    todo.forEach(function (c) {
        chain = chain.then(function () {
            const label = "Chapter " + c.number + " (" + (done + 1) + " of " + todo.length + ")";
            setMsg(label + ": opening...");
            return Promise.all(c.files.map(function (e) {
                return readZipEntry(zf, e).then(function (blob) {
                    const ext = e.name.split(".").pop().toLowerCase();
                    return new File([blob], e.name.split("/").pop(), { type: ZIP_TYPES[ext] });
                });
            })).then(function (files) {
                return countPieces(files).then(function (n) {
                    if (n > 150) { throw new Error("Chapter " + c.number + " has " + n + " pages. At most 150."); }
                    return uploadPages(uid + "/" + titleId + "/ch-" + c.number, files, function (k) { setMsg(label + ": page " + k + "..."); });
                });
            }).then(function (urls) {
                return sbUser("POST", "chapters", { title_id: titleId, number: c.number, title: chapterTitle(c.number, c.name), pages: urls }, "return=minimal").catch(function (error) { return dropIfRefused(urls, error); });
            }).then(function () { done++; });
        });
    });
    return chain.then(function () { return done; }, function (error) { error.done = done; throw error; });
}

/* Reader tags on the details page. A level 2+ reader votes for a tag from the list; the first vote creates the tag. */
function readerTags(item) {
    const box = document.querySelector('[data-f="rtags"]');
    const addBox = document.querySelector('[data-f="rtag-add"]');
    const head = document.querySelector('[data-f="rtags-head"]');
    if (!box || !addBox || !window.sbGet) { return; }
    const session = currentSession();
    const uid = isSignedIn() && session && session.user ? session.user.id : null;
    const level = uid ? levelNow(currentXp(getStats())) : 0;
    const limit = tagVotesFor(level);
    const isOwner = !!uid && item.uploaded_by === uid;
    const where = "title_id=eq." + encodeURIComponent(item.id);
    let counts = {};
    const mine = new Set();

    function friendly(error) {
        const m = /"message":"([^"]*)"/.exec(error.message || "");
        return m ? m[1] : "Could not save the tag. Try again.";
    }
    function draw() {
        box.textContent = "";
        addBox.textContent = "";
        const names = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
        if (!names.length) { box.appendChild(makeEl("span", "note", "No reader tags yet")); }
        names.forEach(function (name) {
            const label = name + " \u00b7 " + counts[name];
            if (limit > 0 && !isOwner) {
                const chip = makeEl("button", "rtag" + (mine.has(name) ? " mine" : ""), label);
                chip.type = "button";
                chip.setAttribute("aria-pressed", mine.has(name) ? "true" : "false");
                chip.setAttribute("aria-label", (mine.has(name) ? "Take back your vote for " : "Vote for ") + name);
                chip.addEventListener("click", function () { toggle(name); });
                box.appendChild(chip);
            } else {
                box.appendChild(makeEl("span", "", label));
            }
        });
        if (!uid) {
            addBox.appendChild(makeEl("p", "note", "Sign in and reach level 2 to add tags."));
        } else if (isOwner) {
            addBox.appendChild(makeEl("p", "note", "You cannot vote on your own series. Use creator tags."));
        } else if (limit === 0) {
            addBox.appendChild(makeEl("p", "note", "Reach level 2 to add tags. You are level " + level + "."));
        } else {
            addBox.appendChild(makeEl("p", "note", "Tag votes left: " + (limit - mine.size) + " of " + limit + ". Tap a tag to vote or take your vote back."));
            addBox.appendChild(tagBox("Search tags to add, e.g. magic", function (name) { return mine.has(name); }, function (name) { toggle(name); }).el);
        }
    }
    function toggle(name) {
        if (mine.has(name)) {
            sbUser("DELETE", "tag_votes?" + where + "&user_id=eq." + uid + "&tag=eq." + encodeURIComponent(name), null, "return=minimal").then(function () {
                mine.delete(name);
                counts[name] = (counts[name] || 1) - 1;
                if (counts[name] <= 0) { delete counts[name]; }
                draw();
            }).catch(function (error) { showToast(friendly(error)); });
            return;
        }
        if (mine.size >= limit) { showToast("You used all " + limit + " tag votes on this series."); return; }
        sbUser("POST", "tag_votes", { title_id: item.id, user_id: uid, tag: name }, "return=minimal").then(function () {
            mine.add(name);
            counts[name] = (counts[name] || 0) + 1;
            draw();
        }).catch(function (error) { showToast(friendly(error)); });
    }
    Promise.all([
        window.sbGet("tag_counts?" + where + "&select=tag,votes"),
        uid ? sbUser("GET", "tag_votes?" + where + "&user_id=eq." + uid + "&select=tag") : Promise.resolve([])
    ]).then(function (result) {
        (result[0] || []).forEach(function (row) { counts[row.tag] = row.votes; });
        (result[1] || []).forEach(function (row) { mine.add(row.tag); });
        draw();
    }).catch(function () {
        /* No reader tags can be loaded: hide the section instead of showing a broken one */
        if (head) { head.hidden = true; }
        box.hidden = true;
        addBox.hidden = true;
    });
}

/* Shows one list of an item (its genres, or its formats) as small tags with an Edit card (tick boxes). Saves to the series. */
function tagEditor(t, field, list, noun) {
    const wrap = makeEl("div", "");
    const picked = new Set(t[field] || []);
    const shown = makeEl("div", "adm-shown");
    function showTags() {
        shown.textContent = "";
        if (!(t[field] || []).length) { shown.appendChild(makeEl("span", "note", "No " + noun + "s yet")); }
        (t[field] || []).forEach(function (name) { shown.appendChild(makeEl("span", "adm-tag", name)); });
    }
    showTags();
    const panel = makeEl("div", "adm-gbox");
    panel.hidden = true;
    const grid = makeEl("div", "adm-ggrid");
    list.forEach(function (name) {
        const chip = makeEl("button", "adm-gchip", "");
        chip.type = "button";
        chip.appendChild(makeEl("span", "adm-gtick", ""));
        chip.appendChild(makeEl("span", "", name));
        chip.setAttribute("aria-pressed", picked.has(name) ? "true" : "false");
        chip.addEventListener("click", function () {
            if (picked.has(name)) { picked.delete(name); } else { picked.add(name); }
            chip.setAttribute("aria-pressed", picked.has(name) ? "true" : "false");
        });
        grid.appendChild(chip);
    });
    const bar = makeEl("div", "rv-actions");
    bar.appendChild(smallBtn("Save " + noun + "s", function () {
        const body = {};
        body[field] = Array.from(picked);
        sbUser("PATCH", "titles?id=eq." + t.id, body, "return=minimal").then(function () {
            t[field] = Array.from(picked);
            showTags();
            panel.hidden = true;
            showToast(noun.charAt(0).toUpperCase() + noun.slice(1) + "s saved.");
        }).catch(function (e) { showToast(e.message); });
    }));
    bar.appendChild(smallBtn("Cancel", function () { panel.hidden = true; }));
    panel.appendChild(grid);
    panel.appendChild(bar);
    wrap.appendChild(shown);
    wrap.appendChild(smallBtn("Edit " + noun + "s", function () { panel.hidden = !panel.hidden; }));
    wrap.appendChild(panel);
    return wrap;
}

/* The creator tags of one series: small tags with an Edit tags card (search box). Up to 8. */
function creatorTagEditor(t) {
    const wrap = makeEl("div", "");
    const picked = new Set(t.tags || []);
    const shown = makeEl("div", "adm-shown");
    function showTags() {
        shown.textContent = "";
        if (!(t.tags || []).length) { shown.appendChild(makeEl("span", "note", "No tags yet")); }
        (t.tags || []).forEach(function (name) { shown.appendChild(makeEl("span", "adm-tag", name)); });
    }
    showTags();
    const panel = makeEl("div", "adm-gbox");
    panel.hidden = true;
    const chips = makeEl("div", "rep-reasons");
    drawTagChips(chips, picked);
    panel.appendChild(tagBox("Search tags, e.g. magic", function (name) { return picked.has(name); }, function (name) {
        if (picked.size >= MAX_CREATOR_TAGS) { showToast("Up to " + MAX_CREATOR_TAGS + " tags."); return; }
        picked.add(name);
        drawTagChips(chips, picked);
    }).el);
    panel.appendChild(chips);
    const bar = makeEl("div", "rv-actions");
    bar.appendChild(smallBtn("Save tags", function () {
        sbUser("PATCH", "titles?id=eq." + t.id, { tags: Array.from(picked) }, "return=minimal").then(function () {
            t.tags = Array.from(picked);
            showTags();
            panel.hidden = true;
            showToast("Tags saved.");
        }).catch(function (e) { showToast(e.message); });
    }));
    bar.appendChild(smallBtn("Cancel", function () { panel.hidden = true; picked.clear(); (t.tags || []).forEach(function (n) { picked.add(n); }); drawTagChips(chips, picked); }));
    panel.appendChild(bar);
    wrap.appendChild(shown);
    wrap.appendChild(smallBtn("Edit tags", function () { panel.hidden = !panel.hidden; }));
    wrap.appendChild(panel);
    return wrap;
}

/* Admin only: the tags readers voted on, with a cross that removes a tag from the series for everyone */
function readerTagsAdmin(t) {
    const wrap = makeEl("div", "");
    const list = makeEl("div", "adm-shown");
    list.hidden = true;
    function load() {
        list.textContent = "";
        sbUser("GET", "tag_counts?title_id=eq." + encodeURIComponent(t.id) + "&select=tag,votes&order=votes.desc").then(function (rows) {
            if (!rows || !rows.length) { list.appendChild(makeEl("span", "note", "No reader tags yet")); }
            (rows || []).forEach(function (row) {
                const chip = makeEl("button", "adm-tag", row.tag + " \u00b7 " + row.votes + " \u2715");
                chip.type = "button";
                chip.setAttribute("aria-label", "Remove reader tag " + row.tag);
                chip.addEventListener("click", function () {
                    sbUser("DELETE", "tag_votes?title_id=eq." + encodeURIComponent(t.id) + "&tag=eq." + encodeURIComponent(row.tag), null, "return=minimal").then(function () {
                        showToast("Removed " + row.tag + ".");
                        load();
                    }).catch(function (e) { showToast(e.message); });
                });
                list.appendChild(chip);
            });
        }).catch(function (e) { list.appendChild(makeEl("span", "note", e.message)); });
    }
    wrap.appendChild(smallBtn("Reader tags", function () { list.hidden = !list.hidden; if (!list.hidden) { load(); } }));
    wrap.appendChild(list);
    return wrap;
}

/* Admin only: change the day a series was added (shown as Released) and the day it was last updated */
function dateEditor(t) {
    const wrap = makeEl("div", "");
    const shown = makeEl("div", "adm-shown");
    function showDates() {
        shown.textContent = "";
        shown.appendChild(makeEl("span", "adm-tag", "Released: " + (releasedText(t) || "none")));
        shown.appendChild(makeEl("span", "adm-tag", "Updated: " + (updatedText(t) || "none")));
    }
    showDates();
    const panel = makeEl("div", "adm-gbox");
    panel.hidden = true;
    function dayField(label, value) {
        const row = makeEl("label", "pf-label", label);
        const input = document.createElement("input");
        input.type = "date";
        input.className = "pf-input";
        input.value = String(value || "").slice(0, 10);
        row.appendChild(input);
        return { row: row, input: input };
    }
    const added = dayField("Released (day it was added)", t.added);
    const updated = dayField("Last updated", t.updated || t.added);
    panel.appendChild(added.row);
    panel.appendChild(updated.row);
    panel.appendChild(makeEl("p", "note", "Updated shows as Today, 3 days ago, 2 weeks ago and so on. A Completed series always shows Completed."));
    const bar = makeEl("div", "rv-actions");
    bar.appendChild(smallBtn("Save dates", function () {
        const a = added.input.value;
        const u = updated.input.value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(a) || !/^\d{4}-\d{2}-\d{2}$/.test(u)) { showToast("Pick both dates."); return; }
        if (u < a) { showToast("Updated cannot be before Released."); return; }
        const body = { added: a, updated: u };
        /* Old series store only a year as Released: keep that year in step with the new day */
        if (/^\d{4}$/.test(String(t.released || "")) && t.released !== a.slice(0, 4)) { body.released = a.slice(0, 4); }
        sbUser("PATCH", "titles?id=eq." + t.id, body, "return=minimal").then(function () {
            t.added = a;
            t.updated = u;
            if (body.released) { t.released = body.released; }
            showDates();
            panel.hidden = true;
            showToast("Dates saved.");
        }).catch(function (e) { showToast(e.message); });
    }));
    bar.appendChild(smallBtn("Cancel", function () { panel.hidden = true; added.input.value = String(t.added || "").slice(0, 10); updated.input.value = String(t.updated || t.added || "").slice(0, 10); }));
    panel.appendChild(bar);
    wrap.appendChild(shown);
    wrap.appendChild(smallBtn("Edit dates", function () { panel.hidden = !panel.hidden; }));
    wrap.appendChild(panel);
    return wrap;
}

/* The genre card, the format card and the tag card of one series (My uploads and Admin) */
function genreEditor(t, isAdminCard) {
    const both = makeEl("div", "");
    both.appendChild(tagEditor(t, "genres", GENRE_OPTIONS, "genre"));
    both.appendChild(tagEditor(t, "formats", FORMAT_OPTIONS, "format"));
    both.appendChild(creatorTagEditor(t));
    if (isAdminCard) {
        both.appendChild(readerTagsAdmin(t));
        both.appendChild(dateEditor(t));
    }
    return both;
}

let myFilter = "All";
function loadMyUploads() {
    const box = document.getElementById("cr-mine");
    const session = currentSession();
    if (!box || !isSignedIn() || !session || !session.user) { return; }
    Promise.all([
        sbUser("GET", "titles?uploaded_by=eq." + session.user.id + "&select=id,name,status,genres,formats,tags,approved,views,cover,chapters(id,number,title,pages,approved,publish_at)&order=added.desc"),
        sbUser("GET", "chapter_changes?select=chapter_id,pages").catch(function () { return []; })
    ]).then(function (both) {
        const rows = both[0];
        const changes = {};
        (both[1] || []).forEach(function (c) { changes[c.chapter_id] = c; });
        if (!rows || !rows.length) { return; }
        box.textContent = "";
        const addBoxes = [];
        /* Filter chips: All, Ongoing, Hiatus, Completed */
        const myCards = [];
        const filterRow = makeEl("div", "chip-row cr-filter");
        const filterButtons = {};
        const applyMyFilter = function () {
            const counts = { All: myCards.length, Ongoing: 0, Hiatus: 0, Completed: 0 };
            myCards.forEach(function (c) { counts[c.card.dataset.status] = (counts[c.card.dataset.status] || 0) + 1; });
            Object.keys(filterButtons).forEach(function (name) {
                filterButtons[name].textContent = name + " (" + (counts[name] || 0) + ")";
                filterButtons[name].classList.toggle("active", name === myFilter);
            });
            myCards.forEach(function (c) { c.card.hidden = myFilter !== "All" && c.card.dataset.status !== myFilter; });
        };
        ["All", "Ongoing", "Hiatus", "Completed"].forEach(function (name) {
            const b = makeEl("button", "chip", name);
            b.type = "button";
            b.addEventListener("click", function () { myFilter = name; applyMyFilter(); });
            filterButtons[name] = b;
            filterRow.appendChild(b);
        });
        box.appendChild(filterRow);
        rows.forEach(function (row) {
            const card = makeEl("div", "pf-box");
            card.dataset.status = row.status || "Ongoing";
            myCards.push({ card: card });
            const head = makeEl("div", "cr-card-head");
            if (row.cover) {
                const thumb = document.createElement("img");
                thumb.src = row.cover;
                thumb.alt = "";
                thumb.className = "cr-thumb";
                thumb.loading = "lazy";
                head.appendChild(thumb);
            }
            const info = makeEl("div", "cr-card-info");
            const title = makeEl("p");
            title.appendChild(makeEl("b", "", row.name));
            info.appendChild(title);
            info.appendChild(makeEl("p", "note", (row.approved ? "Live" : "Waiting for approval") + " · " + row.chapters.length + (row.chapters.length === 1 ? " chapter" : " chapters") + " · " + (row.views || 0) + " views"));
            head.appendChild(info);
            card.appendChild(head);

            /* chapters: rename, renumber, delete */
            const statusRow = makeEl("p", "note", "Status: ");
            const statusBox = makeEl("select", "pf-input");
            ["Ongoing", "Completed", "Hiatus"].forEach(function (name) {
                const opt = makeEl("option", "", name);
                opt.value = name;
                statusBox.appendChild(opt);
            });
            statusBox.value = row.status || "Ongoing";
            statusBox.addEventListener("change", function () {
                sbUser("PATCH", "titles?id=eq." + row.id, { status: statusBox.value }, "return=minimal")
                    .then(function () { card.dataset.status = statusBox.value; applyMyFilter(); showToast("Status saved."); })
                    .catch(function (e) { showToast(e.message); });
            });
            statusRow.appendChild(statusBox);
            card.appendChild(statusRow);
            card.appendChild(genreEditor(row));
            const chList = makeEl("div", "cr-chlist");
            const chToggle = smallBtn("Show chapters (" + row.chapters.length + ")", function () {
                chList.hidden = !chList.hidden;
                chToggle.textContent = (chList.hidden ? "Show" : "Hide") + " chapters (" + row.chapters.length + ")";
            });
            chToggle.classList.add("cr-toggle");
            chList.hidden = row.chapters.length > 1;
            chToggle.textContent = (chList.hidden ? "Show" : "Hide") + " chapters (" + row.chapters.length + ")";
            card.appendChild(chToggle);
            card.appendChild(chList);
            row.chapters.slice().sort(function (a, b) { return a.number - b.number; }).forEach(function (ch) {
                const line = makeEl("div", "rv-actions");
                const waiting = changes[ch.id];
                const isLater = ch.publish_at && new Date(ch.publish_at) > new Date();
                line.appendChild(makeEl("span", "", ch.title + (ch.approved ? "" : " (waiting)") + (waiting ? " (change waiting)" : "") + (isLater ? " (goes live " + niceDate(ch.publish_at) + ")" : "")));
                const panel = makeEl("div", "adm-gbox");
                panel.hidden = true;
                line.appendChild(smallBtn("Edit", function () { panel.hidden = !panel.hidden; }));

                panel.appendChild(smallBtn("Preview this chapter", function () {
                    if (!(ch.pages || []).length) { showToast("This chapter has no pages."); return; }
                    showPreview(ch.pages, ch.title + " · " + ch.pages.length + " pages", null);
                }));
                panel.appendChild(makeEl("p", "note", "Publish date (optional). Empty means live as soon as it is approved."));
                const whenEdit = dateBox();
                if (ch.publish_at) {
                    const d = new Date(ch.publish_at);
                    whenEdit.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                }
                panel.appendChild(whenEdit);
                panel.appendChild(makeEl("p", "note", timeZoneNote()));
                panel.appendChild(smallBtn("Save date", function () {
                    const value = whenEdit.value ? new Date(whenEdit.value).toISOString() : null;
                    sbUser("PATCH", "chapters?id=eq." + ch.id, { publish_at: value }, "return=minimal").then(function () { showToast(value ? "Date saved." : "Date removed."); loadMyUploads(); }).catch(function (e) { showToast(e.message); });
                }));
                panel.appendChild(makeEl("p", "note", "Chapter number"));
                const numBox = makeEl("input", "pf-input");
                numBox.type = "number";
                numBox.min = "1";
                numBox.value = String(ch.number);
                panel.appendChild(numBox);
                panel.appendChild(makeEl("p", "note", "Label readers see (for example Prologue, 1.1 or Extra). Leave it as the number for a normal chapter."));
                const labelInput = makeEl("input", "pf-input");
                labelInput.type = "text";
                labelInput.maxLength = 30;
                const parts = splitTitle(ch.title);
                labelInput.value = parts.label;
                panel.appendChild(labelInput);
                panel.appendChild(makeEl("p", "note", "Chapter name"));
                const nameInput = makeEl("input", "pf-input");
                nameInput.type = "text";
                nameInput.maxLength = 80;
                nameInput.value = parts.name;
                panel.appendChild(nameInput);
                panel.appendChild(smallBtn("Save number, label and name", function () {
                    const next = Number(numBox.value);
                    if (!Number.isInteger(next) || next < 1) { showToast("Enter a chapter number of 1 or more."); return; }
                    if (next !== ch.number && row.chapters.some(function (c) { return c.number === next; })) { showToast("Chapter " + next + " already exists."); return; }
                    sbUser("PATCH", "chapters?id=eq." + ch.id, { number: next, title: chapterTitle(next, nameInput.value, labelInput.value) }).then(loadMyUploads).catch(function (e) { showToast("Could not save: " + e.message); });
                }));

                panel.appendChild(makeEl("p", "note", "Replace the pages. The old pages stay on the site until the site owner approves the new ones."));
                const newPicker = makeEl("input", "pf-input");
                newPicker.type = "file";
                newPicker.multiple = true;
                newPicker.accept = "image/webp,image/jpeg,image/png";
                const newGo = makeEl("button", "page-btn", "Send new pages for approval");
                newGo.type = "button";
                newGo.disabled = true;
                const newMsg = makeEl("p", "note");
                const newRules = makeEl("p", "note", "WebP, JPG or PNG. Up to 150 pages and 100 MB in total, and 10 MB per picture.");
                newPicker.addEventListener("change", function () {
                    const files = Array.from(newPicker.files);
                    const bad = files.filter(function (f) { return ["image/webp", "image/jpeg", "image/png"].indexOf(f.type) === -1 || f.size > 10 * 1024 * 1024; });
                    newMsg.textContent = "Counting...";
                    newGo.disabled = true;
                    countPieces(files).then(function (n) {
                        newMsg.textContent = files.length + " files = " + n + " pages" + (bad.length ? ". Some files are not JPG, PNG or WebP, or are over 10 MB." : "") + (n > 150 ? ". At most 150 pages." : "") + (totalSize(files) > 100 * 1024 * 1024 ? ". Over 100 MB in total." : "");
                        newGo.disabled = !(n >= 1 && n <= 150 && !bad.length && totalSize(files) <= 100 * 1024 * 1024);
                    });
                });
                newGo.addEventListener("click", function () {
                    newGo.disabled = true;
                    newMsg.textContent = "Uploading...";
                    const folder = session.user.id + "/" + row.id + "/ch-" + ch.number + "-new" + Date.now();
                    uploadPages(folder, sortedFiles(Array.from(newPicker.files)), function (k) { newMsg.textContent = "Uploading page " + k + "..."; }).then(function (urls) {
                        const before = waiting ? deleteStoredFiles(waiting.pages || []) : Promise.resolve();
                        return before.then(function () {
                            return sbUser("POST", "chapter_changes?on_conflict=chapter_id", { chapter_id: ch.id, user_id: session.user.id, pages: urls }, "resolution=merge-duplicates,return=minimal").catch(function (error) { return dropIfRefused(urls, error); });
                        });
                    }).then(function () {
                        showToast("Sent. The old pages stay until it is approved.");
                        loadMyUploads();
                    }).catch(function (e) { newMsg.textContent = "Could not send: " + e.message; newGo.disabled = false; });
                });
                panel.appendChild(newPicker);
                panel.appendChild(newRules);
                panel.appendChild(newGo);
                panel.appendChild(previewBtn(newPicker));
                panel.appendChild(newMsg);
                if (waiting) {
                    panel.appendChild(smallBtn("Cancel the waiting change", function () {
                        deleteStoredFiles(waiting.pages || []).then(function () { return sbUser("DELETE", "chapter_changes?chapter_id=eq." + ch.id); }).then(loadMyUploads).catch(function (e) { showToast(e.message); });
                    }));
                }
                panel.appendChild(smallBtn("Delete this chapter", function () {
                    if (!window.confirm("Delete " + ch.title + "? This cannot be undone.")) { return; }
                    sbUser("DELETE", "chapters?id=eq." + ch.id).then(function () { return deleteStoredFiles((ch.pages || []).concat(waiting ? waiting.pages || [] : [])); }).then(loadMyUploads).catch(function (e) { showToast("Could not delete: " + e.message); });
                }));
                chList.appendChild(line);
                chList.appendChild(panel);
            });

            /* add a chapter */
            const addBox = makeEl("div", "pf-box");
            addBox.appendChild(makeEl("h4", "pf-label", "Add a chapter to " + row.name));
            addBoxes.push({ id: row.id, name: row.name, el: addBox });
            const next = row.chapters.reduce(function (m, c) { return Math.max(m, c.number); }, 0) + 1;
            const labelBox = makeEl("input", "pf-input");
            labelBox.type = "text";
            labelBox.maxLength = 30;
            labelBox.value = suggestLabel(row.chapters);
            labelBox.placeholder = "Label: Prologue, 1.1, Extra...";
            const nameBox = makeEl("input", "pf-input");
            nameBox.type = "text";
            nameBox.maxLength = 80;
            nameBox.placeholder = "Chapter name (optional)";
            nameBox.autocomplete = "off";
            const picker = makeEl("input", "pf-input");
            picker.type = "file";
            picker.multiple = true;
            picker.accept = "image/webp,image/jpeg,image/png";
            const go = makeEl("button", "page-btn", "Add chapter " + next);
            go.type = "button";
            go.disabled = true;
            const msg = makeEl("p", "note");
            picker.addEventListener("change", function () {
                const files = Array.from(picker.files);
                const bad = files.filter(function (f) { return ["image/webp", "image/jpeg", "image/png"].indexOf(f.type) === -1 || f.size > 10 * 1024 * 1024; });
                msg.textContent = "Counting...";
                go.disabled = true;
                const picked = picker.files;
                countPieces(files).then(function (n) {
                    if (picker.files !== picked) { return; }
                    msg.textContent = files.length + " files = " + n + " pages";
                    go.disabled = !(n >= 1 && n <= 150 && !bad.length && totalSize(files) <= 100 * 1024 * 1024);
                    if (n < 1) { msg.textContent += ". Add at least 1 page."; }
                    if (n > 150) { msg.textContent += ". At most 150 pages."; }
                    if (totalSize(files) > 100 * 1024 * 1024) { msg.textContent += ". Over 100 MB in total."; }
                    if (bad.length) { msg.textContent += ". Pages must be WebP, JPG or PNG, up to 10 MB."; }
                });
            });
            go.addEventListener("click", function () {
                const files = sortedFiles(picker.files);
                go.disabled = true;
                fileBox.disabled = true;
                uploadPages(session.user.id + "/" + row.id + "/ch-" + next, files, function (n) { msg.textContent = "Uploading page " + n + "..."; }).then(function (urls) {
                    return sbUser("POST", "chapters", Object.assign({ title_id: row.id, number: next, title: chapterTitle(next, nameBox.value, labelBox.value), pages: urls }, publishAtOf(whenBox)), "return=minimal").catch(function (error) { return dropIfRefused(urls, error); });
                }).then(function () {
                    showToast("Chapter " + next + " sent for approval.");
                    loadMyUploads();
                }).catch(function (error) {
                    msg.textContent = "Upload failed: " + error.message;
                    go.disabled = false;
                    fileBox.disabled = false;
                });
            });
            /* One box for both: pictures go to picker, a ZIP goes to zipPicker (neither is shown) */
            const fileBox = makeEl("input", "pf-input");
            fileBox.type = "file";
            fileBox.multiple = true;
            fileBox.accept = "image/webp,image/jpeg,image/png,.zip,application/zip";
            const single = makeEl("div", "");
            const whenBox = dateBox();
            addBox.appendChild(fileBox);
            addBox.appendChild(makeEl("p", "note", "One chapter: pick its pages (WebP, JPG or PNG, up to 150 pages, 100 MB in total, 10 MB per picture)."));
            addBox.appendChild(makeEl("p", "note", "Many chapters: pick one ZIP with a folder per chapter (like ch-02, ch-03)."));
            single.appendChild(labelBox);
            single.appendChild(nameBox);
            single.appendChild(makeEl("p", "note", "Publish on a date (optional). Leave it empty to go live as soon as it is approved."));
            single.appendChild(whenBox);
            single.appendChild(makeEl("p", "note", timeZoneNote()));
            single.appendChild(go);
            single.appendChild(previewBtn(picker));
            single.appendChild(msg);
            addBox.appendChild(single);

            /* many chapters from a ZIP */
            const zipPicker = makeEl("input", "pf-input");
            zipPicker.type = "file";
            zipPicker.accept = ".zip,application/zip";
            const zipList = makeEl("div", "cr-chlist");
            zipList.hidden = true;
            const zipGo = makeEl("button", "page-btn", "Upload the chapters");
            zipGo.type = "button";
            zipGo.hidden = true;
            const zipMsg = makeEl("p", "note");
            let zipPlan = [];
            let zipEntries = null;
            zipPicker.addEventListener("change", function () {
                const zf = zipPicker.files[0];
                zipGo.hidden = !zf;
                zipGo.disabled = true;
                zipGo.textContent = "Reading the ZIP...";
                zipPlan = [];
                zipList.hidden = true;
                zipList.textContent = "";
                if (!zf) { return; }
                zipMsg.textContent = "Reading the ZIP...";
                readZipList(zf).then(function (entries) {
                    if (zipPicker.files[0] !== zf) { return; }
                    zipEntries = entries;
                    zipPlan = planZip(entries, row.chapters.map(function (c) { return c.number; }));
                    if (!zipPlan.length) { zipGo.hidden = true; zipMsg.textContent = "No pictures found in this ZIP."; return; }
                    zipPlan.forEach(function (c) {
                        zipList.appendChild(smallBtn("Preview chapter " + c.number, function () { previewZipChapter(zf, c); }));
                        zipList.appendChild(makeEl("p", "note", "Chapter " + c.number + (c.name ? ": " + c.name : "") + " · " + c.files.length + " files" + (c.skip ? " · already exists, will skip" : "")));
                    });
                    const todo = zipPlan.filter(function (c) { return !c.skip; });
                    zipList.hidden = false;
                    zipMsg.textContent = todo.length + " new chapters ready.";
                    zipGo.textContent = "Upload " + todo.length + " chapters";
                    zipGo.hidden = !todo.length;
                    zipGo.disabled = !todo.length;
                }).catch(function (e) { if (zipPicker.files[0] !== zf) { return; } zipGo.hidden = true; zipMsg.textContent = e.message; });
            });
            zipGo.addEventListener("click", function () {
                const zf = zipPicker.files[0];
                const todo = zipPlan.filter(function (c) { return !c.skip; });
                if (!zf || !todo.length) { showToast("Pick a ZIP file first."); return; }
                zipGo.disabled = true;
                fileBox.disabled = true;
                uploadZipChapters(zf, session.user.id, row.id, todo, function (t) { zipMsg.textContent = t; }).then(function (done) {
                    showToast(done + " chapters sent for approval.");
                    loadMyUploads();
                }).catch(function (error) {
                    zipMsg.textContent = (error.done || 0) + " chapters done. Stopped: " + error.message + " Pick the ZIP again to continue. Finished chapters are skipped.";
                    showToast("Stopped: " + error.message);
                    zipGo.disabled = false;
                    fileBox.disabled = false;
                });
            });
            fileBox.addEventListener("change", function () {
                let all = Array.from(fileBox.files);
                const isZip = function (f) { return /\.zip$/i.test(f.name); };
                if (all.some(isZip) && !all.every(isZip)) {
                    showToast("Pick pictures or one ZIP, not both.");
                    fileBox.value = "";
                    all = [];
                }
                const pics = new DataTransfer();
                const zip = new DataTransfer();
                all.forEach(function (f) {
                    if (!isZip(f)) { pics.items.add(f); } else if (!zip.items.length) { zip.items.add(f); }
                });
                if (zip.items.length && all.length > 1) { showToast("Only the first ZIP is used."); }
                picker.files = pics.files;
                zipPicker.files = zip.files;
                single.hidden = !!zip.items.length;
                zipMsg.textContent = "";
                zipPicker.dispatchEvent(new Event("change"));
                if (pics.files.length) { picker.dispatchEvent(new Event("change")); }
                else { go.disabled = true; msg.textContent = ""; }
            });
            addBox.appendChild(zipList);
            addBox.appendChild(zipGo);
            addBox.appendChild(zipMsg);

            /* delete the whole series */
            card.appendChild(smallBtn("Delete this series", function () {
                if (!confirmTwice(row.name)) { return; }
                const files = [row.cover];
                row.chapters.forEach(function (c) { (c.pages || []).forEach(function (p) { files.push(p); }); });
                sbUser("DELETE", "titles?id=eq." + row.id).then(function () { return deleteStoredFiles(files); }).then(function () { showToast("Series deleted."); location.reload(); }).catch(function (e) { showToast("Could not delete: " + e.message); });
            }));
            box.appendChild(card);
        });
        applyMyFilter();
        /* The "Upload a chapter" section: pick a series, then add chapters to it */
        const area = document.getElementById("cr-chapter-area");
        if (area) {
            const keep = area.dataset.pick || "";
            area.textContent = "";
            const pick = makeEl("select", "pf-input");
            addBoxes.forEach(function (a) {
                const o = makeEl("option", "", a.name);
                o.value = a.id;
                pick.appendChild(o);
            });
            if (addBoxes.some(function (a) { return a.id === keep; })) { pick.value = keep; }
            const showPick = function () {
                area.dataset.pick = pick.value;
                addBoxes.forEach(function (a) { a.el.hidden = a.id !== pick.value; });
            };
            pick.addEventListener("change", showPick);
            area.appendChild(makeEl("label", "pf-label", "Series"));
            area.appendChild(pick);
            addBoxes.forEach(function (a) { area.appendChild(a.el); });
            showPick();
        }
    }).catch(function () {});
}
if (document.getElementById("cr-mine")) { loadMyUploads(); }
/* Creator links: fixed slots plus one custom link */
const CREATOR_LINK_SLOTS = ["Instagram", "X", "Patreon or Ko-fi", "YouTube", "Website"];
function creatorLinkInputs() { return Array.from(document.querySelectorAll("#cr-links .cr-link-url")); }
(function () {
    const holder = document.getElementById("cr-links");
    if (!holder) { return; }
    CREATOR_LINK_SLOTS.forEach(function (label) {
        const input = makeEl("input", "pf-input cr-link-url");
        input.type = "url";
        input.placeholder = label + " link (https://...)";
        input.dataset.label = label;
        input.autocomplete = "off";
        holder.appendChild(input);
    });
    const name = makeEl("input", "pf-input cr-link-name");
    name.type = "text";
    name.maxLength = 30;
    name.placeholder = "Other link name (for example Shop)";
    const url = makeEl("input", "pf-input cr-link-url cr-link-custom");
    url.type = "url";
    url.placeholder = "Other link (https://...)";
    holder.appendChild(name);
    holder.appendChild(url);
})();
function creatorLinks() {
    const out = [];
    creatorLinkInputs().forEach(function (input) {
        const value = input.value.trim();
        if (!value) { return; }
        let label = input.dataset.label;
        if (input.classList.contains("cr-link-custom")) {
            const nameBox = document.querySelector("#cr-links .cr-link-name");
            label = (nameBox && nameBox.value.trim()) || "Link";
        }
        out.push({ label: label, url: value.slice(0, 300) });
    });
    return out;
}
const crTz = document.getElementById("cr-tz");
if (crTz) { crTz.textContent = timeZoneNote(); }
const crPreview = document.getElementById("cr-preview");
if (crPreview) { crPreview.addEventListener("click", function () { previewPages(document.getElementById("cr-pages").files); }); }

/* Letter counters under the title and summary boxes */
["cr-title", "cr-summary"].forEach(function (id) {
    const box = document.getElementById(id);
    if (!box) { return; }
    const counter = makeEl("p", "note char-count");
    const update = function () { counter.textContent = box.value.length + " / " + box.maxLength; };
    box.insertAdjacentElement("afterend", counter);
    box.addEventListener("input", update);
    update();
});

/* ---------- Sign up, log in and log out (Supabase Auth) ---------- */
function authRequest(path, body, token, method) {
    return fetch(window.SUPABASE.url + "/auth/v1/" + path, {
        method: method || "POST",
        headers: {
            apikey: window.SUPABASE.key,
            "Content-Type": "application/json",
            Authorization: "Bearer " + (token || window.SUPABASE.key)
        },
        body: JSON.stringify(body || {})
    }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
            if (!response.ok) {
                const text = data.msg || data.error_description || data.message || "Something went wrong.";
                throw new Error(text);
            }
            return data;
        });
    });
}
function saveSession(data) {
    const now = Math.floor(Date.now() / 1000);
    const user = { id: data.user.id, email: data.user.email };
    saveData("mp_session", {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at || now + (data.expires_in || 3600),
        user: user
    });
    saveData("mp_user", user);
}
function clearSession() {
    try {
        localStorage.removeItem("mp_session");
        localStorage.removeItem("mp_user");
        localStorage.removeItem("mp_library");
        localStorage.removeItem("mp_lib_synced");
        ACCOUNT_KEYS.forEach(function (key) { localStorage.removeItem(key); });
        localStorage.removeItem("mp_author");
        localStorage.removeItem("mp_levels_pushed");
        localStorage.removeItem("mp_name_pushed");
        /* Private messages (report replies, series decisions) must not stay for the next person. Public news can stay. */
        const keep = JSON.parse(localStorage.getItem("mp_notifications") || "[]").filter(function (item) { return item && item.news; });
        localStorage.setItem("mp_notifications", JSON.stringify(keep));
        localStorage.removeItem("mp_notices_time");
    } catch (error) {}
}
function currentSession() {
    return loadData("mp_session", null);
}
/* Keep the session fresh: renew it shortly before it ends, and log out if it cannot be renewed */
(function () {
    const session = currentSession();
    if (!session || !window.SUPABASE) { return; }
    if (session.expires_at - Math.floor(Date.now() / 1000) > 120) { return; }
    authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token }).then(saveSession, function (error) {
        if (!/network|fetch|failed/i.test(error.message)) { clearSession(); }
    });
})();

const authForm = document.getElementById("auth-form");
if (authForm) {
    let mode = "login";
    const authOut = document.getElementById("auth-out");
    const authIn = document.getElementById("auth-in");
    const authMsg = document.getElementById("auth-msg");
    const authSubmit = document.getElementById("auth-submit");
    const passwordBox = document.getElementById("auth-password");

    if (isSignedIn()) {
        authOut.hidden = true;
        authIn.hidden = false;
        hideableEmail(document.getElementById("auth-who"), currentSession().user.email);
        hideableEmail(document.getElementById("pf-email"), currentSession().user.email);
    }

    document.querySelectorAll(".pf-switch-btn").forEach(function (button) {
        button.addEventListener("click", function () {
            mode = button.dataset.mode;
            document.querySelectorAll(".pf-switch-btn").forEach(function (other) { other.classList.toggle("active", other === button); });
            authSubmit.textContent = mode === "login" ? "Log in" : "Create account";
            passwordBox.autocomplete = mode === "login" ? "current-password" : "new-password";
            authMsg.textContent = "";
            document.getElementById("auth-confirm-box").hidden = mode === "login";
        });
    });
    const showBox = document.getElementById("auth-show");
    showBox.addEventListener("change", function () {
        const type = showBox.checked ? "text" : "password";
        passwordBox.type = type;
        document.getElementById("auth-password2").type = type;
    });

    authForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const password = passwordBox.value;
        if (!/^\S+@\S+\.\S+$/.test(email)) { authMsg.textContent = "Type a real email address."; return; }
        if (password.length < 6) { authMsg.textContent = "The password needs at least 6 letters."; return; }
        if (mode === "signup" && document.getElementById("auth-password2").value !== password) { authMsg.textContent = "The two passwords are not the same."; return; }
        authSubmit.disabled = true;
        authMsg.textContent = "Please wait...";
        const request = mode === "login"
            ? authRequest("token?grant_type=password", { email: email, password: password })
            : authRequest("signup", { email: email, password: password });
        request.then(function (data) {
            if (data.access_token && data.user) {
                saveSession(data);
                /* Bring your saved name back from your account. Only use the email name when there is none. */
                const finish = function () { window.location.reload(); };
                sbUser("GET", "user_data?select=data").then(function (rows) {
                    return (rows && rows[0] && rows[0].data) || {};
                }).catch(function () { return {}; }).then(function (saved) {
                    const profile = (saved.mp_profile && saved.mp_profile.name) ? saved.mp_profile : loadData("mp_profile", {});
                    if (profile.name) { saveData("mp_profile", profile); return null; }
                    return sbUser("GET", "profiles?id=eq." + data.user.id + "&select=username").then(function (rows) {
                        profile.name = ((rows && rows[0] && rows[0].username) || email.split("@")[0]).slice(0, 24);
                        saveData("mp_profile", profile);
                    }).catch(function () {
                        profile.name = email.split("@")[0].slice(0, 24);
                        saveData("mp_profile", profile);
                    });
                }).then(finish, finish);
            } else {
                authMsg.textContent = "Account made. Check your email to confirm it, then log in.";
                authSubmit.disabled = false;
            }
        }, function (error) {
            authMsg.textContent = error.message;
            authSubmit.disabled = false;
        });
    });

    const pwForm = document.getElementById("pw-form");
    const pwMsg = document.getElementById("pw-msg");
    const pwShow = document.getElementById("pw-show");
    pwShow.addEventListener("change", function () {
        document.getElementById("pw-new").type = document.getElementById("pw-new2").type = pwShow.checked ? "text" : "password";
    });
    pwForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const first = document.getElementById("pw-new").value;
        const session = currentSession();
        if (!session) { pwMsg.textContent = "Log in first."; return; }
        if (first.length < 6) { pwMsg.textContent = "The password needs at least 6 letters."; return; }
        if (first !== document.getElementById("pw-new2").value) { pwMsg.textContent = "The two passwords are not the same."; return; }
        pwMsg.textContent = "Please wait...";
        const send = function (token) { return authRequest("user", { password: first }, token, "PUT"); };
        send(session.access_token).catch(function (error) {
            if (!/jwt|expired|token/i.test(error.message)) { throw error; }
            return authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token }).then(function (data) {
                saveSession(data);
                return send(data.access_token);
            });
        }).then(function () {
            pwForm.reset();
            pwMsg.textContent = "Password changed.";
        }, function (error) {
            pwMsg.textContent = error.message;
        });
    });

    document.getElementById("auth-logout").addEventListener("click", function () {
        const session = currentSession();
        const done = function () {
            clearSession();
            window.location.reload();
        };
        const logoutNow = function () {
            if (session) { authRequest("logout", {}, session.access_token).then(done, done); } else { done(); }
        };
        /* save your progress to the account first, then clear this device */
        const saving = session && typeof syncAccountData === "function" ? syncAccountData(false) : Promise.resolve();
        saving.then(logoutNow, logoutNow);
    });
}

/* ---------- Library saved to your account ---------- */
/* Talk to the database as the signed in user. Renews the session once if it was refused. */
function sbUser(method, path, body, prefer) {
    function send(token) {
        const headers = { apikey: window.SUPABASE.key, Authorization: "Bearer " + token, "Content-Type": "application/json" };
        if (prefer) { headers.Prefer = prefer; }
        return fetch(window.SUPABASE.url + "/rest/v1/" + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined });
    }
    const session = currentSession();
    if (!session) { return Promise.reject(new Error("Not signed in")); }
    return send(session.access_token).then(function (response) {
        if (response.status !== 401) { return response; }
        return authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token }).then(function (data) {
            saveSession(data);
            return send(data.access_token);
        });
    }).then(function (response) {
        if (!response.ok) {
            return response.text().then(function (body) { throw new Error("Server answered " + response.status + " " + body.slice(0, 160)); });
        }
        return response.status === 204 ? null : response.text().then(function (body) { try { return body ? JSON.parse(body) : null; } catch (e) { return null; } });
    });
}

function setLibraryQuietly(list) {
    try { localStorage.setItem("mp_library", JSON.stringify(list)); } catch (error) {}
}

var libraryPushTimer = null;
function scheduleLibraryPush() {
    if (!isSignedIn() || !window.SUPABASE) { return; }
    clearTimeout(libraryPushTimer);
    libraryPushTimer = setTimeout(pushLibrary, 400);
}

/* Make the account match this device after you add or remove a title */
function pushLibrary() {
    const local = getLibrary();
    sbUser("GET", "library?select=title_id").then(function (rows) {
        const server = (rows || []).map(function (row) { return row.title_id; });
        const adds = local.filter(function (id) { return server.indexOf(id) === -1; });
        const removes = server.filter(function (id) { return local.indexOf(id) === -1 && CATALOG[id]; });
        const jobs = [];
        if (adds.length) {
            jobs.push(sbUser("POST", "library", adds.map(function (id) { return { title_id: id }; }), "resolution=ignore-duplicates,return=minimal"));
        }
        if (removes.length) {
            jobs.push(sbUser("DELETE", "library?title_id=in.(" + removes.map(encodeURIComponent).join(",") + ")", null, "return=minimal"));
        }
        return Promise.all(jobs);
    }).catch(function () {
        showToast("Could not save your library to your account. It is kept on this device.");
    });
}

/* On every page: bring the account library to this device */
(function () {
    if (!isSignedIn() || !window.SUPABASE) { return; }
    const user = currentSession().user;
    sbUser("GET", "library?select=title_id").then(function (rows) {
        const server = (rows || []).map(function (row) { return row.title_id; }).filter(function (id) { return CATALOG[id]; });
        const local = getLibrary();
        let wanted;
        if (loadData("mp_lib_synced", "") !== user.id) {
            /* first time on this device after signing in: keep both lists */
            wanted = server.slice();
            local.forEach(function (id) { if (wanted.indexOf(id) === -1) { wanted.push(id); } });
            saveData("mp_lib_synced", user.id);
            const adds = wanted.filter(function (id) { return server.indexOf(id) === -1; });
            if (adds.length) {
                sbUser("POST", "library", adds.map(function (id) { return { title_id: id }; }), "resolution=ignore-duplicates,return=minimal").catch(function () {});
            }
        } else {
            wanted = server;
        }
        const same = wanted.length === local.length && wanted.every(function (id) { return local.indexOf(id) !== -1; });
        if (!same) {
            setLibraryQuietly(wanted);
            window.location.reload();
        }
    }).catch(function () {});
})();

/* ---------- Add to Library: a list slides up to choose where to save ---------- */
/* The lists a title is in. Older saves held one list name, newer ones hold several. */
function catsOf(id) {
    const raw = getMeta()[id];
    const list = Array.isArray(raw) ? raw : (raw ? [raw] : ["reading"]);
    const valid = list.filter(function (c) {
        return BASE_CATS.some(function (b) { return b[0] === c && c !== "all"; }) || getFolders().some(function (f) { return f.id === c; });
    });
    return valid.length ? valid : ["reading"];
}
function categoryName(id) {
    /* Show only one name: the main list (Reading, Read Later, Completed, Trash), else the first folder */
    const all = BASE_CATS.concat(getFolders().map(function (f) { return [f.id, f.name]; }));
    const list = catsOf(id);
    const baseIds = BASE_CATS.map(function (b) { return b[0]; });
    const main = list.find(function (c) { return baseIds.indexOf(c) !== -1; }) || list[0];
    const found = all.find(function (x) { return x[0] === main; });
    return found ? found[1] : "Reading";
}

/* Add to Library: a small list opens under (or above) the button. You can tick several lists at once. */
function openLibrarySheet(anchor, id, done, placement) {
    const old = document.getElementById("lib-menu");
    if (old) {
        /* a second tap on the same button closes the list */
        const sameButton = old._anchor === anchor;
        old._close();
        if (sameButton) { return; }
    }
    const menu = document.createElement("div");
    menu._anchor = anchor;
    menu.id = "lib-menu";
    menu.className = "lib-menu";
    menu.setAttribute("role", "menu");

    function close() {
        menu.remove();
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("click", onOutside, true);
        window.removeEventListener("scroll", close);
        window.removeEventListener("resize", close);
    }
    menu._close = close;
    function onKey(event) { if (event.key === "Escape") { close(); } }
    function onOutside(event) { if (!menu.contains(event.target) && event.target !== anchor && !anchor.contains(event.target)) { close(); } }

    const baseIds = BASE_CATS.map(function (b) { return b[0]; });
    function currentLists() {
        return getLibrary().includes(id) ? catsOf(id) : [];
    }
    function toggle(cat) {
        let lists = currentLists().slice();
        if (lists.indexOf(cat) !== -1) {
            lists = lists.filter(function (c) { return c !== cat; });
        } else if (baseIds.indexOf(cat) !== -1) {
            /* Reading, Read Later, Completed and Trash: only one of them at a time */
            lists = lists.filter(function (c) { return baseIds.indexOf(c) === -1; }).concat([cat]);
        } else {
            lists = lists.concat([cat]);
        }
        const meta = getMeta();
        if (lists.length) {
            meta[id] = lists;
            saveData("mp_lib_meta", meta);
            if (!getLibrary().includes(id)) { saveData("mp_library", getLibrary().concat([id])); }
        } else {
            delete meta[id];
            saveData("mp_lib_meta", meta);
            saveData("mp_library", getLibrary().filter(function (other) { return other !== id; }));
        }
        if (done) { done(); }
        draw();
    }
    function draw() {
        menu.textContent = "";
        const lists = currentLists();
        const choices = BASE_CATS.filter(function (c) { return c[0] !== "all"; }).concat(getFolders().map(function (f) { return [f.id, f.name]; }));
        choices.forEach(function (c) {
            const on = lists.indexOf(c[0]) !== -1;
            const row = document.createElement("button");
            row.type = "button";
            row.className = "lib-menu-row" + (on ? " on" : "");
            row.setAttribute("role", "menuitemcheckbox");
            row.setAttribute("aria-checked", on ? "true" : "false");
            row.appendChild(textEl("span", "", c[1]));
            row.appendChild(textEl("span", "lib-menu-box", on ? "\u2713" : ""));
            row.addEventListener("click", function () { toggle(c[0]); });
            menu.appendChild(row);
        });
    }
    draw();
    document.body.appendChild(menu);

    const rect = anchor.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 240), window.innerWidth - 16);
    menu.style.width = width + "px";
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + "px";
    /* Open below (or above for the reader). If there is not enough room, flip to the other side and shrink to fit. */
    const roomBelow = window.innerHeight - rect.bottom - 14;
    const roomAbove = rect.top - 14;
    const wanted = menu.scrollHeight + 14;
    let above = placement === "above";
    if (above && roomAbove < wanted && roomBelow > roomAbove) { above = false; }
    if (!above && roomBelow < wanted && roomAbove > roomBelow) { above = true; }
    if (above) {
        menu.style.bottom = (window.innerHeight - rect.top + 6) + "px";
        menu.style.maxHeight = Math.max(120, roomAbove) + "px";
    } else {
        menu.style.top = (rect.bottom + 6) + "px";
        menu.style.maxHeight = Math.max(120, roomBelow) + "px";
    }
    setTimeout(function () {
        document.addEventListener("keydown", onKey);
        document.addEventListener("click", onOutside, true);
        window.addEventListener("scroll", close, { passive: true });
        window.addEventListener("resize", close);
    }, 0);
}

/* ---------- Reviews: stats, list (likes, replies, names) and rating form ---------- */
if (document.getElementById("rv-stats") && ACTIVE_TITLE) {
    (function () {
        const id = ACTIVE_TITLE.id;
        const box = document.getElementById("rv-stats");
        const form = document.getElementById("rv-form");
        const starsBox = document.getElementById("rv-stars");
        const text = document.getElementById("rv-text");
        const send = document.getElementById("rv-send");
        const note = document.getElementById("rv-note");
        const BAR_COLOURS = { 5: "#22c55e", 4: "#84cc16", 3: "#eab308", 2: "#f97316", 1: "#ef4444" };
        let onlyComments = false;
        let sortBy = "best";
        let picked = 0;
        let rows = [];
        const openReplies = {};

        function myId() { const s = currentSession(); return s && s.user ? s.user.id : null; }
        function myName() { return getProfile().name; }
        function localAll() { return loadData("mp_reviews", {}); }
        function mine() { return localAll()[id] || null; }
        function starText(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
        function online() { return !!window.SUPABASE; }
        function pretty(ms) { return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

        /* Developer badge, creator tag and level badge shown before a name. Your own are always live. */
        function badgeStrip(who, isMine) { return makeBadgeStrip(who, isMine); }

        function nameLink(uid, name) {
            const el = uid ? textEl("a", "rv-card-name", name) : textEl("span", "rv-card-name", name);
            if (uid) { el.href = "user.html?u=" + encodeURIComponent(uid); }
            return el;
        }

        function showAverage() {
            const el = document.querySelector('[data-f="rating"]');
            if (!el) { return; }
            if (rows.length) {
                let t = 0;
                rows.forEach(function (r) { t += r.rating; });
                el.textContent = (t / rows.length).toFixed(1) + " ★";
            } else {
                el.textContent = ACTIVE_TITLE.rating ? Number(ACTIVE_TITLE.rating).toFixed(1) + " ★" : "N/A";
            }
        }

        function summary(list, idAvg, idStars, idN) {
            let t = 0;
            list.forEach(function (r) { t += r.rating; });
            const avg = list.length ? t / list.length : 0;
            document.getElementById(idAvg).textContent = avg.toFixed(1);
            document.getElementById(idStars).textContent = starText(Math.round(avg));
            document.getElementById(idN).textContent = list.length + (list.length === 1 ? " rating" : " ratings");
        }

        function toast(message) { if (typeof showToast === "function") { showToast(message); } }

        function toggleLike(r) {
            if (!isSignedIn()) { toast("Sign in to like."); return; }
            if (!r.id) { return; }
            const me = myId();
            const liked = r.likes.indexOf(me) >= 0;
            r.likes = liked ? r.likes.filter(function (u) { return u !== me; }) : r.likes.concat(me);
            draw();
            const call = liked
                ? sbUser("DELETE", "review_likes?review_id=eq." + r.id + "&user_id=eq." + me)
                : sbUser("POST", "review_likes", { review_id: r.id });
            call.catch(function () { load(); });
        }

        function sendReply(r, input) {
            const body = input.value.trim();
            if (!body) { return; }
            if (!isSignedIn()) { toast("Sign in to reply."); return; }
            input.value = "";
            sbUser("POST", "review_replies", { review_id: r.id, body: body }).then(load).catch(function () { toast("Could not send."); });
        }

        function editReply(rep) {
            const next = window.prompt("Edit your reply", rep.body);
            if (next === null) { return; }
            const body = next.trim();
            if (!body) { return; }
            sbUser("PATCH", "review_replies?id=eq." + rep.id, { body: body }).then(load).catch(function () { toast("Could not save."); });
        }

        function replyBlock(r) {
            const wrap = textEl("div", "rv-replies", "");
            r.replies.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (rep) {
                const line = textEl("div", "rv-reply", "");
                const head = textEl("div", "rv-card-head", "");
                head.appendChild(badgeStrip(rep.who, rep.mine));
                head.appendChild(nameLink(rep.uid, rep.mine ? (myName() || rep.name) : rep.name));
                head.appendChild(textEl("span", "rv-card-date", pretty(rep.ts)));
                line.appendChild(head);
                line.appendChild(textEl("p", "rv-card-body", rep.body));
                if (rep.mine) {
                    const edit = textEl("button", "rv-more", "Edit");
                    edit.type = "button";
                    edit.addEventListener("click", function () { editReply(rep); });
                    line.appendChild(edit);
                }
                wrap.appendChild(line);
            });
            if (isSignedIn() && r.id) {
                const row = textEl("div", "rv-reply-form", "");
                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = 500;
                input.placeholder = "Write a reply";
                const go = textEl("button", "rv-send", "Reply");
                go.type = "button";
                go.addEventListener("click", function () { sendReply(r, input); });
                row.appendChild(input);
                row.appendChild(go);
                wrap.appendChild(row);
            }
            return wrap;
        }

        function draw() {
            const withComment = rows.filter(function (r) { return !!r.body; });
            summary(rows, "rv-avg-all", "rv-st-all", "rv-n-all");
            summary(withComment, "rv-avg-com", "rv-st-com", "rv-n-com");
            box.textContent = "";
            for (let s = 5; s >= 1; s -= 1) {
                const all = rows.filter(function (r) { return r.rating === s; }).length;
                const com = withComment.filter(function (r) { return r.rating === s; }).length;
                const row = textEl("div", "rv-row", "");
                row.appendChild(textEl("span", "rv-lvl", s + " ★"));
                const bar = textEl("span", "rv-bar", "");
                const light = document.createElement("i");
                light.style.width = (rows.length ? all * 100 / rows.length : 0) + "%";
                light.style.background = BAR_COLOURS[s];
                light.style.opacity = "0.35";
                const dark = document.createElement("i");
                dark.style.width = (rows.length ? com * 100 / rows.length : 0) + "%";
                dark.style.background = BAR_COLOURS[s];
                bar.appendChild(light);
                bar.appendChild(dark);
                row.appendChild(bar);
                row.appendChild(textEl("span", "rv-pct", (rows.length ? Math.round(all * 100 / rows.length) : 0) + "%"));
                row.appendChild(textEl("span", "rv-cnt", String(all)));
                box.appendChild(row);
            }
            showAverage();
            const list = rows.filter(function (r) { return onlyComments ? !!r.body : true; }).sort(function (a, b) {
                if (!!a.mine !== !!b.mine) { return a.mine ? -1 : 1; }
                if (sortBy === "best" && a.likes.length !== b.likes.length) { return b.likes.length - a.likes.length; }
                return (b.ts || 0) - (a.ts || 0);
            });
            const out = document.getElementById("rv-list");
            out.textContent = "";
            if (!list.length) { out.appendChild(textEl("p", "d-empty", onlyComments ? "No comments yet." : "No ratings yet.")); }
            const me = myId();
            list.forEach(function (r) {
                const card = textEl("div", "rv-card", "");
                const head = textEl("div", "rv-card-head", "");
                head.appendChild(badgeStrip(r.who, r.mine));
                head.appendChild(nameLink(r.uid, r.mine ? (myName() || r.name || "Reader") : (r.name || "Reader")));
                if (r.ts) { head.appendChild(textEl("span", "rv-card-date", pretty(r.ts))); }
                card.appendChild(head);
                card.appendChild(textEl("div", "rv-card-stars", starText(r.rating)));
                if (r.body) {
                    const body = textEl("p", "rv-card-body clamp", r.body);
                    card.appendChild(body);
                    if (r.body.length > 160) {
                        const more = textEl("button", "rv-more", "Show more");
                        more.type = "button";
                        more.addEventListener("click", function () {
                            const open = body.classList.toggle("clamp");
                            more.textContent = open ? "Show more" : "Show less";
                        });
                        card.appendChild(more);
                    }
                }
                if (r.id) {
                    const actions = textEl("div", "rv-actions", "");
                    const like = textEl("button", "rv-act" + (me && r.likes.indexOf(me) >= 0 ? " on" : ""), "👍 " + r.likes.length);
                    like.type = "button";
                    like.addEventListener("click", function () { toggleLike(r); });
                    const rep = textEl("button", "rv-act", r.replies.length ? "View " + r.replies.length + (r.replies.length === 1 ? " reply" : " replies") : "Reply");
                    rep.type = "button";
                    rep.addEventListener("click", function () { openReplies[r.id] = !openReplies[r.id]; draw(); });
                    actions.appendChild(like);
                    actions.appendChild(rep);
                    if (!r.mine) {
                        const report = textEl("button", "rv-report", "Report");
                        report.type = "button";
                        report.addEventListener("click", function () {
                            if (report.disabled || !window.SUPABASE) { return; }
                            report.disabled = true;
                            report.textContent = "Reported";
                            sendToServer("reports", { title_id: id, reason: "Bad review or comment", note: ("user " + (r.uid || "?") + ": " + (r.body || "")).slice(0, 300) }).catch(function () {});
                        });
                        actions.appendChild(report);
                    }
                    card.appendChild(actions);
                    if (openReplies[r.id]) { card.appendChild(replyBlock(r)); }
                }
                out.appendChild(card);
            });
        }

        function drawStars() {
            starsBox.textContent = "";
            for (let s = 1; s <= 5; s += 1) {
                const b = textEl("button", "rv-star" + (s <= picked ? " on" : ""), "★");
                b.type = "button";
                b.setAttribute("aria-label", s + " star");
                b.addEventListener("click", function () {
                    picked = s;
                    drawStars();
                    text.disabled = false;
                    text.placeholder = "Write a comment (optional)";
                    send.disabled = false;
                    saveReview();
                });
                starsBox.appendChild(b);
            }
        }

        function lockForm(message) {
            form.querySelectorAll("button, textarea").forEach(function (el) { el.disabled = true; });
            note.textContent = message;
        }

        function setup() {
            const stats = getStats();
            const level = levelNow(currentXp(stats));
            const total = ACTIVE_TITLE.chapters.length;
            const read = seriesChapters(stats, id, ACTIVE_TITLE);
            const old = mine();
            if (!isSignedIn()) { lockForm("Sign in to rate this series."); return; }
            if (!canReview(level, total, read)) {
                lockForm("Read " + Math.min(reviewNeeds(level), total) + " chapters to rate (you read " + read + ").");
                return;
            }
            if (old) {
                picked = old.rating;
                text.value = old.body || "";
                text.disabled = false;
                send.disabled = false;
                note.textContent = "You rated this. You can change it.";
            } else {
                note.textContent = "A star rating is needed. The comment is optional.";
            }
            drawStars();
        }

        function saveReview() {
            if (!picked) { return; }
            const entry = { rating: picked, body: text.value.trim(), ts: Date.now() };
            const all = localAll();
            all[id] = entry;
            saveData("mp_reviews", all);
            note.textContent = "Saved.";
            load();
            if (isSignedIn() && window.SUPABASE) {
                sbUser("POST", "reviews?on_conflict=title_id,user_id", { title_id: id, rating: entry.rating, body: entry.body || null }, "resolution=merge-duplicates").then(function () { note.textContent = "Saved."; load(); }).catch(function (error) { note.textContent = "Saved on this device only. " + error.message; });
            }
        }
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            saveReview();
        });

        document.getElementById("rv-only").addEventListener("click", function () {
            onlyComments = !onlyComments;
            this.classList.toggle("active", onlyComments);
            draw();
        });
        document.querySelectorAll(".rv-sw").forEach(function (btn) {
            btn.addEventListener("click", function () {
                sortBy = btn.dataset.sort;
                document.querySelectorAll(".rv-sw").forEach(function (b) { b.classList.toggle("active", b === btn); });
                draw();
            });
        });

        function load() {
            const own = mine();
            rows = own ? [{ id: null, rating: own.rating, body: own.body, ts: own.ts, mine: true, likes: [], replies: [] }] : [];
            draw();
            if (!online()) { return; }
            const pf = "username,level,creator_level,badge";
            const select = "id,rating,body,created_at,updated_at,user_id,profiles!reviews_profile_fk(" + pf + "),review_likes(user_id),review_replies(id,user_id,body,created_at,updated_at,profiles!review_replies_user_id_fkey(" + pf + "))";
            const plainSelect = select.split(pf).join("username");
            function ask(sel) {
                return fetch(window.SUPABASE.url + "/rest/v1/reviews?title_id=eq." + encodeURIComponent(id) + "&select=" + encodeURIComponent(sel), { headers: { apikey: window.SUPABASE.key } });
            }
            ask(select).then(function (r) { return r.ok ? r : ask(plainSelect); })
                .then(function (r) {
                    if (r.ok) { return r.json(); }
                    return r.text().then(function (body) { throw new Error(r.status + " " + body.slice(0, 160)); });
                })
                .then(function (data) {
                    if (!data) { return; }
                    document.getElementById("rv-status").textContent = "";
                    const me = myId();
                    rows = data.map(function (r) {
                        return {
                            id: r.id,
                            rating: r.rating,
                            body: r.body,
                            uid: r.user_id,
                            name: r.profiles ? r.profiles.username : "",
                            who: r.profiles || {},
                            ts: Date.parse(r.updated_at || r.created_at) || 0,
                            mine: !!me && r.user_id === me,
                            likes: (r.review_likes || []).map(function (l) { return l.user_id; }),
                            replies: (r.review_replies || []).map(function (p) {
                                return { id: p.id, uid: p.user_id, name: p.profiles ? p.profiles.username : "Reader", who: p.profiles || {}, body: p.body, ts: Date.parse(p.updated_at || p.created_at) || 0, mine: !!me && p.user_id === me };
                            })
                        };
                    });
                    draw();
                })
                .catch(function (error) { document.getElementById("rv-status").textContent = "Could not load reviews from the server: " + error.message; });
        }

        setup();
        load();
    })();
}

/* ---------- Public profile page (user.html): read-only ---------- */
if (document.getElementById("u-name")) {
    (function () {
        const uid = new URLSearchParams(location.search).get("u");
        const info = document.getElementById("u-info");
        if (!uid || !window.SUPABASE) { info.textContent = "Profile not found."; return; }
        const base = window.SUPABASE.url + "/rest/v1/";
        const head = { headers: { apikey: window.SUPABASE.key } };
        function get(path) { return fetch(base + path, head).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("no")); }); }
        const full = "profiles?id=eq." + encodeURIComponent(uid) + "&select=username,created_at,level,creator_level,badge,read_seconds,chapters_read,xp";
        get(full).catch(function () { return get("profiles?id=eq." + encodeURIComponent(uid) + "&select=username,created_at"); }).then(function (rows) {
            if (!rows.length) { info.textContent = "Profile not found."; return; }
            const p = rows[0];
            const name = p.username || "Reader";
            document.getElementById("u-name").textContent = name;
            document.title = name + " - Panel Atlas";
            const level = Math.min(5, Math.max(1, Number(p.level) || 1));
            const seconds = Number(p.read_seconds) || 0;
            const hours = seconds / 3600;
            const joined = new Date(p.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });
            info.textContent = "Joined " + joined;
            document.getElementById("u-icon").innerHTML = levelIcon(level);
            document.getElementById("u-badge").textContent = "Level " + level;
            document.getElementById("u-hours").textContent = hours < 10 ? hours.toFixed(1) : String(Math.round(hours));
            document.getElementById("u-chapters").textContent = String(Number(p.chapters_read) || 0);
            const floors = levelFloors();
            const xp = Math.max(Number(p.xp) || 0, floors[level]);
            document.getElementById("u-level").textContent = "LV " + level;
            const fill = document.getElementById("u-bar-fill");
            if (level >= 5) {
                document.getElementById("u-xp").textContent = xp + " XP (max level)";
                fill.style.width = "100%";
            } else {
                document.getElementById("u-xp").textContent = xp + " / " + floors[level + 1] + " XP";
                fill.style.width = Math.min(100, Math.round((xp - floors[level]) / (floors[level + 1] - floors[level]) * 100)) + "%";
            }
            const box = document.getElementById("u-badges");
            function chip(text, on, extra) {
                const c = makeEl("span", "pf-chip" + (on ? " on" : "") + (extra ? " " + extra : ""), text);
                box.appendChild(c);
            }
            if (p.badge) { box.appendChild(makeEl("span", "rv-dev", String(p.badge).slice(0, 16))); }
            const clevel = Number(p.creator_level) || 0;
            if (clevel >= 1 && clevel <= 5) { box.appendChild(makeEl("span", "rv-creator c" + clevel, "C" + clevel + " Creator")); }
            chip("Joined " + joined, true);
            chip("First chapter", (Number(p.chapters_read) || 0) >= 1);
            chip("10 chapters", (Number(p.chapters_read) || 0) >= 10);
            chip("1 hour reader", seconds >= 3600);
        }).catch(function () { info.textContent = "Could not load this profile."; });
        renderReviewProfile(document.getElementById("u-reviews"), uid, false);
    })();
}

/* Keep the profile name on your account so other readers see it */
function pushProfileName() {
    const session = currentSession();
    if (!isSignedIn() || !window.SUPABASE || !session || !session.user) { return; }
    const name = getProfile().name;
    if (!name) { return; }
    sbUser("PATCH", "profiles?id=eq." + session.user.id, { username: name }).catch(function () {});
}

/* Send your profile name to your account once per name, so other readers see it instead of the email name */
(function () {
    try {
        const name = getProfile().name;
        if (!name || !isSignedIn() || localStorage.getItem("mp_name_pushed") === name) { return; }
        const session = currentSession();
        if (!session || !session.user || !window.SUPABASE) { return; }
        sbUser("PATCH", "profiles?id=eq." + session.user.id, { username: name })
            .then(function () { localStorage.setItem("mp_name_pushed", name); })
            .catch(function () {});
    } catch (error) { /* ignore */ }
})();

/* The creator tag is optional: you can hide it in Profile, Creator */
function creatorTagShown() {
    const saved = loadData("mp_creator_tag", true);
    return saved && typeof saved === "object" ? saved.v !== false : saved !== false;
}
/* Send your level, creator level and reading totals to your account so your public profile can show them */
function pushLevels() {
    try {
        const session = currentSession();
        if (!isSignedIn() || !window.SUPABASE || !session || !session.user) { return; }
        const stats = getStats();
        const xp = currentXp(stats);
        const level = levelNow(xp);
        const clevel = isAuthor() && creatorTagShown() ? levelFor(authorXp()) : 0;
        const seconds = Math.floor((stats.seconds || 0) / 600) * 600;
        const chapters = chaptersCounted(stats);
        const stamp = session.user.id + ":" + level + ":" + clevel + ":" + seconds + ":" + chapters + ":" + xp;
        if (localStorage.getItem("mp_levels_pushed") === stamp) { return; }
        const path = "profiles?id=eq." + session.user.id;
        sbUser("PATCH", path, { level: level, creator_level: clevel, read_seconds: seconds, chapters_read: chapters, xp: xp })
            .catch(function () { return sbUser("PATCH", path, { level: level, creator_level: clevel }); })
            .then(function () { localStorage.setItem("mp_levels_pushed", stamp); })
            .catch(function () {});
    } catch (error) { /* ignore */ }
}
pushLevels();
loadNotices();
loadNews();
updateBell();
document.addEventListener("notices-updated", updateBell);
(function () {
    const box = document.getElementById("pf-show-ctag");
    if (!box) { return; }
    box.checked = creatorTagShown();
    box.addEventListener("change", function () {
        saveData("mp_creator_tag", { v: box.checked, t: Date.now() });
        pushLevels();
        showToast(box.checked ? "Creator tag is shown." : "Creator tag is hidden.");
    });
})();

/* Owner only: show or hide the DEV badge next to your name */
(function () {
    const row = document.getElementById("pf-dev-row");
    const box = document.getElementById("pf-show-dev");
    let isOwner = false;
    try { isOwner = localStorage.getItem("mp_is_admin") === "1"; } catch (error) { /* storage blocked */ }
    if (!row || !box || !isOwner) { return; }
    const session = currentSession();
    if (!session || !session.user || !window.SUPABASE) { return; }
    row.hidden = false;
    sbUser("GET", "profiles?id=eq." + session.user.id + "&select=badge").then(function (rows) {
        box.checked = !!(rows && rows[0] && rows[0].badge);
    }).catch(function () {});
    box.addEventListener("change", function () {
        sbUser("PATCH", "profiles?id=eq." + session.user.id, { badge: box.checked ? "DEV" : null }, "return=minimal")
            .then(function () { showToast(box.checked ? "DEV badge is shown." : "DEV badge is hidden."); })
            .catch(function (e) { box.checked = !box.checked; showToast("Could not change: " + e.message); });
    });
})();

/* ---------- Save progress, history, chapters read and folders to the account ---------- */
function mergeAccountData(server, local) {
    const out = {};
    server = server || {};
    /* history: the newest entry for each title wins */
    const hs = server.mp_history || {};
    const hl = local.mp_history || {};
    out.mp_history = Object.assign({}, hs);
    Object.keys(hl).forEach(function (id) {
        if (!out.mp_history[id] || (hl[id].time || 0) >= (out.mp_history[id].time || 0)) { out.mp_history[id] = hl[id]; }
    });
    /* stats: most seconds, all chapters read, best count for each day */
    const ss = server.mp_stats || { seconds: 0, read: [], days: {} };
    const sl = local.mp_stats || { seconds: 0, read: [], days: {} };
    const read = (ss.read || []).slice();
    (sl.read || []).forEach(function (key) { if (read.indexOf(key) === -1) { read.push(key); } });
    const days = Object.assign({}, ss.days || {});
    Object.keys(sl.days || {}).forEach(function (day) {
        const a = Array.isArray(days[day]) ? days[day] : [];
        const b = Array.isArray(sl.days[day]) ? sl.days[day] : [];
        days[day] = a.concat(b.filter(function (k) { return a.indexOf(k) === -1; }));
    });
    const pg = Object.assign({}, ss.pg || {});
    Object.keys(sl.pg || {}).forEach(function (k) { pg[k] = Math.max(Number(pg[k]) || 0, Number(sl.pg[k]) || 0); });
    const dp = Object.assign({}, ss.dp || {});
    Object.keys(sl.dp || {}).forEach(function (d) { dp[d] = Math.max(Number(dp[d]) || 0, Number(sl.dp[d]) || 0); });
    out.mp_stats = { seconds: Math.max(ss.seconds || 0, sl.seconds || 0), read: read, days: days, pg: pg, dp: dp };
    out.mp_progress = Object.assign({}, server.mp_progress || {}, local.mp_progress || {});
    out.mp_lib_meta = Object.assign({}, server.mp_lib_meta || {}, local.mp_lib_meta || {});
    const folders = (server.mp_folders || []).slice();
    (local.mp_folders || []).forEach(function (f) { if (!folders.some(function (g) { return g.id === f.id; })) { folders.push(f); } });
    out.mp_folders = folders.slice(0, 3);
    /* name and creator tag: the one saved most recently wins */
    const newest = function (a, b) { return (Number(b && b.t) || 0) >= (Number(a && a.t) || 0) ? b : a; };
    out.mp_profile = newest(server.mp_profile || {}, local.mp_profile || {});
    if (!out.mp_profile || !Object.keys(out.mp_profile).length) { out.mp_profile = server.mp_profile || local.mp_profile || {}; }
    const tagOf = function (v) { return v && typeof v === "object" ? v : (typeof v === "boolean" ? { v: v, t: 0 } : null); };
    const st = tagOf(server.mp_creator_tag), lt = tagOf(local.mp_creator_tag);
    out.mp_creator_tag = st && lt ? newest(st, lt) : (lt || st || null);
    return out;
}

function localAccountData() {
    const out = {};
    ACCOUNT_KEYS.forEach(function (key) {
        const fallback = key === "mp_folders" ? [] : (key === "mp_stats" ? { seconds: 0, read: [], days: {} } : (key === "mp_creator_tag" ? null : {}));
        out[key] = loadData(key, fallback);
    });
    return out;
}

/* Download, merge with this device, upload. Returns true when this device changed. */
function syncAccountData(reloadWhenChanged) {
    if (!isSignedIn() || !window.SUPABASE) { return Promise.resolve(false); }
    return sbUser("GET", "user_data?select=data").then(function (rows) {
        const server = rows && rows[0] ? rows[0].data : null;
        const local = localAccountData();
        const merged = mergeAccountData(server, local);
        const changedHere = JSON.stringify(merged) !== JSON.stringify(local);
        const changedThere = !server || JSON.stringify(merged) !== JSON.stringify(mergeAccountData(null, server));
        if (changedHere) {
            ACCOUNT_KEYS.forEach(function (key) { try { localStorage.setItem(key, JSON.stringify(merged[key])); } catch (error) {} });
        }
        const upload = changedThere ? sbUser("POST", "user_data?on_conflict=user_id", { data: merged, updated_at: new Date().toISOString() }, "resolution=merge-duplicates,return=minimal") : Promise.resolve();
        return upload.then(function () {
            if (changedHere && reloadWhenChanged) { window.location.reload(); }
            return changedHere;
        });
    });
}

function scheduleDataSync() {
    if (!isSignedIn() || !window.SUPABASE || dataSyncTimer) { return; }
    dataSyncTimer = setTimeout(function () {
        dataSyncTimer = null;
        syncAccountData(false).catch(function () {});
    }, 4000);
}

/* On every page: bring your progress from the account to this device */
syncAccountData(true).catch(function () {});

/* ---------- Contact form: sends the message to the site owner ---------- */
const contactForm = document.querySelector(".contact-form:not(.takedown-form)");
if (contactForm) {
    const status = document.getElementById("contact-status");
    const sendBtn = contactForm.querySelector("button");
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("contact-name").value.trim().slice(0, 100);
        const email = document.getElementById("contact-email").value.trim().slice(0, 200);
        const body = document.getElementById("contact-message").value.trim();
        if (!body) { status.textContent = "Write a message first."; return; }
        if (body.length > 2000) { status.textContent = "The message is too long (2000 letters at most)."; return; }
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = "That email does not look right."; return; }
        const last = Number(loadData("mp_contact_time", 0)) || 0;
        if (Date.now() - last < 30000) { status.textContent = "Please wait a little before sending another message."; return; }
        sendBtn.disabled = true;
        status.textContent = "Sending...";
        sendToServer("messages", { name: name || null, email: email || null, body: body }).then(function () {
            saveData("mp_contact_time", Date.now());
            contactForm.reset();
            status.textContent = "Message sent. Thank you!";
        }).catch(function () {
            status.textContent = "Could not send. Please try again later.";
        }).then(function () { sendBtn.disabled = false; });
    });
}

/* Count one site visit per device per day (a number only, nothing about who you are) */
(function () {
    try {
        if (!window.SUPABASE || location.pathname.indexOf("admin") !== -1) { return; }
        const today = localDay();
        const signed = isSignedIn();
        /* One visit per device per day. If you were counted logged out and then log in, your visit moves to "logged in" instead of counting twice. */
        let state = localStorage.getItem("mp_visit_state") || "";
        if (state.indexOf(today + "|") !== 0) { state = ""; }
        if (!state && localStorage.getItem("mp_visit_day_in") === today) { state = today + "|in"; }
        if (!state && localStorage.getItem("mp_visit_day") === today) { state = today + "|out"; }
        const was = state ? state.split("|")[1] : "";
        if (was === "in" || (was === "out" && !signed)) { return; }
        localStorage.setItem("mp_visit_state", today + "|" + (signed ? "in" : "out"));
        fetch(window.SUPABASE.url + "/rest/v1/rpc/add_visit", {
            method: "POST",
            headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json" },
            body: JSON.stringify({ signed: signed, upgrade: was === "out" })
        }).catch(function () {});
    } catch (error) { /* ignore */ }
})();

/* ---------- Views and Creator XP ---------- */
/* Count one view per title per device per day. Never count your own works. */
if (document.getElementById("reader-bar") && ACTIVE_TITLE && window.SUPABASE && window.TITLES_SOURCE !== "backup") {
    (function () {
        try {
            const today = new Date().toISOString().slice(0, 10);
            const seen = loadData("mp_views", {});
            const session = currentSession();
            const me = session && session.user ? session.user.id : null;
            if (seen[ACTIVE_TITLE.id] === today || (me && ACTIVE_TITLE.uploaded_by === me)) { return; }
            seen[ACTIVE_TITLE.id] = today;
            saveData("mp_views", seen);
            fetch(window.SUPABASE.url + "/rest/v1/rpc/add_view", {
                method: "POST",
                headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json" },
                body: JSON.stringify({ t: ACTIVE_TITLE.id, signed: !!me })
            }).catch(function () {});
        } catch (error) { /* ignore */ }
    })();
}

/* Creator XP: add up the views on the works you uploaded, from the server */
if (document.getElementById("pf-perk-level") && isSignedIn() && window.SUPABASE) {
    (function () {
        const session = currentSession();
        if (!session || !session.user) { return; }
        sbUser("GET", "titles?uploaded_by=eq." + session.user.id + "&approved=eq.true&select=views").then(function (rows) {
            const next = { titles: rows.length, views: rows.reduce(function (sum, r) { return sum + (Number(r.views) || 0); }, 0) };
            const old = authorData() || { titles: 0, views: 0 };
            if (old.titles !== next.titles || old.views !== next.views) {
                saveData("mp_author", next);
                window.location.reload();
            }
        }).catch(function () {});
    })();
}

/* ---------- News page: the list, one article, or one message ---------- */
if (document.getElementById("news-root")) {
    (function () {
        const root = document.getElementById("news-root");
        const params = new URLSearchParams(window.location.search);
        const CLASS = { Changelog: "changelog", Giveaway: "giveaway", Announcement: "announcement" };
        const TABS = [["all", "All"], ["Changelog", "Changelogs"], ["Giveaway", "Giveaways"], ["Announcement", "Announcements"]];

        function chip(category) { return makeEl("span", "news-chip news-" + (CLASS[category] || "announcement"), String(category).toUpperCase()); }
        function note(text) { root.textContent = ""; root.appendChild(makeEl("p", "note", text)); }
        function dateText(value) {
            const d = new Date(value);
            return isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
        }
        function addLinked(parent, line) {
            line.split(/(https?:\/\/[^\s<>"']+)/g).forEach(function (part, i) {
                if (i % 2 === 1) {
                    const link = makeEl("a", "", part);
                    link.href = part;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer nofollow";
                    parent.appendChild(link);
                } else if (part) {
                    parent.appendChild(document.createTextNode(part));
                }
            });
        }
        /* A blank line starts a new paragraph. Lines that start with "- " become a list. Web links become clickable. */
        function addRich(parent, text) {
            String(text).replace(/\r/g, "").split(/\n{2,}/).forEach(function (block) {
                const lines = block.split("\n").filter(function (l) { return l.trim(); });
                if (!lines.length) { return; }
                if (lines.every(function (l) { return /^\s*[-\u2022]\s+/.test(l); })) {
                    const list = makeEl("ul", "news-list");
                    lines.forEach(function (l) {
                        const li = makeEl("li", "");
                        addLinked(li, l.replace(/^\s*[-\u2022]\s+/, ""));
                        list.appendChild(li);
                    });
                    parent.appendChild(list);
                } else {
                    const p = makeEl("p", "news-p");
                    lines.forEach(function (l, i) {
                        if (i) { p.appendChild(document.createElement("br")); }
                        addLinked(p, l);
                    });
                    parent.appendChild(p);
                }
            });
        }
        function navButton(label, href, arrow) {
            const el = makeEl(href ? "a" : "span", "page-btn" + (href ? "" : " disabled"), "");
            if (href) { el.href = href; }
            el.textContent = arrow === "left" ? "\u2039 " + label : arrow === "right" ? label + " \u203A" : label;
            return el;
        }
        function page(crumbParts, titleText, metaText, build, olderHref, middleLabel, middleHref, newerHref) {
            root.textContent = "";
            const crumb = makeEl("nav", "news-crumb");
            crumbParts.forEach(function (part, i) {
                if (i) { crumb.appendChild(document.createTextNode(" \u203A ")); }
                crumb.appendChild(part);
            });
            root.appendChild(crumb);
            root.appendChild(makeEl("h2", "news-title", titleText));
            if (metaText) { root.appendChild(makeEl("p", "news-meta", metaText)); }
            root.appendChild(makeEl("hr", "news-line"));
            const body = makeEl("div", "news-body");
            build(body);
            root.appendChild(body);
            const bar = makeEl("div", "news-nav");
            bar.appendChild(navButton("Previous", olderHref, "left"));
            bar.appendChild(navButton(middleLabel, middleHref));
            bar.appendChild(navButton("Next", newerHref, "right"));
            root.appendChild(bar);
            document.title = titleText + " - Panel Atlas";
        }
        function link(text, href) { const a = makeEl("a", "", text); a.href = href; return a; }

        /* One news article */
        function showArticle(id) {
            note("Loading...");
            Promise.all([
                window.sbGet("news?id=eq." + id + "&select=id,category,title,body,created_at"),
                window.sbGet("news?select=id&order=created_at.desc&limit=200")
            ]).then(function (results) {
                const item = results[0] && results[0][0];
                if (!item) { note("This news is no longer here."); root.appendChild(link("See all news", "news.html")); return; }
                const ids = results[1].map(function (r) { return r.id; });
                const at = ids.indexOf(item.id);
                const older = at >= 0 && at + 1 < ids.length ? "news.html?id=" + ids[at + 1] : "";
                const newer = at > 0 ? "news.html?id=" + ids[at - 1] : "";
                const tag = makeEl("span", "news-tag");
                tag.appendChild(document.createTextNode("#" + item.id + " "));
                tag.appendChild(chip(item.category));
                page([link("News", "news.html"), tag], item.title, "Posted " + dateText(item.created_at) + " \u00B7 " + timeAgo(item.created_at), function (body) {
                    addRich(body, item.body);
                }, older, "All News", "news.html", newer);
            }).catch(function () { note("Could not load the news. Try again in a moment."); });
        }

        /* One message to you (a reply to your report, a decision about your series) */
        function showMessage(key) {
            const all = getNotifications();
            const mine = all.map(function (item, index) { return { item: item, key: noteKey(item, index) }; }).filter(function (x) { return !x.item.news; });
            const at = mine.findIndex(function (x) { return x.key === key; });
            if (at < 0) {
                note("This notification is no longer here.");
                root.appendChild(link("See all notifications", "profile.html#notifications"));
                return;
            }
            const item = mine[at].item;
            const older = at + 1 < mine.length ? "news.html?n=" + encodeURIComponent(mine[at + 1].key) : "";
            const newer = at > 0 ? "news.html?n=" + encodeURIComponent(mine[at - 1].key) : "";
            page([link("Notifications", "profile.html#notifications"), makeEl("span", "", "Message")], "Message", dateText(item.time) + (timeAgo(item.time) ? " \u00B7 " + timeAgo(item.time) : ""), function (body) {
                addRich(body, item.text);
            }, older, "All Notifications", "profile.html#notifications", newer);
        }

        /* The list of all news, with tabs */
        function showList() {
            root.textContent = "";
            const head = makeEl("h2", "page-title", "News");
            root.appendChild(head);
            const nav = makeEl("nav", "pf-tabs");
            const cards = makeEl("div", "news-cards");
            let rows = null;
            let tab = "all";
            function draw() {
                cards.textContent = "";
                if (!rows) { cards.appendChild(makeEl("p", "note", "Loading...")); return; }
                const shown = rows.filter(function (r) { return tab === "all" || r.category === tab; });
                if (!shown.length) { cards.appendChild(makeEl("p", "note", "Nothing here yet.")); return; }
                shown.forEach(function (r) {
                    const card = makeEl("a", "news-card news-" + (CLASS[r.category] || "announcement"));
                    card.href = "news.html?id=" + r.id;
                    const top = makeEl("div", "news-card-top");
                    top.appendChild(chip(r.category));
                    top.appendChild(makeEl("small", "", timeAgo(r.created_at)));
                    card.appendChild(top);
                    card.appendChild(makeEl("h3", "news-card-title", r.title));
                    const flat = String(r.body).replace(/^\s*[-\u2022]\s+/gm, "").replace(/\s+/g, " ").trim();
                    card.appendChild(makeEl("p", "news-card-text", flat.length > 140 ? flat.slice(0, 140).trim() + "\u2026" : flat));
                    card.appendChild(makeEl("span", "news-more", "Read More \u2192"));
                    cards.appendChild(card);
                });
            }
            TABS.forEach(function (pair) {
                const button = makeEl("button", "pf-tab" + (pair[0] === tab ? " active" : ""), pair[1]);
                button.type = "button";
                button.addEventListener("click", function () {
                    tab = pair[0];
                    Array.from(nav.children).forEach(function (b) { b.classList.toggle("active", b === button); });
                    draw();
                });
                nav.appendChild(button);
            });
            root.appendChild(nav);
            root.appendChild(cards);
            draw();
            window.sbGet("news?select=id,category,title,body,created_at&order=created_at.desc&limit=50").then(function (list) {
                rows = list;
                draw();
            }).catch(function () { cards.textContent = ""; cards.appendChild(makeEl("p", "note", "Could not load the news. Try again in a moment.")); });
        }

        const id = params.get("id");
        const key = params.get("n");
        if (id && /^\d+$/.test(id)) { showArticle(id); }
        else if (key) { showMessage(key); }
        else { showList(); }
    })();
}

/* ---------- Admin page: approve or reject series and chapters (site owner only) ---------- */
if (document.getElementById("admin-root")) {
    (function () {
        const root = document.getElementById("admin-root");
        const say = function (text) { root.textContent = ""; root.appendChild(makeEl("p", "note", text)); };
        if (!isSignedIn()) { say("Log in first."); return; }
        sbUser("GET", "admins?select=user_id").then(function (rows) {
            if (!rows || !rows.length) { say("This page is only for the site owner."); return; }
            buildTabs();
            load();
            loadStats();
            loadUsage();
            buildNews();
        }).catch(function () { say("Could not check your account."); });

        let reviewPanel, seriesPanel, reportsPanel, newsPanel, statsPanel, usagePanel;
        function buildTabs() {
            root.textContent = "";
            const nav = makeEl("nav", "pf-tabs");
            const panels = {};
            [["review", "Review"], ["series", "Series"], ["reports", "Reports"], ["news", "News"], ["stats", "Stats"], ["usage", "Usage"]].forEach(function (pair, index) {
                const button = makeEl("button", "pf-tab" + (index === 0 ? " active" : ""), pair[1]);
                button.type = "button";
                const panel = makeEl("div", "adm-panel");
                panel.hidden = index !== 0;
                panels[pair[0]] = panel;
                button.addEventListener("click", function () {
                    Array.from(nav.children).forEach(function (b) { b.classList.toggle("active", b === button); });
                    Object.keys(panels).forEach(function (key) { panels[key].hidden = panels[key] !== panel; });
                });
                nav.appendChild(button);
            });
            root.appendChild(nav);
            reviewPanel = panels.review;
            seriesPanel = panels.series;
            reportsPanel = panels.reports;
            newsPanel = panels.news;
            statsPanel = panels.stats;
            usagePanel = panels.usage;
            root.appendChild(reviewPanel);
            root.appendChild(seriesPanel);
            root.appendChild(reportsPanel);
            root.appendChild(newsPanel);
            root.appendChild(statsPanel);
            root.appendChild(usagePanel);
        }
        /* ----- Stats: swipe sub-sections, numbers split by login, and a graph that stays hidden until you ask ----- */
        function dayText(date) { return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0"); }
        function lastDays(count) {
            const out = [];
            for (let i = count - 1; i >= 0; i -= 1) { const d = new Date(); d.setDate(d.getDate() - i); out.push(dayText(d)); }
            return out;
        }
        function sumRows(rows, key, days) {
            const set = days ? new Set(days) : null;
            return rows.reduce(function (sum, r) { return (!set || set.has(String(r.d).slice(0, 10))) ? sum + (Number(r[key]) || 0) : sum; }, 0);
        }
        function table(headers, rows) {
            const wrap = makeEl("div", "adm-table");
            const head = makeEl("div", "adm-trow adm-thead");
            ["" ].concat(headers).forEach(function (h) { head.appendChild(makeEl("span", "", h)); });
            wrap.appendChild(head);
            rows.forEach(function (row) {
                const line = makeEl("div", "adm-trow");
                row.forEach(function (cell, i) { line.appendChild(makeEl(i === 0 ? "span" : "b", i === 0 ? "adm-tlabel" : "", String(cell))); });
                wrap.appendChild(line);
            });
            return wrap;
        }
        function tiles(pairs) {
            const grid = makeEl("div", "adm-stats");
            pairs.forEach(function (pair) {
                const box = makeEl("div", "adm-stat");
                box.appendChild(makeEl("b", "", String(pair[1] === undefined || pair[1] === null ? 0 : pair[1])));
                box.appendChild(makeEl("span", "", pair[0]));
                grid.appendChild(box);
            });
            return grid;
        }
        /* A small column chart drawn with SVG. Stacked when there is more than one series. */
        function columnChart(labels, series) {
            const W = 320, H = 170, left = 30, bottom = 22, top = 8;
            const totals = labels.map(function (_, i) { return series.reduce(function (sum, s) { return sum + (s.values[i] || 0); }, 0); });
            const max = Math.max(1, Math.max.apply(null, totals));
            const NS = "http://www.w3.org/2000/svg";
            const svg = document.createElementNS(NS, "svg");
            svg.setAttribute("viewBox", "0 0 " + W + " " + H);
            svg.setAttribute("class", "adm-chart");
            function add(tag, attrs, text) {
                const el = document.createElementNS(NS, tag);
                Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
                if (text !== undefined) { el.textContent = text; }
                svg.appendChild(el);
                return el;
            }
            const plotH = H - bottom - top;
            [0, 0.5, 1].forEach(function (f) {
                const y = top + plotH * (1 - f);
                add("line", { x1: left, x2: W, y1: y, y2: y, stroke: "currentColor", "stroke-opacity": "0.2" });
                add("text", { x: left - 4, y: y + 3, "text-anchor": "end", "font-size": "9", fill: "currentColor" }, String(Math.round(max * f)));
            });
            const slot = (W - left) / labels.length;
            const barW = Math.max(3, slot * 0.7);
            labels.forEach(function (label, i) {
                let y = top + plotH;
                series.forEach(function (s) {
                    const v = s.values[i] || 0;
                    const h = plotH * v / max;
                    if (h > 0) { add("rect", { x: left + slot * i + (slot - barW) / 2, y: y - h, width: barW, height: h, fill: s.color, rx: "2" }); }
                    y -= h;
                });
                if (labels.length <= 8 || i % 2 === 0) { add("text", { x: left + slot * i + slot / 2, y: H - 6, "text-anchor": "middle", "font-size": "8.5", fill: "currentColor" }, label.slice(5)); }
            });
            return svg;
        }
        /* A line chart (optionally filled) for trends over time. Dots show each day. */
        function lineChart(labels, series, fill) {
            const W = 320, H = 170, left = 30, bottom = 22, top = 8, right = 8;
            const max = Math.max(1, Math.max.apply(null, series.map(function (s) { return Math.max.apply(null, s.values.concat([0])); })));
            const NS = "http://www.w3.org/2000/svg";
            const svg = document.createElementNS(NS, "svg");
            svg.setAttribute("viewBox", "0 0 " + W + " " + H);
            svg.setAttribute("class", "adm-chart");
            function add(tag, attrs, text) {
                const el = document.createElementNS(NS, tag);
                Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
                if (text !== undefined) { el.textContent = text; }
                svg.appendChild(el);
                return el;
            }
            const plotH = H - bottom - top, plotW = W - left - right;
            [0, 0.5, 1].forEach(function (f) {
                const y = top + plotH * (1 - f);
                add("line", { x1: left, x2: W - right, y1: y, y2: y, stroke: "currentColor", "stroke-opacity": "0.2" });
                add("text", { x: left - 4, y: y + 3, "text-anchor": "end", "font-size": "9", fill: "currentColor" }, String(Math.round(max * f)));
            });
            const step = labels.length > 1 ? plotW / (labels.length - 1) : 0;
            function px(i) { return left + step * i; }
            function py(v) { return top + plotH * (1 - v / max); }
            labels.forEach(function (label, i) {
                if (labels.length <= 8 || i % 2 === 0) { add("text", { x: px(i), y: H - 6, "text-anchor": "middle", "font-size": "8.5", fill: "currentColor" }, label.slice(5)); }
            });
            series.forEach(function (s) {
                const pts = labels.map(function (_, i) { return px(i) + "," + py(s.values[i] || 0); });
                if (fill) { add("polygon", { points: left + "," + (top + plotH) + " " + pts.join(" ") + " " + px(labels.length - 1) + "," + (top + plotH), fill: s.color, "fill-opacity": "0.2" }); }
                add("polyline", { points: pts.join(" "), fill: "none", stroke: s.color, "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" });
                labels.forEach(function (_, i) { add("circle", { cx: px(i), cy: py(s.values[i] || 0), r: "2.5", fill: s.color }); });
            });
            return svg;
        }
        /* A donut for a share of a whole, with the total in the middle. */
        function donutChart(parts) {
            const total = parts.reduce(function (n, p) { return n + p.value; }, 0);
            const NS = "http://www.w3.org/2000/svg";
            const svg = document.createElementNS(NS, "svg");
            svg.setAttribute("viewBox", "0 0 120 120");
            svg.setAttribute("class", "adm-chart adm-donut");
            const R = 44, C = 2 * Math.PI * R;
            function add(tag, attrs, text) {
                const el = document.createElementNS(NS, tag);
                Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
                if (text !== undefined) { el.textContent = text; }
                svg.appendChild(el);
            }
            add("circle", { cx: 60, cy: 60, r: R, fill: "none", stroke: "currentColor", "stroke-opacity": "0.15", "stroke-width": 16 });
            let offset = 0;
            parts.forEach(function (p) {
                if (!total || !p.value) { return; }
                const len = C * p.value / total;
                add("circle", { cx: 60, cy: 60, r: R, fill: "none", stroke: p.color, "stroke-width": 16, "stroke-dasharray": len + " " + (C - len), "stroke-dashoffset": -offset, transform: "rotate(-90 60 60)" });
                offset += len;
            });
            add("text", { x: 60, y: 66, "text-anchor": "middle", "font-size": "18", "font-weight": "700", fill: "currentColor" }, String(total));
            return svg;
        }
        function barList(items) {
            const box = makeEl("div", "adm-bars");
            const max = Math.max(1, Math.max.apply(null, items.map(function (i) { return i.views; })));
            items.forEach(function (item) {
                const row = makeEl("div", "adm-bar-row");
                row.appendChild(makeEl("span", "adm-bar-name", item.name));
                const track = makeEl("div", "adm-bar-track");
                const fill = makeEl("div", "adm-bar-fill");
                fill.style.width = Math.max(2, 100 * item.views / max) + "%";
                track.appendChild(fill);
                row.appendChild(track);
                row.appendChild(makeEl("b", "", String(item.views)));
                box.appendChild(row);
            });
            return box;
        }
        function legend(series) {
            const box = makeEl("div", "adm-legend");
            series.forEach(function (s) {
                const item = makeEl("span", "", s.name);
                const dot = makeEl("i", "");
                dot.style.background = s.color;
                item.insertBefore(dot, item.firstChild);
                box.appendChild(item);
            });
            return box;
        }
        function withGraph(holder, makeGraph) {
            const graphBox = makeEl("div", "adm-graph");
            graphBox.hidden = true;
            const toggle = smallBtn("Show graph", function () {
                graphBox.hidden = !graphBox.hidden;
                toggle.textContent = graphBox.hidden ? "Show graph" : "Hide graph";
                if (!graphBox.hidden && !graphBox.dataset.ready) { graphBox.dataset.ready = "1"; makeGraph(graphBox); }
            });
            holder.appendChild(toggle);
            holder.appendChild(graphBox);
        }
        /* ----- Usage: how full the free Supabase plan is ----- */
        function sizeText(bytes) {
            const n = Number(bytes) || 0;
            if (n >= 1073741824) { return (n / 1073741824).toFixed(2) + " GB"; }
            if (n >= 1048576) { return (n / 1048576).toFixed(1) + " MB"; }
            return Math.round(n / 1024) + " KB";
        }
        function meter(label, used, limit, usedText, limitText) {
            const row = makeEl("div", "use-row");
            const pct = Math.min(100, (used / limit) * 100);
            row.appendChild(makeEl("p", "", label + ": " + usedText + " of " + limitText + " (" + pct.toFixed(1) + "%)"));
            const bar = makeEl("div", "use-bar");
            const fill = makeEl("div", "use-fill");
            fill.style.width = Math.max(1, pct) + "%";
            fill.style.background = pct >= 90 ? "#ef4444" : (pct >= 70 ? "#f59e0b" : "#22c55e");
            bar.appendChild(fill);
            row.appendChild(bar);
            return row;
        }
        function loadUsage() {
            usagePanel.textContent = "";
            usagePanel.appendChild(makeEl("p", "note", "Loading..."));
            sbUser("POST", "rpc/admin_usage", {}).then(function (u) {
                usagePanel.textContent = "";
                const box = makeEl("div", "pf-box");
                box.appendChild(meter("Database", Number(u.db_bytes), 500 * 1048576, sizeText(u.db_bytes), "500 MB"));
                box.appendChild(meter("File storage", Number(u.storage_bytes), 1073741824, sizeText(u.storage_bytes) + " in " + u.files + " files", "1 GB"));
                box.appendChild(meter("Accounts", Number(u.accounts), 50000, String(u.accounts), "50,000"));
                usagePanel.appendChild(box);
                usagePanel.appendChild(makeEl("h3", "", "Most storage used"));
                const top = u.top || [];
                if (!top.length) { usagePanel.appendChild(makeEl("p", "note", "No files yet.")); }
                top.forEach(function (t) { usagePanel.appendChild(makeEl("p", "", t.name + " · " + sizeText(t.bytes) + " · " + t.files + " files")); });
                usagePanel.appendChild(makeEl("h3", "", "Storage by series"));
                const bySeries = u.series || [];
                if (!bySeries.length) { usagePanel.appendChild(makeEl("p", "note", u.series ? "No files yet." : "Run the new usage SQL to see this list.")); }
                bySeries.forEach(function (t) { usagePanel.appendChild(makeEl("p", "", t.series + " (" + (t.owner || "?") + ") · " + sizeText(t.bytes) + " · " + t.files + " files")); });
                usagePanel.appendChild(makeEl("p", "note", "Downloads (5 GB a month) and monthly active users are only in the Supabase dashboard: Settings, then Usage. Accounts here is the total, not monthly active."));
            }).catch(function () {
                usagePanel.textContent = "";
                usagePanel.appendChild(makeEl("p", "note", "Not ready. Run the usage SQL in Supabase first."));
            });
        }
        function loadStats() {
            statsPanel.textContent = "";
            statsPanel.appendChild(makeEl("p", "note", "Loading numbers..."));
            Promise.all([sbUser("POST", "rpc/admin_stats", {}), sbUser("POST", "rpc/admin_stats2", {}).catch(function () { return null; })]).then(function (both) {
                const d = both[0], x = both[1];
                statsPanel.textContent = "";
                const subs = makeEl("div", "adm-subs");
                const body = makeEl("div", "adm-sub-body");
                statsPanel.appendChild(subs);
                statsPanel.appendChild(body);
                const today = dayText(new Date());
                const week = lastDays(7), month = lastDays(30), fortnight = lastDays(14);
                function perDay(rows, key, days) {
                    return days.map(function (day) { return sumRows(rows, key, [day]); });
                }
                function triRows(visitRows, outKey, inKey, outAll, inAll) {
                    const r = function (label, days) { const o = sumRows(visitRows, outKey, days), i = sumRows(visitRows, inKey, days); return [label, o, i, o + i]; };
                    return [r("Today", [today]), r("Last 7 days", week), r("Last 30 days", month), ["All time", outAll, inAll, outAll + inAll]];
                }
                const sections = [
                    ["Visitors", function (box) {
                        if (!x) { box.appendChild(makeEl("p", "note", "Run stats2.sql in Supabase to split visitors by login.")); return; }
                        box.appendChild(table(["No login", "Logged in", "Total"], triRows(x.visit_days, "o", "i", sumRows(x.visit_days, "o"), sumRows(x.visit_days, "i"))));
                        box.appendChild(makeEl("p", "note", "A device is counted once per day. If someone visits logged out and then logs in the same day, they move to the Logged in column."));
                        const series = [{ name: "No login", color: "#64748b", values: perDay(x.visit_days, "o", fortnight) }, { name: "Logged in", color: "#22c55e", values: perDay(x.visit_days, "i", fortnight) }];
                        withGraph(box, function (g) { g.appendChild(makeEl("p", "note", "Visitors per day, last 14 days")); g.appendChild(lineChart(fortnight, series, false)); g.appendChild(legend(series)); });
                    }],
                    ["Views", function (box) {
                        if (!x) { box.appendChild(makeEl("p", "note", "Run stats2.sql in Supabase to split views by login.")); return; }
                        const inAll = sumRows(x.view_days, "i");
                        const outAll = Math.max(0, (Number(x.views_total) || 0) - inAll);
                        box.appendChild(table(["No login", "Logged in", "Total"], triRows(x.view_days, "o", "i", outAll, inAll)));
                        box.appendChild(makeEl("p", "note", "A view is a chapter opened. Views from before this split count as no login. Your own works are never counted."));
                        const series = [{ name: "No login", color: "#64748b", values: perDay(x.view_days, "o", fortnight) }, { name: "Logged in", color: "#22c55e", values: perDay(x.view_days, "i", fortnight) }];
                        withGraph(box, function (g) { g.appendChild(makeEl("p", "note", "Views per day, last 14 days")); g.appendChild(columnChart(fortnight, series)); g.appendChild(legend(series)); });
                    }],
                    ["Accounts", function (box) {
                        const rows = x ? x.account_days.map(function (r) { return { d: r.d, n: r.n }; }) : [];
                        box.appendChild(tiles([["Accounts", d.accounts], ["New today", x ? sumRows(rows, "n", [today]) : "-"], ["New (7 days)", d.new_accounts_7], ["Creators", d.creators]]));
                        if (!x) { box.appendChild(makeEl("p", "note", "Run stats2.sql in Supabase for the account graph.")); return; }
                        const series = [{ name: "New accounts", color: "#3b82f6", values: perDay(rows, "n", fortnight) }];
                        withGraph(box, function (g) { g.appendChild(makeEl("p", "note", "New accounts per day, last 14 days")); g.appendChild(lineChart(fortnight, series, true)); });
                    }],
                    ["Content", function (box) {
                        box.appendChild(tiles([["Series live", d.series], ["Series waiting", d.waiting_series], ["Chapters live", d.chapters], ["Chapters waiting", d.waiting_chapters]]));
                        if (!x) { box.appendChild(makeEl("p", "note", "Run stats2.sql in Supabase for the series graph.")); return; }
                        withGraph(box, function (g) { g.appendChild(makeEl("p", "note", "Chapters: live and waiting")); const ch = [{ name: "Live", color: "#22c55e", value: Number(d.chapters) || 0 }, { name: "Waiting", color: "#f59e0b", value: Number(d.waiting_chapters) || 0 }]; g.appendChild(donutChart(ch)); g.appendChild(legend(ch)); g.appendChild(makeEl("p", "note", "Most viewed series")); g.appendChild(barList(x.top_series)); });
                    }],
                    ["Activity", function (box) {
                        if (!x) { box.appendChild(tiles([["Reviews", d.reviews], ["Reports", d.reports], ["Messages", d.messages]])); box.appendChild(makeEl("p", "note", "Run stats2.sql in Supabase for the activity graph.")); return; }
                        const rows = [["Today", [today]], ["Last 7 days", week], ["Last 30 days", month], ["All time", null]].map(function (p) {
                            return [p[0], sumRows(x.review_days, "n", p[1]), sumRows(x.report_days, "n", p[1]), sumRows(x.message_days, "n", p[1])];
                        });
                        box.appendChild(table(["Reviews", "Reports", "Messages"], rows));
                        const series = [{ name: "Reviews", color: "#3b82f6", values: perDay(x.review_days, "n", fortnight) }, { name: "Reports", color: "#ef4444", values: perDay(x.report_days, "n", fortnight) }, { name: "Messages", color: "#f59e0b", values: perDay(x.message_days, "n", fortnight) }];
                        withGraph(box, function (g) { g.appendChild(makeEl("p", "note", "Reviews, reports and messages per day, last 14 days")); g.appendChild(lineChart(fortnight, series, false)); g.appendChild(legend(series)); });
                    }]
                ];
                const subButtons = [];
                function openSection(index) {
                    subButtons.forEach(function (b, i) { b.classList.toggle("active", i === index); });
                    body.textContent = "";
                    sections[index][1](body);
                }
                sections.forEach(function (section, index) {
                    const b = makeEl("button", "adm-sub", section[0]);
                    b.type = "button";
                    b.addEventListener("click", function () { openSection(index); });
                    subs.appendChild(b);
                    subButtons.push(b);
                });
                openSection(0);
            }).catch(function () {
                statsPanel.textContent = "";
                statsPanel.appendChild(makeEl("p", "note", "The numbers are not ready. Run stats.sql in Supabase first."));
            });
        }

        function load() {
            reviewPanel.textContent = "";
            seriesPanel.textContent = "";
            reportsPanel.textContent = "";
            reviewPanel.appendChild(smallBtn("Refresh the list", function () { load(); loadUsage(); }));
            sbUser("GET", "titles?select=id,name,approved,author,artist,license,ai,source,summary,genres,formats,tags,cover,views,uploaded_by,released,added,updated,chapters(id,number,title,pages,approved,publish_at)&order=added.desc").then(function (titles) {
                const pending = titles.filter(function (t) { return !t.approved; });
                const approvable = pending.filter(function (t) { return t.chapters.length > 0; });
                const chapterOnly = titles.filter(function (t) { return t.approved && t.chapters.some(function (c) { return !c.approved; }); });
                reviewPanel.appendChild(makeEl("h3", "", "Waiting series (" + pending.length + ")"));
                if (!pending.length) { reviewPanel.appendChild(makeEl("p", "note", "Nothing is waiting.")); }
                if (approvable.length > 1) {
                    reviewPanel.appendChild(smallBtn("Approve all " + approvable.length + " series", function () {
                        if (!window.confirm("Approve all " + approvable.length + " waiting series and their chapters? Series with 0 chapters are skipped.")) { return; }
                        sbUser("PATCH", "chapters?title_id=in." + encodeURIComponent(idList(approvable)), { approved: true })
                            .then(function () { return sbUser("PATCH", "titles?id=in." + encodeURIComponent(idList(approvable)), { approved: true, updated: new Date().toISOString().slice(0, 10) }); })
                            .then(function () { return Promise.all(approvable.map(function (t) { return tellCreator(t.uploaded_by, "Your series \"" + t.name + "\" was approved and is now live."); })); })
                            .then(load).catch(function (e) { showToast(e.message); });
                    }));
                }
                pending.forEach(function (t) { reviewPanel.appendChild(seriesCard(t, false)); });
                reviewPanel.appendChild(makeEl("h3", "", "Waiting chapters (" + chapterOnly.length + " series)"));
                if (!chapterOnly.length) { reviewPanel.appendChild(makeEl("p", "note", "Nothing is waiting.")); }
                const waitingCount = chapterOnly.reduce(function (n, t) { return n + t.chapters.filter(function (c) { return !c.approved; }).length; }, 0);
                if (waitingCount > 1) {
                    reviewPanel.appendChild(smallBtn("Approve all " + waitingCount + " chapters", function () {
                        if (!window.confirm("Approve all " + waitingCount + " waiting chapters?")) { return; }
                        sbUser("PATCH", "chapters?approved=eq.false&title_id=in." + encodeURIComponent(idList(chapterOnly)), { approved: true })
                            .then(function () { return sbUser("PATCH", "titles?id=in." + encodeURIComponent(idList(chapterOnly)), { updated: new Date().toISOString().slice(0, 10) }, "return=minimal"); })
                            .then(function () { return Promise.all(chapterOnly.map(function (t) { return tellCreator(t.uploaded_by, "New chapters of \"" + t.name + "\" were approved and are now live."); })); })
                            .then(load).catch(function (e) { showToast(e.message); });
                    }));
                }
                chapterOnly.forEach(function (t) { reviewPanel.appendChild(seriesCard(t, true)); });
                const live = titles.filter(function (t) { return t.approved; });
                seriesPanel.appendChild(makeEl("h3", "", "Live series (" + live.length + ")"));
                live.forEach(function (t) {
                    const card = makeEl("div", "pf-box");
                    const head = makeEl("div", "adm-head");
                    if (t.cover) {
                        const img = document.createElement("img");
                        img.src = t.cover;
                        img.alt = "Cover";
                        head.appendChild(img);
                    }
                    const text = makeEl("div", "adm-head-text");
                    const nameLine = makeEl("p", "", t.name);
                    nameLine.style.fontWeight = "700";
                    text.appendChild(nameLine);
                    text.appendChild(makeEl("p", "note", "Views: " + (t.views || 0) + " · " + t.chapters.length + " chapters"));
                    text.appendChild(makeEl("p", "note", "Uploaded by " + (t.author || "?") + " · " + t.id));
                    head.appendChild(text);
                    card.appendChild(head);
                    card.appendChild(genreEditor(t, true));
                    const delRow = makeEl("div", "adm-btns adm-series-btns");
                    addSeriesButtons(delRow, t);
                    card.appendChild(delRow);
                    seriesPanel.appendChild(card);
                });
                const changeBox = makeEl("div", "");
                reviewPanel.appendChild(changeBox);
                sbUser("GET", "chapter_changes?select=chapter_id,user_id,pages,created_at,chapters(id,number,title,pages,titles(name))&order=created_at.asc").then(function (list) {
                    changeBox.appendChild(makeEl("h3", "", "Changed chapters (" + list.length + ")"));
                    if (!list.length) { changeBox.appendChild(makeEl("p", "note", "Nothing is waiting.")); }
                    list.forEach(function (ch) {
                        const c = ch.chapters || {};
                        const label = (c.titles ? c.titles.name + " · " : "") + (c.title || "chapter");
                        const card = makeEl("div", "pf-box");
                        card.appendChild(makeEl("p", "", label));
                        card.appendChild(makeEl("p", "note", ch.pages.length + " new pages to replace " + (c.pages || []).length + " old pages"));
                        const strip = makeEl("div", "admin-strip");
                        strip.hidden = true;
                        const below = makeEl("div", "rv-actions");
                        const bar = makeEl("div", "rv-actions");
                        bar.appendChild(smallBtn("Read it", function () {
                            if (!strip.dataset.ready) {
                                strip.dataset.ready = "1";
                                ch.pages.forEach(function (url) {
                                    const img = document.createElement("img");
                                    img.loading = "lazy";
                                    img.src = url;
                                    img.alt = "";
                                    strip.insertBefore(img, below);
                                });
                            }
                            strip.hidden = !strip.hidden;
                        }));
                        function decisionButtons(where) {
                            where.appendChild(smallBtn("Approve change", function () {
                                sbUser("PATCH", "chapters?id=eq." + ch.chapter_id, { pages: ch.pages }, "return=minimal")
                                    .then(function () { return deleteStoredFiles(c.pages || []); })
                                    .then(function () { return sbUser("DELETE", "chapter_changes?chapter_id=eq." + ch.chapter_id); })
                                    .then(function () { return tellCreator(ch.user_id, "Your new pages for \"" + label + "\" were approved and replaced the old pages."); })
                                    .then(load).catch(function (e) { showToast(e.message); });
                            }));
                            where.appendChild(smallBtn("Reject change", function () {
                                const reason = askReason("the new pages of " + label);
                                if (!reason) { showToast("Rejecting needs a reason."); return; }
                                tellCreator(ch.user_id, "Your new pages for \"" + label + "\" were not accepted, so the old pages stay. Reason: " + reason)
                                    .then(function () { return deleteStoredFiles(ch.pages); })
                                    .then(function () { return sbUser("DELETE", "chapter_changes?chapter_id=eq." + ch.chapter_id); })
                                    .then(load).catch(function (e) { showToast(e.message); });
                            }));
                        }
                        decisionButtons(bar);
                        card.appendChild(bar);
                        card.appendChild(strip);
                        decisionButtons(below);
                        strip.appendChild(below);
                        changeBox.appendChild(card);
                    });
                }).catch(function () { /* table not created yet */ });
                return Promise.all([
                    sbUser("GET", "reports?select=id,user_id,title_id,chapter,reason,note,created_at&order=created_at.desc&limit=50"),
                    sbUser("GET", "messages?select=name,email,body,created_at&order=created_at.desc&limit=50")
                ]);
            }).then(function (both) {
                reportsPanel.appendChild(makeEl("h3", "", "Reports (" + both[0].length + ")"));
                both[0].forEach(function (r) {
                    reportsPanel.appendChild(reportCard(r));
                });
                reportsPanel.appendChild(makeEl("h3", "", "Messages (" + both[1].length + ")"));
                both[1].forEach(function (m) {
                    reportsPanel.appendChild(makeEl("div", "pf-box", (m.name || "No name") + " · " + (m.email || "no email") + " · " + new Date(m.created_at).toLocaleDateString() + "\n" + m.body));
                });
            }).catch(function (e) {
                reviewPanel.appendChild(makeEl("p", "note", "Could not load the review list: " + e.message));
                reportsPanel.appendChild(makeEl("p", "note", "Could not load: " + e.message));
            });
        }

        /* ----- News: post a changelog, giveaway or announcement; everyone sees it in their notifications ----- */
        function buildNews() {
            newsPanel.textContent = "";
            const category = makeEl("select", "pf-input");
            [["Changelog", "Changelog (what is new on the site)"], ["Announcement", "Announcement"], ["Giveaway", "Giveaway"]].forEach(function (pair) {
                const option = makeEl("option", "", pair[1]);
                option.value = pair[0];
                category.appendChild(option);
            });
            const title = makeEl("input", "pf-input");
            title.placeholder = "Title";
            title.maxLength = 120;
            const body = makeEl("textarea", "pf-input");
            body.placeholder = "Write the news here";
            body.rows = 8;
            body.maxLength = 6000;
            const post = okBtn("Post news", function () {
                const row = { category: category.value, title: title.value.trim(), body: body.value.trim() };
                if (!row.title || !row.body) { showToast("Add a title and some text."); return; }
                post.disabled = true;
                sbUser("POST", "news", row, "return=minimal").then(function () {
                    title.value = "";
                    body.value = "";
                    try { localStorage.removeItem("mp_news_time"); } catch (error) { /* ignore */ }
                    showToast("News posted.");
                    drawNews();
                }).catch(function (e) { showToast("Could not post: " + e.message); }).then(function () { post.disabled = false; });
            });
            newsPanel.appendChild(category);
            newsPanel.appendChild(title);
            newsPanel.appendChild(body);
            newsPanel.appendChild(makeEl("p", "note", "A blank line starts a new paragraph. A line that starts with - becomes a bullet. A link that starts with https:// becomes clickable."));
            newsPanel.appendChild(post);
            newsPanel.appendChild(makeEl("h3", "", "Posted news"));
            const list = makeEl("div", "");
            newsPanel.appendChild(list);
            function drawNews() {
                window.sbGet("news?select=id,category,title,created_at&order=created_at.desc&limit=50").then(function (rows) {
                    list.textContent = "";
                    if (!rows.length) { list.appendChild(makeEl("p", "note", "Nothing posted yet.")); return; }
                    rows.forEach(function (r) {
                        const card = makeEl("div", "pf-box");
                        card.appendChild(makeEl("p", "", "#" + r.id + " \u00B7 " + r.category + " \u00B7 " + r.title + " \u00B7 " + new Date(r.created_at).toLocaleDateString()));
                        const bar = makeEl("div", "rv-actions");
                        const open = makeEl("a", "page-btn", "Open");
                        open.href = "news.html?id=" + r.id;
                        bar.appendChild(open);
                        bar.appendChild(badBtn("Delete", function () {
                            if (!window.confirm("Delete this news?")) { return; }
                            sbUser("DELETE", "news?id=eq." + r.id, null, "return=representation").then(function (deleted) {
                                if (!deleted || !deleted.length) { throw new Error("nothing was deleted"); }
                                showToast("News deleted.");
                                /* Take it out of this browser's notifications right away, so the counts are right */
                                saveData("mp_notifications", getNotifications().filter(function (item) { return item.id !== "news" + r.id; }));
                                document.dispatchEvent(new Event("notices-updated"));
                                loadNews(0);
                                drawNews();
                            }).catch(function (e) { showToast("Could not delete: " + e.message); });
                        }));
                        card.appendChild(bar);
                        list.appendChild(card);
                    });
                }).catch(function () { list.textContent = ""; list.appendChild(makeEl("p", "note", "Could not load. Run the news SQL first.")); });
            }
            drawNews();
        }

        function reportCard(r) {
            const where = (r.title_id || "?") + (r.chapter ? " ch " + r.chapter : "");
            const card = makeEl("div", "pf-box");
            card.appendChild(makeEl("p", "", where + " · " + r.reason + (r.note ? " · " + r.note : "") + " · " + new Date(r.created_at).toLocaleDateString()));
            const bar = makeEl("div", "rv-actions");
            if (r.user_id) {
                const reply = okBtn("Reply", function () {
                    const text = (window.prompt("Your reply. They will see it in their notifications.") || "").trim();
                    if (!text) { return; }
                    reply.disabled = true;
                    const body = ("Reply to your report (" + where + ", " + r.reason + "): " + text).slice(0, 600);
                    sbUser("POST", "notices", { user_id: r.user_id, body: body }, "return=minimal")
                        .then(function () { showToast("Reply sent."); }, function (e) { showToast("Could not send: " + e.message); })
                        .then(function () { reply.disabled = false; });
                });
                bar.appendChild(reply);
            } else {
                card.appendChild(makeEl("p", "note", "Sent without logging in, so you cannot reply."));
            }
            bar.appendChild(badBtn("Delete", function () {
                if (!window.confirm("Delete this report?")) { return; }
                sbUser("DELETE", "reports?id=eq." + r.id, null, "return=representation").then(function (rows) {
                    if (!rows || !rows.length) { throw new Error("nothing was deleted"); }
                    showToast("Report deleted.");
                    load();
                }).catch(function (e) { showToast("Could not delete: " + e.message); });
            }));
            card.appendChild(bar);
            return card;
        }

        function askReason(what) {
            const reason = window.prompt("Why are you rejecting " + what + "? The creator will see this in their notifications.");
            return reason && reason.trim() ? reason.trim().slice(0, 300) : null;
        }
        function tellCreator(userId, text) {
            const me = currentSession();
            if (!userId || (me && me.user && me.user.id === userId)) { return Promise.resolve(); }
            return sbUser("POST", "notices", { user_id: userId, body: text }, "return=minimal").catch(function () { showToast("Could not send the reason to the creator. Did you run notices.sql?"); });
        }
        function okBtn(text, fn) { const b = smallBtn(text, fn); b.classList.add("adm-ok"); return b; }
        function badBtn(text, fn) { const b = smallBtn(text, fn); b.classList.add("adm-bad"); return b; }
        function addChapterButtons(where, c, t) {
            where.appendChild(okBtn("Approve", function () { sbUser("PATCH", "chapters?id=eq." + c.id, { approved: true }).then(function () {
                /* a chapter waiting for a future date does not count as an update yet */
                if (c.publish_at && new Date(c.publish_at).getTime() > Date.now()) { return null; }
                return sbUser("PATCH", "titles?id=eq." + t.id, { updated: new Date().toISOString().slice(0, 10) }, "return=minimal");
            }).then(function () { return tellCreator(t.uploaded_by, "Your chapter \"" + c.title + "\" of " + t.name + " was approved and is now live."); }).then(load).catch(function (e) { showToast(e.message); }); }));
            where.appendChild(badBtn("Reject", function () {
                const reason = askReason(c.title);
                if (!reason) { showToast("Rejecting needs a reason."); return; }
                tellCreator(t.uploaded_by, "Your chapter \"" + c.title + "\" of " + t.name + " was not accepted. Reason: " + reason)
                    .then(function () { return sbUser("DELETE", "chapters?id=eq." + c.id); })
                    .then(function () { return deleteStoredFiles(c.pages || []); }).then(load).catch(function (e) { showToast(e.message); });
            }));
        }
        function addSeriesButtons(where, t) {
            if (!t.chapters.length) {
                /* A series with no chapters: delete it with one confirmation. No reason and no notification are needed. */
                where.appendChild(makeEl("p", "note", "This series has 0 chapters, so it cannot be approved."));
                where.appendChild(badBtn("Delete (0 chapters)", function () {
                    if (!window.confirm("Delete \"" + t.name + "\"? It has no chapters.")) { return; }
                    deleteStoredFiles([t.cover]).catch(function () {})
                        .then(function () { return sbUser("DELETE", "titles?id=eq." + t.id); })
                        .then(function () { showToast("Series deleted."); })
                        .then(load).catch(function (e) { showToast(e.message); });
                }));
                return;
            }
            if (t.approved) {
                /* A live series: the owner can remove it. Two confirmations, then a reason the creator will read. */
                where.appendChild(badBtn("Delete series", function () {
                    if (!confirmTwice(t.name)) { return; }
                    const why = window.prompt("Why are you deleting \"" + t.name + "\"? The creator will see this in their notifications.");
                    const reason = why && why.trim() ? why.trim().slice(0, 300) : null;
                    if (!reason) { showToast("Deleting needs a reason. Nothing was deleted."); return; }
                    const files = [t.cover];
                    t.chapters.forEach(function (c) { (c.pages || []).forEach(function (p) { files.push(p); }); });
                    tellCreator(t.uploaded_by, "Your series \"" + t.name + "\" was removed by the site owner. Reason: " + reason)
                        .then(function () { return sbUser("DELETE", "titles?id=eq." + t.id); })
                        .then(function () { return deleteStoredFiles(files); })
                        .then(function () { showToast("Series deleted."); })
                        .then(load).catch(function (e) { showToast(e.message); });
                }));
                return;
            }
            where.appendChild(okBtn("Approve series", function () {
                sbUser("PATCH", "titles?id=eq." + t.id, { approved: true, updated: new Date().toISOString().slice(0, 10) })
                    .then(function () { return sbUser("PATCH", "chapters?title_id=eq." + t.id, { approved: true }); })
                    .then(function () { return tellCreator(t.uploaded_by, "Your series \"" + t.name + "\" was approved and is now live."); })
                    .then(load).catch(function (e) { showToast(e.message); });
            }));
            where.appendChild(badBtn("Reject and delete", function () {
                const reason = askReason(t.name);
                if (!reason) { showToast("Rejecting needs a reason."); return; }
                const files = [t.cover];
                t.chapters.forEach(function (c) { (c.pages || []).forEach(function (p) { files.push(p); }); });
                tellCreator(t.uploaded_by, "Your series \"" + t.name + "\" was not accepted. Reason: " + reason)
                    .then(function () { return sbUser("DELETE", "titles?id=eq." + t.id); }).then(function () { return deleteStoredFiles(files); }).then(load).catch(function (e) { showToast(e.message); });
            }));
        }
        function idList(list) {
            return "(" + list.map(function (t) { return '"' + t.id.replace(/"/g, "") + '"'; }).join(",") + ")";
        }

        function seriesCard(t, chaptersOnly) {
            const card = makeEl("div", "pf-box");
            const head = makeEl("div", "adm-head");
            if (t.cover) {
                const img = document.createElement("img");
                img.src = t.cover;
                img.alt = "Cover";
                head.appendChild(img);
            }
            const text = makeEl("div", "adm-head-text");
            const nameLine = makeEl("p", "", t.name);
            nameLine.style.fontWeight = "700";
            text.appendChild(nameLine);
            text.appendChild(makeEl("p", "note", "Uploaded by " + (t.author || "?") + " · artist " + (t.artist || "?") + " · licence: " + (t.license || "?") + " · AI: " + (t.ai || "?") + " · " + t.id));
            if (t.source && !/^https?:\/\//i.test(t.source)) {
                text.appendChild(makeEl("p", "note", "Source (not a web link, not clickable): " + t.source));
            } else if (t.source) {
                const link = makeEl("a", "", "Source: " + t.source);
                link.href = t.source;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                text.appendChild(link);
            }
            text.appendChild(makeEl("p", "note", t.summary || ""));
            head.appendChild(text);
            card.appendChild(head);
            if (!chaptersOnly) { card.appendChild(genreEditor(t, true)); }
            const shown = t.chapters.filter(function (c) { return chaptersOnly ? !c.approved : true; }).sort(function (a, b) { return a.number - b.number; });
            const openers = [];
            if (shown.length > 1) {
                const allBar = makeEl("div", "adm-btns");
                let allOpen = false;
                allBar.appendChild(smallBtn("Read all chapters", function () {
                    allOpen = !allOpen;
                    openers.forEach(function (o) { o(allOpen); });
                }));
                card.appendChild(allBar);
            }
            shown.forEach(function (c) {
                const waiting = chaptersOnly || !c.approved;
                const line = makeEl("div", "adm-ch");
                line.appendChild(makeEl("p", "adm-ch-name", c.title + " · " + (c.pages || []).length + " pages" + (c.approved ? "" : " (waiting)") + (c.publish_at && new Date(c.publish_at) > new Date() ? " · goes live " + niceDate(c.publish_at) : "")));
                const btns = makeEl("div", "adm-btns");
                line.appendChild(btns);
                const strip = makeEl("div", "admin-strip");
                strip.hidden = true;
                function setOpen(open) {
                    if (open && !strip.childNodes.length) {
                        (c.pages || []).forEach(function (src) {
                            const img = document.createElement("img");
                            img.loading = "lazy";
                            img.alt = "";
                            img.src = src;
                            strip.appendChild(img);
                        });
                    }
                    if (open && !strip.dataset.ready) {
                        strip.dataset.ready = "1";
                        const below = makeEl("div", "adm-btns");
                        if (waiting) { addChapterButtons(below, c, t); }
                        if (!chaptersOnly) { addSeriesButtons(below, t); }
                        strip.appendChild(below);
                    }
                    strip.hidden = !open;
                }
                openers.push(setOpen);
                btns.appendChild(smallBtn("Read it", function () { setOpen(strip.hidden); }));
                if (waiting) { addChapterButtons(btns, c, t); }
                card.appendChild(line);
                card.appendChild(strip);
            });
            {
                const actions = makeEl("div", "adm-btns adm-series-btns");
                addSeriesButtons(actions, t);
                card.appendChild(actions);
            }
            return card;
        }
    })();
}

/* ---------- Report a work (takedown request): sent to the site owner like a contact message ---------- */
const takedownForm = document.querySelector(".takedown-form");
if (takedownForm) {
    const status = document.getElementById("td-status");
    const sendBtn = takedownForm.querySelector("button");
    takedownForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const val = function (id) { return document.getElementById(id).value.trim(); };
        const email = val("td-email");
        if (!val("td-name") || !email) { status.textContent = "Write your name and email so we can reply."; return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = "That email does not look right."; return; }
        if (!val("td-link")) { status.textContent = "Add the link to the work."; return; }
        if (!val("td-details")) { status.textContent = "Tell us what is wrong."; return; }
        if (!document.getElementById("td-true").checked) { status.textContent = "Please tick the box to say it is true."; return; }
        const last = Number(loadData("mp_takedown_time", 0)) || 0;
        if (Date.now() - last < 60000) { status.textContent = "Please wait a minute before sending another request."; return; }
        const body = ("[TAKEDOWN] " + document.getElementById("td-reason").value + "\nWork: " + val("td-link") + "\nOriginal: " + (val("td-original") || "-") + "\n" + val("td-details") + "\nOwner statement ticked: yes").slice(0, 2000);
        sendBtn.disabled = true;
        status.textContent = "Sending...";
        sendToServer("messages", { name: val("td-name").slice(0, 100), email: email.slice(0, 200), body: body }).then(function () {
            saveData("mp_takedown_time", Date.now());
            takedownForm.reset();
            status.textContent = "Request sent. Thank you. We will look at it and write to you at that email.";
        }).catch(function () {
            status.textContent = "Could not send. Please try again later.";
        }).then(function () { sendBtn.disabled = false; });
    });
}
