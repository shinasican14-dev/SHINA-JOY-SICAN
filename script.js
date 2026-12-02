
// ========================================
// SHINA'S MOUNTAIN RESORT
// RESORT MANAGEMENT SYSTEM
// ========================================


// 1. ADMIN LOGIN
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "shina123";

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {

        sessionStorage.setItem("resortLogin", "true");

        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("website").classList.remove("hidden");

        document.getElementById("loginError").textContent = "";

        showPage("dashboard");
        refreshAll();

    } else {
        document.getElementById("loginError").textContent =
            "Incorrect username or password!";
    }
});


// CHECK LOGIN
function checkLogin() {
    if (sessionStorage.getItem("resortLogin") === "true") {
        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("website").classList.remove("hidden");
        refreshAll();
        loadOwnerProfile();
    }
}

checkLogin();


// 2. LOGOUT
function logout() {
    if (confirm("Are you sure you want to logout?")) {

        sessionStorage.removeItem("resortLogin");

        document.getElementById("website").classList.add("hidden");
        document.getElementById("loginPage").classList.remove("hidden");

        document.getElementById("loginForm").reset();
    }
}


// 3. NAVIGATION
function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    document.getElementById("sidebar").classList.remove("active");

    refreshAll();

    if (pageId === "owner") {
        loadOwnerProfile();
    }
}


// MOBILE MENU
function toggleMenu() {
    document.getElementById("sidebar").classList.toggle("active");
}


// 4. LOCAL STORAGE
function getReservations() {
    return JSON.parse(localStorage.getItem("resortReservations")) || [];
}

function saveReservations(data) {
    localStorage.setItem("resortReservations", JSON.stringify(data));
}

function getDeleted() {
    return JSON.parse(localStorage.getItem("resortDeleted")) || [];
}

function saveDeleted(data) {
    localStorage.setItem("resortDeleted", JSON.stringify(data));
}


// 5. ROOM PRICES
const roomPrices = {
    "Standard Room": 1500,
    "Deluxe Room": 2500,
    "Family Cottage": 4000
};


// 6. ROOM BOOKING BUTTON
function bookRoom(room) {
    showPage("reservation");
    document.getElementById("roomType").value = room;
}


// 7. DATE SETTINGS
const checkInInput = document.getElementById("checkInDate");
const checkOutInput = document.getElementById("checkOutDate");

function getToday() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split("T")[0];
}

checkInInput.min = getToday();
checkOutInput.min = getToday();

checkInInput.addEventListener("change", function() {

    checkOutInput.min = this.value;

    if (checkOutInput.value && checkOutInput.value <= this.value) {
        checkOutInput.value = "";
    }
});


// 8. SAVE RESERVATION
document.getElementById("reservationForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("guestName").value.trim();
    const contact = document.getElementById("guestContact").value.trim();
    const email = document.getElementById("guestEmail").value.trim();
    const room = document.getElementById("roomType").value;
    const guests = Number(document.getElementById("guestCount").value);
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const request = document.getElementById("specialRequest").value.trim();

    if (!name || !contact || !room || !checkIn || !checkOut) {
        alert("Please complete all required fields.");
        return;
    }

    if (checkOut <= checkIn) {
        alert("Check-out date must be later than check-in date.");
        return;
    }

    if (!Number.isInteger(guests) || guests < 1) {
        alert("Enter a valid number of guests.");
        return;
    }

    const start = new Date(checkIn + "T00:00:00");
    const end = new Date(checkOut + "T00:00:00");

    const nights = Math.round((end - start) / 86400000);
    const total = nights * roomPrices[room];

    const reservation = {
        id: Date.now().toString(),
        name,
        contact,
        email,
        room,
        guests,
        checkIn,
        checkOut,
        request,
        nights,
        total,
        status: "Pending",
        createdAt: new Date().toLocaleString()
    };

    const reservations = getReservations();

    reservations.push(reservation);

    saveReservations(reservations);

    alert(
        "Reservation successfully saved!\n\n" +
        "Guest: " + name +
        "\nRoom: " + room +
        "\nNights: " + nights +
        "\nTotal: ₱" + total.toLocaleString()
    );

    this.reset();

    checkInInput.min = getToday();
    checkOutInput.min = getToday();

    refreshAll();
    showPage("records");
});


// 9. CHECK IN GUEST
function checkInGuest(id) {

    if (!confirm("Confirm guest check-in?")) return;

    const reservations = getReservations();

    const updated = reservations.map(record => {

        if (record.id === id && record.status === "Pending") {
            record.status = "Checked-In";
            record.actualCheckIn = new Date().toLocaleString();
        }

        return record;
    });

    saveReservations(updated);

    alert("Guest successfully checked in!");

    refreshAll();
}


// 10. CHECK OUT GUEST
function checkOutGuest(id) {

    if (!confirm("Confirm guest check-out?")) return;

    const reservations = getReservations();

    const updated = reservations.map(record => {

        if (record.id === id && record.status === "Checked-In") {
            record.status = "Checked-Out";
            record.actualCheckOut = new Date().toLocaleString();
        }

        return record;
    });

    saveReservations(updated);

    alert("Guest successfully checked out!");

    refreshAll();
}


// 11. DELETE GUEST RECORD
// Moves the record into Deleted Records.
// The original guest status is preserved.

function deleteRecord(id) {

    if (!confirm("Move this guest record to Deleted Records?")) return;

    const reservations = getReservations();

    const record = reservations.find(item => item.id === id);

    if (!record) return;

    const deleted = getDeleted();

    deleted.push(record);

    saveDeleted(deleted);

    saveReservations(
        reservations.filter(item => item.id !== id)
    );

    alert("Guest record moved to Deleted Records.");

    refreshAll();
}


// 12. RESTORE DELETED RECORD
function restoreRecord(id) {

    if (!confirm("Do you want to restore this guest record?")) return;

    const deleted = getDeleted();

    const record = deleted.find(item => item.id === id);

    if (!record) return;

    const reservations = getReservations();

    reservations.push(record);

    saveReservations(reservations);

    saveDeleted(
        deleted.filter(item => item.id !== id)
    );

    alert("Guest record successfully restored!");

    refreshAll();
}


// 13. PERMANENT DELETE
function permanentlyDelete(id) {

    if (!confirm("Permanently delete this record? This cannot be undone.")) return;

    const deleted = getDeleted();

    saveDeleted(
        deleted.filter(item => item.id !== id)
    );

    alert("Record permanently deleted.");

    refreshAll();
}


// 14. STATUS BADGE
function statusBadge(status) {

    const className = status.replace(/\s/g, "-");

    return `<span class="status status-${className}">
        ${escapeHTML(status)}
    </span>`;
}


// 15. DISPLAY GUEST RECORDS
function displayRecords() {

    const reservations = getReservations();
    const table = document.getElementById("recordsTable");

    if (reservations.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No guest records available.
                </td>
            </tr>`;
        return;
    }

    table.innerHTML = reservations.map(record => {

        let actions = "";

        if (record.status === "Pending") {
            actions += `
                <button class="action-btn checkin-btn"
                onclick="checkInGuest('${record.id}')">
                Check In
                </button>`;
        }

        if (record.status === "Checked-In") {
            actions += `
                <button class="action-btn checkout-btn"
                onclick="checkOutGuest('${record.id}')">
                Check Out
                </button>`;
        }

        actions += `
            <button class="action-btn delete-btn"
            onclick="deleteRecord('${record.id}')">
            Delete
            </button>`;

        return `
            <tr>
                <td>${escapeHTML(record.name)}</td>
                <td>${escapeHTML(record.contact)}</td>
                <td>${escapeHTML(record.room)}</td>
                <td>${escapeHTML(record.checkIn)}</td>
                <td>${escapeHTML(record.checkOut)}</td>
                <td>${statusBadge(record.status)}</td>
                <td>${actions}</td>
            </tr>`;

    }).join("");
}


// 16. DISPLAY DELETED RECORDS
function displayTrash() {

    const deleted = getDeleted();
    const table = document.getElementById("trashTable");

    if (deleted.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No deleted records.
                </td>
            </tr>`;
        return;
    }

    table.innerHTML = deleted.map(record => `
        <tr>
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.room)}</td>
            <td>${statusBadge(record.status)}</td>
            <td>
                <button class="action-btn restore-btn"
                onclick="restoreRecord('${record.id}')">
                Restore
                </button>

                <button class="action-btn permanent-btn"
                onclick="permanentlyDelete('${record.id}')">
                Delete Forever
                </button>
            </td>
        </tr>
    `).join("");
}


// 17. DASHBOARD STATISTICS
function updateDashboard() {

    const records = getReservations();

    document.getElementById("totalReservations").textContent =
        records.length;

    document.getElementById("checkedIn").textContent =
        records.filter(r => r.status === "Checked-In").length;

    document.getElementById("checkedOut").textContent =
        records.filter(r => r.status === "Checked-Out").length;

    document.getElementById("pending").textContent =
        records.filter(r => r.status === "Pending").length;

    const recent = document.getElementById("recentTable");

    if (records.length === 0) {
        recent.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No reservations yet.
                </td>
            </tr>`;
        return;
    }

    recent.innerHTML = [...records].reverse().slice(0, 5)
        .map(record => `
            <tr>
                <td>${escapeHTML(record.name)}</td>
                <td>${escapeHTML(record.room)}</td>
                <td>${escapeHTML(record.checkIn)}</td>
                <td>${statusBadge(record.status)}</td>
            </tr>
        `).join("");
}


// 18. OWNER PROFILE
function loadOwnerProfile() {

    const savedName = localStorage.getItem("resortOwnerName");
    const savedImage = localStorage.getItem("resortOwnerImage");

    const name = savedName || "Owner Name";

    document.getElementById("ownerNameDisplay").textContent = name;
    document.getElementById("ownerDetailName").textContent = name;
    document.getElementById("contactOwner").textContent = name;

    document.getElementById("newOwnerName").value =
        savedName || "";

    const image = document.getElementById("ownerImage");
    const placeholder = document.getElementById("ownerPlaceholder");

    if (savedImage) {
        image.src = savedImage;
        image.style.display = "block";
        placeholder.style.display = "none";
    } else {
        image.style.display = "none";
        placeholder.style.display = "block";
    }
}


// SAVE OWNER NAME AND PROFILE PHOTO
function saveOwnerProfile() {

    const name = document.getElementById("newOwnerName").value.trim();
    const photoInput = document.getElementById("ownerPhotoInput");

    if (!name) {
        alert("Please enter the owner's name.");
        return;
    }

    localStorage.setItem("resortOwnerName", name);

    const file = photoInput.files[0];

    if (!file) {
        loadOwnerProfile();
        alert("Owner information successfully updated!");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    if (file.size > 1024 * 1024) {
        alert("Please select an image smaller than 1 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        localStorage.setItem(
            "resortOwnerImage",
            event.target.result
        );

        loadOwnerProfile();

        photoInput.value = "";

        alert("Owner name and profile picture successfully saved!");
    };

    reader.onerror = function() {
        alert("Unable to read the selected picture.");
    };

    reader.readAsDataURL(file);
}


// 19. INQUIRIES
function getInquiries() {
    return JSON.parse(localStorage.getItem("resortInquiries")) || [];
}


// SAVE INQUIRY
document.getElementById("inquiryForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const inquiry = {
        id: Date.now().toString(),
        name: document.getElementById("inquiryName").value.trim(),
        email: document.getElementById("inquiryEmail").value.trim(),
        subject: document.getElementById("inquirySubject").value.trim(),
        message: document.getElementById("inquiryMessage").value.trim(),
        date: new Date().toLocaleString()
    };

    const inquiries = getInquiries();

    inquiries.push(inquiry);

    localStorage.setItem(
        "resortInquiries",
        JSON.stringify(inquiries)
    );

    alert("Inquiry successfully saved!");

    this.reset();

    displayInquiries();
});


// DISPLAY INQUIRIES
function displayInquiries() {

    const inquiries = getInquiries();

    const list = document.getElementById("inquiryList");

    if (inquiries.length === 0) {
        list.innerHTML = `
            <p class="empty-message">No inquiries received yet.</p>`;
        return;
    }

    list.innerHTML = inquiries.map(item => `
        <div class="inquiry-item">
            <h3>${escapeHTML(item.subject)}</h3>
            <p><strong>Name:</strong> ${escapeHTML(item.name)}</p>
            <p><strong>Email:</strong> ${escapeHTML(item.email)}</p>
            <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
            <p>${escapeHTML(item.message)}</p>

            <button class="action-btn delete-btn"
            onclick="deleteInquiry('${item.id}')">
            Delete Inquiry
            </button>
        </div>
    `).join("");
}


// DELETE INQUIRY
function deleteInquiry(id) {

    if (!confirm("Delete this inquiry?")) return;

    const inquiries = getInquiries().filter(item => item.id !== id);

    localStorage.setItem(
        "resortInquiries",
        JSON.stringify(inquiries)
    );

    displayInquiries();
}


// 20. SAFE TEXT DISPLAY
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// 21. REFRESH ALL DATA
function refreshAll() {

    displayRecords();
    displayTrash();
    updateDashboard();
    displayInquiries();
    loadOwnerProfile();
}


// INITIALIZE WEBSITE
refreshAll();
