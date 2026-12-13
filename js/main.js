var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var photoInput = document.getElementById("photoInput");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");

var searchInput = document.getElementById("searchInput");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");

var contactForm = document.getElementById("contactForm");
var modalElement = document.getElementById("addContactModal");
var modalTitle = document.getElementById("addContactModalLabel");
var photoPreview = document.querySelector(".contact-photo-preview");

var contactList = [];
var currentPhoto = "";
var updatedIndex = 0;

var avatarClasses = ["bg-primary", "bg-danger", "bg-success", "bg-warning", "bg-info", "bg-secondary"];
var avatarColors = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#06b6d4", "#6b7280"];

if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

displayData(contactList);
displaySidebar("favoritesList", "isFavorite", "No favorites yet", "favorites-call");
displaySidebar("emergencyList", "isEmergency", "No emergency contacts yet", "emergency-call");
displayCounters();

var allRegex = {
  regexName: /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s]{2,29}$/,
  regexPhone: /^(\+20|0020|0)?1[0125][0-9]{8}$/,
  regexEmail: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
};

// Events

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
});

saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", search);

photoInput.addEventListener("change", function () {
  if (photoInput.files.length === 0) return;

  var file = photoInput.files[0];

  if (file.size > 500 * 1024) {
    Swal.fire({
      icon: "error",
      title: "Image too large",
      text: "Please choose an image smaller than 500KB.",
    });
    photoInput.value = "";
    return;
  }

  var reader = new FileReader();

  reader.onload = function () {
    currentPhoto = reader.result;
    showPhotoPreview();
  };

  reader.readAsDataURL(file);
});

modalElement.addEventListener("hidden.bs.modal", function () {
  resetToAllInputs();

  updateBtn.classList.add("d-none");
  saveBtn.classList.remove("d-none");
  modalTitle.innerHTML = "Add New Contact";
});

// Modal

function getModal() {
  return bootstrap.Modal.getOrCreateInstance(modalElement);
}

function showPhotoPreview() {
  if (currentPhoto) {
    photoPreview.innerHTML = `<img src="${currentPhoto}" alt="Preview" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`;
  } else {
    photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
  }
}

// Save

function saveToLocalStorage() {
  localStorage.setItem("contactList", JSON.stringify(contactList));
}

function refreshAll() {
  saveToLocalStorage();

  searchInput.value = "";
  displayData(contactList);
  displaySidebar("favoritesList", "isFavorite", "No favorites yet", "favorites-call");
  displaySidebar("emergencyList", "isEmergency", "No emergency contacts yet", "emergency-call");
  displayCounters();
}

// Add

function addContact() {
  if (isFormValid()) {
    var contact = {
      name: fullNameInput.value,
      phone: phoneNumberInput.value,
      email: emailAddressInput.value,
      address: addressInput.value,
      group: groupInput.value,
      notes: notesInput.value,
      photo: currentPhoto,
      isFavorite: isFavoriteInput.checked,
      isEmergency: isEmergencyInput.checked,
    };

    contactList.push(contact);

    refreshAll();

    getModal().hide();

    Swal.fire({
      title: "Added!",
      text: "Contact has been added successfully.",
      timer: 1000,
      timerProgressBar: true,
      showCloseButton: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Please check the data you entered!",
    });
  }
}

function resetToAllInputs() {
  fullNameInput.value = "";
  phoneNumberInput.value = "";
  emailAddressInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  photoInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;

  currentPhoto = "";
  showPhotoPreview();

  var inputs = [fullNameInput, phoneNumberInput, emailAddressInput];

  for (var i = 0; i < inputs.length; i++) {
    inputs[i].classList.remove("is-valid");
    inputs[i].classList.remove("is-invalid");
  }
}

// Display

function getInitials(name) {
  var words = name.trim().split(" ");
  var initials = words[0][0];

  if (words.length > 1) {
    initials += words[words.length - 1][0];
  }

  return initials.toUpperCase();
}

function getColorIndex(name) {
  var sum = 0;

  for (var i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return sum % avatarClasses.length;
}

function displayData(contacts) {
  if (contacts.length === 0) {
    document.getElementById("rowData").innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="mb-4">
          <i class="fas fa-address-book text-muted" style="font-size: 5rem;"></i>
        </div>
        <h2 class="h4 text-muted mb-3">No Contacts Found</h2>
        <p class="text-secondary">Start adding some contacts using the Add Contact button!</p>
      </div>
    `;

    return;
  }

  var cartona = "";

  for (var i = 0; i < contacts.length; i++) {
    var realIndex = contacts.length < contactList.length ? contacts[i].oldIndex : i;

    var group = contacts[i].group === "" ? "other" : contacts[i].group;
    var groupLabel = group.charAt(0).toUpperCase() + group.slice(1);

    var avatarContent = contacts[i].photo
      ? `<img src="${contacts[i].photo}" alt="${contacts[i].name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`
      : getInitials(contacts[i].name);

    cartona += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar ${avatarClasses[getColorIndex(contacts[i].name)]} ${contacts[i].isFavorite ? "favorite" : ""} ${contacts[i].isEmergency ? "emergency" : ""}">
              ${avatarContent}
            </div>
            <div class="contact-info">
              <h4>${contacts[i].name}</h4>
            </div>
          </div>

          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${contacts[i].phone}</span>
            </div>
            ${
              contacts[i].email
                ? `<div class="contact-detail email">
                    <i class="fas fa-envelope"></i>
                    <span>${contacts[i].email}</span>
                  </div>`
                : ""
            }
            ${
              contacts[i].address
                ? `<div class="contact-detail address">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${contacts[i].address}</span>
                  </div>`
                : ""
            }
          </div>

          <div class="contact-tags">
            <span class="tag ${group}">${groupLabel}</span>
            ${
              contacts[i].isEmergency
                ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`
                : ""
            }
          </div>

          <div class="contact-actions">
            <a href="tel:${contacts[i].phone}" class="contact-action call d-inline-flex align-items-center justify-content-center text-decoration-none" title="Call">
              <i class="fas fa-phone"></i>
            </a>
            ${
              contacts[i].email
                ? `<a href="mailto:${contacts[i].email}" class="contact-action email d-inline-flex align-items-center justify-content-center text-decoration-none" title="Email">
                    <i class="fas fa-envelope"></i>
                  </a>`
                : ""
            }
            <button onclick="toggleFavorite(${realIndex})" class="contact-action favorite ${contacts[i].isFavorite ? "active" : ""}" title="Favorite">
              <i class="${contacts[i].isFavorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button onclick="toggleEmergency(${realIndex})" class="contact-action emergency ${contacts[i].isEmergency ? "active" : ""}" title="Emergency">
              <i class="${contacts[i].isEmergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button onclick="setDataToInputs(${realIndex})" class="contact-action" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button onclick="deleteContact(${realIndex})" class="contact-action delete" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("rowData").innerHTML = cartona;
}

// Favorites and Emergency

function toggleFavorite(index) {
  contactList[index].isFavorite = !contactList[index].isFavorite;

  refreshAfterToggle();
}

function toggleEmergency(index) {
  contactList[index].isEmergency = !contactList[index].isEmergency;

  refreshAfterToggle();
}

function refreshAfterToggle() {
  saveToLocalStorage();

  if (searchInput.value.trim() !== "") {
    search();
  } else {
    displayData(contactList);
  }

  displaySidebar("favoritesList", "isFavorite", "No favorites yet", "favorites-call");
  displaySidebar("emergencyList", "isEmergency", "No emergency contacts yet", "emergency-call");
  displayCounters();
}

function displaySidebar(containerId, property, emptyText, callClass) {
  var cartona = "";

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i][property]) {
      var colorIndex = getColorIndex(contactList[i].name);

      var avatarContent = contactList[i].photo
        ? `<img src="${contactList[i].photo}" alt="${contactList[i].name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`
        : getInitials(contactList[i].name);

      cartona += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: ${avatarColors[colorIndex]}">
            ${avatarContent}
          </div>
          <div class="sidebar-contact-info">
            <h5>${contactList[i].name}</h5>
            <p>${contactList[i].phone}</p>
          </div>
          <a href="tel:${contactList[i].phone}" class="sidebar-call-btn ${callClass} d-inline-flex align-items-center justify-content-center text-decoration-none">
            <i class="fas fa-phone"></i>
          </a>
        </div>
      `;
    }
  }

  if (cartona === "") {
    cartona = `<p class="text-muted text-center my-3">${emptyText}</p>`;
  }

  document.getElementById(containerId).innerHTML = cartona;
}

function displayCounters() {
  var favCount = 0;
  var emergencyCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].isFavorite) favCount++;
    if (contactList[i].isEmergency) emergencyCount++;
  }

  document.getElementById("totalContacts").innerHTML = contactList.length;
  document.getElementById("favoritesCount").innerHTML = favCount;
  document.getElementById("emergencyCount").innerHTML = emergencyCount;
  document.getElementById("contactsCount").innerHTML = contactList.length;
}

// Delete

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete this contact? This action cannot be undone.",
    icon: "warning",

    showCancelButton: true,
    confirmButtonColor: "#C62222",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);

      refreshAll();

      Swal.fire({
        title: "Deleted!",
        text: "Your contact has been deleted.",
        icon: "success",
      });
    }
  });
}

// Search

function search() {
  var searchValue = searchInput.value.toLowerCase();

  var filteredContacts = [];

  for (var i = 0; i < contactList.length; i++) {
    if (
      contactList[i].name.toLowerCase().includes(searchValue) ||
      contactList[i].phone.includes(searchValue) ||
      contactList[i].email.toLowerCase().includes(searchValue)
    ) {
      contactList[i].oldIndex = i;

      filteredContacts.push(contactList[i]);
    }
  }

  displayData(filteredContacts);
}

// Update

function setDataToInputs(index) {
  updatedIndex = index;

  fullNameInput.value = contactList[index].name;
  phoneNumberInput.value = contactList[index].phone;
  emailAddressInput.value = contactList[index].email;
  addressInput.value = contactList[index].address;
  groupInput.value = contactList[index].group;
  notesInput.value = contactList[index].notes;
  isFavoriteInput.checked = contactList[index].isFavorite;
  isEmergencyInput.checked = contactList[index].isEmergency;

  currentPhoto = contactList[index].photo;
  showPhotoPreview();

  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
  modalTitle.innerHTML = "Edit Contact";

  getModal().show();
}

function updateContact() {
  if (isFormValid()) {
    contactList[updatedIndex].name = fullNameInput.value;
    contactList[updatedIndex].phone = phoneNumberInput.value;
    contactList[updatedIndex].email = emailAddressInput.value;
    contactList[updatedIndex].address = addressInput.value;
    contactList[updatedIndex].group = groupInput.value;
    contactList[updatedIndex].notes = notesInput.value;
    contactList[updatedIndex].photo = currentPhoto;
    contactList[updatedIndex].isFavorite = isFavoriteInput.checked;
    contactList[updatedIndex].isEmergency = isEmergencyInput.checked;

    refreshAll();

    getModal().hide();

    Swal.fire({
      title: "Updated!",
      text: "Contact has been updated successfully.",
      timer: 1000,
      timerProgressBar: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Please check the data you entered!",
    });
  }
}

// Validation

function isFormValid() {
  return (
    isContactInputsValid(allRegex.regexName, fullNameInput) &&
    isContactInputsValid(allRegex.regexPhone, phoneNumberInput) &&
    isOptionalInputValid(allRegex.regexEmail, emailAddressInput)
  );
}

function isContactInputsValid(regex, contactInput) {
  if (regex.test(contactInput.value)) {
    contactInput.classList.remove("is-invalid");
    contactInput.classList.add("is-valid");

    return true;
  } else {
    contactInput.classList.add("is-invalid");
    contactInput.classList.remove("is-valid");

    return false;
  }
}

function isOptionalInputValid(regex, contactInput) {
  if (contactInput.value === "") {
    contactInput.classList.remove("is-valid");
    contactInput.classList.remove("is-invalid");

    return true;
  }

  return isContactInputsValid(regex, contactInput);
}