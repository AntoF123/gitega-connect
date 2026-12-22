import { supabase } from "./supabaseClient.js";

const LISTINGS_TABLE = "listings";
const LISTING_COLUMNS = "id,title,category,description,price,currency,location,image_url,status";
const OWNER_CONTACTS_TABLE = "owner_contacts";
const BOOKING_REQUESTS_TABLE = "booking_requests";
const AVAILABILITY_RANGES_TABLE = "listing_availability_ranges";
const STORAGE_BUCKET = "listing-images";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const CATEGORY_OPTIONS = [
    { value: "cars", label: "Car rentals" },
    { value: "hotels", label: "Hotels" },
    { value: "houses", label: "Houses and apartments" },
    { value: "land", label: "Land for sale" },
    { value: "moto", label: "Motorcycle transport" },
    { value: "delivery", label: "Delivery services" }
];
const CATEGORY_ALIASES = {
    car: "cars",
    "car rental": "cars",
    "car rentals": "cars",
    hotel: "hotels",
    hotels: "hotels",
    "house": "houses",
    houses: "houses",
    "houses for rent": "houses",
    "houses and apartments": "houses",
    "houses & apartments": "houses",
    "land for sale": "land",
    "motorcycle transport": "moto",
    "moto transport": "moto",
    "delivery service": "delivery",
    "delivery services": "delivery"
};
const IMAGE_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

const dashboardApp = document.querySelector("#dashboard-app");
const accessStatus = document.querySelector("#access-status");
const dashboardMessage = document.querySelector("#dashboard-message");
const navItems = document.querySelectorAll(".dashboard-navigation [data-view]");
const dashboardViews = document.querySelectorAll(".dashboard-view");
const viewHeading = document.querySelector("#view-heading");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarScrim = document.querySelector("#sidebar-scrim");
const listingForm = document.querySelector("#listing-form");
const listingSearch = document.querySelector("#listing-search");
const categoryFilter = document.querySelector("#listing-category-filter");
const statusFilter = document.querySelector("#listing-status-filter");
const imageInput = document.querySelector("#listing-image");
const imagePreviewWrap = document.querySelector("#image-preview-wrap");
const imagePreview = document.querySelector("#image-preview");
const imagePreviewLabel = document.querySelector("#image-preview-label");
const formTitle = document.querySelector("#form-title");
const saveListingButton = document.querySelector("#save-listing-button");
const cancelEditButton = document.querySelector("#cancel-edit-button");
const availabilityForm = document.querySelector("#availability-form");
const availabilityListingInput = document.querySelector("#availability-listing");
const availabilityStartInput = document.querySelector("#availability-start");
const availabilityEndInput = document.querySelector("#availability-end");
const availabilityMessage = document.querySelector("#availability-message");
const availabilityRangesBody = document.querySelector("#availability-ranges-body");
const logoutButtons = document.querySelectorAll(".logout-button");

let listings = [];
let ownerContacts = new Map();
let bookingRequests = [];
let availabilityRanges = [];
let administrator = null;
let editingListingId = null;
let currentImagePreviewUrl = "";
let isAuthorized = false;
let isSigningOut = false;

function isAdministrator(user) {
    return user?.app_metadata?.role === "admin";
}

function redirectToLogin(accessDenied = false) {
    const loginUrl = new URL("./admin.html", window.location.href);
    if (accessDenied) {
        loginUrl.searchParams.set("access", "denied");
    }
    window.location.replace(loginUrl.href);
}

function setDashboardMessage(message, type = "info") {
    dashboardMessage.textContent = message;
    dashboardMessage.className = `dashboard-message is-${type}`;
    dashboardMessage.hidden = !message;
}

function describeSupabaseError(error, action) {
    const detail = String(error?.message || "Unknown Supabase error");
    const isPermissionError = error?.code === "42501"
        || error?.status === 401
        || error?.status === 403
        || /row-level security|permission denied|not allowed|unauthorized|forbidden/i.test(detail);

    if (isPermissionError) {
        return `${action} was denied by Supabase. Check the relevant table or Storage RLS policies for administrator permissions. (${detail})`;
    }

    return `${action} failed: ${detail}`;
}

function normalizeCategory(value) {
    const normalized = String(value || "").trim().toLowerCase().replace(/[_-]+/g, " ");
    return CATEGORY_ALIASES[normalized] || normalized;
}

function categoryLabel(value) {
    const category = normalizeCategory(value);
    const option = CATEGORY_OPTIONS.find((item) => item.value === category);
    return option ? option.label : String(value || "Uncategorized");
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function safeImageUrl(value) {
    if (typeof value !== "string" || !value.trim()) {
        return "";
    }

    try {
        const imageUrl = new URL(value, window.location.href);
        return imageUrl.protocol === "https:" || imageUrl.protocol === "http:" ? imageUrl.href : "";
    } catch (error) {
        console.error("Invalid listing image URL in Supabase.", error);
        return "";
    }
}

function formatPrice(listing) {
    if (listing.price === null || listing.price === undefined || listing.price === "") {
        return "Not set";
    }

    const priceText = String(listing.price).trim();
    const currency = String(listing.currency || "").trim().toUpperCase();
    if (currency && priceText.toUpperCase().includes(currency)) {
        return priceText;
    }

    const numericPrice = Number(priceText);
    const displayedPrice = Number.isFinite(numericPrice)
        ? numericPrice.toLocaleString()
        : priceText;
    return `${displayedPrice}${currency ? ` ${currency}` : ""}`;
}

function renderStatus(status) {
    const normalizedStatus = String(status || "unknown").toLowerCase();
    const allowedStatuses = ["published", "pending", "draft"];
    const statusClass = allowedStatuses.includes(normalizedStatus) ? normalizedStatus : "unknown";
    return `<span class="status-pill status-${statusClass}">${escapeHtml(normalizedStatus)}</span>`;
}

function renderImageCell(listing) {
    const imageUrl = safeImageUrl(listing.image_url);
    if (!imageUrl) {
        return '<span class="table-image-placeholder" aria-label="No image">-</span>';
    }
    return `<img class="table-image" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(listing.title || "Listing image")}" loading="lazy">`;
}

function renderListingRow(listing, includeActions = false) {
    const actions = includeActions
        ? `<td class="listing-actions">
                <button class="table-action" type="button" data-action="edit" data-id="${escapeHtml(listing.id)}">Edit</button>
                <button class="table-action" type="button" data-action="toggle-status" data-id="${escapeHtml(listing.id)}">${String(listing.status).toLowerCase() === "published" ? "Unpublish" : "Publish"}</button>
                <button class="table-action is-danger" type="button" data-action="delete" data-id="${escapeHtml(listing.id)}">Delete</button>
            </td>`
        : "";

    return `<tr>
        <td>${renderImageCell(listing)}</td>
        <td class="listing-title-cell">${escapeHtml(listing.title || "Untitled")}</td>
        <td>${escapeHtml(categoryLabel(listing.category))}</td>
        <td>${escapeHtml(formatPrice(listing))}</td>
        <td>${escapeHtml(listing.location || "-")}</td>
        <td>${renderStatus(listing.status)}</td>
        ${actions}
    </tr>`;
}

function renderEmptyRow(columnCount, message) {
    return `<tr><td class="empty-table-cell" colspan="${columnCount}">${escapeHtml(message)}</td></tr>`;
}

function filteredListings() {
    const searchTerm = listingSearch.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    return listings.filter((listing) => {
        const category = normalizeCategory(listing.category);
        const searchableText = [
            listing.title,
            listing.location,
            listing.description,
            categoryLabel(listing.category),
            listing.price,
            listing.currency
        ].join(" ").toLowerCase();
        return searchableText.includes(searchTerm)
            && (selectedCategory === "all" || category === selectedCategory)
            && (selectedStatus === "all" || String(listing.status || "").toLowerCase() === selectedStatus);
    });
}

function renderStatistics() {
    document.querySelector("#stat-total").textContent = String(listings.length);
    document.querySelector("#stat-published").textContent = String(
        listings.filter((listing) => String(listing.status || "").toLowerCase() === "published").length
    );
    document.querySelector("#stat-pending").textContent = String(
        listings.filter((listing) => String(listing.status || "").toLowerCase() === "pending").length
    );
    document.querySelector("#stat-draft").textContent = String(
        listings.filter((listing) => String(listing.status || "").toLowerCase() === "draft").length
    );
}

function renderListingTables() {
    const recentBody = document.querySelector("#recent-listings-body");
    const listingBody = document.querySelector("#listings-table-body");
    const visibleListings = filteredListings();

    recentBody.innerHTML = listings.length
        ? listings.slice(0, 5).map((listing) => renderListingRow(listing)).join("")
        : renderEmptyRow(6, "No listings are available to this administrator account.");
    listingBody.innerHTML = visibleListings.length
        ? visibleListings.map((listing) => renderListingRow(listing, true)).join("")
        : renderEmptyRow(7, listings.length ? "No listings match these filters." : "No listings are available to this administrator account.");
}

function renderCategoryCards() {
    const categoriesGrid = document.querySelector("#categories-grid");
    categoriesGrid.innerHTML = CATEGORY_OPTIONS.map((category) => {
        const count = listings.filter((listing) => normalizeCategory(listing.category) === category.value).length;
        return `<article class="category-admin-card">
            <span class="category-card-mark" aria-hidden="true">${escapeHtml(category.label.charAt(0))}</span>
            <div>
                <h3>${escapeHtml(category.label)}</h3>
                <p>${count} ${count === 1 ? "listing" : "listings"}</p>
            </div>
            <button class="inline-button" type="button" data-category-view="${escapeHtml(category.value)}">View listings</button>
        </article>`;
    }).join("");
}

function renderDashboardData() {
    renderStatistics();
    renderListingTables();
    renderCategoryCards();
    renderAvailabilityListingOptions();
}

function getAvailabilityListings() {
    return listings.filter((listing) => ["cars", "hotels"].includes(normalizeCategory(listing.category)));
}

function renderAvailabilityListingOptions() {
    const availableListings = getAvailabilityListings();
    const selectedListingId = availabilityListingInput.value;
    availabilityListingInput.innerHTML = `<option value="">Select a car or hotel</option>${availableListings.map((listing) =>
        `<option value="${escapeHtml(listing.id)}">${escapeHtml(listing.title || "Untitled")} — ${escapeHtml(categoryLabel(listing.category))}</option>`
    ).join("")}`;
    availabilityListingInput.value = availableListings.some((listing) => String(listing.id) === selectedListingId)
        ? selectedListingId
        : "";
    availabilityListingInput.disabled = availableListings.length === 0;

    if (availableListings.length === 0) {
        setAvailabilityMessage("Add a car or hotel listing before managing availability.", "info");
        availabilityRanges = [];
        renderAvailabilityRanges();
    } else if (availabilityMessage.textContent === "Add a car or hotel listing before managing availability.") {
        setAvailabilityMessage("");
    }
}

function setAvailabilityMessage(message, type = "info") {
    availabilityMessage.textContent = message;
    availabilityMessage.className = `dashboard-message is-${type}`;
    availabilityMessage.hidden = !message;
}

function formatAvailabilityEndDate(value) {
    if (!value) {
        return "-";
    }
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.valueOf())) {
        return escapeHtml(value);
    }
    date.setUTCDate(date.getUTCDate() - 1);
    return date.toLocaleDateString();
}

function renderAvailabilityRanges() {
    availabilityRangesBody.innerHTML = availabilityRanges.length
        ? availabilityRanges.map((range) => `<tr>
                <td>${formatBookingDate(range.start_date)}</td>
                <td>${formatAvailabilityEndDate(range.end_date)}</td>
                <td><button class="table-action is-danger" type="button" data-availability-id="${escapeHtml(range.id)}">Remove</button></td>
            </tr>`).join("")
        : renderEmptyRow(3, "No available dates are set for this listing.");
}

async function loadAvailabilityRanges() {
    const listingId = availabilityListingInput.value;
    availabilityRanges = [];
    if (!listingId) {
        renderAvailabilityRanges();
        return;
    }

    const { data, error } = await supabase
        .from(AVAILABILITY_RANGES_TABLE)
        .select("id,listing_id,start_date,end_date")
        .eq("listing_id", listingId)
        .order("start_date", { ascending: true });

    if (error) {
        throw error;
    }

    if (availabilityListingInput.value !== listingId) {
        return;
    }

    availabilityRanges = data || [];
    renderAvailabilityRanges();
}

async function refreshAvailabilityRanges() {
    const listingId = availabilityListingInput.value;
    if (!listingId) {
        availabilityRanges = [];
        renderAvailabilityRanges();
        setAvailabilityMessage(getAvailabilityListings().length
            ? "Choose a car or hotel listing to view its dates."
            : "Add a car or hotel listing before managing availability.", "info");
        return;
    }

    setAvailabilityMessage("Loading available dates...", "info");
    try {
        await loadAvailabilityRanges();
        if (availabilityListingInput.value === listingId) {
            setAvailabilityMessage("");
        }
    } catch (error) {
        console.error("Could not load availability ranges.", error);
        if (availabilityListingInput.value === listingId) {
            setAvailabilityMessage(describeSupabaseError(error, "Loading availability"), "error");
        }
    }
}

function addUtcDay(value) {
    const date = new Date(`${value}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
}

async function addAvailabilityRange(event) {
    event.preventDefault();
    if (!availabilityForm.reportValidity()) {
        return;
    }

    const listingId = availabilityListingInput.value;
    const startDate = availabilityStartInput.value;
    const finalAvailableDate = availabilityEndInput.value;
    if (!listingId || finalAvailableDate < startDate) {
        setAvailabilityMessage("Choose a valid listing and date range.", "error");
        return;
    }

    const endDate = addUtcDay(finalAvailableDate);
    const overlaps = availabilityRanges.some((range) =>
        range.start_date < endDate && range.end_date > startDate
    );
    if (overlaps) {
        setAvailabilityMessage("This range overlaps dates already listed. Remove the existing range first.", "error");
        return;
    }

    const saveButton = document.querySelector("#save-availability-button");
    saveButton.disabled = true;
    setAvailabilityMessage("Saving available dates...", "info");
    try {
        const { data, error } = await supabase
            .from(AVAILABILITY_RANGES_TABLE)
            .insert({
                listing_id: String(listingId),
                start_date: startDate,
                end_date: endDate
            })
            .select("id")
            .single();

        if (error) {
            throw error;
        }
        if (!data) {
            throw new Error("Supabase did not return the saved availability range.");
        }

        await loadAvailabilityRanges();
        setAvailabilityMessage("Available date range added.", "success");
    } catch (error) {
        console.error("Could not save availability range.", error);
        setAvailabilityMessage(describeSupabaseError(error, "Saving availability"), "error");
    } finally {
        saveButton.disabled = false;
    }
}

async function removeAvailabilityRange(button) {
    const range = availabilityRanges.find((item) => String(item.id) === button.dataset.availabilityId);
    if (!range || !window.confirm("Remove this available date range?")) {
        return;
    }

    button.disabled = true;
    try {
        const { data, error } = await supabase
            .from(AVAILABILITY_RANGES_TABLE)
            .delete()
            .eq("id", range.id)
            .eq("listing_id", range.listing_id)
            .select("id")
            .maybeSingle();

        if (error) {
            throw error;
        }
        if (!data) {
            throw new Error("Supabase did not remove the selected availability range.");
        }

        await loadAvailabilityRanges();
        setAvailabilityMessage("Available date range removed.", "success");
    } catch (error) {
        console.error("Could not remove availability range.", error);
        setAvailabilityMessage(describeSupabaseError(error, "Removing availability"), "error");
    } finally {
        button.disabled = false;
    }
}

async function loadListings() {
    const { data, error } = await supabase
        .from(LISTINGS_TABLE)
        .select(LISTING_COLUMNS);

    if (error) {
        throw error;
    }

    listings = data || [];
    await loadOwnerContacts();
    renderDashboardData();
}

async function loadOwnerContacts() {
    const { data, error } = await supabase
        .from(OWNER_CONTACTS_TABLE)
        .select("listing_id,whatsapp");

    if (error) {
        console.warn("Owner contacts are not available yet. Run the approved migration first.", error);
        ownerContacts = new Map();
        return;
    }

    ownerContacts = new Map((data || []).map((contact) => [
        String(contact.listing_id),
        String(contact.whatsapp || "")
    ]));
}

async function refreshListings(showSuccess = false) {
    setDashboardMessage("Loading listings from Supabase...", "info");
    try {
        await loadListings();
        setDashboardMessage(showSuccess ? "Listings refreshed from Supabase." : "", showSuccess ? "success" : "info");
        return true;
    } catch (error) {
        console.error("Could not load administrator listings from Supabase.", error);
        setDashboardMessage(describeSupabaseError(error, "Loading listings"), "error");
        return false;
    }
}

function setActiveView(viewName) {
    const view = document.querySelector(`#view-${viewName}`);
    if (!view) {
        return;
    }

    dashboardViews.forEach((section) => {
        section.hidden = section !== view;
    });
    navItems.forEach((item) => {
        const isActive = item.dataset.view === viewName;
        item.classList.toggle("is-active", isActive);
        if (isActive) {
            item.setAttribute("aria-current", "page");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    const headings = {
        overview: "Overview",
        listings: "All Listings",
        add: editingListingId ? "Edit Listing" : "Add New Listing",
        categories: "Categories",
        availability: "Availability Calendar",
        bookings: "Booking Requests",
        settings: "Settings"
    };
    viewHeading.textContent = headings[viewName] || "Administrator Dashboard";
    closeMobileSidebar();
}

function openAddForm() {
    resetListingForm();
    setActiveView("add");
}

function closeMobileSidebar() {
    document.body.classList.remove("is-sidebar-open");
    sidebarToggle.setAttribute("aria-expanded", "false");
}

function clearImagePreview() {
    if (currentImagePreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(currentImagePreviewUrl);
    }
    currentImagePreviewUrl = "";
    imagePreview.removeAttribute("src");
    imagePreviewWrap.hidden = true;
    imagePreviewLabel.textContent = "";
}

function showImagePreview(url, label) {
    clearImagePreview();
    const imageUrl = String(url).startsWith("blob:") ? url : safeImageUrl(url);
    if (!imageUrl) {
        return;
    }
    currentImagePreviewUrl = url;
    imagePreview.src = imageUrl;
    imagePreviewLabel.textContent = label;
    imagePreviewWrap.hidden = false;
}

function resetListingForm() {
    listingForm.reset();
    editingListingId = null;
    formTitle.textContent = "Add New Listing";
    saveListingButton.textContent = "Save Listing";
    cancelEditButton.hidden = true;
    clearImagePreview();
}

function editListing(listing) {
    resetListingForm();
    editingListingId = listing.id;
    document.querySelector("#listing-title").value = listing.title || "";
    document.querySelector("#listing-category").value = normalizeCategory(listing.category);
    document.querySelector("#listing-description").value = listing.description || "";
    document.querySelector("#listing-price").value = listing.price == null ? "" : String(listing.price);
    document.querySelector("#listing-currency").value = listing.currency || "";
    document.querySelector("#listing-location").value = listing.location || "";
    document.querySelector("#listing-whatsapp").value = ownerContacts.get(String(listing.id)) || "";
    document.querySelector("#listing-status").value = String(listing.status).toLowerCase() === "published"
        ? "published"
        : "pending";
    if (listing.image_url) {
        showImagePreview(listing.image_url, "Current image. Choose a file to replace it.");
    }
    formTitle.textContent = "Edit Listing";
    saveListingButton.textContent = "Save Changes";
    cancelEditButton.hidden = false;
    setActiveView("add");
}

function validateImage(file) {
    if (!file) {
        return "";
    }
    if (!Object.prototype.hasOwnProperty.call(IMAGE_TYPES, file.type)) {
        return "Choose a JPEG, PNG or WebP image.";
    }
    if (file.size > MAX_IMAGE_SIZE) {
        return "The selected image exceeds the 5 MB limit.";
    }
    return "";
}

function createStorageFileName(file) {
    const extension = IMAGE_TYPES[file.type];
    const uniqueId = typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return `${uniqueId}.${extension}`;
}

async function uploadListingImage(file) {
    const filePath = createStorageFileName(file);
    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
            cacheControl: "3600",
            contentType: file.type,
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data: publicUrlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(data.path || filePath);

    return { filePath, imageUrl: publicUrlData.publicUrl };
}

async function saveListing(event) {
    event.preventDefault();
    setDashboardMessage("", "info");

    if (!listingForm.reportValidity()) {
        return;
    }

    const selectedFile = imageInput.files[0];
    const imageValidationError = validateImage(selectedFile);
    if (imageValidationError) {
        setDashboardMessage(imageValidationError, "error");
        imageInput.focus();
        return;
    }

    const existingListing = listings.find((listing) => String(listing.id) === String(editingListingId));
    const formData = new FormData(listingForm);
    const rawPrice = String(formData.get("price") || "");
    const numericPrice = Number(rawPrice);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        setDashboardMessage("Enter a valid non-negative price.", "error");
        document.querySelector("#listing-price").focus();
        return;
    }

    let uploadedFilePath = "";
    let saveCompleted = false;
    saveListingButton.disabled = true;
    saveListingButton.textContent = selectedFile ? "Uploading and saving..." : "Saving...";

    try {
        let imageUrl = existingListing?.image_url || null;
        if (selectedFile) {
            const uploadedImage = await uploadListingImage(selectedFile);
            uploadedFilePath = uploadedImage.filePath;
            imageUrl = uploadedImage.imageUrl;
        }

        const listingValues = {
            title: String(formData.get("title") || "").trim(),
            category: String(formData.get("category") || ""),
            description: String(formData.get("description") || "").trim(),
            price: numericPrice,
            currency: String(formData.get("currency") || ""),
            location: String(formData.get("location") || "").trim(),
            image_url: imageUrl,
            status: String(formData.get("status") || "pending")
        };

        const result = editingListingId
            ? await supabase.from(LISTINGS_TABLE)
                .update(listingValues)
                .eq("id", editingListingId)
                .select("id")
                .maybeSingle()
            : await supabase.from(LISTINGS_TABLE)
                .insert(listingValues)
                .select("id")
                .single();

        if (result.error) {
            throw result.error;
        }
        if (!result.data) {
            throw new Error("Supabase did not return a saved listing. Check the existing listings RLS policies.");
        }

        const savedListingId = editingListingId || result.data.id;
        const ownerWhatsapp = String(formData.get("whatsapp") || "").trim();
        const ownerContactResult = await supabase
            .from(OWNER_CONTACTS_TABLE)
            .upsert({
                listing_id: String(savedListingId),
                whatsapp: ownerWhatsapp,
                updated_at: new Date().toISOString()
            }, { onConflict: "listing_id" })
            .select("listing_id")
            .maybeSingle();

        if (ownerContactResult.error) {
            throw ownerContactResult.error;
        }

        saveCompleted = true;
        const message = editingListingId ? "Listing updated." : "Listing created.";
        resetListingForm();
        setActiveView("listings");
        const refreshed = await refreshListings();
        if (refreshed) {
            setDashboardMessage(message, "success");
        }
    } catch (error) {
        console.error("Could not save listing.", error);
        let cleanupWarning = "";
        if (uploadedFilePath && !saveCompleted) {
            try {
                const { error: cleanupError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .remove([uploadedFilePath]);
                if (cleanupError) {
                    console.error("Could not remove the unused uploaded image.", cleanupError);
                    cleanupWarning = " The uploaded image may remain in Storage and need cleanup.";
                }
            } catch (cleanupError) {
                console.error("Could not remove the unused uploaded image.", cleanupError);
                cleanupWarning = " The uploaded image may remain in Storage and need cleanup.";
            }
        }
        setDashboardMessage(`${describeSupabaseError(error, "Saving listing")}${cleanupWarning}`, "error");
    } finally {
        saveListingButton.disabled = false;
        saveListingButton.textContent = editingListingId ? "Save Changes" : "Save Listing";
    }
}

async function changeListingStatus(listing) {
    const currentStatus = String(listing.status || "").toLowerCase();
    const nextStatus = currentStatus === "published" ? "pending" : "published";
    const { data, error } = await supabase.from(LISTINGS_TABLE)
        .update({ status: nextStatus })
        .eq("id", listing.id)
        .select("id,status")
        .maybeSingle();

    if (error) {
        throw error;
    }
    if (!data) {
        throw new Error("Supabase did not update this listing. Check the existing listings RLS policies.");
    }
    if (await refreshListings()) {
        setDashboardMessage(`Listing is now ${nextStatus}.`, "success");
    }
}

async function deleteListing(listing) {
    const title = listing.title || "this listing";
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) {
        return;
    }

    const { data, error } = await supabase.from(LISTINGS_TABLE)
        .delete()
        .eq("id", listing.id)
        .select("id")
        .maybeSingle();

    if (error) {
        throw error;
    }
    if (!data) {
        throw new Error("Supabase did not delete this listing. Check the existing listings RLS policies.");
    }
    if (await refreshListings()) {
        setDashboardMessage("Listing deleted.", "success");
    }
}

async function handleListingAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const listing = listings.find((item) => String(item.id) === button.dataset.id);
    if (!listing) {
        setDashboardMessage("The selected listing is no longer in the current results. Refresh and try again.", "error");
        return;
    }

    button.disabled = true;
    setDashboardMessage("", "info");
    try {
        if (button.dataset.action === "edit") {
            editListing(listing);
        } else if (button.dataset.action === "toggle-status") {
            await changeListingStatus(listing);
        } else if (button.dataset.action === "delete") {
            await deleteListing(listing);
        }
    } catch (error) {
        console.error("Listing action failed.", error);
        setDashboardMessage(describeSupabaseError(error, "Updating listing"), "error");
    } finally {
        button.disabled = false;
    }
}

function formatBookingDate(value) {
    if (!value) {
        return "-";
    }
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.valueOf()) ? escapeHtml(value) : date.toLocaleDateString();
}

function formatBookingDates(request) {
    if (request.start_date && request.end_date) {
        return `${formatBookingDate(request.start_date)} – ${formatBookingDate(request.end_date)}`;
    }
    return formatBookingDate(request.preferred_date);
}

function formatBookingTimestamp(value) {
    if (!value) {
        return "-";
    }
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? escapeHtml(value) : date.toLocaleString();
}

function renderBookingStatus(status) {
    const normalized = String(status || "pending").toLowerCase();
    return `<span class="status-pill status-${escapeHtml(normalized)}">${escapeHtml(normalized)}</span>`;
}

function renderBookingRows() {
    const body = document.querySelector("#booking-requests-body");
    const statusFilter = document.querySelector("#booking-status-filter");
    const selectedStatus = statusFilter?.value || "all";
    const visible = bookingRequests.filter((request) =>
        selectedStatus === "all" || String(request.status || "pending").toLowerCase() === selectedStatus
    );

    body.innerHTML = visible.length
        ? visible.map((request) => {
            const status = String(request.status || "pending").toLowerCase();
            const nextStatuses = ["pending", "confirmed", "completed", "cancelled"];
            const options = nextStatuses.map((value) =>
                `<option value="${value}"${value === status ? " selected" : ""}>${escapeHtml(value)}</option>`
            ).join("");
            return `<tr>
                <td>${formatBookingTimestamp(request.created_at)}</td>
                <td>${escapeHtml(request.listing_title || request.listing_id || "-")}</td>
                <td>
                    <strong>${escapeHtml(request.customer_name || "-")}</strong>
                    ${request.message ? `<br><small>${escapeHtml(request.message)}</small>` : ""}
                </td>
                <td>${escapeHtml(request.customer_whatsapp || "-")}</td>
                <td>${formatBookingDates(request)}</td>
                <td>${renderBookingStatus(status)}</td>
                <td>
                    <label>
                        <span class="visually-hidden">Change booking status</span>
                        <select class="booking-status-select" data-booking-id="${escapeHtml(request.id)}">${options}</select>
                    </label>
                </td>
            </tr>`;
        }).join("")
        : renderEmptyRow(7, "No booking requests match this filter.");
}

async function loadBookingRequests() {
    const { data, error } = await supabase
        .from(BOOKING_REQUESTS_TABLE)
        .select("id,listing_id,listing_title,customer_name,customer_whatsapp,preferred_date,start_date,end_date,message,status,created_at,updated_at")
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    bookingRequests = data || [];
    renderBookingRows();
}

async function refreshBookingRequests(showSuccess = false) {
    setDashboardMessage("Loading booking requests...", "info");
    try {
        await loadBookingRequests();
        setDashboardMessage(showSuccess ? "Booking requests refreshed." : "", showSuccess ? "success" : "info");
        return true;
    } catch (error) {
        console.error("Could not load booking requests.", error);
        setDashboardMessage(describeSupabaseError(error, "Loading booking requests"), "error");
        return false;
    }
}

async function updateBookingStatus(select) {
    const bookingId = select.dataset.bookingId;
    const nextStatus = select.value;
    select.disabled = true;
    setDashboardMessage("", "info");

    try {
        const { error } = await supabase
            .from(BOOKING_REQUESTS_TABLE)
            .update({ status: nextStatus, updated_at: new Date().toISOString() })
            .eq("id", bookingId);

        if (error) {
            throw error;
        }

        await refreshBookingRequests(true);
    } catch (error) {
        console.error("Could not update booking status.", error);
        setDashboardMessage(describeSupabaseError(error, "Updating booking"), "error");
        await refreshBookingRequests();
    } finally {
        select.disabled = false;
    }
}

function initializeDashboardControls() {
    document.querySelectorAll("[data-view]").forEach((button) => {
        button.addEventListener("click", () => {
            const viewName = button.dataset.view;
            if (viewName === "add") {
                openAddForm();
            } else {
                setActiveView(viewName);
                if (viewName === "availability") {
                    refreshAvailabilityRanges();
                }
            }
        });
    });

    document.querySelectorAll('[data-action="refresh"]').forEach((button) => {
        button.addEventListener("click", () => refreshListings(true));
    });
    document.querySelector("#refresh-bookings-button")?.addEventListener("click", () => refreshBookingRequests(true));

    listingSearch.addEventListener("input", renderListingTables);
    categoryFilter.addEventListener("change", renderListingTables);
    statusFilter.addEventListener("change", renderListingTables);
    document.querySelector("#booking-status-filter").addEventListener("change", renderBookingRows);
    availabilityListingInput.addEventListener("change", refreshAvailabilityRanges);
    availabilityStartInput.addEventListener("change", () => {
        availabilityEndInput.min = availabilityStartInput.value;
    });
    availabilityForm.addEventListener("submit", addAvailabilityRange);
    availabilityRangesBody.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-availability-id]");
        if (button) {
            removeAvailabilityRange(button);
        }
    });
    document.querySelector("#booking-requests-body").addEventListener("change", (event) => {
        const select = event.target.closest(".booking-status-select");
        if (select) {
            updateBookingStatus(select);
        }
    });
    document.querySelector("#listings-table-body").addEventListener("click", handleListingAction);
    document.querySelector("#categories-grid").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-category-view]");
        if (!button) {
            return;
        }
        categoryFilter.value = button.dataset.categoryView;
        setActiveView("listings");
        renderListingTables();
    });

    listingForm.addEventListener("submit", saveListing);
    cancelEditButton.addEventListener("click", () => {
        resetListingForm();
        setActiveView("listings");
    });
    imageInput.addEventListener("change", () => {
        const file = imageInput.files[0];
        const validationError = validateImage(file);
        if (validationError) {
            imageInput.value = "";
            clearImagePreview();
            setDashboardMessage(validationError, "error");
            return;
        }
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            showImagePreview(previewUrl, file.name);
            setDashboardMessage("", "info");
        }
    });

    sidebarToggle.addEventListener("click", () => {
        const isOpen = document.body.classList.toggle("is-sidebar-open");
        sidebarToggle.setAttribute("aria-expanded", String(isOpen));
    });
    sidebarScrim.addEventListener("click", closeMobileSidebar);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMobileSidebar();
        }
    });

    logoutButtons.forEach((button) => {
        button.addEventListener("click", logoutAdministrator);
    });
}

async function logoutAdministrator(event) {
    const button = event.currentTarget;
    logoutButtons.forEach((logoutButton) => {
        logoutButton.disabled = true;
    });
    isSigningOut = true;

    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            throw error;
        }
        redirectToLogin();
    } catch (error) {
        isSigningOut = false;
        console.error("Administrator sign-out failed.", error);
        setDashboardMessage(describeSupabaseError(error, "Signing out"), "error");
        logoutButtons.forEach((logoutButton) => {
            logoutButton.disabled = false;
        });
    } finally {
        button.disabled = false;
    }
}

async function initializeDashboard() {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
        throw sessionError;
    }
    if (!sessionData.session) {
        redirectToLogin();
        return;
    }

    const { data, error } = await supabase.auth.getUser();
    if (error) {
        throw error;
    }
    if (!data.user) {
        redirectToLogin();
        return;
    }
    if (!isAdministrator(data.user)) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) {
            console.error("Could not clear the unauthorized session.", signOutError);
        }
        redirectToLogin(true);
        return;
    }

    administrator = data.user;
    isAuthorized = true;
    document.querySelector("#administrator-email").textContent = administrator.email || "Email unavailable";
    document.querySelector("#topbar-email").textContent = administrator.email || "Administrator";
    dashboardApp.hidden = false;
    accessStatus.hidden = true;
    await refreshListings();
    await refreshBookingRequests();
}

initializeDashboardControls();

supabase.auth.onAuthStateChange((event) => {
    if (isAuthorized && !isSigningOut && event === "SIGNED_OUT") {
        redirectToLogin();
    }
});

initializeDashboard().catch((error) => {
    console.error("Could not initialize the administrator dashboard.", error);
    accessStatus.textContent = describeSupabaseError(error, "Verifying administrator access");
    accessStatus.classList.add("is-error");
});
