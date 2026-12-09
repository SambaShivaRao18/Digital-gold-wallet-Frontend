/* DIGITAL GOLD WALLET - VENDOR BRANCHES */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const vendorId = Number(document.body.dataset.vendorId);
    const tableBody = $("branchTableBody");
    const form = $("branchForm");
    const modalElement = $("branchModal");
    const modal = new bootstrap.Modal(modalElement);
    const addButton = $("addBranchBtn");
    const saveButton = $("saveBranchBtn");
    const fields = ["street", "city", "state", "postalCode", "country", "quantity"];
    const decimalPattern = /^[0-9]{1,16}(\.[0-9]{1,2})?$/;
    let vendor = null;
    let saving = false;

    Icons.set($("backLink"), "arrowLeft", "Back to Vendors");
    Icons.set(addButton, "plus", "Add Branch");
    $("profileIcon").append(Icons.create("building", 36));
    $("quantityIcon").append(Icons.create("coins", 22));
    $("priceIcon").append(Icons.create("wallet", 22));
    $("branchesIcon").append(Icons.create("branches", 22));

    const pager = Pagination.create({
        fetchPage: (page, size) => {
            if (!vendor) throw new Error("Vendor details are not available.");
            return Api.getVendorBranches(vendorId, page, size);
        },
        renderPage(records, response) {
            $("totalBranches").textContent = Common.formatNumber(response.totalElements, 0);
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, 7, "This vendor has no branches.");
                return;
            }
            records.forEach(branch => {
                const row = Common.createRow([branch.street, branch.city, branch.state, branch.postalCode, branch.country]);
                row.append(Common.createCell(Common.formatNumber(branch.quantity), "quantity-cell"));
                row.append(Common.createCell(Common.formatDateTime(branch.createdAt), "date-cell"));
                tableBody.append(row);
            });
        },
        onLoading(loading) {
            if (loading) Common.tableMessage(tableBody, 7, "Loading branches...");
        },
        onError(error) {
            $("totalBranches").textContent = "—";
            Common.tableMessage(tableBody, 7, "Branch records could not be loaded.");
            Common.showMessage(error.message, "error");
        }
    });

    function displayVendor(record) {
        ["vendorName", "contactPersonName", "contactEmail", "contactPhone", "websiteUrl"].forEach(field => {
            $(field).textContent = Common.display(record[field]);
        });
        $("totalGoldQuantity").textContent = Common.formatNumber(record.totalGoldQuantity);
        $("currentGoldPrice").textContent = Common.formatNumber(record.currentGoldPrice);
        $("description").textContent = Common.display(record.description);
        $("descriptionPanel").hidden = !record.description;
    }

    async function initialize() {
        try {
            if (!Common.validId(vendorId)) throw new Error("Invalid vendor ID.");
            vendor = await Api.getVendor(vendorId);
            if (!vendor || Number(vendor.vendorId) !== vendorId) throw new Error("Invalid vendor response.");
            displayVendor(vendor);
            addButton.disabled = false;
            await pager.load(0);
        } catch (error) {
            vendor = null;
            $("vendorName").textContent = "Vendor unavailable";
            addButton.disabled = true;
            Common.tableMessage(tableBody, 7, "Unable to load vendor details.");
            Common.showMessage(error.message, "error");
        }
    }

    addButton.addEventListener("click", () => {
        if (!vendor || saving) return;
        form.reset();
        $("branchVendorName").textContent = Common.display(vendor.vendorName);
        Common.clearFormError("branchFormError");
        modal.show();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (saving || !vendor) return;
        Common.clearFormError("branchFormError");
        const data = Object.fromEntries(fields.map(field => [field, $(field).value.trim() || null]));
        if (["street", "city", "state", "country"].some(field => !data[field])) {
            Common.showFormError("branchFormError", "Complete all required address fields.");
            return;
        }
        if (!data.quantity || !decimalPattern.test(data.quantity)) {
            Common.showFormError("branchFormError", "Enter a nonnegative quantity with up to two decimal places.");
            return;
        }
        saving = true;
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
        try {
            // Centralized api.js adds vendorId to the JSON body.
            await Api.addVendorBranch(vendorId, data);
            saving = false;
            modal.hide();
            Common.showMessage("Branch added successfully.");
            const response = await pager.reload();
            if (response && response.totalPages > 0 && response.page < response.totalPages - 1) {
                await pager.load(response.totalPages - 1);
            }
        } catch (error) {
            Common.showFormError("branchFormError", error.message);
        } finally {
            saving = false;
            saveButton.disabled = false;
            saveButton.textContent = "Save Branch";
        }
    });

    modalElement.addEventListener("hide.bs.modal", event => { if (saving) event.preventDefault(); });
    modalElement.addEventListener("shown.bs.modal", () => $("street").focus());
    initialize();
});
