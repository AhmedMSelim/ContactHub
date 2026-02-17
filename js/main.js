let openBtn = document.getElementById("openModalBtn");
let modal = document.getElementById("contactModal");
let closeBtn = document.getElementById("closeModalBtn");
let cancelBtn = document.getElementById("cancelModalBtn");
let backdrop = document.getElementById("modalBackdrop");
let form = document.getElementById("contactForm");

let contactName = document.getElementById("contactName");
let contactPhone = document.getElementById("contactPhone");
let contactEmail = document.getElementById("contactEmail");
let contactAddress = document.getElementById("contactAddress");
let contactFavorite = document.getElementById("contactFavorite");
let contactEmergency = document.getElementById("contactEmergency");

let contactNameError = document.getElementById("contactNameError");
let contactPhoneError = document.getElementById("contactPhoneError");

let avatarInput = document.getElementById("avatarInput");
let avatarPreview = document.getElementById("avatarPreview");
let selectedImageBase64 = null;

let isEditing = false;
let editingIndex = null;

let contactsGrid = document.getElementById("contacts-grid");
let noContactsSection = document.getElementById("noContacts");

let favBox = document.getElementById("favoritesSidebar");
let emBox = document.getElementById("emergencySidebar");


let searchInput = document.getElementById("searchInput");


searchInput.addEventListener("input", displayContacts);

displayContacts();

contactName.addEventListener("input", function () {
  let name = contactName.value.trim();

  if (!validateName(name)) {
    contactName.classList.add("is-invalid");
    contactName.classList.remove("is-valid");

    if (contactNameError) {
      contactNameError.textContent =
        "Name should contain only letters and spaces (2–50 characters)";
    }
  } else {
    contactName.classList.remove("is-invalid");
    contactName.classList.add("is-valid");

    if (contactNameError) {
      contactNameError.textContent = "";
    }
  }
});
contactPhone.addEventListener("input", function () {
  let phone = contactPhone.value.trim();

  if (!validatePhone(phone)) {
    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");

    if (contactPhoneError) {
      contactPhoneError.textContent =
        "Please enter a valid Egyptian phone number";
    }
  } else {
    contactPhone.classList.remove("is-invalid");
    contactPhone.classList.add("is-valid");

    if (contactPhoneError) {
      contactPhoneError.textContent = "";
    }
  }
});
let avatarGradients = [
  "linear-gradient(135deg, #3b82f6, #1d4ed8)",
  "linear-gradient(135deg, #f59e0b, #d97706)",
  "linear-gradient(135deg, #10b981, #047857)",
  "linear-gradient(135deg, #ec4899, #db2777)",
  "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  "linear-gradient(135deg, #f43f5e, #be123c)",
];
function addContact() {
  let name = contactName.value.trim();
  let phone = contactPhone.value.trim();
  let groupEl = document.getElementById("contactGroup");
  let groupVal = groupEl ? groupEl.value : "";
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

  if (!name) {
    Swal.fire({
      icon: "error",
      title: "Missing Name",
      text: "Please enter a name for the contact!",
      confirmButtonColor: "#6366f1",
    });

    contactName.classList.add("is-invalid");
    contactName.classList.remove("is-valid");
    return;
  }
  if (!validateName(name)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Name",
      text: "Name should contain only letters and spaces (2–50 characters).",
    });

    contactName.classList.add("is-invalid");
    contactName.classList.remove("is-valid");
    return;
  }

  contactName.classList.remove("is-invalid");
  contactName.classList.add("is-valid");
  if (contactNameError) contactNameError.textContent = "";
  if (!phone) {
    Swal.fire({
      icon: "error",
      title: "Missing Phone",
      text: "Please enter a phone number for the contact!",
      confirmButtonColor: "#6366f1",
    });

    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");
    return;
  }
  if (!validatePhone(phone)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone Number",
      text: "Please enter a valid Egyptian phone number.",
    });

    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");
    return;
  }

  let isDuplicate = contacts.some(function (e) {
    return e.phone === phone;
  });
  if (isDuplicate) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Number",
      text: "This phone number already exists.",
      confirmButtonColor: "#6366f1",
    });

    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");
    return;
  }

  contactPhone.classList.remove("is-invalid");
  contactPhone.classList.add("is-valid");
  if (contactPhoneError) contactPhoneError.textContent = "";

  let randomGradient =
    avatarGradients[Math.floor(Math.random() * avatarGradients.length)];

  let newContact = {
    id: Date.now(),
    name,
    phone,
    email: contactEmail ? contactEmail.value.trim() : "",
    address: contactAddress ? contactAddress.value.trim() : "",
    favorite: contactFavorite ? contactFavorite.checked : false,
    emergency: contactEmergency ? contactEmergency.checked : false,
    group: groupVal || "",
    avatarGradient: randomGradient,
    image: selectedImageBase64,
  };

  contacts.push(newContact);
  localStorage.setItem("contacts", JSON.stringify(contacts));

  Swal.fire({
    icon: "success",
    title: `Added ${newContact.name}`,
    text: "Contact has been added successfully.",
    showConfirmButton: false,
    timer: 1500,
    position: "center",
  });

  displayContacts();
  displayFavoritesSidebar();
  displayEmergencySidebar();

  form.reset();

  contactName.classList.remove("is-valid", "is-invalid");
  contactPhone.classList.remove("is-valid", "is-invalid");

  if (contactNameError) contactNameError.textContent = "";
  if (contactPhoneError) contactPhoneError.textContent = "";

  selectedImageBase64 = null;
  avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;

  closeModal();
}
function closeModal() {
  modal.classList.remove("show");
}
function getGroupBadge(group) {
  let styles = {
    Friends: "background:#d1fae5; color:#047857;",
    Family: "background:#dbeafe; color:#1447e6;",
    Work: "background:#ede9fe; color:#5b21b6;",
    School: "background:#fef3c7; color:#b45309;",
    other: "background:#F3F4F6; color:#364153;",
  };

  return styles[group] || "background:#e5e7eb; color:#F3F4F6;";
}
function readImageFile(file, callback) {
  let reader = new FileReader();

  reader.onload = function (e) {
    callback(e.target.result);
  };

  reader.readAsDataURL(file);
}
avatarInput.addEventListener("change", function () {
  let file = this.files[0];

  if (file) {
    readImageFile(file, function (base64) {
      selectedImageBase64 = base64;
      avatarPreview.innerHTML = `<img src="${base64}" class="avatar-preview-img">`;
    });
  }
});
form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (isEditing) {
    updateContact();
  } else {
    addContact();
  }
});
function editContactHandler(index) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  let c = contacts[index];

  isEditing = true;
  editingIndex = index;

  modal.classList.add("show");
  document.getElementById("modalTitle").textContent = "Edit Contact";

  contactName.value = c.name;
  contactPhone.value = c.phone;
  contactEmail.value = c.email || "";
  contactAddress.value = c.address || "";
  contactFavorite.checked = c.favorite || false;
  contactEmergency.checked = c.emergency || false;

  document.getElementById("contactGroup").value = c.group || "";
  document.getElementById("contactNotes").value = c.notes || "";

  if (c.image) {
    avatarPreview.innerHTML = `<img src="${c.image}" class="avatar-img">`;
    selectedImageBase64 = c.image;
  } else {
    avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
    selectedImageBase64 = null;
  }

  tempGradient = c.avatarGradient;
}
function displayContacts() {
  contactsGrid.innerHTML = "";

  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  let term = searchInput.value.toLowerCase().trim();
  let found = false;

  for (let index = 0; index < contacts.length; index++) {
    let contact = contacts[index];

    if (
      term &&
      !contact.name.toLowerCase().includes(term) &&
      !contact.phone.includes(term) &&
      !(contact.email && contact.email.toLowerCase().includes(term))
    ) {
      continue;
    }

    found = true;

    let parts = contact.name.trim().split(/\s+/);
    let initials =
      parts.length === 1
        ? parts[0].substring(0, 2).toUpperCase()
        : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();

    let avatarHTML = contact.image
      ? `<img src="${contact.image}" class="avatar-img">`
      : initials;

    let emergencyBadge = contact.emergency
      ? `<div class="emergency-badge">
          <i class="fa-solid fa-heart-pulse"></i>
        </div>`
      : "";

    let favoriteBadge = contact.favorite
      ? `<div class="favorite-badge">
          <i class="fa-solid fa-star"></i>
        </div>`
      : "";

    let emailHTML = contact.email
      ? `
      <div class="details-item d-flex align-items-center gap-2">
        <div class="icon-box email">
          <i class="fa-solid fa-envelope"></i>
        </div>
        <span class="contact-text text-truncate">${contact.email}</span>
      </div>`
      : "";

    let addressHTML = contact.address
      ? `
      <div class="details-item d-flex align-items-center gap-2">
        <div class="icon-box location">
          <i class="fa-solid fa-location-dot"></i>
        </div>
        <span class="contact-text text-truncate">${contact.address}</span>
      </div>`
      : "";

    let groupHTML = contact.group
      ? `
      <span class="badge rounded-2 px-2 py-2 text-capitalize"
        style="${getGroupBadge(contact.group)} font-size:11px; font-weight:500;">
        ${contact.group}
      </span>`
      : "";

    let card = `
      <div class="col-12 col-md-6" id="contact_${contact.id}">
        <div class="contact-card d-flex flex-column h-100">

          <div class="card-body-custom flex-grow-1">
            <div class="d-flex align-items-start gap-3">
              <div class="avatar-wrapper position-relative">
                <div class="avatar" style="background:${contact.image ? "none" : contact.avatarGradient};">
                  ${avatarHTML}
                </div>
                ${emergencyBadge}
                ${favoriteBadge}
              </div>

              <div class="flex-grow-1 pt-1">
                <h3 class="h6 contact-name text-truncate">${contact.name}</h3>
                <div class="d-flex align-items-center gap-2">
                  <div class="icon-box phone">
                    <i class="fa-solid fa-phone"></i>
                  </div>
                  <span class="contact-text text-truncate">${contact.phone}</span>
                </div>
              </div>
            </div>

            <div class="contact-details mt-2">
              ${emailHTML}
              ${addressHTML}
            </div>

            <div class="mt-3">
              ${groupHTML}
              ${
                contact.emergency
                  ? `<span class="contact-tag">
                      <i class="fa-solid fa-heart-pulse"></i> Emergency
                    </span>`
                  : ""
              }
            </div>
          </div>

          <div class="contact-actions d-flex justify-content-between align-items-center mt-2">
            <div class="d-flex gap-2">
              <a href="tel:${contact.phone}" class="action-btn action-phone call">
                <i class="fa-solid fa-phone"></i>
              </a>
              ${
                contact.email
                  ? `<button onclick="emailContact('${contact.email}')"
                            class="action-btn email-bottom">
                      <i class="fa-solid fa-envelope"></i>
                    </button>`
                  : ""
              }
            </div>

            <div class="d-flex gap-2">
              <button onclick="toggleFavorite(${index})" class="action-btn action-fav">
                <i class="${
                  contact.favorite
                    ? "fa-solid fa-star text-warning"
                    : "fa-regular fa-star"
                }"></i>
              </button>

              <button onclick="toggleEmergency(${index})" class="action-btn action-emergency">
                <i class="${
                  contact.emergency
                    ? "fa-solid fa-heart-pulse text-danger"
                    : "fa-regular fa-heart"
                }"></i>
              </button>

              <button onclick="editContactHandler(${index})" class="action-btn action-edit">
                <i class="fa-solid fa-pen"></i>
              </button>

              <button onclick="confirmDelete(${index})" class="action-btn action-delete">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    contactsGrid.innerHTML += card;
  }

  noContactsSection.style.display = found ? "none" : "block";

  updateCounters();
  displayFavoritesSidebar();
  displayEmergencySidebar();
}

function validatePhone(phone) {
let regex = /^(010|011|012|015)[0-9]{8}$/;
  return regex.test(phone);
}
function validateName(name) {
  let nameRegex = /^[A-Za-z\u0600-\u06FF\s]{2,50}$/;
  return nameRegex.test(name);
}
function deleteContact(index) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  contacts.splice(index, 1);
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
  displayFavoritesSidebar();
  displayEmergencySidebar();
}
function toggleFavorite(index) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  contacts[index].favorite = !contacts[index].favorite;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
  displayFavoritesSidebar();
}
function toggleEmergency(index) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  contacts[index].emergency = !contacts[index].emergency;
  localStorage.setItem("contacts", JSON.stringify(contacts));

  displayContacts();
  displayEmergencySidebar();
}
function updateCounters() {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("contactsCount").textContent = contacts.length;

  let favoriteCount = 0;
  for (let i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite === true) {
      favoriteCount++;
    }
  }
  document.getElementById("favoritesCount").textContent = favoriteCount;

  let emergencyCount = 0;
  for (let i = 0; i < contacts.length; i++) {
    if (contacts[i].emergency === true) {
      emergencyCount++;
    }
  }
  document.getElementById("emergencyCount").textContent = emergencyCount;
}
openBtn.addEventListener("click", function () {
  modal.classList.add("show");
});
closeBtn.addEventListener("click", function () {
  modal.classList.remove("show");
});
cancelBtn.addEventListener("click", function () {
  modal.classList.remove("show");
});
backdrop.addEventListener("click", function () {
  modal.classList.remove("show");
});
function isPhoneDuplicateOnEdit(phone, currentIndex) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  for (let i = 0; i < contacts.length; i++) {
    if (i === currentIndex) {
      continue;
    }
    if (contacts[i].phone === phone) {
      return true;
    }
  }
  return false;
}
function updateContact() {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

  let updated = contacts[editingIndex];

  let newName = contactName.value.trim();
  let newPhone = contactPhone.value.trim();

  if (!validateName(newName)) {
    contactName.classList.add("is-invalid");
    contactName.classList.remove("is-valid");
    return;
  }
  if (!validatePhone(newPhone)) {
    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");
    return;
  }

  if (isPhoneDuplicateOnEdit(newPhone, editingIndex)) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Number",
      text: "This phone number already exists for another contact.",
      confirmButtonColor: "#6366f1",
    });

    contactPhone.classList.add("is-invalid");
    contactPhone.classList.remove("is-valid");
    return;
  }

  updated.name = newName;
  updated.phone = newPhone;
  updated.email = contactEmail.value.trim();
  updated.address = contactAddress.value.trim();
  updated.favorite = contactFavorite.checked;
  updated.emergency = contactEmergency.checked;
  updated.group = document.getElementById("contactGroup").value;
  updated.notes = document.getElementById("contactNotes").value;

  if (selectedImageBase64) {
    updated.image = selectedImageBase64;
    updated.avatarGradient = null;
  }

  localStorage.setItem("contacts", JSON.stringify(contacts));

  Swal.fire({
    icon: "success",
    title: "Contact Updated",
    showConfirmButton: false,
    timer: 1200,
  });

  isEditing = false;
  editingIndex = null;

  form.reset();
  avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
  selectedImageBase64 = null;

  displayContacts();
  displayFavoritesSidebar();
  displayEmergencySidebar();
  closeModal();
}
function displayFavoritesSidebar() {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  favBox.innerHTML = "";

  let hasFavorites = false;

  for (let i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite === true) {
      hasFavorites = true;

      let contact = contacts[i];

      let part = contact.name.split(" ");
      let initials = "";

      if (part.length === 1) {
        initials = part[0].substring(0, 2).toUpperCase();
      } else {
        initials = (part[0][0] + part[part.length - 1][0]).toUpperCase();
      }

      let avatar = "";
      if (contact.image) {
        avatar = `<img src="${contact.image}" class="avatar-mini-img">`;
      } else {
        avatar = `<div class="avatar-mini" style="background:${contact.avatarGradient};">${initials}</div>`;
      }

      favBox.innerHTML += `
        <div class="sidebar-item d-flex align-items-center gap-2 mb-2 flex-nowrap">
          ${avatar}

          <div class="flex-grow-1 overflow-hidden">
            <p class="mb-0 fw-semibold small text-truncate">${contact.name}</p>
            <p class="text-muted small mb-0 text-truncate">${contact.phone}</p>
          </div>

          <a href="tel:${contact.phone}" class="action-btn action-phone-call call">
            <i class="fa-solid fa-phone"></i>
          </a>
        </div>
      `;
    }
  }

  if (!hasFavorites) {
    favBox.innerHTML = `<p class="text-center text-muted py-3 small">No favorites yet</p>`;
  }
}
function displayEmergencySidebar() {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  emBox.innerHTML = "";

  let hasEmergency = false;

  for (let i = 0; i < contacts.length; i++) {
    if (contacts[i].emergency === true) {
      hasEmergency = true;

      let contact = contacts[i];
      let part = contact.name.split(" ");
      let initials = "";

      if (part.length === 1) {
        initials = part[0].substring(0, 2).toUpperCase();
      } else {
        initials = (part[0][0] + part[part.length - 1][0]).toUpperCase();
      }

      let avatar = "";
      if (contact.image) {
        avatar = `<img src="${contact.image}" class="avatar-mini-img em-avatar">`;
      } else {
        avatar = `<div class="avatar-mini em-avatar" style="background:${contact.avatarGradient};">${initials}</div>`;
      }

      emBox.innerHTML += `
        <div class="sidebar-item d-flex align-items-center gap-2 mb-2 flex-nowrap">
          ${avatar}

          <div class="flex-grow-1 overflow-hidden">
            <p class="mb-0 fw-semibold small text-truncate">${contact.name}</p>
            <p class="text-muted small mb-0 text-truncate">${contact.phone}</p>
          </div>

          <a href="tel:${contact.phone}" class="action-btn text-bgg-danger call">
            <i class="fa-solid fa-phone text-danger"></i>
          </a>
        </div>
      `;
    }
  }
  if (!hasEmergency) {
    emBox.innerHTML = `<p class="text-center text-muted py-3 small">No emergency contacts</p>`;
  }
}
function confirmDelete(index) {
  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  let contact = contacts[index];

  Swal.fire({
    title: "Delete Contact?",
    html: `Are you sure you want to delete <strong>${contact.name}</strong>? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  }).then(function (result) {
    if (result.isConfirmed) {
      deleteContact(index);

      Swal.fire({
        title: "Deleted!",
        text: contact.name + " has been removed.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}
