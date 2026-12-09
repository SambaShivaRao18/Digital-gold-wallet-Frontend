/* DIGITAL GOLD WALLET - RABIN PAYMENT HISTORY */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const userId = Number(document.body.dataset.userId);
    const tableBody = $("paymentTableBody");
    const summaryIds = ["totalPayments", "successfulCount", "successfulAmount", "otherCount"];

    Icons.set($("backLink"), "arrowLeft", "Back to Users");
    [["profileIcon", "user", 36], ["addressIcon", "location", 18],
     ["totalIcon", "receipt", 22], ["successIcon", "check", 22],
     ["amountIcon", "wallet", 22], ["otherIcon", "clock", 22]]
        .forEach(([id, icon, size]) => $(id).append(Icons.create(icon, size)));

    function clearSummary() {
        summaryIds.forEach(id => { $(id).textContent = "—"; });
    }

    // The backend stores free-text statuses rather than a fixed enum.
    function normalizeStatus(value) {
        return String(value ?? "").trim().toUpperCase();
    }

    function isSuccessful(payment) {
        return ["SUCCESS", "SUCCESSFUL"].includes(normalizeStatus(payment.paymentStatus));
    }

    function statusCell(value) {
        const cell = document.createElement("td");
        const badge = document.createElement("span");
        const normalized = normalizeStatus(value);
        let style = "neutral";
        if (["SUCCESS", "SUCCESSFUL"].includes(normalized)) style = "success";
        else if (["PENDING", "PROCESSING"].includes(normalized)) style = "pending";
        else if (["FAILED", "FAILURE"].includes(normalized)) style = "failed";
        badge.className = `status-badge ${style}`;
        badge.textContent = Common.formatEnum(value);
        cell.append(badge);
        return cell;
    }

    // Aggregate only the current page. Work in integer cents where safe.
    function pageSuccessfulAmount(records) {
        let cents = 0;
        for (const record of records.filter(isSuccessful)) {
            if (record.amount == null || String(record.amount).trim() === "") return "—";
            const amount = Number(record.amount);
            const minor = Math.round(amount * 100);
            if (!Number.isFinite(amount) || !Number.isSafeInteger(minor) || !Number.isSafeInteger(cents + minor)) return "—";
            cents += minor;
        }
        return Common.formatNumber(cents / 100);
    }

    const pager = Pagination.create({
        fetchPage: (page, size) => Api.getPaymentsByUserId(userId, page, size),
        renderPage(records, response) {
            const successful = records.filter(isSuccessful);
            $("totalPayments").textContent = Common.formatNumber(response.totalElements, 0);
            $("successfulCount").textContent = String(successful.length);
            $("successfulAmount").textContent = pageSuccessfulAmount(records);
            $("otherCount").textContent = String(records.length - successful.length);
            $("recordCount").textContent = `${response.totalElements} records`;
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, 5, "No payment records found for this user.");
                return;
            }
            records.forEach(payment => {
                const row = document.createElement("tr");
                row.append(
                    Common.createCell(Common.formatDateTime(payment.date), "date-cell"),
                    Common.createCell(Common.formatNumber(payment.amount), "amount-cell"),
                    Common.createCell(Common.formatEnum(payment.paymentMethod)),
                    Common.createCell(Common.formatEnum(payment.transactionType)),
                    statusCell(payment.paymentStatus)
                );
                tableBody.append(row);
            });
        },
        onLoading(loading) {
            if (loading) {
                clearSummary();
                $("recordCount").textContent = "Loading...";
                Common.tableMessage(tableBody, 5, "Loading payments...");
            }
        },
        onError(error) {
            clearSummary();
            $("recordCount").textContent = "Unavailable";
            Common.tableMessage(tableBody, 5, "Payment records could not be loaded.");
            Common.showMessage(error.message, "error");
        }
    });

    async function initialize() {
        try {
            if (!Common.validId(userId)) throw new Error("Invalid user ID.");
            const user = await Api.getUser(userId);
            if (!user || Number(user.userId) !== userId) throw new Error("Invalid user response.");
            $("userName").textContent = Common.display(user.name);
            $("userEmail").textContent = Common.display(user.email);
            $("userBalance").textContent = Common.formatNumber(user.balance);
            $("userCreatedAt").textContent = Common.formatDate(user.createdAt);
            const address = [user.street, user.city, user.state, user.postalCode, user.country]
                .filter(value => value != null && String(value).trim() !== "").join(", ");
            $("userAddress").textContent = Common.display(address);
            await pager.load(0);
        } catch (error) {
            $("userName").textContent = "User unavailable";
            $("recordCount").textContent = "Unavailable";
            clearSummary();
            Common.tableMessage(tableBody, 5, "Unable to load the selected user.");
            Common.showMessage(error.message, "error");
            $("pageSize").disabled = true;
        }
    }

    // Do not request payment pages until the selected user is verified.
    $("pageSize").disabled = true;
    initialize().finally(() => {
        if ($("userName").textContent !== "User unavailable") $("pageSize").disabled = false;
    });
});
