
/* =========================================
   DIGITAL GOLD WALLET - CENTRALIZED API
   ========================================= */

const Api = (() => {

    const BASE_URL = (
        document.body.dataset.backendUrl ||
        "http://localhost:8080"
    ).replace(/\/+$/, "");

    const ALLOWED_PAGE_SIZES = [5, 10, 20, 50];

    // ========================================
    // COMMON HTTP REQUEST
    // ========================================

    async function request(endpoint, options = {}) {

        const headers = new Headers(
            options.headers || {}
        );

        headers.set("Accept", "application/json");

        if (options.body) {
            headers.set(
                "Content-Type",
                "application/json"
            );
        }

        let response;

        try {

            response = await fetch(
                BASE_URL + endpoint,
                {
                    ...options,
                    headers
                }
            );

        } catch (error) {

            throw new Error(
                "Unable to connect to the backend. " +
                "Please check whether the backend is running."
            );
        }

        const text = await response.text();

        let data = null;

        if (text.trim()) {

            try {

                data = JSON.parse(text);

            } catch (error) {

                if (response.ok) {
                    throw new Error(
                        "Invalid response from backend."
                    );
                }
            }
        }

        // Handle backend errors

        if (!response.ok) {

            let message =
                data?.message ||
                data?.error ||
                `Request failed: HTTP ${response.status}`;

            // Handle field validation errors

            if (data?.errors &&
                typeof data.errors === "object") {

                message = Object.entries(data.errors)
                    .map(([field, error]) =>
                        `${field}: ${error}`
                    )
                    .join("\n");
            }

            const apiError = new Error(message);

            apiError.status = response.status;
            apiError.details = data;

            throw apiError;
        }

        return data;
    }

    // ========================================
    // PAGINATION PARAMETERS
    // ========================================

    function pageParams(
        page = 0,
        size = 10,
        keyword = null
    ) {

        const numericPage = Number(page);
        const numericSize = Number(size);

        const params = new URLSearchParams();

        params.set(
            "page",
            Number.isInteger(numericPage) &&
            numericPage >= 0
                ? numericPage
                : 0
        );

        params.set(
            "size",
            ALLOWED_PAGE_SIZES.includes(numericSize)
                ? numericSize
                : 10
        );

        if (keyword !== null) {

            params.set(
                "keyword",
                String(keyword).trim()
            );
        }

        return params.toString();
    }

    // ========================================
    // VALIDATE RECORD ID
    // ========================================

    function recordId(id) {

        const value = Number(id);

        if (!Number.isInteger(value) ||
            value <= 0 ||
            value > 2147483647) {

            throw new Error("Invalid record ID.");
        }

        return value;
    }

    // ========================================
    // USERS - COMMON MASTER TABLE
    // ========================================

    async function getUsers(
        page = 0,
        size = 10,
        keyword = ""
    ) {

        return request(
            "/api/users?" +
            pageParams(page, size, keyword)
        );
    }

    async function getUser(userId) {

        return request(
            `/api/users/${recordId(userId)}`
        );
    }

    async function addUser(data) {

        return request("/api/users", {

            method: "POST",

            body: JSON.stringify(data)
        });
    }

    async function updateUser(userId, data) {

        return request(
            `/api/users/${recordId(userId)}`,
            {
                method: "PUT",

                body: JSON.stringify(data)
            }
        );
    }

    // ========================================
    // SHIVA - VENDORS
    // ========================================

    async function getVendors(
        page = 0,
        size = 10,
        keyword = ""
    ) {

        return request(
            "/api/vendors?" +
            pageParams(page, size, keyword)
        );
    }

    async function getVendor(vendorId) {

        return request(
            `/api/vendors/${recordId(vendorId)}`
        );
    }

    async function addVendor(data) {

        return request("/api/vendors", {

            method: "POST",

            body: JSON.stringify(data)
        });
    }

    async function updateVendor(vendorId, data) {

        return request(
            `/api/vendors/${recordId(vendorId)}`,
            {
                method: "PUT",

                body: JSON.stringify(data)
            }
        );
    }

    // ========================================
    // SHIVA - VENDOR BRANCHES
    // ========================================

    async function getVendorBranches(
        vendorId,
        page = 0,
        size = 10
    ) {

        return request(
            `/api/vendors/${recordId(vendorId)}/branches?` +
            pageParams(page, size)
        );
    }

    async function addVendorBranch(vendorId, data) {

        const id = recordId(vendorId);

        return request(
            `/api/vendors/${id}/branches`,
            {
                method: "POST",

                body: JSON.stringify({
                    ...data,
                    vendorId: id
                })
            }
        );
    }

    // ========================================
    // RABIN - PAYMENT HISTORY
    // ========================================

    async function getPaymentsByUserId(
        userId,
        page = 0,
        size = 10
    ) {

        return request(
            `/api/users/${recordId(userId)}/payments?` +
            pageParams(page, size)
        );
    }

    // ========================================
    // SAHIL - PHYSICAL GOLD TRANSACTIONS
    // ========================================

    async function getPhysicalTransactions(
        userId,
        page = 0,
        size = 10
    ) {

        return request(
            `/api/users/${recordId(userId)}/physical-transactions?` +
            pageParams(page, size)
        );
    }

    // ========================================
    // OMKAR - TRANSACTION HISTORY
    // ========================================

    async function getTransactionHistory(
        userId,
        page = 0,
        size = 10
    ) {

        return request(
            `/api/users/${recordId(userId)}/transaction-history?` +
            pageParams(page, size)
        );
    }

    // ========================================
    // HIMANSHU - VIRTUAL GOLD HOLDINGS
    // ========================================

    async function getVirtualHoldings(
        userId,
        page = 0,
        size = 10
    ) {

        return request(
            `/api/users/${recordId(userId)}/virtual-holdings?` +
            pageParams(page, size)
        );
    }

    // ========================================
    // EXPOSE API METHODS
    // ========================================

    return {

        request,

        // Users
        getUsers,
        getUser,
        addUser,
        updateUser,

        // Vendors
        getVendors,
        getVendor,
        addVendor,
        updateVendor,

        // Vendor Branches
        getVendorBranches,
        addVendorBranch,

        // Payments
        getPaymentsByUserId,

        // Physical Gold
        getPhysicalTransactions,

        // Transaction History
        getTransactionHistory,

        // Virtual Gold Holdings
        getVirtualHoldings
    };

})();
