
/* =========================================
   DIGITAL GOLD WALLET - COMMON UTILITIES
   ========================================= */

const Common = (() => {

    let messageTimer;

    // ========================================
    // GET HTML ELEMENT
    // ========================================

    function byId(id) {

        return document.getElementById(id);
    }

    // ========================================
    // DISPLAY VALUE
    // ========================================

    function display(value) {

        if (value === null ||
            value === undefined ||
            String(value).trim() === "") {

            return "—";
        }

        return String(value);
    }

    // ========================================
    // FORMAT NUMBERS
    // ========================================

    function formatNumber(value, decimals = 2) {

        if (value === null ||
            value === undefined ||
            String(value).trim() === "") {

            return "—";
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {

            return "—";
        }

        return new Intl.NumberFormat("en-IN", {

            minimumFractionDigits: 0,

            maximumFractionDigits: decimals

        }).format(number);
    }

    // ========================================
    // FORMAT CURRENCY
    // ========================================

    function formatCurrency(value, currency = "INR") {

        if (value === null ||
            value === undefined ||
            String(value).trim() === "") {

            return "—";
        }

        const amount = Number(value);

        if (!Number.isFinite(amount)) {

            return "—";
        }

        return new Intl.NumberFormat("en-IN", {

            style: "currency",

            currency: currency,

            minimumFractionDigits: 2,

            maximumFractionDigits: 2

        }).format(amount);
    }

    // ========================================
    // FORMAT DATE
    // ========================================

    function parseDate(value) {

        if (!value) return null;

        const text = String(value);

        const date = new Date(

            /^\d{4}-\d{2}-\d{2}$/.test(text)

                ? text + "T00:00:00"

                : text
        );

        return Number.isNaN(date.getTime())

            ? null

            : date;
    }

    function formatDate(value) {

        const date = parseDate(value);

        if (!date) return "—";

        return date.toLocaleDateString("en-IN", {

            day: "2-digit",

            month: "short",

            year: "numeric"
        });
    }

    // ========================================
    // FORMAT DATE AND TIME
    // ========================================

    function formatDateTime(value) {

        const date = parseDate(value);

        if (!date) return "—";

        return date.toLocaleString("en-IN", {

            day: "2-digit",

            month: "short",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit"
        });
    }

    // ========================================
    // FORMAT ENUM VALUES
    // ========================================

    function formatEnum(value) {

        if (!value) return "—";

        return String(value)

            .toLowerCase()

            .replace(/_/g, " ")

            .replace(/\b\w/g, character =>
                character.toUpperCase()
            );
    }

    // ========================================
    // CREATE TABLE CELL
    // ========================================

    function createCell(value, className = "") {

        const cell = document.createElement("td");

        cell.textContent = display(value);

        if (className) {

            cell.className = className;
        }

        return cell;
    }

    // ========================================
    // CREATE TABLE ROW
    // ========================================

    function createRow(values) {

        const row = document.createElement("tr");

        values.forEach(value => {

            row.appendChild(createCell(value));
        });

        return row;
    }

    // ========================================
    // TABLE LOADING / EMPTY / ERROR STATE
    // ========================================

    function tableMessage(
        tableBody,
        columns,
        message
    ) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = columns;

        cell.className = "empty-state";

        cell.textContent = message;

        row.appendChild(cell);

        tableBody.replaceChildren(row);
    }

    // ========================================
    // CREATE ACTION BUTTON OR LINK
    // ========================================

    function actionButton({

        label,

        icon,

        primary = false,

        href = null,

        onClick = null,

        ariaLabel = null

    }) {

        const element = document.createElement(

            href ? "a" : "button"
        );

        element.className = primary

            ? "gold-button"

            : "outline-button";

        if (href) {

            element.href = href;

        } else {

            element.type = "button";
        }

        if (icon) {

            Icons.set(element, icon, label, 15);

        } else {

            element.textContent = label;
        }

        if (ariaLabel) {

            element.setAttribute(
                "aria-label",
                ariaLabel
            );
        }

        if (typeof onClick === "function") {

            element.addEventListener(
                "click",
                onClick
            );
        }

        return element;
    }

    // ========================================
    // CREATE ACTION BUTTON CONTAINER
    // ========================================

    function actionCell(...buttons) {

        const cell = document.createElement("td");

        const wrapper =
            document.createElement("div");

        wrapper.className = "action-buttons";

        buttons.forEach(button => {

            wrapper.appendChild(button);
        });

        cell.appendChild(wrapper);

        return cell;
    }

    // ========================================
    // SUCCESS / ERROR MESSAGES
    // ========================================

    function showMessage(message, type = "success") {

        const element = byId("statusMessage");

        if (!element) return;

        clearTimeout(messageTimer);

        const safeType = type === "error"

            ? "error"

            : "success";

        element.textContent = message;

        element.className = safeType;

        element.hidden = false;

        element.setAttribute(

            "role",

            safeType === "error"
                ? "alert"
                : "status"
        );

        if (safeType === "success") {

            messageTimer = setTimeout(() => {

                element.hidden = true;

            }, 4000);
        }
    }

    // ========================================
    // CLEAR STATUS MESSAGE
    // ========================================

    function clearMessage() {

        clearTimeout(messageTimer);

        const element = byId("statusMessage");

        if (!element) return;

        element.textContent = "";

        element.hidden = true;
    }

    // ========================================
    // FORM VALIDATION ERROR
    // ========================================

    function showFormError(elementId, message) {

        const element = byId(elementId);

        if (!element) return;

        element.textContent = message;

        element.hidden = false;
    }

    function clearFormError(elementId) {

        const element = byId(elementId);

        if (!element) return;

        element.textContent = "";

        element.hidden = true;
    }

    // ========================================
    // DEBOUNCE SEARCH INPUT
    // ========================================

    function debounce(callback, delay = 350) {

        let timer;

        return function (...args) {

            clearTimeout(timer);

            timer = setTimeout(() => {

                callback.apply(this, args);

            }, delay);
        };
    }

    // ========================================
    // VALIDATE RECORD ID
    // ========================================

    function validId(value) {

        const id = Number(value);

        return Number.isSafeInteger(id) &&

            id > 0 &&

            id <= 2147483647;
    }

    // ========================================
    // EXPOSE SHARED UTILITIES
    // ========================================

    return {

        byId,

        display,

        formatNumber,

        formatCurrency,

        formatDate,

        formatDateTime,

        formatEnum,

        createCell,

        createRow,

        tableMessage,

        actionButton,

        actionCell,

        showMessage,

        clearMessage,

        showFormError,

        clearFormError,

        debounce,

        validId
    };

})();
