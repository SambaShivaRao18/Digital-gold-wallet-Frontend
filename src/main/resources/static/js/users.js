/* DIGITAL GOLD WALLET - SHARED USER MASTER PAGE */
document.addEventListener("DOMContentLoaded", () => {
    const $ = Common.byId;
    const tableBody = $("userTableBody");
    const search = $("userSearch");
    const form = $("userForm");
    const modalElement = $("userModal");
    const modal = new bootstrap.Modal(modalElement);
    const addButton = $("addUserBtn");
    const saveButton = $("saveUserBtn");
    const member = document.body.dataset.member;

    // The shared master table has a different destination for each member.
    const modules = {
        rabin: { label: "Payments", icon: "wallet", path: "payments", description: "Manage users and view their payment history." },
        sahil: { label: "Physical Gold", icon: "coins", path: "physical-gold", description: "Manage users and view their physical gold transactions." },
        omkar: { label: "Transactions", icon: "history", path: "transactions", description: "Manage users and view their transaction history." },
        himanshu: { label: "Gold Holdings", icon: "layers", path: "gold", description: "Manage users and view their virtual gold holdings." }
    };
    if (!Object.hasOwn(modules, member)) {
        Common.showMessage("Unknown user module.", "error");
        Common.tableMessage(tableBody, 6, "Module unavailable.");
        $("recordCount").textContent = "Unavailable";
        addButton.disabled = true;
        search.disabled = true;
        return;
    }
    const config = modules[member];
    const moduleBase = (document.body.dataset.moduleBase || `/modules/${member}`).replace(/\/+$/, "");
    const fields = ["name", "email", "street", "city", "state", "postalCode", "country"];
    const required = fields.filter(field => field !== "postalCode");
    let keyword = "";
    let saving = false;
    let opening = false;

    $("moduleDescription").textContent = config.description;
    Icons.set($("backLink"), "arrowLeft", "Back to Home");
    Icons.set(addButton, "plus", "Add User");
    $("searchIcon").append(Icons.create("search", 20));
    $("userFormIcon").append(Icons.create("user"));
    $("addressIcon").append(Icons.create("location"));

    const pager = Pagination.create({
        fetchPage: (page, size) => Api.getUsers(page, size, keyword),
        renderPage(records, response) {
            $("recordCount").textContent = `${response.totalElements} records`;
            tableBody.replaceChildren();
            if (!records.length) {
                Common.tableMessage(tableBody, 6, keyword ? "No matching users found." : "No users available.");
                return;
            }
            records.forEach(user => {
                const row = Common.createRow([user.name, user.email, user.city, user.state]);
                row.append(Common.createCell(Common.formatNumber(user.balance), "price-cell"));
                if (Common.validId(user.userId)) {
                    row.append(Common.actionCell(
                        Common.actionButton({ label: config.label, icon: config.icon, primary: true,
                            href: `${moduleBase}/users/${encodeURIComponent(user.userId)}/${config.path}`,
                            ariaLabel: `${config.label} for ${Common.display(user.name)}` }),
                        Common.actionButton({ label: "Edit", icon: "edit", onClick: () => openEdit(user.userId),
                            ariaLabel: `Edit ${Common.display(user.name)}` })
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
                Common.tableMessage(tableBody, 6, "Loading users...");
            }
        },
        onError(error) {
            $("recordCount").textContent = "Unavailable";
            Common.tableMessage(tableBody, 6, "User records could not be loaded.");
            Common.showMessage(error.message, "error");
        }
    });

    search.addEventListener("input", Common.debounce(() => {
        keyword = search.value.trim();
        Common.clearMessage();
        pager.reset();
    }, 350));

    function prepareForm(editing, user = {}) {
        form.reset();
        Common.clearFormError("userFormError");
        $("userId").value = editing ? user.userId : "";
        $("userModalTitle").textContent = editing ? "Edit User" : "Add New User";
        $("balanceNote").textContent = editing ? "Wallet balance is not editable here." : "New users start with zero balance.";
        saveButton.textContent = editing ? "Save Changes" : "Save User";
        fields.forEach(field => { $(field).value = user[field] ?? ""; });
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
            const user = await Api.getUser(id);
            if (!user || Number(user.userId) !== Number(id)) throw new Error("Invalid user response.");
            prepareForm(true, user);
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
        Common.clearFormError("userFormError");
        const id = $("userId").value;
        const editing = id !== "";
        const data = Object.fromEntries(fields.map(field => [field, $(field).value.trim() || null]));
        if (required.some(field => !data[field])) {
            Common.showFormError("userFormError", "Complete all required fields.");
            return;
        }
        if (editing && !Common.validId(id)) {
            Common.showFormError("userFormError", "Invalid user ID.");
            return;
        }
        saving = true;
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
        try {
            if (editing) await Api.updateUser(id, data);
            else await Api.addUser(data);
        } catch (error) {
            Common.showFormError("userFormError", error.message);
            return;
        } finally {
            saving = false;
            saveButton.disabled = false;
            saveButton.textContent = editing ? "Save Changes" : "Save User";
        }
        modal.hide();
        if (!editing) { search.value = ""; keyword = ""; }
        Common.showMessage(editing ? "User updated successfully." : "User created successfully.");
        await (editing ? pager.reload() : pager.reset());
    });

    modalElement.addEventListener("hide.bs.modal", event => { if (saving) event.preventDefault(); });
    modalElement.addEventListener("shown.bs.modal", () => $("name").focus());
    pager.load(0);
});
