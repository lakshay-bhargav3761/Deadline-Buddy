// ---------------- STORAGE HELPERS ----------------
const getProfile = () =>
  JSON.parse(
    localStorage.getItem("userProfile") ||
      JSON.stringify({
        fullName: "HARSH PRATAP SINGH",
        email: "harshpratap.singh.24cse@bmu.edu.in",
        studentId: "240465",
        university: "BML MUNJAL",
        academicYear: "2025-2026",
        major: "Computer Science",
      })
  );

const saveProfile = (data) =>
  localStorage.setItem("userProfile", JSON.stringify(data));

const getTasks = () =>
  JSON.parse(localStorage.getItem("deadlineBuddyTasks") || "[]");

const getSubjects = () =>
  JSON.parse(localStorage.getItem("subjects") || "[]");

// ---------------- DOM READY ----------------
document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
  loadStats();
  loadAvatar();
  setupAvatarUpload();
  setupProfileEdit();
  setupToggles();
  setupRemovePhoto();
});

// ---------------- AVATAR ----------------
function setupAvatarUpload() {
  const avatarInput = document.getElementById("avatarInput");
  const avatarDisplay = document.getElementById("avatarDisplay");

  if (!avatarInput || !avatarDisplay) return;

  avatarDisplay.addEventListener("click", () => avatarInput.click());

  avatarInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const avatarImage = document.getElementById("avatarImage");
      const avatarInitials = document.getElementById("avatarInitials");

      avatarImage.src = event.target.result;
      avatarImage.style.display = "block";
      avatarInitials.style.display = "none";

      localStorage.setItem("userAvatar", event.target.result);
      showNotification("Profile photo updated");
    };
    reader.readAsDataURL(file);
  });
}

function loadAvatar() {
  const savedAvatar = localStorage.getItem("userAvatar");
  if (!savedAvatar) return;

  const avatarImage = document.getElementById("avatarImage");
  const avatarInitials = document.getElementById("avatarInitials");

  avatarImage.src = savedAvatar;
  avatarImage.style.display = "block";
  avatarInitials.style.display = "none";
}

function setupRemovePhoto() {
  const removeBtn = document.getElementById("removePhotoBtn");
  if (!removeBtn) return;

  removeBtn.addEventListener("click", () => {
    localStorage.removeItem("userAvatar");

    const avatarImage = document.getElementById("avatarImage");
    const avatarInitials = document.getElementById("avatarInitials");

    avatarImage.style.display = "none";
    avatarInitials.style.display = "block";

    showNotification("Profile photo removed");
  });
}

// ---------------- PROFILE DATA ----------------
function loadProfile() {
  const profile = getProfile();

  setValue("fullName", profile.fullName);
  setValue("email", profile.email);
  setValue("studentId", profile.studentId);
  setValue("university", profile.university);
  setValue("academicYear", profile.academicYear);
  setValue("major", profile.major);

  document.getElementById("displayName").textContent = profile.fullName;
  document.getElementById("displayRole").textContent =
    profile.major + " Student";
  document.getElementById("displayEmail").textContent = profile.email;
  document.getElementById("displayUniversity").textContent =
    profile.university;
  document.getElementById("displayStudentId").textContent =
    profile.studentId;

  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  document.getElementById("avatarInitials").textContent = initials;
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value;
}

// ---------------- EDIT PROFILE ----------------
function setupProfileEdit() {
  const editBtn = document.getElementById("editProfileBtn");
  if (!editBtn) return;

  let isEditing = false;

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;

    document
      .querySelectorAll(".content-card input")
      .forEach((input) => (input.disabled = !isEditing));

    editBtn.innerHTML = isEditing
      ? '<i class="ph ph-check"></i> Save Profile'
      : '<i class="ph ph-pencil"></i> Edit Profile';

    if (!isEditing) {
      saveProfile({
        fullName: value("fullName"),
        email: value("email"),
        studentId: value("studentId"),
        university: value("university"),
        academicYear: value("academicYear"),
        major: value("major"),
      });
      loadProfile();
      showNotification("Profile updated successfully");
    }
  });
}

function value(id) {
  return document.getElementById(id)?.value || "";
}

// ---------------- STATS (SYNCED) ----------------
function loadStats() {
  const tasks = getTasks();
  const subjects = getSubjects();

  const completed = tasks.filter((t) => t.completed).length;
  const active = tasks.filter((t) => !t.completed).length;

  document.getElementById("statActive").textContent = active;
  document.getElementById("statCompleted").textContent = completed;
  document.getElementById("statSubjects").textContent = subjects.length;

  const success =
    tasks.length === 0
      ? 0
      : Math.round((completed / tasks.length) * 100);

  document.getElementById("statSuccess").textContent = success + "%";
}

// ---------------- TOGGLES ----------------
function setupToggles() {
  const emailToggle = document.getElementById("emailNotifToggle");
  const darkToggle = document.getElementById("darkModeToggle");

  if (emailToggle) {
    emailToggle.checked =
      localStorage.getItem("emailNotif") !== "off";
    emailToggle.addEventListener("change", () => {
      localStorage.setItem(
        "emailNotif",
        emailToggle.checked ? "on" : "off"
      );
    });
  }

  if (darkToggle) {
    darkToggle.addEventListener("change", () => {
      document.body.classList.toggle("light-mode", !darkToggle.checked);
    });
  }
}

// ---------------- TOAST ----------------
function showNotification(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2500);
}
