<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>User Management | Digital Gold Wallet</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" th:href="@{/css/header.css}">
    <link rel="stylesheet" th:href="@{/css/footer.css}">
    <link rel="stylesheet" th:href="@{/css/common.css}">
    <link rel="stylesheet" th:href="@{/css/master.css}">
</head>
<body class="dgw-page master-page" th:attr="data-member=${member},data-backend-url=${backendBaseUrl},data-module-base=@{/modules/{member}(member=${member})}">
    <div th:replace="~{fragments/header :: header}"></div>
    <main class="page-main">
        <div class="container-fluid page-container">
            <a id="backLink" class="back-link" th:href="@{/}">Back to Home</a>
            <section class="page-heading">
                <div>
                    <span class="page-eyebrow" th:text="${moduleTitle}">User Management</span>
                    <h2>User Management</h2>
                    <p id="moduleDescription">Manage users and view their associated records.</p>
                </div>
                <button type="button" id="addUserBtn" class="gold-button">+ Add User</button>
            </section>
            <div id="statusMessage" role="status" aria-live="polite" hidden></div>
            <section class="search-panel">
                <div class="search-wrapper">
                    <span id="searchIcon" aria-hidden="true"></span>
                    <input type="search" id="userSearch" class="search-input" aria-label="Search users" placeholder="Search by name, email, city or state...">
                </div>
                <span class="record-count" id="recordCount" aria-live="polite">Loading...</span>
            </section>
            <section class="table-panel">
                <div class="table-responsive">
                    <table class="dgw-table master-table user-table">
                        <thead><tr>
                            <th scope="col">Name</th><th scope="col">Email</th>
                            <th scope="col">City</th><th scope="col">State</th>
                            <th scope="col">Balance</th><th scope="col">Actions</th>
                        </tr></thead>
                        <tbody id="userTableBody"><tr><td colspan="6" class="empty-state">Loading users...</td></tr></tbody>
                    </table>
                </div>
                <div th:replace="~{fragments/pagination :: pagination}"></div>
            </section>
        </div>
    </main>
    <div class="modal fade master-modal" id="userModal" tabindex="-1" aria-labelledby="userModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <form id="userForm" class="modal-content dgw-modal">
                <div class="modal-header">
                    <h5 class="modal-title" id="userModalTitle">Add New User</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <input type="hidden" id="userId">
                    <section class="form-section">
                        <div class="form-section-heading"><span id="userFormIcon"></span><h6>User Information</h6></div>
                        <div class="form-grid">
                            <div class="dgw-form-group"><label for="name">Name <span class="required-mark">*</span></label><input id="name" name="name" type="text" maxlength="100" required></div>
                            <div class="dgw-form-group"><label for="email">Email <span class="required-mark">*</span></label><input id="email" name="email" type="email" maxlength="100" required></div>
                        </div>
                        <p id="balanceNote" class="record-information">New users start with zero balance.</p>
                    </section>
                    <section class="address-section">
                        <div class="form-section-heading"><span id="addressIcon"></span><h6>User Address</h6></div>
                        <div class="form-grid">
                            <div class="dgw-form-group full-width"><label for="street">Street <span class="required-mark">*</span></label><input id="street" name="street" maxlength="255" required></div>
                            <div class="dgw-form-group"><label for="city">City <span class="required-mark">*</span></label><input id="city" name="city" maxlength="100" required></div>
                            <div class="dgw-form-group"><label for="state">State <span class="required-mark">*</span></label><input id="state" name="state" maxlength="100" required></div>
                            <div class="dgw-form-group"><label for="postalCode">Postal Code</label><input id="postalCode" name="postalCode" maxlength="20"></div>
                            <div class="dgw-form-group"><label for="country">Country <span class="required-mark">*</span></label><input id="country" name="country" maxlength="100" required></div>
                        </div>
                    </section>
                    <p id="userFormError" class="form-error" role="alert" hidden></p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="outline-button" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" id="saveUserBtn" class="gold-button">Save User</button>
                </div>
            </form>
        </div>
    </div>
    <div th:replace="~{fragments/footer :: footer}"></div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script th:src="@{/js/icons.js}"></script>
    <script th:src="@{/js/common.js}"></script>
    <script th:src="@{/js/api.js}"></script>
    <script th:src="@{/js/pagination.js}"></script>
    <script th:src="@{/js/users.js}"></script>
</body>
</html>
