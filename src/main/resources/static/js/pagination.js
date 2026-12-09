
/* =========================================
   DIGITAL GOLD WALLET - SERVER PAGINATION
   ========================================= */

const Pagination = (() => {

    const ALLOWED_SIZES = [5, 10, 20, 50];

    function create({

        fetchPage,

        renderPage,

        onError = error =>
            Common.showMessage(
                error.message,
                "error"
            ),

        onLoading = () => {}

    }) {

        // ========================================
        // PAGINATION ELEMENTS
        // ========================================

        const paginationInfo =
            Common.byId("paginationInfo");

        const pageSizeSelect =
            Common.byId("pageSize");

        const pageIndicator =
            Common.byId("pageIndicator");

        const firstPage =
            Common.byId("firstPage");

        const prevPage =
            Common.byId("prevPage");

        const nextPage =
            Common.byId("nextPage");

        const lastPage =
            Common.byId("lastPage");

        if ([
            paginationInfo,
            pageSizeSelect,
            pageIndicator,
            firstPage,
            prevPage,
            nextPage,
            lastPage
        ].some(element => !element)) {

            throw new Error(
                "Pagination controls are missing."
            );
        }

        // ========================================
        // PAGINATION STATE
        // ========================================

        let currentPage = 0;

        let pageSize = Number(
            pageSizeSelect.value
        );

        if (!ALLOWED_SIZES.includes(pageSize)) {

            pageSize = 10;
        }

        pageSizeSelect.value = String(pageSize);

        let totalPages = 0;

        let totalElements = 0;

        let loading = false;

        let requestId = 0;

        // ========================================
        // VALIDATE BACKEND RESPONSE
        // ========================================

        function validateResponse(response) {

            if (!response ||

                !Array.isArray(response.content) ||

                !Number.isInteger(response.page) ||

                response.page < 0 ||

                !ALLOWED_SIZES.includes(response.size) ||

                !Number.isInteger(response.totalPages) ||

                response.totalPages < 0 ||

                !Number.isSafeInteger(
                    response.totalElements
                ) ||

                response.totalElements < 0) {

                throw new Error(
                    "Invalid pagination response from backend."
                );
            }

            return response;
        }

        // ========================================
        // FETCH PAGE FROM BACKEND
        // ========================================

        async function load(page = currentPage) {

            const id = ++requestId;

            const requestedSize = pageSize;

            const requestedPage = Math.max(
                0,
                Number.isInteger(page) ? page : 0
            );

            loading = true;

            updateButtons();

            paginationInfo.textContent =
                "Loading records...";

            try {

                onLoading(true);

                let response = validateResponse(

                    await fetchPage(
                        requestedPage,
                        requestedSize
                    )
                );

                // Ignore older requests

                if (id !== requestId) {

                    return null;
                }

                // Handle a page that no longer exists

                const lastAvailablePage = Math.max(

                    0,

                    response.totalPages - 1
                );

                if (response.page > lastAvailablePage) {

                    response = validateResponse(

                        await fetchPage(

                            lastAvailablePage,

                            requestedSize
                        )
                    );

                    if (id !== requestId) {

                        return null;
                    }

                    if (response.page > Math.max(
                        0,
                        response.totalPages - 1
                    )) {

                        throw new Error(
                            "The available pages have changed. Please retry."
                        );
                    }
                }

                // Update pagination state

                currentPage = response.page;

                pageSize = response.size;

                totalPages = response.totalPages;

                totalElements = response.totalElements;

                pageSizeSelect.value =
                    String(pageSize);

                // Display current page records

                renderPage(
                    response.content,
                    response
                );

                updateInformation(
                    response.content.length
                );

                return response;

            } catch (error) {

                if (id !== requestId) {

                    return null;
                }

                totalPages = 0;

                totalElements = 0;

                paginationInfo.textContent =
                    "Unable to load records";

                pageIndicator.textContent =
                    "Page —";

                onError(error);

                return null;

            } finally {

                if (id === requestId) {

                    loading = false;

                    updateButtons();

                    onLoading(false);
                }
            }
        }

        // ========================================
        // UPDATE PAGINATION INFORMATION
        // ========================================

        function updateInformation(contentLength) {

            const start = contentLength === 0

                ? 0

                : currentPage * pageSize + 1;

            const end = contentLength === 0

                ? 0

                : Math.min(

                    currentPage * pageSize +
                    contentLength,

                    totalElements
                );

            paginationInfo.textContent =

                `Showing ${start}–${end} ` +

                `of ${totalElements} records`;

            const displayedPage = totalPages === 0

                ? 0

                : currentPage + 1;

            pageIndicator.textContent =

                `Page ${displayedPage} of ${totalPages}`;
        }

        // ========================================
        // UPDATE NAVIGATION BUTTONS
        // ========================================

        function updateButtons() {

            const noRecords = totalPages === 0;

            firstPage.disabled =

                loading ||

                noRecords ||

                currentPage === 0;

            prevPage.disabled =

                loading ||

                noRecords ||

                currentPage === 0;

            nextPage.disabled =

                loading ||

                noRecords ||

                currentPage >= totalPages - 1;

            lastPage.disabled =

                loading ||

                noRecords ||

                currentPage >= totalPages - 1;
        }

        // ========================================
        // FIRST PAGE
        // ========================================

        firstPage.addEventListener(
            "click",
            () => {

                if (!loading) {

                    load(0);
                }
            }
        );

        // ========================================
        // PREVIOUS PAGE
        // ========================================

        prevPage.addEventListener(
            "click",
            () => {

                if (!loading && currentPage > 0) {

                    load(currentPage - 1);
                }
            }
        );

        // ========================================
        // NEXT PAGE
        // ========================================

        nextPage.addEventListener(
            "click",
            () => {

                if (!loading &&

                    currentPage < totalPages - 1) {

                    load(currentPage + 1);
                }
            }
        );

        // ========================================
        // LAST PAGE
        // ========================================

        lastPage.addEventListener(
            "click",
            () => {

                if (!loading && totalPages > 0) {

                    load(totalPages - 1);
                }
            }
        );

        // ========================================
        // CHANGE PAGE SIZE
        // ========================================

        pageSizeSelect.addEventListener(
            "change",
            () => {

                const size = Number(
                    pageSizeSelect.value
                );

                pageSize = ALLOWED_SIZES.includes(size)

                    ? size

                    : 10;

                pageSizeSelect.value =
                    String(pageSize);

                load(0);
            }
        );

        // ========================================
        // RESET TO FIRST PAGE
        // ========================================

        function reset() {

            return load(0);
        }

        // ========================================
        // RELOAD CURRENT PAGE
        // ========================================

        function reload() {

            return load(currentPage);
        }

        // ========================================
        // GET CURRENT PAGINATION STATE
        // ========================================

        function getState() {

            return {

                page: currentPage,

                size: pageSize,

                totalPages,

                totalElements,

                loading
            };
        }

        // ========================================
        // INITIAL CONTROLS
        // ========================================

        updateButtons();

        updateInformation(0);

        return {

            load,

            reset,

            reload,

            getState
        };
    }

    return {

        create
    };

})();
