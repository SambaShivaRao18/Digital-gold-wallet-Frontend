/* DIGITAL GOLD WALLET - OMKAR TRANSACTION HISTORY */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const userId = Number(document.body.dataset.userId);
    const tableBody = $("transactionTableBody");
    const columns = 7;

    Icons.set($("backLink"), "arrowLeft", "Back to Users");
    [["profileIcon", "user", 36], ["addressIcon", "location", 18],
     ["totalIcon", "history", 22], ["pageIcon", "receipt", 22]]
        .forEach(([id, icon, size]) => $(id).append(Icons.create(icon, size)));

    function addressText(parts) {
        return Common.display(parts.filter(value =>
            value != null && String(value).trim() !== ""
        ).join(", "));
    }

    function clearSummary() {
        $("totalTransactions").textContent = "—";
        $("pageRecords").textContent = "—";
    }

    // Status is a backend string, not a fixed enum. Unknown values stay neutral.
    function statusCell(value) {
        const status = String(value ?? "").trim().toUpperCase();
        const badge = document.createElement("span");
        let style = "neutral";
        if (["SUCCESS", "SUCCESSFUL", "COMPLETED"].includes(status)) style = "success";
        else if (["PENDING", "PROCESSING", "IN_PROGRESS"].includes(status)) style = "pending";
        else if (["FAILED", "FAILURE", "CANCELLED", "CANCELED", "REJECTED"].includes(status)) style = "failed";
        badge.className = `status-badge ${style}`;
        badge.textContent = Common.display(value);
        const cell = document.createElement("td");
        cell.append(badge);
        return cell;
    }

    const pager = Pagination.create({
        fetchPage: (page, size) => Api.getTransactionHistory(userId, page, size),
        renderPage(records, response) {
            Common.clearMessage();
            $("totalTransactions").textContent = Common.formatNumber(response.totalElements, 0);
            $("pageRecords").textContent = Common.formatNumber(records.length, 0);
            $("recordCount").textContent = `${response.totalElements} records`;
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, columns, "No transactions found for this user.");
                return;
            }
            records.forEach(transaction => {
                const branch = addressText([transaction.branchStreet, transaction.branchCity,
                    transaction.branchState]);
                const row = document.createElement("tr");
                row.append(
                    Common.createCell(Common.formatDateTime(transaction.date), "date-cell"),
                    Common.createCell(Common.formatEnum(transaction.transactionType)),
                    Common.createCell(Common.formatNumber(transaction.quantity), "quantity-cell"),
                    Common.createCell(Common.formatNumber(transaction.amount), "amount-cell"),
                    statusCell(transaction.transactionStatus),
                    Common.createCell(transaction.vendorName),
                    Common.createCell(branch)
                );
                tableBody.append(row);
            });
        },
        onLoading(loading) {
            if (loading) {
                Common.clearMessage();
                clearSummary();
                $("recordCount").textContent = "Loading...";
                Common.tableMessage(tableBody, columns, "Loading transactions...");
            }
        },
        onError(error) {
            clearSummary();
            $("recordCount").textContent = "Unavailable";
            Common.tableMessage(tableBody, columns, "Transaction history could not be loaded.");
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
            $("userAddress").textContent = addressText([user.street, user.city, user.state,
                user.postalCode, user.country]);
            await pager.load(0);
            $("pageSize").disabled = false;
        } catch (error) {
            $("userName").textContent = "User unavailable";
            $("recordCount").textContent = "Unavailable";
            clearSummary();
            Common.tableMessage(tableBody, columns, "Unable to load the selected user.");
            Common.showMessage(error.message, "error");
            $("pageSize").disabled = true;
        }
    }

    $("pageSize").disabled = true;
    initialize();
});
