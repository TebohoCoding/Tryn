const defaultState = {
  userName: "Amahle",
  selectedPath: "",
  communityPercentage: 0,
  pathTimingChoice: "",
  sexualHistory: "",
  categoryChoice: "",
  lookingForChoice: "",
  selectedAvatar: ""
};

// Keep the prototype answers in one shared state object across the whole flow.
const appState = { ...defaultState };

const avatarChoices = [
  { id: "astrid", initials: "AS", label: "Astrid", note: "Soft and grounded", from: "#c8ab90", to: "#8f6b53" },
  { id: "mira", initials: "MI", label: "Mira", note: "Warm and composed", from: "#d8c0ad", to: "#a37d61" },
  { id: "noor", initials: "NO", label: "Noor", note: "Quiet confidence", from: "#b89b83", to: "#6f533f" },
  { id: "sage", initials: "SA", label: "Sage", note: "Balanced and clear", from: "#cfb9a4", to: "#997661" },
  { id: "zuri", initials: "ZU", label: "Zuri", note: "Elegant and bright", from: "#f0cfb2", to: "#b38868" },
  { id: "eden", initials: "ED", label: "Eden", note: "Light and refined", from: "#ddc5b3", to: "#8f705b" },
  { id: "kaya", initials: "KA", label: "Kaya", note: "Strong and serene", from: "#bb9b82", to: "#6a4c38" },
  { id: "lina", initials: "LI", label: "Lina", note: "Gentle and modern", from: "#e9d7c6", to: "#aa8165" }
];

const pathConfigurations = {
  "Planning for a baby": {
    question: "Are you planning for a baby now, or in the future?",
    options: [
      {
        value: "Now",
        badge: "NW",
        description: "Focused support for this chapter of your life."
      },
      {
        value: "In the future",
        badge: "FT",
        description: "Explore at a thoughtful pace while you prepare."
      }
    ]
  },
  "Not planning for a baby": {
    question: "Are you child-free forever, or just for now?",
    options: [
      {
        value: "Forever",
        badge: "FV",
        description: "Guidance that respects a firm and personal choice."
      },
      {
        value: "Just for now",
        badge: "JN",
        description: "Stay informed while keeping your future open."
      }
    ]
  }
};

const lookingForConfigurations = {
  "Planning for a baby": [
    {
      value: "Learn about babies",
      badge: "LB",
      description: "Practical guidance, clearly organized."
    },
    {
      value: "Find a doctor",
      badge: "DR",
      description: "A calmer route to trusted care."
    },
    {
      value: "Meet other aspiring moms",
      badge: "CM",
      description: "Connection with people on a similar path."
    }
  ],
  "Not planning for a baby": [
    {
      value: "Learn about body changes",
      badge: "BC",
      description: "Clear education for the changes you are navigating."
    },
    {
      value: "Meet other child-free ladies",
      badge: "CF",
      description: "Community shaped around aligned choices and pace."
    }
  ]
};

let currentScreen = "splash";
let screenHistory = [];
let splashTimer = null;

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  renderAvatarOptions();
  renderPathDetail();
  renderLookingFor();
  updateSelectionUI();
  updateContinueButtons();
  updateHomeScreen();
  bindEvents();
  startSplashTimer();
});

function cacheElements() {
  document.querySelectorAll("[data-screen]").forEach((screen) => {
    elements[screen.dataset.screen] = screen;
  });

  elements.usernameInput = document.getElementById("auth-username");
  elements.passwordInput = document.getElementById("auth-password");
  elements.pathDetailQuestion = document.getElementById("path-detail-question");
  elements.pathDetailMessage = document.getElementById("path-detail-message");
  elements.pathDetailOptions = document.getElementById("path-detail-options");
  elements.lookingForOptions = document.getElementById("looking-for-options");
  elements.avatarGrid = document.getElementById("avatar-grid");
  elements.modal = document.getElementById("coming-soon-modal");
  elements.modalTitle = document.getElementById("modal-title");
  elements.modalMessage = document.getElementById("modal-message");
  elements.homeUserName = document.getElementById("home-user-name");
  elements.homeAvatarPreview = document.getElementById("home-avatar-preview");
  elements.homePathLabel = document.getElementById("home-path-label");
  elements.homePathNote = document.getElementById("home-path-note");
  elements.homeCommunityBadge = document.getElementById("home-community-badge");
  elements.intentContinue = document.getElementById("intent-continue");
  elements.pathDetailContinue = document.getElementById("path-detail-continue");
  elements.sexualHistoryContinue = document.getElementById("sexual-history-continue");
  elements.categoryContinue = document.getElementById("category-continue");
  elements.lookingForContinue = document.getElementById("looking-for-continue");
  elements.avatarContinue = document.getElementById("avatar-continue");
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const screenLink = event.target.closest("[data-open-screen]");
    if (screenLink) {
      showScreen(screenLink.dataset.openScreen, { pushToHistory: true });
      return;
    }

    const passwordToggle = event.target.closest("[data-toggle-password]");
    if (passwordToggle) {
      togglePasswordVisibility(passwordToggle);
      return;
    }

    const loginHelpButton = event.target.closest("[data-login-help]");
    if (loginHelpButton) {
      openModal(loginHelpButton.dataset.loginHelp, "This feature is coming soon.");
      return;
    }

    const authEntry = event.target.closest("[data-auth-entry]");
    if (authEntry) {
      beginOnboarding();
      return;
    }

    const backButton = event.target.closest("[data-back]");
    if (backButton) {
      goBack();
      return;
    }

    const selectable = event.target.closest("[data-state-key]");
    if (selectable) {
      handleSelection(selectable);
      return;
    }

    const nextScreenButton = event.target.closest("[data-next-screen]");
    if (nextScreenButton && !nextScreenButton.disabled) {
      handleNextScreen(nextScreenButton.dataset.nextScreen);
      return;
    }

    const modalTrigger = event.target.closest("[data-modal-title]");
    if (modalTrigger) {
      openModal(
        modalTrigger.dataset.modalTitle,
        modalTrigger.dataset.modalMessage || "This section is coming soon."
      );
      return;
    }

    const panelButton = event.target.closest("[data-panel]");
    if (panelButton) {
      openModal(panelButton.dataset.panel);
      return;
    }

    const logoutButton = event.target.closest("[data-logout]");
    if (logoutButton) {
      logout();
      return;
    }

    const closeModalButton = event.target.closest("[data-close-modal]");
    if (closeModalButton) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.modal.hidden) {
      closeModal();
    }
  });
}

function startSplashTimer() {
  clearTimeout(splashTimer);
  splashTimer = window.setTimeout(() => {
    showScreen("login", { pushToHistory: false, resetHistory: true });
  }, 2000);
}

function beginOnboarding() {
  const derivedName = deriveUserName(elements.usernameInput.value);

  Object.assign(appState, {
    ...defaultState,
    userName: derivedName || defaultState.userName
  });

  screenHistory = [];
  renderPathDetail();
  renderLookingFor();
  renderAvatarOptions();
  updateSelectionUI();
  updateContinueButtons();
  updateHomeScreen();
  showScreen("intent", { pushToHistory: true, resetHistory: true });
}

function deriveUserName(inputValue) {
  if (!inputValue.trim()) {
    return "";
  }

  const [firstToken] = inputValue.trim().split("@")[0].split(/\s+/);
  const cleaned = firstToken.replace(/[^a-zA-Z]/g, "");

  if (!cleaned) {
    return "";
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

function goBack() {
  if (!screenHistory.length) {
    return;
  }

  const previousScreen = screenHistory.pop();
  showScreen(previousScreen, { pushToHistory: false });
}

function handleSelection(button) {
  const stateKey = button.dataset.stateKey;
  const value = button.dataset.value;

  if (!stateKey || !value) {
    return;
  }

  if (stateKey === "selectedPath") {
    const isNewPath = appState.selectedPath !== value;

    appState.selectedPath = value;
    appState.communityPercentage = Number(button.dataset.community || 0);

    if (isNewPath) {
      appState.pathTimingChoice = "";
      appState.lookingForChoice = "";
    }

    renderPathDetail();
    renderLookingFor();
  } else {
    appState[stateKey] = value;
  }

  updateSelectionUI();
  updateContinueButtons();
  updateHomeScreen();
}

function handleNextScreen(nextScreen) {
  if (nextScreen === "path-detail") {
    renderPathDetail();
  }

  if (nextScreen === "looking-for") {
    renderLookingFor();
  }

  if (nextScreen === "home") {
    updateHomeScreen();
  }

  showScreen(nextScreen, { pushToHistory: true });
}

// Swap visible screens without reloading so the prototype feels app-like.
function showScreen(screenName, options = {}) {
  const { pushToHistory = true, resetHistory = false } = options;
  const nextScreen = elements[screenName];
  const previousScreen = elements[currentScreen];

  if (!nextScreen || screenName === currentScreen) {
    return;
  }

  if (resetHistory) {
    screenHistory = [];
  }

  if (pushToHistory && currentScreen) {
    screenHistory.push(currentScreen);
  }

  clearTimeout(splashTimer);

  if (previousScreen) {
    previousScreen.classList.remove("screen--active");
    previousScreen.setAttribute("aria-hidden", "true");
  }

  nextScreen.classList.add("screen--active");
  nextScreen.setAttribute("aria-hidden", "false");
  nextScreen.scrollTop = 0;

  const nestedScroller = nextScreen.querySelector(".screen__content--home, .screen__content--feature");
  if (nestedScroller) {
    nestedScroller.scrollTop = 0;
  }

  currentScreen = screenName;
}

// Rebuild the conditional detail step whenever the selected path changes.
function renderPathDetail() {
  const config = pathConfigurations[appState.selectedPath];

  if (!config) {
    elements.pathDetailQuestion.textContent = "Choose a path to continue.";
    elements.pathDetailMessage.textContent = "";
    elements.pathDetailOptions.innerHTML = "";
    return;
  }

  elements.pathDetailQuestion.textContent = config.question;
  elements.pathDetailMessage.innerHTML =
    "You&rsquo;re not alone &mdash; <strong>" +
    appState.communityPercentage +
    "%</strong> of our community is on a similar path.";

  elements.pathDetailOptions.innerHTML = config.options
    .map((option) => {
      const selectedClass = appState.pathTimingChoice === option.value ? " is-selected" : "";
      const pressed = appState.pathTimingChoice === option.value ? "true" : "false";

      return `
        <button
          type="button"
          class="choice-card choice-card--compact choice-card--no-badge${selectedClass}"
          data-state-key="pathTimingChoice"
          data-value="${option.value}"
          aria-pressed="${pressed}"
        >
          <span class="choice-card__copy">
            <span class="choice-card__title">${option.value}</span>
            <span class="choice-card__description">${option.description}</span>
          </span>
          <span class="choice-card__indicator" aria-hidden="true"></span>
        </button>
      `;
    })
    .join("");
}

function renderLookingFor() {
  const options = lookingForConfigurations[appState.selectedPath] || [];

  elements.lookingForOptions.innerHTML = options
    .map((option) => {
      const selectedClass = appState.lookingForChoice === option.value ? " is-selected" : "";
      const pressed = appState.lookingForChoice === option.value ? "true" : "false";

      return `
        <button
          type="button"
          class="choice-card choice-card--compact choice-card--no-badge${selectedClass}"
          data-state-key="lookingForChoice"
          data-value="${option.value}"
          aria-pressed="${pressed}"
        >
          <span class="choice-card__copy">
            <span class="choice-card__title">${option.value}</span>
            <span class="choice-card__description">${option.description}</span>
          </span>
          <span class="choice-card__indicator" aria-hidden="true"></span>
        </button>
      `;
    })
    .join("");
}

function renderAvatarOptions() {
  elements.avatarGrid.innerHTML = avatarChoices
    .map((avatar) => {
      const selectedClass = appState.selectedAvatar === avatar.id ? " is-selected" : "";
      const pressed = appState.selectedAvatar === avatar.id ? "true" : "false";

      return `
        <button
          type="button"
          class="avatar-option${selectedClass}"
          data-state-key="selectedAvatar"
          data-value="${avatar.id}"
          aria-pressed="${pressed}"
        >
          <span
            class="avatar-option__portrait"
            style="--avatar-from: ${avatar.from}; --avatar-to: ${avatar.to};"
            aria-hidden="true"
          ></span>
          <span class="avatar-option__label">${avatar.label}</span>
          <span class="avatar-option__note">${avatar.note}</span>
        </button>
      `;
    })
    .join("");
}

function togglePasswordVisibility(toggleButton) {
  const passwordField = elements.passwordInput;
  const showPassword = passwordField.type === "password";

  passwordField.type = showPassword ? "text" : "password";
  toggleButton.setAttribute("aria-pressed", String(showPassword));
  toggleButton.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
}

function updateSelectionUI() {
  document.querySelectorAll("[data-state-key]").forEach((button) => {
    const key = button.dataset.stateKey;
    const value = button.dataset.value;
    const isSelected = appState[key] === value;

    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updateContinueButtons() {
  elements.intentContinue.disabled = !appState.selectedPath;
  elements.pathDetailContinue.disabled = !appState.pathTimingChoice;
  elements.sexualHistoryContinue.disabled = !appState.sexualHistory;
  elements.categoryContinue.disabled = !appState.categoryChoice;
  elements.lookingForContinue.disabled = !appState.lookingForChoice;
  elements.avatarContinue.disabled = !appState.selectedAvatar;
}

function updateHomeScreen() {
  const avatar = avatarChoices.find((choice) => choice.id === appState.selectedAvatar);
  const summaryParts = [
    appState.pathTimingChoice,
    appState.lookingForChoice,
    appState.categoryChoice
  ].filter(Boolean);

  elements.homeUserName.textContent = appState.userName || defaultState.userName;
  elements.homePathLabel.textContent = appState.selectedPath || "Your journey";

  if (appState.selectedPath) {
    elements.homePathNote.textContent = summaryParts.join(" / ");
    elements.homeCommunityBadge.textContent = appState.communityPercentage + "% aligned";
  } else {
    elements.homePathNote.textContent = "A more tailored experience begins after onboarding.";
    elements.homeCommunityBadge.textContent = "Tailored";
  }

  if (avatar) {
    elements.homeAvatarPreview.style.setProperty("--avatar-from", avatar.from);
    elements.homeAvatarPreview.style.setProperty("--avatar-to", avatar.to);
    elements.homeAvatarPreview.textContent = "";
  } else {
    elements.homeAvatarPreview.style.setProperty("--avatar-from", "#d8c0ad");
    elements.homeAvatarPreview.style.setProperty("--avatar-to", "#8f6b53");
    elements.homeAvatarPreview.textContent = "";
  }
}

function openModal(title, message = "This section is coming soon.") {
  elements.modalTitle.textContent = title;
  elements.modalMessage.textContent = message;
  elements.modal.hidden = false;
  elements.modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  elements.modal.hidden = true;
  elements.modal.setAttribute("aria-hidden", "true");
}

function logout() {
  closeModal();

  Object.assign(appState, defaultState);
  screenHistory = [];
  elements.usernameInput.value = "";
  elements.passwordInput.value = "";
  elements.passwordInput.type = "password";

  const passwordToggle = document.querySelector("[data-toggle-password]");
  if (passwordToggle) {
    passwordToggle.setAttribute("aria-pressed", "false");
    passwordToggle.setAttribute("aria-label", "Show password");
  }

  renderPathDetail();
  renderLookingFor();
  renderAvatarOptions();
  updateSelectionUI();
  updateContinueButtons();
  updateHomeScreen();
  showScreen("login", { pushToHistory: false, resetHistory: true });
}
