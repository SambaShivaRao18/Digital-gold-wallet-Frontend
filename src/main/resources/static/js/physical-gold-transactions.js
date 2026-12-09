/* DIGITAL GOLD WALLET - SAHIL PHYSICAL GOLD TRANSACTIONS */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const userId = Number(document.body.dataset.userId);
    const tableBody = $("physicalTableBody");
    const columns = 5;

    Icons.set($("backLink"), "arrowLeft", "Back to Users");
    [["profileIcon", "user", 36], ["addressIcon", "location", 18],
        ["totalIcon", "receipt", 22], ["quantityIcon", "coins", 22]]
        .forEach(([id, icon, size]) => $(id).append(Icons.create(icon, size)));

    function addressText(parts) {
        return Common.display(parts.filter(value =>
            value != null && String(value).trim() !== ""
        ).join(", "));
    }

    function clearSummary() {
        $("totalTransactions").textContent = "—";
        $("pageQuantity").textContent = "—";
    }

    // The entity stores quantity with scale 2. Do not invent a weight unit.
    // Only sum the current page; return unavailable if precision is unsafe.
    function pageQuantity(records) {
        let total = 0;
        for (const record of records) {
            if (record.quantity == null || String(record.quantity).trim() === "") return "—";
            const value = Number(record.quantity);
            const units = Math.round(value * 100);
            if (!Number.isFinite(value) || !Number.isSafeInteger(units) ||
                !Number.isSafeInteger(total + units)) return "—";
            total += units;
        }
        return Common.formatNumber(total / 100);
    }

    const pager = Pagination.create({
        fetchPage: (page, size) => Api.getPhysicalTransactions(userId, page, size),
        renderPage(records, response) {
            $("totalTransactions").textContent = Common.formatNumber(response.totalElements, 0);
            $("pageQuantity").textContent = pageQuantity(records);
            $("recordCount").textContent = `${response.totalElements} records`;
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, columns, "No physical gold transactions found for this user.");
                return;
            }
            records.forEach(transaction => {
                const branch = addressText([transaction.branchStreet, transaction.branchCity,
                    transaction.branchState]);
                const delivery = addressText([transaction.deliveryStreet, transaction.deliveryCity,
                    transaction.deliveryState, transaction.deliveryPostalCode, transaction.deliveryCountry]);
                const row = document.createElement("tr");
                // Backend mapper sets dateOfDelivery from createdAt, not delivery confirmation.
                row.append(
                    Common.createCell(Common.formatDateTime(transaction.dateOfDelivery), "date-cell"),
                    Common.createCell(Common.formatNumber(transaction.quantity), "quantity-cell"),
                    Common.createCell(transaction.vendorName),
                    Common.createCell(branch),
                    Common.createCell(delivery)
                );
                tableBody.append(row);
            });
        },
        onLoading(loading) {
            if (loading) {
                clearSummary();
                $("recordCount").textContent = "Loading...";
                Common.tableMessage(tableBody, columns, "Loading transactions...");
            }
        },
        onError(error) {
            clearSummary();
            $("recordCount").textContent = "Unavailable";
            Common.tableMessage(tableBody, columns, "Physical gold transactions could not be loaded.");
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

    // Verify the user before requesting their transactions.
    $("pageSize").disabled = true;
    initialize();
});
