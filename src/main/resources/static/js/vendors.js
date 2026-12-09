/* DIGITAL GOLD WALLET - VENDOR MASTER PAGE */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const tableBody = $("vendorTableBody");
    const search = $("vendorSearch");
    const form = $("vendorForm");
    const modalElement = $("vendorModal");
    const modal = new bootstrap.Modal(modalElement);
    const addButton = $("addVendorBtn");
    const saveButton = $("saveVendorBtn");
    const addressSection = $("addressSection");
    const detailBase = document.body.dataset.detailBase || "/modules/shiva/vendors/";
    const vendorFields = ["vendorName", "description", "contactPersonName", "contactEmail", "contactPhone", "websiteUrl", "totalGoldQuantity", "currentGoldPrice"];
    const addressFields = ["street", "city", "state", "postalCode", "country"];
    const decimalPattern = /^[0-9]{1,16}(\.[0-9]{1,2})?$/;
    let keyword = "";
    let saving = false;
    let opening = false;

    Icons.set($("backLink"), "arrowLeft", "Back to Home");
    Icons.set(addButton, "plus", "Add Vendor");
    $("searchIcon").append(Icons.create("search", 20));
    $("vendorFormIcon").append(Icons.create("building"));
    $("addressIcon").append(Icons.create("location"));

    const pager = Pagination.create({
        fetchPage: (page, size) => Api.getVendors(page, size, keyword),
        renderPage(records, response) {
            $("recordCount").textContent = `${response.totalElements} records`;
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, 6, keyword ? "No matching vendors found." : "No vendors available.");
                return;
            }
            records.forEach(vendor => {
                const row = Common.createRow([vendor.vendorName, vendor.contactPersonName]);
                const contact = document.createElement("td");
                const wrapper = document.createElement("div");
                wrapper.className = "contact-details";
                const email = document.createElement("span");
                email.className = "contact-email";
                email.textContent = Common.display(vendor.contactEmail);
                const phone = document.createElement("span");
                phone.className = "contact-phone";
                phone.textContent = Common.display(vendor.contactPhone);
                wrapper.append(email, phone);
                contact.append(wrapper);
                row.append(contact);
                row.append(Common.createCell(Common.formatNumber(vendor.totalGoldQuantity), "quantity-cell"));
                row.append(Common.createCell(Common.formatNumber(vendor.currentGoldPrice), "price-cell"));
                if (Common.validId(vendor.vendorId)) {
                    row.append(Common.actionCell(
                        Common.actionButton({ label: "Branches", icon: "branches", primary: true,
                            href: `${detailBase}${encodeURIComponent(vendor.vendorId)}/branches`,
                            ariaLabel: `Branches for ${vendor.vendorName}` }),
                        Common.actionButton({ label: "Edit", icon: "edit", onClick: () => openEdit(vendor.vendorId),
                            ariaLabel: `Edit ${vendor.vendorName}` })
                    ));
                } else {
                    row.append(Common.createCell("Unavailable"));
                }
                tableBody.append(row);
            });
        },
        onLoading(loading) {
            if (loading) {
                $("recordCount").textContent = "Loading...";
                Common.tableMessage(tableBody, 6, "Loading vendors...");
            }
        },
        onError(error) {
            $("recordCount").textContent = "Unavailable";
            Common.tableMessage(tableBody, 6, "Vendor records could not be loaded.");
            Common.showMessage(error.message, "error");
        }
    });

    search.addEventListener("input", Common.debounce(() => {
        keyword = search.value.trim();
        Common.clearMessage();
        pager.reset();
    }, 350));

    function prepareForm(editing, vendor = {}) {
        form.reset();
        Common.clearFormError("vendorFormError");
        $("vendorId").value = editing ? vendor.vendorId : "";
        $("vendorModalTitle").textContent = editing ? "Edit Vendor" : "Add New Vendor";
        saveButton.textContent = editing ? "Save Changes" : "Save Vendor";
        addressSection.hidden = editing;
        addressFields.forEach(field => { $(field).disabled = editing; });
        vendorFields.forEach(field => { $(field).value = vendor[field] ?? ""; });
        modal.show();
    }

    addButton.addEventListener("click", () => {
        if (!saving && !opening) prepareForm(false);
    });

    async function openEdit(id) {
        if (saving || opening) return;
        opening = true;
        addButton.disabled = true;
        try {
            Common.clearMessage();
            const vendor = await Api.getVendor(id);
            prepareForm(true, vendor);
        } catch (error) {
            Common.showMessage(error.message, "error");
        } finally {
            opening = false;
            addButton.disabled = false;
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (saving) return;
        Common.clearFormError("vendorFormError");
        const editing = $("vendorId").value !== "";
        const fields = editing ? vendorFields : [...vendorFields, ...addressFields];
        const data = Object.fromEntries(fields.map(field => [field, $(field).value.trim() || null]));
        if (!data.vendorName || (!editing && ["street", "city", "state", "country"].some(field => !data[field]))) {
            Common.showFormError("vendorFormError", "Complete all required fields.");
            return;
        }
        if (![data.totalGoldQuantity, data.currentGoldPrice].every(value => value && decimalPattern.test(value))) {
            Common.showFormError("vendorFormError", "Enter nonnegative quantity and price, with up to two decimal places.");
            return;
        }
        if (data.websiteUrl) {
            try {
                const url = new URL(/^https?:\/\//i.test(data.websiteUrl) ? data.websiteUrl : `https://${data.websiteUrl}`);
                if (!url.hostname || url.username || url.password || /\s/.test(data.websiteUrl) || url.href.length > 255 || !["http:", "https:"].includes(url.protocol)) throw new Error();
                data.websiteUrl = url.href;
            } catch {
                Common.showFormError("vendorFormError", "Enter a valid HTTP or HTTPS website URL.");
                return;
            }
        }
        saving = true;
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
        try {
            if (editing) await Api.updateVendor($("vendorId").value, data);
            else await Api.addVendor(data);
            saving = false;
            modal.hide();
            if (!editing) { search.value = ""; keyword = ""; }
            Common.showMessage(editing ? "Vendor updated successfully." : "Vendor and initial branch created successfully.");
            await (editing ? pager.reload() : pager.reset());
        } catch (error) {
            Common.showFormError("vendorFormError", error.message);
        } finally {
            saving = false;
            saveButton.disabled = false;
            saveButton.textContent = editing ? "Save Changes" : "Save Vendor";
        }
    });

    modalElement.addEventListener("hide.bs.modal", event => { if (saving) event.preventDefault(); });
    modalElement.addEventListener("shown.bs.modal", () => $("vendorName").focus());
    pager.load(0);
});
