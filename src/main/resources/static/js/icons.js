
/* =========================================
   DIGITAL GOLD WALLET - SHARED SVG ICONS
   ========================================= */

const Icons = (() => {

    const paths = {

        plus: `
            <path d="M12 5v14M5 12h14"/>
        `,

        edit: `
            <path d="m15 5 4 4"/>
            <path d="m4 16 12-12
                     a2.8 2.8 0 0 1 4 4
                     L8 20l-5 1z"/>
        `,

        search: `
            <circle cx="10.5" cy="10.5" r="6.5"/>
            <path d="m16 16 5 5"/>
        `,

        wallet: `
            <path d="M20 8V6a2 2 0 0 0-2-2H5
                     a2 2 0 0 0-2 2v12
                     a2 2 0 0 0 2 2h13
                     a2 2 0 0 0 2-2v-2"/>
            <path d="M3 8h17"/>
            <path d="M16 8h5v8h-5
                     a4 4 0 0 1 0-8z"/>
            <path d="M16 12h.01"/>
        `,

        user: `
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
        `,

        building: `
            <rect x="5" y="3"
                  width="14" height="18" rx="2"/>
            <path d="M9 7h.01M15 7h.01
                     M9 11h.01M15 11h.01
                     M9 15h.01M15 15h.01
                     M10 21v-3h4v3"/>
        `,

        branches: `
            <circle cx="6" cy="5" r="2"/>
            <circle cx="18" cy="6" r="2"/>
            <circle cx="6" cy="19" r="2"/>
            <path d="M6 7v10"/>
            <path d="M18 8v2a5 5 0 0 1-5 5H6"/>
        `,

        coins: `
            <circle cx="9" cy="9" r="6"/>
            <path d="M16 9a6 6 0 1 1-7 7"/>
            <path d="M9 6v6"/>
        `,

        history: `
            <path d="M3 12a9 9 0 1 0 3-7"/>
            <path d="M3 3v6h6"/>
            <path d="M12 7v5l4 2"/>
        `,

        layers: `
            <path d="m12 3-9 5 9 5 9-5-9-5z"/>
            <path d="m3 12 9 5 9-5"/>
            <path d="m3 16 9 5 9-5"/>
        `,

        arrowLeft: `
            <path d="m12 19-7-7 7-7"/>
            <path d="M5 12h14"/>
        `,

        chevronLeft: `
            <path d="m15 18-6-6 6-6"/>
        `,

        chevronRight: `
            <path d="m9 18 6-6-6-6"/>
        `,

        chevronsLeft: `
            <path d="m11 17-5-5 5-5"/>
            <path d="m18 17-5-5 5-5"/>
        `,

        chevronsRight: `
            <path d="m6 17 5-5-5-5"/>
            <path d="m13 17 5-5-5-5"/>
        `,

        check: `
            <circle cx="12" cy="12" r="9"/>
            <path d="m8 12 3 3 5-6"/>
        `,

        clock: `
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 7v5l4 2"/>
        `,

        error: `
            <circle cx="12" cy="12" r="9"/>
            <path d="m9 9 6 6m0-6-6 6"/>
        `,

        refresh: `
            <path d="M20 7v5h-5"/>
            <path d="M4 17v-5h5"/>
            <path d="M5 9a8 8 0 0 1 13-3l2 6"/>
            <path d="M19 15a8 8 0 0 1-13 3l-2-6"/>
        `,

        receipt: `
            <rect x="5" y="3"
                  width="14" height="18" rx="2"/>
            <path d="M8 8h8M8 12h8M8 16h5"/>
        `,

        location: `
            <path d="M20 10c0 6-8 11-8 11
                     S4 16 4 10a8 8 0 1 1 16 0z"/>
            <circle cx="12" cy="10" r="3"/>
        `,

        rupee: `
            <path d="M5 4h14M5 8h14"/>
            <path d="M7 4c8 0 8 10 0 10H5l10 7"/>
        `
    };

    // Create reusable SVG icon

    function create(name, size = 18) {

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", size);
        svg.setAttribute("height", size);

        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.8");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");

        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");

        svg.classList.add("dgw-icon");

        svg.innerHTML = Object.hasOwn(paths, name)
            ? paths[name]
            : "";

        return svg;
    }

    // Set icon and text inside a button or link

    function set(element, name, label, size = 16) {

        element.replaceChildren(
            create(name, size),
            document.createTextNode(label)
        );

        return element;
    }

    return {

        create,
        set
    };

})();
