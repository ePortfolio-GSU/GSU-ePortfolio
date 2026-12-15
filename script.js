// GSU Embakasi Academy
// E-Portfolio Portal
// Version 1.0 JavaScript Foundation


// PASSWORD VISIBILITY CONTROL

const passwordInput = document.getElementById("password");
const showPassword = document.getElementById("showPassword");
const togglePassword = document.getElementById("togglePassword");

let passwordVisibilityTimer = null;


// Automatically hide password
function hidePassword() {

    clearTimeout(passwordVisibilityTimer);

    if (passwordInput) {
        passwordInput.type = "password";
    }

    if (showPassword) {
        showPassword.checked = false;
    }

    if (togglePassword) {
        togglePassword.textContent = "👁";
    }
}


// Start or refresh the 10-second countdown
function refreshPasswordTimer() {

    clearTimeout(passwordVisibilityTimer);

    passwordVisibilityTimer = setTimeout(function() {
        hidePassword();
    }, 10000);
}


// Checkbox password visibility
if (showPassword) {

    showPassword.addEventListener("change", function() {

        if (this.checked) {

            passwordInput.type = "text";

            if (togglePassword) {
                togglePassword.textContent = "🙈";
            }

            refreshPasswordTimer();

        } else {

            hidePassword();

        }

    });

}


// Eye icon password visibility
if (togglePassword) {

    togglePassword.addEventListener("click", function() {

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            if (showPassword) {
                showPassword.checked = true;
            }

            togglePassword.textContent = "🙈";

            refreshPasswordTimer();

        } else {

            hidePassword();

        }

    });

}


// Refresh countdown whenever a character is entered
if (passwordInput) {

    passwordInput.addEventListener("input", function() {

        if (passwordInput.type === "text") {
            refreshPasswordTimer();
        }

    });

}



/************************************************
 * GSU LOGIN AND FIRST-LOGIN PASSWORD CHANGE
 ************************************************/

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const usernameInput = document.getElementById("username");

const GSU_API_URL =
    "https://script.google.com/macros/s/AKfycbwcYc2v0rRVF_AFDtluOVFCTja89vOH0HBtcI9rLGs0PCd7D3YpI5K4EVrb7XKaH_AL/exec";


async function gsuApiRequest(payload, timeout = 60000) {

    const controller = new AbortController();

    const timeoutId = setTimeout(function () {
        controller.abort();
    }, timeout);

    try {

        const response = await fetch(GSU_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=UTF-8"
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("The login service is temporarily unavailable.");
        }

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch (error) {
            throw new Error(
                "The login service returned an invalid response. Please contact ICT support."
            );
        }

        if (!result || typeof result !== "object") {
            throw new Error("The login service returned an invalid response.");
        }

        return result;

    } catch (error) {

        console.error("GSU API request failure:", error);

        if (error.name === "AbortError") {
            throw new Error(
                "We could not complete your sign-in. Please try again. If the problem continues, contact ICT support."
            );
        }

        if (
            error instanceof TypeError ||
            error.message === "Failed to fetch"
        ) {
            throw new Error(
                "Unable to connect to the school login service. Please check your connection and try again."
            );
        }

        throw error;

    } finally {
        clearTimeout(timeoutId);
    }
}


/**
 * Mandatory password change for newly created accounts only.
 */
function showFirstLoginPasswordChange(user) {

    const overlay = document.createElement("div");

    overlay.style.cssText = `
        position:fixed;
        inset:0;
        z-index:50000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:16px;
        background:rgba(8,15,28,.88);
        overflow-y:auto;
    `;

    const panel = document.createElement("div");

    panel.style.cssText = `
        width:100%;
        max-width:440px;
        box-sizing:border-box;
        padding:25px;
        border-radius:16px;
        background:#fff;
        color:#263244;
        box-shadow:0 20px 60px rgba(0,0,0,.35);
    `;

    const heading = document.createElement("h2");
    heading.textContent = "Secure Your Account";

    const description = document.createElement("p");
    description.textContent =
        "You are signing in with a temporary password. " +
        "Create your personal password to continue.";

    const usernameLabel = document.createElement("p");
    usernameLabel.textContent = "Username: " + user.username;

    const passwordLabel = document.createElement("label");
    passwordLabel.textContent = "New Password";
    passwordLabel.style.display = "block";

    const newPassword = document.createElement("input");
    newPassword.type = "password";
    newPassword.required = true;
    newPassword.minLength = 8;
    newPassword.maxLength = 128;
    newPassword.autocomplete = "new-password";
    newPassword.placeholder = "Enter your new password";

    const confirmLabel = document.createElement("label");
    confirmLabel.textContent = "Confirm New Password";
    confirmLabel.style.display = "block";

    const confirmPassword = document.createElement("input");
    confirmPassword.type = "password";
    confirmPassword.required = true;
    confirmPassword.minLength = 8;
    confirmPassword.maxLength = 128;
    confirmPassword.autocomplete = "new-password";
    confirmPassword.placeholder = "Confirm your new password";

    [newPassword, confirmPassword].forEach(input => {

        input.style.cssText = `
            width:100%;
            box-sizing:border-box;
            padding:13px;
            margin:8px 0 16px;
            border:1px solid #cbd5e1;
            border-radius:8px;
            font-size:16px;
        `;
    });

    const feedback = document.createElement("p");
    feedback.setAttribute("role", "alert");

    feedback.style.cssText = `
        min-height:20px;
        color:#a32020;
        font-size:13px;
        font-weight:600;
    `;

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "CHANGE PASSWORD AND CONTINUE";

    submitButton.style.cssText = `
        width:100%;
        padding:14px;
        border:0;
        border-radius:8px;
        background:#713b43;
        color:#fff;
        font-weight:800;
        cursor:pointer;
    `;

    const form = document.createElement("form");

    form.append(
        heading,
        description,
        usernameLabel,
        passwordLabel,
        newPassword,
        confirmLabel,
        confirmPassword,
        feedback,
        submitButton
    );

    panel.appendChild(form);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const password = newPassword.value;
        const confirmation = confirmPassword.value;

        if (password.length < 8 || password.length > 128) {
            feedback.textContent =
                "Your password must contain between 8 and 128 characters.";
            return;
        }

        if (password !== confirmation) {
            feedback.textContent = "The passwords do not match.";
            confirmPassword.focus();
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "SECURING ACCOUNT...";
        feedback.textContent = "";

        try {

            const result = await gsuApiRequest({
                action: "changePassword",
                username: user.username,
                sessionToken: user.sessionToken,
                newPassword: password
            });

            if (!result.success) {
                throw new Error(
                    result.message || "Password change failed."
                );
            }

            // Backend has permanently changed ForcePasswordChange to NO.
            sessionStorage.setItem(
                "firstLoginPasswordChanged",
                "YES"
            );

            newPassword.value = "";
            confirmPassword.value = "";

            feedback.style.color = "#16713b";
            feedback.textContent =
                "Password changed. Complete your profile to continue.";

            submitButton.textContent = "PASSWORD SECURED";

            sessionStorage.setItem(
                "profileCompletionRequired",
                "YES"
            );

            setTimeout(function () {
                overlay.remove();
                openUserProfilePreview(user.username);
            }, 700);

        } catch (error) {

            feedback.style.color = "#a32020";
            feedback.textContent = error.message;

            submitButton.disabled = false;
            submitButton.textContent =
                "CHANGE PASSWORD AND CONTINUE";
        }
    });

    newPassword.focus();
}


if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (typeof hidePassword === "function") {
            hidePassword();
        }

        const username = usernameInput.value.trim();
        const password = document.getElementById("password").value;

        if (!username || !password) {

            GSUNotify.warning(
                "Please enter both your username and password."
            );

            return;
        }

        const loginButton =
            loginForm.querySelector('button[type="submit"]');

        if (!loginButton) {
            GSUNotify.error("The login button could not be found.");
            return;
        }

        loginButton.classList.remove("is-success");
        loginButton.classList.add("is-authenticating");
        loginButton.textContent = "AUTHENTICATING...";
        loginButton.disabled = true;

        if (message) {
            message.textContent = "";
        }

        try {

            const result = await gsuApiRequest({
                action: "login",
                username: username,
                password: password
            });

            if (!result.success) {
                throw new Error(
                    result.message || "Invalid username or password."
                );
            }

            if (!result.sessionToken) {
                throw new Error(
                    "Authentication succeeded but no session was returned."
                );
            }

            sessionStorage.setItem("loggedUser", result.fullName);
            sessionStorage.setItem("userRole", result.role);
            sessionStorage.setItem("username", result.username);
            sessionStorage.setItem("sessionToken", result.sessionToken);

            // Only the dedicated backend marker can trigger this screen.
            const forcePasswordChange =
                result.forcePasswordChange === true ||
                String(result.forcePasswordChange).toUpperCase() === "YES";

            if (forcePasswordChange) {

                loginButton.classList.remove("is-authenticating");
                loginButton.textContent = "PASSWORD CHANGE REQUIRED";

                showFirstLoginPasswordChange({
                    username: result.username,
                    role: result.role,
                    sessionToken: result.sessionToken
                });

                return;
            }

            // All existing accounts follow the normal login process.
            loginButton.classList.remove("is-authenticating");
            loginButton.classList.add("is-success");
            loginButton.textContent = "LOGIN SUCCESSFUL";

            sessionStorage.setItem(
                "loginSuccessMessage",
                "Login successful!"
            );

            setTimeout(function () {
                openDashboard(result.role);
            }, 500);

        } catch (error) {

            console.error("GSU login error:", error);

            sessionStorage.removeItem("sessionToken");
            sessionStorage.removeItem("username");
            sessionStorage.removeItem("userRole");
            sessionStorage.removeItem("loggedUser");

            loginButton.classList.remove(
                "is-authenticating",
                "is-success"
            );

            loginButton.textContent = "LOGIN";
            loginButton.disabled = false;

            GSUNotify.error(
                error.message ||
                "Unable to connect to the login service."
            );

        } finally {

            usernameInput.value = "";
            document.getElementById("password").value = "";

            if (
                loginButton.textContent === "LOGIN" ||
                loginButton.textContent === "AUTHENTICATING..."
            ) {
                loginButton.disabled = false;
            }
        }
    });
}

// =====================================================
// Secure Dashboard Navigation
// =====================================================

function openDashboard(role){

    switch(role){

        case "ICT_ADMIN":
            window.location.href = "MasterDashboard.html";
            break;

        case "SCHOOL_ADMIN":
            window.location.href = "MasterDashboard.html";
            break;

        case "TEACHER":
            window.location.href = "MasterDashboard.html";
            break;

        case "LEARNER":
            window.location.href = "MasterDashboard.html";
            break;

        case "PARENT":
            window.location.href = "MasterDashboard.html";
            break;

        default:
            GSUNotify.error(
                "Unknown user role. Please contact the ICT Administrator."
            );
    }

}
function logoutUser() {
    GSUNotify.success(
        "You have successfully logged out of your account.",
        { duration: 1800 }
    );

    sessionStorage.clear();

    setTimeout(function () {
        window.location.replace("index.html");
    }, 2000);
}
// =====================================================
// GSU E-PORTFOLIO — MASTER DASHBOARD ENGINE
// Five roles, one shared dashboard
// =====================================================

const DASHBOARD_ROLES = {
    ICT_ADMIN: {
        title: "ICT ADMIN DASHBOARD",
        welcome: "Welcome to the ICT System Administrator Portal.",
        menu: [
            ["layout-dashboard", "Dashboard Overview", "dashboard_overview"],
            ["users", "Identity & Access", "identity_access_management"],
            [
    "building-2",
    "Institutional Management",
    "institutional_management",
    [
        ["building", "School Profile", "profile"],
        ["admissions", "Admissions", "applications"]
    ]
],
            ["graduation-cap", "Academic Operations", "academic_operations"],
            ["book-open", "Digital Learning Centre", "digital_learning_centre"],
            ["chart-no-axes-combined", "Academic Insights (AAARS)", "academic_intelligence"],
            ["folder-kanban", "Portfolio & Project Studio", "portfolio_project_studio"],
            ["vote", "Elections (GSEC)", "electoral_management"],
            ["users-round", "Student Affairs", "student_affairs"],
            ["trophy", "Co-Curricular Activities", "co_curricular_activities"],
            ["wallet", "Financial Management", "financial_management"],
            ["messages-square", "Communications Centre", "communications_centre"],
            ["shield-check", "Security & Compliance", "security_compliance"],
            ["compass", "System Intelligence", "platform_intelligence_navigation"],
            ["settings", "System Settings", "system_settings"],
            ["database-backup", "Data Protection & Recovery", "data_protection_recovery"],
            ["life-buoy", "Digital Support Centre", "digital_support"]
        ]
    },

    SCHOOL_ADMIN: {
        title: "SCHOOL ADMIN DASHBOARD",
        welcome: "Welcome to the School Administration Portal.",
        menu: [
            ["layout-dashboard", "School Dashboard", "dashboard_overview"],
            ["users", "User Management", "identity_access_management"],
            [
    "building-2",
    "School Structure",
    "institutional_management",
    [
        ["building", "School Profile", "profile"],
        ["admissions", "Admissions", "applications"]
    ]
],
            ["graduation-cap", "Academic Administration", "academic_operations"],
            ["book-open", "Learning Management", "digital_learning_centre"],
            ["chart-no-axes-combined", "Academic Insights", "academic_intelligence"],
            ["folder-kanban", "Projects & Portfolios", "portfolio_project_studio"],
            ["users-round", "Student Affairs", "student_affairs"],
            ["trophy", "Co-Curricular Affairs", "co_curricular_activities"],
            ["wallet", "Financial Administration", "financial_management"],
            ["messages-square", "School Communications", "communications_centre"],
            ["shield-check", "Security & Compliance", "security_compliance"]
        ]
    },

    TEACHER: {
        title: "TEACHER DASHBOARD",
        welcome: "Welcome to your teaching and learner progress workspace.",
        menu: [
            ["layout-dashboard", "Teaching Dashboard", "dashboard_overview"],
            ["graduation-cap", "Class Management", "academic_operations"],
            ["book-open", "Digital Learning Resources", "digital_learning_centre"],
            ["chart-no-axes-combined", "Assessment & Results", "academic_intelligence"],
            ["folder-kanban", "Teaching Portfolio", "portfolio_project_studio"],
            ["vote", "School Elections", "electoral_management"],
            ["users-round", "Student & Class Affairs", "student_affairs"],
            ["trophy", "Co-Curricular Coordination", "co_curricular_activities"],
            ["messages-square", "School Communications", "communications_centre"],
            ["life-buoy", "Learner Support Centre", "digital_support"]
        ]
    },

    LEARNER: {
        title: "LEARNER DASHBOARD",
        welcome: "Welcome to your personal learning portfolio.",
        menu: [
            ["layout-dashboard", "Learner Dashboard", "dashboard_overview"],
            ["clipboard-list", "Academic Activities", "academic_operations"],
            ["book-open", "Digital Learning Resources", "digital_learning_centre"],
            ["chart-no-axes-combined", "Academic Performance", "academic_intelligence"],
            ["folder-kanban", "Learning Portfolio", "portfolio_project_studio"],
            ["vote", "Student Elections", "electoral_management"],
            ["trophy", "Co-Curricular Participation", "co_curricular_activities"],
            ["messages-square", "School Communications", "communications_centre"]
        ]
    },

    PARENT: {
        title: "PARENT DASHBOARD",
        welcome: "Welcome to the parent and guardian portal.",
        menu: [
            ["layout-dashboard", "Parent Dashboard", "dashboard_overview"],
            ["clipboard-list", "My Child’s Academic Activities", "academic_operations"],
            ["chart-no-axes-combined", "Academic Progress", "academic_intelligence"],
            ["folder-kanban", "Child's Portfolio", "portfolio_project_studio"],
            [
    "building-2",
    "School Profile",
    "institutional_management",
    [
        ["building", "School Profile", "profile"]
    ]
],
            ["messages-square", "School Communications", "communications_centre"]
        ]
    }
};
// =====================================================
// GSU PERSONALIZED ROLE-BASED WELCOME MESSAGES
// Rotates messages across successive logins
// =====================================================

function getRoleWelcomeMessage(role, firstName) {
    const name = firstName || "there";

    const messages = {
        ICT_ADMIN: [
            `Welcome back, ${name}. Your expertise helps keep the GSU digital ecosystem secure, reliable and ready for everyone.`,
            `${name}, every improvement you make strengthens the foundation of our digital learning environment. Keep innovating.`,
            `A new session, ${name}, and another opportunity to advance technology, security and institutional excellence.`,
            `Your commitment to digital excellence makes a difference, ${name}. Thank you for keeping the system moving forward.`,
            `Welcome again, ${name}. Stay alert, think ahead and continue building a smarter digital institution.`,
            `${name}, consistent system improvement is the foundation of lasting digital transformation. Keep leading the way.`
        ],

        SCHOOL_ADMIN: [
            `Welcome back, ${name}. Your leadership and coordination help create an organised and productive school environment.`,
            `${name}, every well-managed process contributes to better teaching, learning and institutional success.`,
            `A new day to make a difference, ${name}. Keep strengthening the systems that support our school community.`,
            `Your dedication to effective school administration matters, ${name}. Keep moving the institution forward.`,
            `Welcome again, ${name}. Thoughtful decisions and consistent leadership build a stronger school.`,
            `${name}, excellence in administration begins with commitment, accountability and attention to detail. Keep it up.`
        ],

        TEACHER: [
            `Welcome back, ${name}. Every lesson you prepare is another opportunity to inspire, guide and transform a learner's future.`,
            `${name}, your patience and dedication make a lasting difference. Keep nurturing curiosity and potential.`,
            `A new teaching session awaits, ${name}. Continue inspiring learners to discover, question and achieve.`,
            `Welcome again, ${name}. Every learner progresses differently. Your guidance helps each one move forward.`,
            `${name}, great teaching goes beyond delivering content. Keep encouraging confidence, creativity and independent thinking.`,
            `Your commitment to shaping young minds matters, ${name}. Keep teaching with purpose and passion.`
        ],

        LEARNER: [
            `Welcome to another learning session, ${name}. Every new day brings an opportunity to reach another milestone.`,
            `${name}, keep working smart and hard. Small, consistent efforts lead to meaningful achievements.`,
            `It is great to see you back, ${name}. Your persistence is part of your progress. Keep seeking knowledge.`,
            `Every challenge is an opportunity to grow, ${name}. Stay curious, remain focused and believe in your ability.`,
            `Welcome back, ${name}. Celebrate how far you have come, then keep pushing towards your next achievement.`,
            `${name}, your future is shaped by the effort you invest today. Keep learning, practising and improving.`,
            `Another opportunity to learn and excel, ${name}. Stay disciplined, ask questions and never stop exploring.`,
            `Your determination deserves recognition, ${name}. Keep showing up, keep learning and let your progress speak.`
        ],

        PARENT: [
            `Welcome back, ${name}. Your continued involvement plays an important role in supporting your child's educational journey.`,
            `${name}, every word of encouragement and every moment of support can help a learner reach greater heights.`,
            `Thank you for staying connected, ${name}. Your partnership with the school strengthens your child's learning experience.`,
            `Welcome again, ${name}. Keep encouraging progress, celebrating effort and supporting your child's potential.`,
            `${name}, education is a partnership. Your interest and involvement help build a stronger foundation for success.`,
            `Your support matters, ${name}. Stay engaged, stay informed and continue inspiring your child's growth.`
        ]
    };

    const roleMessages = messages[role] || [
        `Welcome back, ${name}. We are glad to have you with us. Make this session productive.`
    ];

    const storageKey = "gsuWelcomeMessageIndex_" + role;

    let previousIndex = -1;

    try {
        const savedIndex = localStorage.getItem(storageKey);

        if (savedIndex !== null) {
            previousIndex = Number(savedIndex);
        }
    } catch (error) {
        previousIndex = -1;
    }

    const nextIndex =
        (Number.isInteger(previousIndex) &&
         previousIndex >= 0 &&
         previousIndex < roleMessages.length - 1)
            ? previousIndex + 1
            : 0;

    try {
        localStorage.setItem(storageKey, String(nextIndex));
    } catch (error) {
        // Continue even if browser storage is unavailable.
    }

    return roleMessages[nextIndex];
}

// =====================================================
// GSU ACADEMIC COMMAND CENTRE
// Shared role-based session progress card
// =====================================================

const ACADEMIC_SESSION_CONFIG = {
    academicYear: getNairobiDateString().slice(0, 4),
    sessionStartDate: `${getNairobiDateString().slice(0, 4)}-01-01`,
    sessionEndDate: `${getNairobiDateString().slice(0, 4)}-12-31`,
    nextMilestone: "Year Closure",
    terms: []
};

const SESSION_ROLE_CONTEXT = {
    ICT_ADMIN: "ICT ADMIN",
    SCHOOL_ADMIN: "SCHOOL ADMIN",
    TEACHER: "TEACHER",
    LEARNER: "LEARNER",
    PARENT: "PARENT / GUARDIAN"
};

// Unified Main API for school Calendar & Events
const SESSION_EVENTS_API_URL =
    "https://script.google.com/macros/s/AKfycbwcYc2v0rRVF_AFDtluOVFCTja89vOH0HBtcI9rLGs0PCd7D3YpI5K4EVrb7XKaH_AL/exec";

let sessionEventsRefreshTimer = null;


function getNairobiDateString(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);

    const values = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            values[part.type] = part.value;
        }
    });

    return `${values.year}-${values.month}-${values.day}`;
}


function parseSessionDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00+03:00`);

    return Number.isNaN(date.getTime()) ? null : date;
}


function parseAcademicTermBoundary(value, isEnd = false) {
    if (!value) return null;

    const raw = String(value).trim();

    let date;

    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        date = new Date(
            `${raw}T${isEnd ? "23:59:59.999" : "00:00:00"}+03:00`
        );
    } else if (
        /^\d{4}-\d{2}-\d{2}T/.test(raw) &&
        !/(Z|[+-]\d{2}:\d{2})$/i.test(raw)
    ) {
        date = new Date(`${raw}+03:00`);
    } else {
        date = new Date(raw);
    }

    return Number.isNaN(date.getTime()) ? null : date;
}


function updateAcademicTermsFromCalendar(records) {
    const currentYear = Number(
        getNairobiDateString().slice(0, 4)
    );

    const romanLabels = [
        "TERM I",
        "TERM II",
        "TERM III"
    ];

    const validTerms = (records || [])
        .filter(record =>
            String(record.recordType || "")
                .trim()
                .toUpperCase() === "TERM"
        )
        .map(record => {
            const start = parseAcademicTermBoundary(
                record.startDate
            );

            const end = parseAcademicTermBoundary(
                record.endDate,
                true
            );

            if (!start || !end || end < start) return null;

            const startDate = getNairobiDateString(start);
            const endDate = getNairobiDateString(end);

            return {
                startDate,
                endDate,
                startTime: start.getTime(),
                endTime: end.getTime(),
                year: Number(startDate.slice(0, 4))
            };
        })
        .filter(Boolean);

    const availableYears = [
        ...new Set(validTerms.map(term => term.year))
    ].sort((a, b) => a - b);

    let selectedYear = currentYear;

    if (!availableYears.includes(currentYear)) {
        const futureYears = availableYears.filter(
            year => year > currentYear
        );

        selectedYear = futureYears.length
            ? futureYears[0]
            : availableYears.length
                ? availableYears[availableYears.length - 1]
                : currentYear;
    }

    const selectedTerms = validTerms
        .filter(term => term.year === selectedYear)
        .sort((a, b) => a.startTime - b.startTime);

    const terms = romanLabels.map((label, index) => {
        const calendarTerm = selectedTerms[index];

        return {
            label,
            startDate: calendarTerm
                ? calendarTerm.startDate
                : null,
            endDate: calendarTerm
                ? calendarTerm.endDate
                : null,
            startTime: calendarTerm
                ? calendarTerm.startTime
                : null,
            endTime: calendarTerm
                ? calendarTerm.endTime
                : null
        };
    });

    ACADEMIC_SESSION_CONFIG.academicYear =
        String(selectedYear);

    ACADEMIC_SESSION_CONFIG.sessionStartDate =
        `${selectedYear}-01-01`;

    ACADEMIC_SESSION_CONFIG.sessionEndDate =
        `${selectedYear}-12-31`;

    ACADEMIC_SESSION_CONFIG.terms = terms;

    const timeline = document.querySelector(
        ".session-term-timeline"
    );

    if (timeline) {
        timeline.innerHTML = terms.map(term => `
            <div class="session-term">
                <span>${term.label}</span>
                <strong>${getAcademicTermStatus(term)}</strong>
            </div>
        `).join("");
    }

    const academicYearDisplay = document.querySelector(
        ".session-year-block strong"
    );

    if (academicYearDisplay) {
        academicYearDisplay.textContent =
            ACADEMIC_SESSION_CONFIG.academicYear;
    }

    const progress = calculateSessionProgress();

    const progressDisplay = document.querySelector(
        ".session-progress-description strong"
    );

    const progressBar = document.querySelector(
        ".session-progress-bar"
    );

    const progressFill = document.querySelector(
        ".session-progress-fill"
    );

    if (progressDisplay) {
        progressDisplay.textContent =
            progress === null ? "—" : `${progress}%`;
    }

    if (progressBar) {
        progressBar.setAttribute(
            "aria-valuenow",
            progress === null ? "0" : String(progress)
        );
    }

    if (progressFill) {
        progressFill.style.width =
            `${progress === null ? 0 : progress}%`;
    }
}


function formatSessionDate(value) {
    const date = parseSessionDate(value);

    if (!date) return "Not configured";

    return new Intl.DateTimeFormat("en-KE", {
        timeZone: "Africa/Nairobi",
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(date);
}


function calculateSessionProgress() {
    const start = parseSessionDate(
        ACADEMIC_SESSION_CONFIG.sessionStartDate
    );

    const end = parseSessionDate(
        ACADEMIC_SESSION_CONFIG.sessionEndDate
    );

    if (!start || !end || end <= start) return null;

    const now = new Date();

    const elapsed = now.getTime() - start.getTime();
    const duration = end.getTime() - start.getTime();

    return Math.min(100, Math.max(
        0,
        Math.round((elapsed / duration) * 100)
    ));
}


function getAcademicTermStatus(term) {
    const today = getNairobiDateString();

    if (
        !parseSessionDate(term.startDate) ||
        !parseSessionDate(term.endDate) ||
        term.endDate < term.startDate
    ) {
        return "DATES PENDING";
    }

    if (today < term.startDate) return "UPCOMING";
    if (today > term.endDate) return "✓";

    return "ONGOING";
}


function getAcademicTermWeek() {
    const now = Date.now();
    const todayString = getNairobiDateString();
    const todayParts = todayString.split("-").map(Number);

    const todayUTC = Date.UTC(
        todayParts[0],
        todayParts[1] - 1,
        todayParts[2]
    );

    const configuredTerms = (
        ACADEMIC_SESSION_CONFIG.terms || []
    )
        .filter(term =>
            term.startDate &&
            term.endDate &&
            term.endDate >= term.startDate
        )
        .map(term => ({
            ...term,
            startTime: Number.isFinite(term.startTime)
                ? term.startTime
                : parseAcademicTermBoundary(
                    term.startDate
                )?.getTime(),
            endTime: Number.isFinite(term.endTime)
                ? term.endTime
                : parseAcademicTermBoundary(
                    term.endDate,
                    true
                )?.getTime()
        }))
        .filter(term =>
            Number.isFinite(term.startTime) &&
            Number.isFinite(term.endTime) &&
            term.endTime >= term.startTime
        );

    if (!configuredTerms.length) {
        return "DATES PENDING";
    }

    const activeTerm = configuredTerms.find(term =>
        now >= term.startTime &&
        now < term.endTime
    );

    if (activeTerm) {
        const startParts = activeTerm.startDate
            .split("-").map(Number);

        const endParts = activeTerm.endDate
            .split("-").map(Number);

        const startUTC = Date.UTC(
            startParts[0],
            startParts[1] - 1,
            startParts[2]
        );

        const endUTC = Date.UTC(
            endParts[0],
            endParts[1] - 1,
            endParts[2]
        );

        const daysFromStart = Math.floor(
            (todayUTC - startUTC) / 86400000
        );

        const totalTermDays = Math.floor(
            (endUTC - startUTC) / 86400000
        ) + 1;

        const startDay = new Date(startUTC).getUTCDay();

        const daysUntilFirstSaturday =
            (6 - startDay + 7) % 7;

        const firstWeekDays = daysUntilFirstSaturday + 1;

        const weekNumber =
            daysFromStart <= daysUntilFirstSaturday
                ? 1
                : 2 + Math.floor(
                    (daysFromStart - daysUntilFirstSaturday - 1) / 7
                );

        const totalWeeks = totalTermDays <= firstWeekDays
            ? 1
            : 1 + Math.ceil(
                (totalTermDays - firstWeekDays) / 7
            );

        return `WEEK ${weekNumber} OF ${totalWeeks}`;
    }

    const completedTerms = configuredTerms.filter(term =>
        now >= term.endTime
    );

    const upcomingTerms = configuredTerms.filter(term =>
        now < term.startTime
    );

    if (completedTerms.length) {
        return "HOLIDAY";
    }

    if (upcomingTerms.length) {
        return "UPCOMING";
    }

    return "DATES PENDING";
}

// =====================================================
// EVENT DATE HELPERS
// =====================================================

function getSessionEventDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}


function formatSessionEventDateRange(startValue, endValue) {
    const start = getSessionEventDate(startValue);
    const end = getSessionEventDate(endValue);

    if (!start || !end) return "Date unavailable";

    const options = {
        timeZone: "Africa/Nairobi",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    };

    const formatter = new Intl.DateTimeFormat("en-KE", options);

    return `${formatter.format(start)} – ${formatter.format(end)}`;
}


// =====================================================
// LOAD ONGOING AND UPCOMING EVENTS
// =====================================================

async function loadSessionEvents() {
    const ongoingTitle = document.getElementById("sessionOngoingTitle");
    const ongoingTime = document.getElementById("sessionOngoingTime");
    const upcomingTitle = document.getElementById("sessionUpcomingTitle");
    const upcomingTime = document.getElementById("sessionUpcomingTime");

    if (
        !ongoingTitle ||
        !ongoingTime ||
        !upcomingTitle ||
        !upcomingTime
    ) return;

    const sessionToken = sessionStorage.getItem("sessionToken");

    if (!sessionToken) {
        ongoingTitle.textContent = "Events unavailable";
        ongoingTime.textContent = "Please log in again";
        upcomingTitle.textContent = "Events unavailable";
        upcomingTime.textContent = "Please log in again";
        return;
    }

    // Prevent simultaneous requests from overlapping dashboard refreshes.
    if (window.sessionEventsRequestPending) return;

    window.sessionEventsRequestPending = true;

    try {
        const response = await fetch(SESSION_EVENTS_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=UTF-8"
            },
            body: JSON.stringify({
                action: "getCalendarData",
                sessionToken: sessionToken
            })
        });

        if (!response.ok) {
            throw new Error("Calendar service unavailable");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(
                result.message || "Unable to load school calendar"
            );
        }

        const schoolCalendar = Array.isArray(result.schoolCalendar)
            ? result.schoolCalendar
            : [];

        const schoolEvents = Array.isArray(result.eventsActivities)
            ? result.eventsActivities
            : [];

        // Load academic term dates into the existing timeline.
        updateAcademicTermsFromCalendar(schoolCalendar);

        // Update the current academic term or holiday.
        const currentPeriodDisplay = document.getElementById(
            "sessionCurrentAcademicPeriod"
        );

        if (currentPeriodDisplay) {
            const currentPeriod = result.currentAcademicPeriod;

            currentPeriodDisplay.textContent = currentPeriod
                ? currentPeriod.title || currentPeriod.periodType
                : "DATES PENDING";
        }

        const now = new Date();

        // Parse date-only School Calendar values using Nairobi time.
        function parseDashboardCalendarDate(value, endOfDay = false) {
            if (
                typeof value === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(value)
            ) {
                return new Date(
                    `${value}T${endOfDay ? "23:59:59" : "00:00:00"}+03:00`
                );
            }

            return getSessionEventDate(value);
        }

        // Convert School Calendar records into dashboard activities.
        const calendarActivities = schoolCalendar
            .filter(record => {
                const type = String(record.recordType || "")
                    .trim()
                    .toUpperCase();

                const status = String(record.status || "")
                    .trim()
                    .toUpperCase();

                return (
                    ["TERM", "EVENT"].includes(type) &&
                    status === "PUBLISHED"
                );
            })
            .map(record => ({
                title: record.title || record.recordType,
                status: record.status,
                recordType: record.recordType,
                startDateTime: record.startDate,
                endDateTime: record.endDate,
                source: "SCHOOL_CALENDAR"
            }));

        // Convert separately managed school events and activities.
        const activityRecords = schoolEvents
            .filter(event =>
                String(event.status || "").toUpperCase() === "PUBLISHED"
            )
            .map(event => ({
                title: event.title,
                status: event.status,
                startDateTime: event.startDateTime,
                endDateTime: event.endDateTime,
                source: "EVENT_ACTIVITY"
            }));

        // Both calendar sources feed the same dashboard timeline.
        const allActivities = [
            ...calendarActivities,
            ...activityRecords
        ].map(activity => ({
            ...activity,
            start: parseDashboardCalendarDate(
                activity.startDateTime
            ),
            end: parseDashboardCalendarDate(
                activity.endDateTime,
                true
            )
        })).filter(activity =>
            activity.title &&
            activity.start &&
            activity.end &&
            !Number.isNaN(activity.start.getTime()) &&
            !Number.isNaN(activity.end.getTime()) &&
            activity.end >= activity.start
        );

        // Currently active calendar records.
        const ongoingActivities = allActivities
            .filter(activity =>
                activity.start <= now &&
                now <= activity.end
            )
            .sort((a, b) => a.end - b.end);

        // Nearest future calendar record.
        const upcomingActivities = allActivities
            .filter(activity => activity.start > now)
            .sort((a, b) => a.start - b.start);

        // Identify all published academic terms.
        const academicTerms = allActivities
            .filter(activity =>
                String(activity.source || "").toUpperCase() ===
                    "SCHOOL_CALENDAR" &&
                String(activity.recordType || "").toUpperCase() ===
                    "TERM"
            )
            .sort((a, b) => a.start - b.start);

        // Identify the currently active academic term.
        const activeCalendarTerm = academicTerms.find(term =>
            term.start <= now &&
            now < term.end
        ) || null;

        // Identify the next academic term, if configured.
        const nextAcademicTerm = academicTerms
            .filter(term => term.start > now)
            .sort((a, b) => a.start - b.start)[0] || null;

        // Identify active overriding activities.
        // Any active non-term activity takes priority over a term.
        const overridingActivity = ongoingActivities.find(activity =>
            String(activity.recordType || "").toUpperCase() !== "TERM"
        ) || null;

        // Holiday applies whenever neither a term nor an
        // overriding activity is currently active.
        const isAcademicHoliday = Boolean(
            !activeCalendarTerm &&
            !overridingActivity
        );

        window.sessionActiveAcademicTerm = activeCalendarTerm
            ? {
                startDate: getNairobiDateString(activeCalendarTerm.start),
                endDate: getNairobiDateString(activeCalendarTerm.end)
            }
            : null;

        // Determine the current activity using the required priority.
        const ongoingActivity = overridingActivity ||
            activeCalendarTerm ||
            null;

        // During a holiday, the next academic term takes priority
        // in UPCOMING when its dates have been configured.
        const upcomingActivity = isAcademicHoliday
            ? nextAcademicTerm || upcomingActivities[0] || null
            : upcomingActivities[0] || null;

        // Refresh the week display using the live academic term.
        updateSessionClock();

        // Format remaining time as days, hours, minutes and seconds.
        function formatCountdown(targetTime) {
            const remaining = Math.max(0, targetTime - Date.now());

            const days = Math.floor(remaining / 86400000);
            const hours = Math.floor((remaining % 86400000) / 3600000);
            const minutes = Math.floor((remaining % 3600000) / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);

            return (
                `${days}d ` +
                `${String(hours).padStart(2, "0")}h ` +
                `${String(minutes).padStart(2, "0")}m ` +
                `${String(seconds).padStart(2, "0")}s`
            );
        }

        // Stop any previous countdown before starting a new one.
        if (window.sessionEventCountdownTimer) {
            clearInterval(window.sessionEventCountdownTimer);
            window.sessionEventCountdownTimer = null;
        }

        // Set the current activity and its countdown.
        if (isAcademicHoliday) {
            ongoingTitle.textContent = "HOLIDAY";

            // Only create a holiday countdown when the next
            // academic term has a valid configured start timestamp.
            window.sessionOngoingCountdownTarget =
                nextAcademicTerm
                    ? nextAcademicTerm.start.getTime()
                    : null;

            if (!window.sessionOngoingCountdownTarget) {
                ongoingTime.textContent = "— — — —";
            }
        } else if (ongoingActivity) {
            ongoingTitle.textContent = ongoingActivity.title;

            window.sessionOngoingCountdownTarget =
                ongoingActivity.end.getTime();
        } else {
            // Defensive fallback: ONGOING must never be empty.
            ongoingTitle.textContent = "HOLIDAY";
            ongoingTime.textContent = "— — — —";

            window.sessionOngoingCountdownTarget = null;
        }

        // Set the next activity and calculate its countdown.
        if (upcomingActivity) {
            upcomingTitle.textContent = upcomingActivity.title;

            window.sessionUpcomingCountdownTarget =
                upcomingActivity.start.getTime();
        } else {
            upcomingTitle.textContent = "No upcoming activity";
            upcomingTime.textContent = "— — — —";

            window.sessionUpcomingCountdownTarget = null;
        }

        // Refresh both countdown displays every second.
        function updateSessionEventCountdowns() {
    const now = Date.now();

    const ongoingTarget =
        window.sessionOngoingCountdownTarget;

    const upcomingTarget =
        window.sessionUpcomingCountdownTarget;

    let refreshRequired = false;

    // Increase font size and keep the entire timer section bold.
ongoingTime.style.fontWeight = "700";
upcomingTime.style.fontWeight = "700";

ongoingTime.style.fontSize = "1.15em";
upcomingTime.style.fontSize = "1.15em";
    // Style only the introductory label.
    function renderCountdown(element, labelText, countdownText, countdownColor) {
    const label = document.createElement("span");
    label.textContent = labelText;
    label.style.color = "#38BDF8";

    const countdown = document.createElement("span");
    countdown.textContent = countdownText;

    if (countdownColor) {
        countdown.style.color = countdownColor;
    }

    element.replaceChildren(
        label,
        document.createTextNode(" "),
        countdown
    );
}

    if (ongoingTarget) {
        const remaining = ongoingTarget - now;

        if (remaining > 0) {
            const ongoingPrefix = isAcademicHoliday
                ? "Resumes in"
                : "Ends in";

            renderCountdown(
                ongoingTime,
                ongoingPrefix,
                formatCountdown(ongoingTarget)
            );
        } else {
            ongoingTime.textContent = "— — — —";

            window.sessionOngoingCountdownTarget = null;
            refreshRequired = true;
        }
    } else if (isAcademicHoliday) {
        ongoingTime.textContent = "— — — —";
    }

    if (upcomingTarget) {
        const remaining = upcomingTarget - now;

        if (remaining > 0) {
            renderCountdown(
    upcomingTime,
    "Starts in",
    formatCountdown(upcomingTarget),
    "#FACC15"
);
        } else {
            upcomingTime.textContent = "— — — —";

            window.sessionUpcomingCountdownTarget = null;
            refreshRequired = true;
        }
    }

    updateSessionClock();

    // Reload calendar data when a countdown expires.
    if (refreshRequired) {
        loadSessionEvents();
    }
}

        updateSessionEventCountdowns();

        // Keep countdowns running only when there is a target.
        if (
            window.sessionOngoingCountdownTarget ||
            window.sessionUpcomingCountdownTarget
        ) {
            window.sessionEventCountdownTimer = setInterval(
                updateSessionEventCountdowns,
                1000
            );
        }
    } catch (error) {
        console.error("Session events error:", error);

        if (window.sessionEventCountdownTimer) {
            clearInterval(window.sessionEventCountdownTimer);
            window.sessionEventCountdownTimer = null;
        }

        window.sessionOngoingCountdownTarget = null;
        window.sessionUpcomingCountdownTarget = null;

        ongoingTitle.textContent = "Events temporarily unavailable";
        ongoingTime.textContent = "";

        upcomingTitle.textContent = "Events temporarily unavailable";
        upcomingTime.textContent = "";

    } finally {
        window.sessionEventsRequestPending = false;
    }
}

function renderSessionProgressCard(role) {
    const host = document.getElementById("dashboardCards");

    if (!host) return;

    const config = ACADEMIC_SESSION_CONFIG;
    const progress = calculateSessionProgress();

    // Term-calendar data remains available for academic calculations.
    // Individual term modules are no longer displayed on this card.

    host.innerHTML = `
        <section class="session-progress-card">

            <header class="session-card-header">

               <div class="session-card-brand">

    <div>
        <h2>ACADEMIC COMMAND CENTRE</h2>
    </div>

</div>

                <span class="session-week-date" id="sessionLiveDate">
                    Loading date...
                </span>

                <span class="session-live-indicator">
                    <span></span> LIVE
                </span>

            </header>

            <div class="session-card-main">

                <div class="session-year-block">
                    <span>ACADEMIC YEAR</span>
                    <strong>${config.academicYear}</strong>
                </div>

                <div class="session-progress-layout">

                    <div class="session-progress-description">
                        <span>SESSION PROGRESS</span>

                        <strong>
                            ${progress === null ? "—" : progress + "%"}
                        </strong>
                    </div>

                    <div
                        class="session-progress-bar"
                        role="progressbar"
                        aria-label="Session progress"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="${progress === null ? 0 : progress}"
                    >
                        <div
                            class="session-progress-fill"
                            style="width: ${progress ?? 0}%"
                        ></div>
                    </div>

                </div>

                <div class="session-activities-row">

                    <div class="session-ongoing-section">

                        <div class="session-activities-label">
                            ONGOING
                        </div>

                        <strong
                            class="session-activities-names"
                            id="sessionOngoingTitle">
                            Loading...
                        </strong>

                        <span id="sessionOngoingTime">
                            Loading...
                        </span>

                    </div>

                    <a href="events.html"
                       class="session-ongoing-button">
                        NAVIGATE
                    </a>

                    <div class="session-upcoming-section">

                        <div class="session-activities-label">
                            UPCOMING
                        </div>

                        <strong id="sessionUpcomingTitle">
                            Loading...
                        </strong>

                        <span id="sessionUpcomingTime">
                            Loading...
                        </span>

                    </div>

                </div>

            </div>

        </section>
    `;

    updateSessionClock();

    if (window.sessionProgressClock) {
        clearInterval(window.sessionProgressClock);
        window.sessionProgressClock = null;
    }

    window.sessionProgressClock = setInterval(
        updateSessionClock,
        1000
    );

    loadSessionEvents();

    if (sessionEventsRefreshTimer) {
        clearInterval(sessionEventsRefreshTimer);
    }

    sessionEventsRefreshTimer = setInterval(
        loadSessionEvents,
        60000
    );
}

// =====================================================
// ACADEMIC SESSION DATE AND WEEK DISPLAY
// =====================================================

function updateSessionClock() {
    const dateElement = document.getElementById("sessionLiveDate");

    if (!dateElement) return;

    const now = new Date();

    const weekLabel = getAcademicTermWeek();

    const dayLabel = new Intl.DateTimeFormat("en-KE", {
        timeZone: "Africa/Nairobi",
        weekday: "short"
    }).format(now).toUpperCase();

    const dateLabel = new Intl.DateTimeFormat("en-KE", {
        timeZone: "Africa/Nairobi",
        day: "2-digit",
        month: "short"
    }).format(now).toUpperCase();

    dateElement.textContent =
    `${weekLabel}\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0${dayLabel} ${dateLabel}`;
}
// Initialize dashboard after the page loads
document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.getElementById("dashboardSidebar");
    const menuToggle = document.getElementById("menuToggle");
    const profileBtn = document.getElementById("profileBtn");
    const profileMenu = document.getElementById("profileMenu");
    const myProfileBtn = document.getElementById("myProfileBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const chatBtn = document.getElementById("chatBtn");
    const helpBtn = document.getElementById("helpBtn");

    if (sidebar && menuToggle) {
        setMenuOpen(false);

        menuToggle.addEventListener("click", function () {
            setMenuOpen(!sidebar.classList.contains("active"));
        });

        sidebar.addEventListener("click", function (event) {
            const link = event.target.closest("a");

            if (!link) return;

            if (link.classList.contains("sidebar-close-link")) return;
            if (link.textContent.trim().includes("Logout")) return;

            // Keep the sidebar open when a dropdown parent is toggled.
            if (link.getAttribute("aria-haspopup") === "true") return;

            if (link.getAttribute("href") === "#") {
                event.preventDefault();

                link.classList.remove("unlinked-shake");
                void link.offsetWidth;
                link.classList.add("unlinked-shake");

                return;
            }

            if (window.matchMedia("(max-width: 768px)").matches) {
                setMenuOpen(false);
            }
        });
    }

    function setMenuOpen(open) {

        const sidebar =
            document.getElementById("dashboardSidebar");

        const menuToggle =
            document.getElementById("menuToggle");

        if (!sidebar || !menuToggle) return;

        sidebar.classList.toggle("active", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        menuToggle.setAttribute(
            "aria-label",
            open
                ? "Close navigation menu"
                : "Open navigation menu"
        );

        menuToggle.textContent = "☰ Menu";

        // Always collapse expanded dropdowns when the sidebar closes.
        if (!open) {

            sidebar.querySelectorAll(".sidebar-submenu")
                .forEach(submenu => {
                    submenu.hidden = true;
                });

            sidebar.querySelectorAll(
                'a[aria-haspopup="true"]'
            ).forEach(link => {

                link.setAttribute("aria-expanded", "false");

                const arrow =
                    link.querySelector(".sidebar-submenu-arrow");

                if (arrow) {
                    arrow.style.transform = "rotate(0deg)";
                }

                const parent = link.closest("li");

                if (parent) {
                    parent.classList.remove("submenu-open");
                }
            });
        }

        const quickIcons = document.querySelectorAll(
            "#sidebarQuickIcons button"
        );

        quickIcons.forEach(function (button) {
            button.disabled = !open;
            button.setAttribute(
                "aria-disabled",
                String(!open)
            );
        });
    }

    if (profileBtn && profileMenu) {
        profileBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            profileMenu.hidden = !profileMenu.hidden;
            profileBtn.setAttribute(
                "aria-expanded",
                String(!profileMenu.hidden)
            );
        });

        document.addEventListener("click", function (event) {
            if (!event.target.closest(".profile-dropdown")) {
                profileMenu.hidden = true;
                profileBtn.setAttribute("aria-expanded", "false");
            }
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            setMenuOpen(false);

            if (profileMenu) profileMenu.hidden = true;
            if (profileBtn) {
                profileBtn.setAttribute("aria-expanded", "false");
            }
        }
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", logoutUser);
    }

    if (myProfileBtn) {
        myProfileBtn.addEventListener("click", function () {
            GSUNotify.info(
                "The My Profile page has not yet been connected."
            );
        });
    }

    if (chatBtn) {
        chatBtn.addEventListener("click", function () {
            GSUNotify.info(
                "Chat support has not yet been connected."
            );
        });
    }

    if (helpBtn) {
        helpBtn.addEventListener("click", function () {
            GSUNotify.info(
                "Help content has not yet been connected."
            );
        });
    }

    if (document.body.classList.contains("dashboard-page")) {
        initializeDashboard();
    }
});

/************************************************
 * GSU AEGIS — LIVE SESSION PRESENCE
 ************************************************/

let presenceHeartbeatTimer = null;

async function sendPresenceHeartbeat() {
    try {
        const result = await userManagementRequest("presence");
        return result.success === true;

    } catch (error) {
        console.warn("Presence heartbeat failed:", error);
        return false;
    }
}

function startSessionPresenceHeartbeat() {
    if (presenceHeartbeatTimer) {
        clearInterval(presenceHeartbeatTimer);
    }

    sendPresenceHeartbeat();

    presenceHeartbeatTimer = setInterval(function () {
        sendPresenceHeartbeat();
    }, 60000);
}


// Check session and load the correct role
function initializeDashboard() {
    const params = new URLSearchParams(window.location.search);

    const isAegisPreview =
        params.get("aegisPreview") === "1";

    const user = sessionStorage.getItem("loggedUser");
    const sessionRole = sessionStorage.getItem("userRole");

    // AEGIS PREVIEW MODE — isolated from the active ICT session.
    if (isAegisPreview) {
        const previewRole = params.get("role");

        if (
            !user ||
            sessionRole !== "ICT_ADMIN" ||
            !DASHBOARD_ROLES[previewRole]
        ) {
            document.body.innerHTML =
                "<main style='padding:24px;font-family:Arial,sans-serif'>" +
                "<h2>Preview unavailable</h2>" +
                "<p>An authenticated ICT Administrator session is required.</p>" +
                "</main>";

            return;
        }

        document.body.classList.add(
            "aegis-dashboard-preview-mode"
        );

        const currentUser =
            document.getElementById("currentUser");

        if (currentUser) {
            currentUser.textContent =
                "PREVIEW · " + previewRole.replace("_", " ");
        }

        [
            "notificationBtn",
            "profileBtn",
            "myProfileBtn",
            "logoutBtn"
        ].forEach(id => {
            const control = document.getElementById(id);

            if (control) {
                control.disabled = true;

                control.setAttribute(
                    "aria-disabled",
                    "true"
                );

                control.title =
                    "Unavailable in dashboard preview";
            }
        });

        loadDashboard(previewRole);

        return;
    }

    // NORMAL DASHBOARD SESSION.
    if (
        !user ||
        !sessionRole ||
        !DASHBOARD_ROLES[sessionRole]
    ) {
        sessionStorage.clear();

        sessionStorage.setItem(
            "gsuPendingNotification",
            JSON.stringify({
                type: "error",
                message:
                    "Your session is invalid or has expired. Please log in again."
            })
        );

        window.location.replace("index.html");

        return;
    }

    const currentUser =
        document.getElementById("currentUser");

    if (currentUser) {
        const firstName =
            user.trim().split(/\s+/)[0];

        currentUser.textContent =
            "Hi, " + firstName;
    }

    startSessionPresenceHeartbeat();

    loadDashboard(sessionRole);
}
// Generate the shared dashboard for the assigned role
async function loadDashboard(role) {

    const config = DASHBOARD_ROLES[role];

    if (!config) {
        alert("Invalid user role. Please log in again.");
        sessionStorage.clear();
        window.location.replace("index.html");
        return;
    }

    const isAegisPreview =
        new URLSearchParams(window.location.search)
            .get("aegisPreview") === "1";

    const heading =
        document.getElementById("dashboardHeading");

    const welcomeHeading =
        document.getElementById("welcomeHeading");

    const welcomeMessage =
        document.getElementById("welcomeMessage");

    if (heading) {
        heading.textContent = config.title;
    }

    // Keep the real ICT identity untouched.
    // Give each preview its own role-specific display identity.
    const previewIdentities = {
        ICT_ADMIN: "ICT Administrator",
        SCHOOL_ADMIN: "School Administrator",
        TEACHER: "Teacher",
        LEARNER: "Learner",
        PARENT: "Parent / Guardian"
    };

    const loggedUser =
        sessionStorage.getItem("loggedUser") || "";

    const actualFirstName =
        loggedUser.trim().split(/\s+/)[0];

    const displayName = isAegisPreview
        ? previewIdentities[role]
        : actualFirstName;

    if (welcomeHeading) {

        const currentHour = new Date().getHours();

        let greeting;

        if (currentHour >= 5 && currentHour < 12) {
            greeting = "GOOD MORNING";
        } else if (currentHour >= 12 && currentHour < 17) {
            greeting = "GOOD AFTERNOON";
        } else {
            greeting = "GOOD EVENING";
        }

        welcomeHeading.textContent =
            greeting + ", " + displayName.toUpperCase();
    }

    if (welcomeMessage) {
        welcomeMessage.textContent =
            getRoleWelcomeMessage(role, displayName);
    }

    try {

        let allowedModules;

        if (isAegisPreview) {

            // Read the selected role's saved policy
            // using the authenticated ICT session.
            const accessResult =
                await userManagementRequest(
                    "getDashboardAccessConfig"
                );

            if (
                !accessResult ||
                accessResult.success !== true ||
                !accessResult.rolePolicies
            ) {
                throw new Error(
                    accessResult?.message ||
                    "Role dashboard permissions could not be loaded."
                );
            }

            allowedModules = new Set(
                accessResult.rolePolicies[role] || []
            );

        } else {

            // Normal users retain their own server-verified permissions.
            const accessResult =
                await userManagementRequest(
                    "getMyDashboardAccess"
                );

            if (
                !accessResult ||
                accessResult.success !== true ||
                !Array.isArray(accessResult.allowedModules)
            ) {
                throw new Error(
                    accessResult?.message ||
                    "Dashboard permissions could not be verified."
                );
            }

            allowedModules = new Set(
                accessResult.allowedModules
            );
        }

        const menu = getEffectiveDashboardMenu(
            role,
            allowedModules
        );

        buildSidebar(menu);

        renderSessionProgressCard(role);

    } catch (error) {

        const sidebar =
            document.getElementById("sidebarMenu");

        if (sidebar) {
            sidebar.replaceChildren();
        }

        const quickIcons =
            document.getElementById("sidebarQuickIcons");

        if (quickIcons) {
            quickIcons.replaceChildren();
        }

        if (typeof GSUNotify !== "undefined") {
            GSUNotify.error(
                "Dashboard access could not be verified. " +
                "Please contact the ICT Administrator."
            );
        }

        console.error(
            "Dashboard access verification failed:",
            error
        );

    } finally {

        hideGSUSystemLoader();

    }
}

function buildSidebar(menuItems) {
    const sidebar = document.getElementById("sidebarMenu");
    const quickIcons = document.getElementById("sidebarQuickIcons");
    const content = document.querySelector(".dashboard-content");

    if (!sidebar || !content) return;

    sidebar.replaceChildren();

    if (quickIcons) quickIcons.replaceChildren();

    // Professional SVG icon library
    function createSidebarIcon(name) {
        const paths = {
            "layout-dashboard":
                '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>',

            "users":
                '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',

            "building-2":
                '<path d="M6 22V3h12v19M3 22h18M9 7h2m2 0h2M9 11h2m2 0h2M9 15h2m2 0h2M10 22v-3h4v3"/>',

            "graduation-cap":
                '<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6"/>',

            "book-open":
                '<path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3Z"/>',

            "chart-no-axes-combined":
                '<path d="M3 3v18h18M7 14l4-4 4 3 6-7"/>',

            "folder-kanban":
                '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M8 11v6m4-6v3m4-3v5"/>',

            "vote":
                '<path d="M4 21h16M6 17h12M8 3h8l2 10H6L8 3Z"/><path d="m9 8 2 2 4-4"/>',

            "users-round":
                '<path d="M18 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="11" cy="7" r="4"/><path d="M20 8v6m3-3h-6"/>',

            "trophy":
                '<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/>',

            "wallet":
                '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18m-5 5h5"/><circle cx="16" cy="13" r=".5"/>',

            "messages-square":
                '<path d="M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z"/><path d="M8 8h8M8 12h6"/>',

            "shield-check":
                '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 11 2 2 4-4"/>',

            "compass":
                '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.6 6.4-5.8 2 2.4-6.2 6-2.2Z"/>',

            "settings":
                '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',

            "database-backup":
                '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3m8-9v5M4 11v6c0 1.7 3.6 3 8 3m4-1 2-2 2 2m-2-2v5"/>',

            "life-buoy":
                '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="m5.6 5.6 4.3 4.3m4.2 4.2 4.3 4.3m0-12.8-4.3 4.3m-4.2 4.2-4.3 4.3"/>',

            "clipboard-list":
                '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h3"/>'
        };

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.8");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        svg.innerHTML =
            paths[name] || paths["layout-dashboard"];

        return svg;
    }

    const dashboardSections = [
        content.querySelector(".dashboard-welcome"),
        document.getElementById("dashboardCards"),
        document.getElementById("dashboardWorkspace"),
        document.getElementById("dashboardActivity")
    ].filter(Boolean);

    function closeSidebar() {

        const sidebar =
            document.getElementById("dashboardSidebar");

        const menuToggle =
            document.getElementById("menuToggle");

        if (!sidebar) return;

        sidebar.classList.remove("active");

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );
            menuToggle.textContent = "☰ Menu";
        }

        sidebar.querySelectorAll(".sidebar-submenu")
            .forEach(submenu => {
                submenu.hidden = true;
            });

        sidebar.querySelectorAll(
            'a[aria-haspopup="true"]'
        ).forEach(link => {
            link.setAttribute("aria-expanded", "false");

            const arrow =
                link.querySelector(".sidebar-submenu-arrow");

            if (arrow) {
                arrow.style.transform = "rotate(0deg)";
            }

            const parent = link.closest("li");

            if (parent) {
                parent.classList.remove("submenu-open");
            }
        });

        document.querySelectorAll(
            "#sidebarQuickIcons button"
        ).forEach(button => {
            button.disabled = true;
            button.setAttribute("aria-disabled", "true");
        });
    }

    function showDashboardOverview() {
        const role = sessionStorage.getItem("userRole");
        const config = DASHBOARD_ROLES[role];

        if (!config) return;

        const moduleView =
            document.getElementById("dashboardModuleView");

        if (moduleView) moduleView.remove();

        dashboardSections.forEach(section => {
            section.hidden = false;
            section.style.removeProperty("display");
        });

        const breadcrumb =
            document.getElementById("dashboardBreadcrumb");

        if (breadcrumb) {
            breadcrumb.textContent = "Home";
        }

        const heading =
            document.getElementById("dashboardHeading");

        if (heading) {
            heading.textContent = config.title;
            heading.hidden = true;
        }
    }

    function renderIdentityOverviewWorkspace(root) {

        const API_URL =
            "https://script.google.com/macros/s/AKfycbwcYc2v0rRVF_AFDtluOVFCTja89vOH0HBtcI9rLGs0PCd7D3YpI5K4EVrb7XKaH_AL/exec";

        const sessionToken =
            sessionStorage.getItem("sessionToken");

        root.innerHTML = `
            <div class="aegis-user-management">

                <section class="aegis-hero">

                    <div class="aegis-brand-row">
                        <div class="aegis-brand">
                            <span class="aegis-brand-icon"
                                aria-hidden="true">◇</span>

                            <div>
                                <strong>GSU AEGIS</strong>
                                <small>IDENTITY OVERVIEW</small>
                            </div>
                        </div>

                        <span class="aegis-session-badge">
                            ● ADMIN SESSION
                        </span>
                    </div>

                    <div class="aegis-hero-heading">
                        <div>
                            <span>ICT ADMINISTRATION / IDENTITY CONTROL</span>
                            <p>
                                Institutional identity statistics and
                                account-status overview.
                            </p>
                        </div>
                    </div>

                    <div class="aegis-stat-grid">

                        <div class="aegis-stat">
                            <strong id="aegisOverviewTotal">—</strong>
                            <small>TOTAL USERS</small>
                        </div>

                        <div class="aegis-stat">
                            <strong id="aegisOverviewActive">—</strong>
                            <small>ACTIVE USERS</small>
                        </div>

                        <div class="aegis-stat">
                            <strong id="aegisOverviewLocked">—</strong>
                            <small>LOCKED USERS</small>
                        </div>

                        <div class="aegis-stat">
                            <strong id="aegisOverviewDisabled">—</strong>
                            <small>DISABLED USERS</small>
                        </div>

                    </div>

                </section>

                <section class="aegis-panel"
                    style="margin-top:20px;">

                    <div class="aegis-directory-heading">
                        <div>
                            <h3>Identity Statistics</h3>
                            <small>
                                Live account totals from the identity service.
                            </small>
                        </div>

                        <button type="button"
                            id="aegisOverviewRefresh">
                            Refresh
                        </button>
                    </div>

                    <p id="aegisOverviewStatus"
                        role="status"
                        aria-live="polite">
                        Retrieving identity statistics...
                    </p>

                </section>

            </div>
        `;

        const total =
            root.querySelector("#aegisOverviewTotal");

        const active =
            root.querySelector("#aegisOverviewActive");

        const locked =
            root.querySelector("#aegisOverviewLocked");

        const disabled =
            root.querySelector("#aegisOverviewDisabled");

        const status =
            root.querySelector("#aegisOverviewStatus");

        const refreshButton =
            root.querySelector("#aegisOverviewRefresh");

        async function loadIdentityOverview() {

            if (!sessionToken) {
                status.textContent =
                    "Your administrator session is missing. Sign in again.";
                return;
            }

            refreshButton.disabled = true;
            refreshButton.textContent = "Loading...";

            status.textContent =
                "Retrieving identity statistics...";

            try {

                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "text/plain;charset=UTF-8"
                    },
                    body: JSON.stringify({
                        action: "getManagedUsers",
                        sessionToken
                    })
                });

                if (!response.ok) {
                    throw new Error(
                        "The identity service is unavailable."
                    );
                }

                const result = await response.json();

                if (
                    !result ||
                    result.success !== true ||
                    !Array.isArray(result.users)
                ) {
                    throw new Error(
                        result?.message ||
                        "The identity service returned an invalid response."
                    );
                }

                const users = result.users;

                const count = accountStatus =>
                    users.filter(user =>
                        user.status === accountStatus
                    ).length;

                total.textContent = users.length;
                active.textContent = count("Active");
                locked.textContent = count("Locked");
                disabled.textContent = count("Disabled");

                status.textContent =
                    "Identity statistics updated successfully.";

            } catch (error) {

                status.textContent = error.message;

            } finally {

                refreshButton.disabled = false;
                refreshButton.textContent = "Refresh";
            }
        }

        refreshButton.addEventListener(
            "click",
            loadIdentityOverview
        );

        loadIdentityOverview();
    }

    /************************************************
 * GSU AEGIS
 * INSTITUTIONAL MANAGEMENT
 * BACKEND-ALIGNED ROLE-AWARE WORKSPACE
 ************************************************/

const INSTITUTIONAL_MANAGEMENT_ACCESS = {
    ICT_ADMIN: {
        canManage: true,
        views: [
            "overview", "profile", "applications",
            "enrolments", "transfers", "departments",
            "levels", "classes", "streams", "academic_years",
            "houses", "facilities", "policies", "contacts"
        ]
    },

    SCHOOL_ADMIN: {
        canManage: true,
        views: [
            "overview", "profile", "applications",
            "enrolments", "transfers", "departments",
            "levels", "classes", "streams", "academic_years",
            "houses", "facilities", "policies", "contacts"
        ]
    },

    TEACHER: {
        canManage: false,
        views: ["overview", "profile", "transferRequest"]
    },

    LEARNER: {
        canManage: false,
        views: ["overview", "profile", "transferRequest"]
    },

    PARENT: {
    canManage: false,
    views: ["overview", "profile", "apply", "transferRequest"]
}
};


const INSTITUTIONAL_VIEW_CONFIG = {
    departments: {
        title: "Departments & Units",
        subtitle: "Manage institutional departments and administrative units.",
        type: "DEPARTMENT"
    },
    levels: {
        title: "Education Levels",
        subtitle: "Maintain the institution's education levels.",
        type: "LEVEL"
    },
    classes: {
        title: "Classes",
        subtitle: "Manage official class records.",
        type: "CLASS"
    },
    streams: {
        title: "Streams",
        subtitle: "Manage class streams and their parent classes.",
        type: "STREAM"
    },
    academic_years: {
        title: "Academic Years",
        subtitle: "Maintain institutional academic-year records.",
        type: "ACADEMIC_YEAR"
    },
    houses: {
        title: "Houses",
        subtitle: "Manage school houses and their records.",
        type: "HOUSE"
    },
    facilities: {
        title: "Facilities",
        subtitle: "Maintain institutional facilities and infrastructure.",
        type: "FACILITY"
    },
    policies: {
        title: "Policies",
        subtitle: "Maintain institutional policy records.",
        type: "POLICY"
    },
    contacts: {
        title: "Institutional Contacts",
        subtitle: "Maintain official institutional contact records.",
        type: "CONTACT"
    }
};


const INSTITUTIONAL_PROFILE_FIELDS = [

    // 1. SCHOOL OVERVIEW
    { section: "School Overview", key: "institutionName", label: "School Name", required: true },
    { section: "School Overview", key: "schoolAbbreviation", label: "School Abbreviation" },
    { section: "School Overview", key: "logoUrl", label: "School Logo URL / Drive Link", type: "url" },
    { section: "School Overview", key: "motto", label: "School Motto" },
    { section: "School Overview", key: "vision", label: "School Vision", type: "textarea" },
    { section: "School Overview", key: "mission", label: "School Mission", type: "textarea" },
    { section: "School Overview", key: "coreValues", label: "Core Values", type: "textarea" },
    { section: "School Overview", key: "schoolType", label: "School Type" },
    { section: "School Overview", key: "schoolCategory", label: "School Category" },
    { section: "School Overview", key: "genderComposition", label: "Gender Composition" },
    { section: "School Overview", key: "establishedYear", label: "Year Established", type: "number" },
    { section: "School Overview", key: "ministryEducationCode", label: "Ministry of Education Code" },
    { section: "School Overview", key: "knecCentreCode", label: "KNEC Centre Code" },
    { section: "School Overview", key: "nemisId", label: "NEMIS Identification" },
    { section: "School Overview", key: "registrationNumber", label: "Registration Number" },
    { section: "School Overview", key: "registrationStatus", label: "Registration Status" },
    { section: "School Overview", key: "county", label: "County" },
    { section: "School Overview", key: "subCounty", label: "Sub-County" },
    { section: "School Overview", key: "ward", label: "Ward" },
    { section: "School Overview", key: "address", label: "Physical Address" },
    { section: "School Overview", key: "postalAddress", label: "Postal Address" },
    { section: "School Overview", key: "gpsLocation", label: "GPS Location" },
    { section: "School Overview", key: "phone", label: "Official Telephone", type: "tel" },
    { section: "School Overview", key: "email", label: "Official Email", type: "email" },
    { section: "School Overview", key: "website", label: "Official Website", type: "url" },
    { section: "School Overview", key: "socialMedia", label: "Social Media Links", type: "textarea" },

    // 2. LEADERSHIP & ADMINISTRATION
    { section: "Leadership & Administration", key: "principalName", label: "Principal" },
    { section: "Leadership & Administration", key: "deputyPrincipalName", label: "Deputy Principal" },
    { section: "Leadership & Administration", key: "seniorTeachers", label: "Senior Teachers", type: "textarea" },
    { section: "Leadership & Administration", key: "headsOfDepartments", label: "Heads of Departments (HODs)", type: "textarea" },
    { section: "Leadership & Administration", key: "administrativeOfficers", label: "Administrative Officers", type: "textarea" },
    { section: "Leadership & Administration", key: "bomLeadership", label: "Board of Management Leadership", type: "textarea" },

    // 3. ACADEMIC INFORMATION
    { section: "Academic Information", key: "curriculumOffered", label: "Curriculum Offered" },
    { section: "Academic Information", key: "educationLevels", label: "Education Levels" },
    { section: "Academic Information", key: "grades", label: "Grades" },
    { section: "Academic Information", key: "classes", label: "Classes" },
    { section: "Academic Information", key: "streams", label: "Streams" },
    { section: "Academic Information", key: "learningAreas", label: "Learning Areas" },
    { section: "Academic Information", key: "subjects", label: "Subjects" },
    { section: "Academic Information", key: "academicYears", label: "Academic Years" },
    { section: "Academic Information", key: "terms", label: "Academic Terms" },
    { section: "Academic Information", key: "seniorSchoolPathways", label: "Senior School Pathways", type: "textarea" },

    // 4. BRANDING & OFFICIAL DOCUMENTS
    { section: "Branding & Official Documents", key: "schoolColours", label: "School Colours" },
    { section: "Branding & Official Documents", key: "emblemUrl", label: "School Emblem URL / Drive Link", type: "url" },
    { section: "Branding & Official Documents", key: "letterheadUrl", label: "Official Letterhead URL / Drive Link", type: "url" },
    { section: "Branding & Official Documents", key: "stampUrl", label: "Official Stamp URL / Drive Link", type: "url" },
    { section: "Branding & Official Documents", key: "registrationCertificatesUrl", label: "Registration Certificates URL / Drive Link", type: "url" },
    { section: "Branding & Official Documents", key: "institutionalPoliciesUrl", label: "Institutional Policies URL / Drive Link", type: "url" },
    { section: "Branding & Official Documents", key: "officialPhotographsUrl", label: "Official School Photographs URL / Drive Link", type: "url" }

];


function renderInstitutionalManagementWorkspace(root, initialView = "overview") {

    const role = sessionStorage.getItem("userRole");
    const sessionToken = sessionStorage.getItem("sessionToken");
    const username = sessionStorage.getItem("username");

    const access = INSTITUTIONAL_MANAGEMENT_ACCESS[role];

    if (!access || !sessionToken) {
        root.innerHTML = `
            <section class="im-access-denied" role="alert">
                <h2>Access unavailable</h2>
                <p>Your session or institutional access could not be verified.</p>
            </section>
        `;
        return;
    }

    const state = {
        role,
        canManage: access.canManage,
        views: access.views,
        currentView: access.views.includes(initialView)
            ? initialView
            : "overview",
        editingRecord: null,
        editingProfile: false,
        editingEnrolment: null,
        showApplicationForm: false,
        showEnrolmentForm: false,
        showTransferForm: false,
        data: {
            profile: {},
            records: [],
            applications: [],
            enrolments: [],
            transfers: [],
            transferHistory: []
        }
    };
let admissionWizardStep = 1;
    let admissionDraftId = "";
    let admissionDraftData = {};

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    function notify(message, type = "info") {
        if (window.GSUNotify && typeof window.GSUNotify[type] === "function") {
            window.GSUNotify[type](message);
        }
    }


    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(value);
        }

        return date.toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }


    function icon(name) {
        const paths = {
            overview:
                '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>',
            building:
                '<path d="M3 21h18M5 21V4h14v17M9 8h2m2 0h2M9 12h2m2 0h2M9 16h2m2 0h2"/>',
            admissions:
                '<path d="M4 4h16v17H4zM8 8h8M8 12h8M8 16h5"/><path d="M9 2h6"/>',
            enrolment:
                '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M19 8v8m-4-4h8"/>',
            transfer:
                '<path d="M4 7h15l-4-4m4 4-4 4M20 17H5l4 4m-4-4 4-4"/>',
            records:
                '<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>'
        };

        return `
            <svg viewBox="0 0 24 24"
                 width="19" height="19"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                ${paths[name] || paths.records}
            </svg>
        `;
    }


    root.innerHTML = `
        <section class="im-shell">

            <header class="im-header">
                <div class="im-brand">

                    <span class="im-brand-icon">
                        ${icon("building")}
                    </span>

                    <div>
                        <span class="im-eyebrow">
                            GSU AEGIS / INSTITUTIONAL SERVICES
                        </span>

                        <h2>Institutional Management</h2>

                        <p>
                            School identity, admissions and institutional structure.
                        </p>
                    </div>

                </div>
            </header>

            <main class="im-content"
                id="imContent"
                aria-live="polite">

                <p class="im-loading">
                    Loading institutional records...
                </p>

            </main>

        </section>
    `;


    const content = root.querySelector("#imContent");

    // Retain the existing view-rendering and event-handler
    // references without displaying a second navigation menu.
    const navigationElement = document.createElement("nav");


    async function requestAPI(payload) {
        const response = await fetch(SESSION_EVENTS_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=UTF-8"
            },
            body: JSON.stringify({
                ...payload,
                sessionToken
            })
        });

        if (!response.ok) {
            throw new Error("The institutional service is unavailable.");
        }

        const result = await response.json();

        if (!result || result.success !== true) {
            throw new Error(
                result?.message || "The institutional request could not be completed."
            );
        }

        return result;
    }


    async function loadInstitutionalData() {

    const profileResult = await requestAPI({
        action: "getInstitutionProfile"
    });

    state.data.profile = profileResult.profile || {};

    if (!state.canManage) {
        state.data.records = [];
        state.data.applications = [];
        state.data.enrolments = [];

        const transfersResult = await requestAPI({
            action: "getLearnerTransfers"
        });

        state.data.transfers = transfersResult.transfers || [];
        return;
    }

    const [
        recordsResult,
        applicationsResult,
        enrolmentsResult,
        transfersResult
    ] = await Promise.all([
        requestAPI({ action: "getInstitutionalRecords" }),
        requestAPI({ action: "getAdmissionApplications" }),
        requestAPI({ action: "getLearnerEnrolments" }),
        requestAPI({ action: "getLearnerTransfers" })
    ]);

    state.data.records = recordsResult.records || [];
    state.data.applications = applicationsResult.applications || [];
    state.data.enrolments = enrolmentsResult.enrolments || [];
    state.data.transfers = transfersResult.transfers || [];
}


    function renderViewHeading(title, subtitle) {
        return `
            <div class="im-view-heading">
                <div>
                    <span class="im-eyebrow">INSTITUTIONAL MANAGEMENT</span>
                    <h3>${escapeHTML(title)}</h3>
                    <p>${escapeHTML(subtitle)}</p>
                </div>
                <button type="button" class="im-secondary-button" data-im-refresh>
                    Refresh
                </button>
            </div>
        `;
    }


    function renderOverview() {
    const profile = state.data.profile || {};
    const records = state.canManage
        ? state.data.records
        : [];

    const metrics = state.canManage ? `
        <div class="im-metric-grid">
            <article class="im-metric">
                <span>Admission Applications</span>
                <strong>${state.data.applications.length}</strong>
            </article>

            <article class="im-metric">
                <span>Enrolment Records</span>
                <strong>${state.data.enrolments.length}</strong>
            </article>

            <article class="im-metric">
                <span>Pending Transfers</span>
                <strong>${state.data.transfers.filter(x =>
                    String(x.status).toUpperCase() === "PENDING"
                ).length}</strong>
            </article>

            <article class="im-metric">
                <span>Institutional Records</span>
                <strong>${records.length}</strong>
            </article>
        </div>
    ` : `
        <div class="im-information-panel">
            <strong>Institutional information</strong>
            <p>
                View official institutional information and the services
                available to your account.
            </p>
        </div>
    `;

    content.innerHTML = `
        ${renderViewHeading(
            "Institutional Overview",
            "Central institutional identity and operational records."
        )}

        ${metrics}

        <section class="im-feature-panel">
            <div class="im-feature-icon">${icon("building")}</div>

            <div>
                <span class="im-eyebrow">OFFICIAL INSTITUTION</span>

                <h3>${escapeHTML(
                    profile.institutionName ||
                    "Institution profile not configured"
                )}</h3>

                <p>${escapeHTML(
                    profile.motto ||
                    "Institutional motto not yet configured."
                )}</p>
            </div>
        </section>

        ${state.canManage ? `
            <section class="im-information-panel">

                <div class="im-directory-heading">
                    <div>
                        <span class="im-eyebrow">
                            INSTITUTIONAL REGISTER
                        </span>

                        <strong>Institutional Records</strong>

                        <p>
                            Search and filter the official institutional
                            structure and reference records.
                        </p>
                    </div>

                    <strong id="imOverviewRecordCount">
                        ${records.length} records
                    </strong>
                </div>

                <div class="im-form-grid">

                    <label class="im-field">
                        <span>Search Records</span>

                        <input
                            type="search"
                            id="imOverviewRecordSearch"
                            placeholder="Search code, name, description..."
                            autocomplete="off">
                    </label>

                    <label class="im-field">
                        <span>Record Type</span>

                        <select id="imOverviewRecordType">
                            <option value="">All Record Types</option>

                            ${Object.values(INSTITUTIONAL_VIEW_CONFIG)
                                .map(config => `
                                    <option value="${escapeHTML(config.type)}">
                                        ${escapeHTML(config.title)}
                                    </option>
                                `).join("")}
                        </select>
                    </label>

                    <label class="im-field">
                        <span>Record Status</span>

                        <select id="imOverviewRecordStatus">
                            <option value="">All Statuses</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="ARCHIVED">Archived</option>
                        </select>
                    </label>

                </div>

                <div id="imOverviewRecordList"
                    aria-live="polite">
                </div>

            </section>
        ` : ""}

        <div class="im-information-panel">
            <strong>Data ownership</strong>

            <p>
                Institutional Management maintains the official institution
                profile, admissions, learner enrolments, transfers and
                institutional structure. User accounts remain managed
                separately through Identity & Access Management.
            </p>
        </div>
    `;

    if (!state.canManage) return;

    const searchInput =
        content.querySelector("#imOverviewRecordSearch");

    const typeFilter =
        content.querySelector("#imOverviewRecordType");

    const statusFilter =
        content.querySelector("#imOverviewRecordStatus");

    const recordList =
        content.querySelector("#imOverviewRecordList");

    const recordCount =
        content.querySelector("#imOverviewRecordCount");


    function renderFilteredRecords() {
        const query = searchInput.value
            .trim()
            .toLowerCase();

        const selectedType =
            typeFilter.value.toUpperCase();

        const selectedStatus =
            statusFilter.value.toUpperCase();

        const filteredRecords = records.filter(record => {
            const recordType = String(
                record.recordType || ""
            ).trim().toUpperCase();

            const recordStatus = String(
                record.status || ""
            ).trim().toUpperCase();

            const searchableText = [
                record.recordId,
                record.recordType,
                record.code,
                record.name,
                record.description,
                record.parentId
            ].join(" ").toLowerCase();

            const matchesSearch =
                !query || searchableText.includes(query);

            const matchesType =
                !selectedType || recordType === selectedType;

            const matchesStatus =
                !selectedStatus || recordStatus === selectedStatus;

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus
            );
        });

        recordCount.textContent =
            `${filteredRecords.length} of ${records.length} records`;

        if (!filteredRecords.length) {
            recordList.innerHTML = `
                <div class="im-empty-state">
                    <strong>No matching institutional records</strong>

                    <p>
                        Try changing your search or filter selections.
                    </p>
                </div>
            `;

            return;
        }

        recordList.innerHTML = `
            <div class="im-record-grid">

                ${filteredRecords.map(record => {
                    const recordType = String(
                        record.recordType || ""
                    ).trim().toUpperCase();

                    const typeConfig =
                        Object.values(INSTITUTIONAL_VIEW_CONFIG)
                            .find(item => item.type === recordType);

                    const typeLabel = typeConfig
                        ? typeConfig.title
                        : recordType.replace(/_/g, " ");

                    return `
                        <article class="im-record-card">

                            <div class="im-record-heading">

                                <div>
                                    <span class="im-reference">
                                        ${escapeHTML(record.code || "—")}
                                    </span>

                                    <h4>
                                        ${escapeHTML(record.name || "Unnamed Record")}
                                    </h4>
                                </div>

                                <span class="im-status">
                                    ${escapeHTML(record.status || "—")}
                                </span>

                            </div>

                            <div class="im-record-details">

                                <div>
                                    <span>Record Type</span>
                                    <strong>
                                        ${escapeHTML(typeLabel)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Description</span>
                                    <strong>
                                        ${escapeHTML(record.description || "—")}
                                    </strong>
                                </div>

                                <div>
                                    <span>Parent Record</span>
                                    <strong>
                                        ${escapeHTML(record.parentId || "—")}
                                    </strong>
                                </div>

                            </div>

                        </article>
                    `;
                }).join("")}

            </div>
        `;
    }


    searchInput.addEventListener(
        "input",
        renderFilteredRecords
    );

    typeFilter.addEventListener(
        "change",
        renderFilteredRecords
    );

    statusFilter.addEventListener(
        "change",
        renderFilteredRecords
    );

    renderFilteredRecords();
}


    function renderFields(fields, values = {}) {
        return fields.map(field => {
            const value = values[field.key] ?? "";
            const required = field.required ? "required" : "";
            const type = field.type || "text";

            if (type === "textarea") {
                return `
                    <label class="im-field">
                        <span>${escapeHTML(field.label)}${field.required ? " *" : ""}</span>
                        <textarea name="${field.key}" ${required}>${escapeHTML(value)}</textarea>
                    </label>
                `;
            }

            return `
                <label class="im-field">
                    <span>${escapeHTML(field.label)}${field.required ? " *" : ""}</span>
                    <input type="${type}"
                        name="${field.key}"
                        value="${escapeHTML(value)}"
                        ${required}>
                </label>
            `;
        }).join("");
    }


    function renderProfileView() {

    const profile = state.data.profile || {};

    const sections = [
        {
            id: "overview",
            number: "01",
            title: "School Overview",
            subtitle: "General and Registration Information",
            description: "Official school identity, registration, location and contact information."
        },
        {
            id: "leadership",
            number: "02",
            title: "Leadership & Administration",
            subtitle: "Key Officers",
            description: "School leadership, management and administrative personnel."
        },
        {
            id: "academic",
            number: "03",
            title: "Academic Information",
            subtitle: "Curriculum and Structure",
            description: "Curriculum, education levels, classes, learning areas and academic organisation."
        },
        {
            id: "branding",
            number: "04",
            title: "Branding & Official Documents",
            subtitle: "Identity and Records",
            description: "Official school branding, certificates, policies and institutional documents."
        }
    ];

    const getSectionFields = section =>
        INSTITUTIONAL_PROFILE_FIELDS.filter(
            field => field.section === section
        );

    const overviewFields = getSectionFields("School Overview");

    const logo = profile.logoUrl
        ? `
            <img
                class="im-profile-logo"
                src="${escapeHTML(profile.logoUrl)}"
                alt="Official school logo"
                onerror="this.style.display='none';"
            >
        `
        : `
            <div class="im-profile-logo-placeholder">
                ${icon("building")}
            </div>
        `;

    const displayField = field => `
        <div class="im-profile-data-item">
            <span>${escapeHTML(field.label)}</span>
            <strong>${escapeHTML(profile[field.key] || "Not provided")}</strong>
        </div>
    `;

    content.innerHTML = `

        ${renderViewHeading(
            "School Profile Settings",
            "Manage the school's official identity, leadership, academic information and institutional records."
        )}

        <div class="im-profile-workspace">

            <aside class="im-profile-sidebar">

                <div class="im-profile-step-heading">
                    <span>PROFILE SECTIONS</span>
                    <p>Institutional information divisions</p>
                </div>

                <div class="im-profile-step-list">

                    ${sections.map((section, index) => `
                        <a
                            class="im-profile-step ${index === 0 ? "is-active" : ""}"
                            href="#im-profile-${section.id}"
                        >
                            <span class="im-profile-step-number">
                                ${section.number}
                            </span>

                            <span class="im-profile-step-text">
                                <strong>${escapeHTML(section.title)}</strong>
                                <small>${escapeHTML(section.subtitle)}</small>
                            </span>

                            <span class="im-profile-step-arrow">›</span>
                        </a>
                    `).join("")}

                </div>

                <div class="im-profile-sidebar-note">
                    <span class="im-profile-note-icon">i</span>
                    <div>
                        <strong>School Information</strong>
                        <p>Keep institutional information accurate and up to date.</p>
                    </div>
                </div>

            </aside>


            <div class="im-profile-main">

                <section class="im-profile-identity-card">

                    <div class="im-profile-identity-logo">
                        ${logo}
                    </div>

                    <div class="im-profile-identity-details">

                        <span class="im-profile-eyebrow">
                            OFFICIAL INSTITUTIONAL PROFILE
                        </span>

                        <h3>
                            ${escapeHTML(profile.institutionName || "School Name Not Set")}
                        </h3>

                        <p>
                            ${escapeHTML(profile.schoolAbbreviation || "School abbreviation not provided")}
                        </p>

                        <div class="im-profile-motto">
                            ${escapeHTML(profile.motto || "School motto not provided")}
                        </div>

                    </div>

                    <div class="im-profile-registration">

                        <span>REGISTRATION STATUS</span>

                        <strong class="${
                            String(profile.registrationStatus || "").toLowerCase() === "active"
                                ? "is-active"
                                : ""
                        }">
                            ${escapeHTML(profile.registrationStatus || "Not provided")}
                        </strong>

                        <small>
                            ${escapeHTML(profile.registrationNumber || "Registration number unavailable")}
                        </small>

                    </div>

                </section>


                ${state.canManage ? `
                    <div class="im-profile-toolbar">
                        <div>
                            <strong>Institutional Information</strong>
                            <p>Review the school's official information below.</p>
                        </div>

                        <button
                            type="button"
                            class="im-primary-button"
                            data-im-edit-profile
                        >
                            ${state.editingProfile ? "Close Editor" : "Edit Information"}
                        </button>
                    </div>
                ` : ""}


                ${state.editingProfile && state.canManage ? `

                    <form class="im-record-form im-profile-edit-form" id="imProfileForm">

                        ${sections.map(section => `

                            <section
                                class="im-profile-section"
                                id="im-profile-${section.id}"
                            >

                                <div class="im-profile-section-heading">

                                    <span>${section.number}</span>

                                    <div>
                                        <h3>${escapeHTML(section.title)}</h3>
                                        <p>${escapeHTML(section.description)}</p>
                                    </div>

                                </div>

                                <div class="im-form-grid">

                                    ${renderFields(
                                        getSectionFields(section.title),
                                        profile
                                    )}

                                </div>

                            </section>

                        `).join("")}


                        <div class="im-form-actions">

                            <button
                                type="button"
                                class="im-cancel-button"
                                data-im-cancel
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                class="im-primary-button"
                            >
                                Save School Profile
                            </button>

                        </div>

                        <p
                            class="im-message"
                            id="imFormMessage"
                            role="status"
                        ></p>

                    </form>

                ` : `

                    ${sections.map(section => {

                        const fields = getSectionFields(section.title);

                        return `

                            <section
                                class="im-profile-section"
                                id="im-profile-${section.id}"
                            >

                                <div class="im-profile-section-heading">

                                    <span>${section.number}</span>

                                    <div>
                                        <h3>${escapeHTML(section.title)}</h3>
                                        <p>${escapeHTML(section.description)}</p>
                                    </div>

                                </div>


                                ${section.id === "overview" ? `

                                    <div class="im-profile-overview-grid">

                                        <div class="im-profile-overview-logo">
                                            ${logo}
                                        </div>

                                        <div class="im-profile-data-grid">
                                            ${fields
                                                .filter(field => [
                                                    "institutionName",
                                                    "schoolAbbreviation",
                                                    "motto",
                                                    "vision",
                                                    "mission",
                                                    "coreValues"
                                                ].includes(field.key))
                                                .map(displayField)
                                                .join("")}
                                        </div>

                                        <div class="im-profile-data-grid">
                                            ${fields
                                                .filter(field => [
                                                    "schoolType",
                                                    "schoolCategory",
                                                    "genderComposition",
                                                    "establishedYear",
                                                    "ministryEducationCode",
                                                    "knecCentreCode",
                                                    "nemisId",
                                                    "registrationNumber",
                                                    "registrationStatus"
                                                ].includes(field.key))
                                                .map(displayField)
                                                .join("")}
                                        </div>

                                    </div>


                                    <div class="im-profile-information-cards">

                                        <article class="im-profile-information-card">

                                            <div class="im-profile-card-heading">
                                                <span class="im-profile-card-icon">⌖</span>
                                                <h4>Location</h4>
                                            </div>

                                            <div class="im-profile-data-grid">
                                                ${fields
                                                    .filter(field => [
                                                        "county",
                                                        "subCounty",
                                                        "ward",
                                                        "address",
                                                        "postalAddress",
                                                        "gpsLocation"
                                                    ].includes(field.key))
                                                    .map(displayField)
                                                    .join("")}
                                            </div>

                                        </article>


                                        <article class="im-profile-information-card">

                                            <div class="im-profile-card-heading">
                                                <span class="im-profile-card-icon">☎</span>
                                                <h4>Contacts</h4>
                                            </div>

                                            <div class="im-profile-data-grid">
                                                ${fields
                                                    .filter(field => [
                                                        "phone",
                                                        "email",
                                                        "website",
                                                        "socialMedia"
                                                    ].includes(field.key))
                                                    .map(displayField)
                                                    .join("")}
                                            </div>

                                        </article>

                                    </div>

                                ` : `

                                    <div class="im-profile-data-grid">

                                        ${fields.map(displayField).join("")}

                                    </div>

                                `}

                            </section>

                        `;

                    }).join("")}

                `}

            </div>

        </div>

    `;
}


    function renderRecordForm(type, record = null) {
        const data = record || {};
        const metadata = data.metadata || {};

        return `
            <form class="im-record-form" id="imRecordForm">
                <div class="im-form-grid">
                    <label class="im-field">
                        <span>Record Code *</span>
                        <input name="code" maxlength="60"
                            value="${escapeHTML(data.code || "")}" required>
                    </label>

                    <label class="im-field">
                        <span>Record Name *</span>
                        <input name="name" maxlength="150"
                            value="${escapeHTML(data.name || "")}" required>
                    </label>

                    <label class="im-field">
                        <span>Parent Record ID</span>
                        <input name="parentId" maxlength="100"
                            value="${escapeHTML(data.parentId || "")}">
                    </label>

                    <label class="im-field">
                        <span>Status</span>
                        <select name="status">
                            ${["ACTIVE", "INACTIVE", "ARCHIVED"].map(status => `
                                <option value="${status}"
                                    ${String(data.status || "ACTIVE").toUpperCase() === status ? "selected" : ""}>
                                    ${status}
                                </option>
                            `).join("")}
                        </select>
                    </label>

                    <label class="im-field">
                        <span>Description</span>
                        <textarea name="description" maxlength="2000">${escapeHTML(data.description || "")}</textarea>
                    </label>

                    <label class="im-field">
                        <span>Additional Metadata (JSON)</span>
                        <textarea name="metadata" spellcheck="false">${escapeHTML(JSON.stringify(metadata, null, 2))}</textarea>
                    </label>
                </div>

                <div class="im-form-actions">
                    <button type="button" class="im-cancel-button" data-im-cancel>
                        Cancel
                    </button>
                    <button type="submit" class="im-primary-button">
                        Save ${escapeHTML(type.replace(/_/g, " ").toLowerCase())}
                    </button>
                </div>

                <p class="im-message" id="imFormMessage" role="status"></p>
            </form>
        `;
    }


    function renderRecordCards(records) {
        if (!records.length) {
            return `
                <div class="im-empty-state">
                    <strong>No records available</strong>
                    <p>No records have been created in this section.</p>
                </div>
            `;
        }

        return `
            <div class="im-record-grid">
                ${records.map(record => `
                    <article class="im-record-card">
                        <div class="im-record-heading">
                            <div>
                                <span class="im-reference">${escapeHTML(record.code)}</span>
                                <h4>${escapeHTML(record.name)}</h4>
                            </div>
                            <span class="im-status">${escapeHTML(record.status)}</span>
                        </div>

                        <div class="im-record-details">
                            <div>
                                <span>Description</span>
                                <strong>${escapeHTML(record.description || "—")}</strong>
                            </div>
                            ${record.parentId ? `
                                <div>
                                    <span>Parent Record</span>
                                    <strong>${escapeHTML(record.parentId)}</strong>
                                </div>
                            ` : ""}
                        </div>

                        ${state.canManage ? `
                            <button type="button"
                                class="im-edit-button"
                                data-im-edit="${escapeHTML(record.recordId)}">
                                Edit Record
                            </button>
                        ` : ""}
                    </article>
                `).join("")}
            </div>
        `;
    }


    function renderRecordSection(view) {
        const config = INSTITUTIONAL_VIEW_CONFIG[view];
        const records = state.data.records.filter(record =>
            String(record.recordType).toUpperCase() === config.type
        );

        content.innerHTML = `
            ${renderViewHeading(config.title, config.subtitle)}

            <div class="im-toolbar">
                <button type="button" class="im-primary-button" data-im-new>
                    Add Record
                </button>
            </div>

            ${state.editingRecord
                ? renderRecordForm(config.type, state.editingRecord)
                : renderRecordCards(records)}
        `;
    }


    function renderAdmissionForm() {

        const value = name =>
            escapeHTML(admissionDraftData[name] || "");

        const input = (label, name, type = "text", required = false) => `
            <label class="im-field">
                <span>${label}${required ? " *" : ""}</span>
                <input
                    name="${name}"
                    type="${type}"
                    value="${value(name)}"
                    ${required ? "required" : ""}
                >
            </label>
        `;

        const select = (label, name, options, required = false) => `
            <label class="im-field">
                <span>${label}${required ? " *" : ""}</span>
                <select name="${name}" ${required ? "required" : ""}>
                    <option value="">Select ${label.toLowerCase()}</option>
                    ${options.map(option => `
                        <option
                            value="${escapeHTML(option)}"
                            ${admissionDraftData[name] === option ? "selected" : ""}
                        >${escapeHTML(option)}</option>
                    `).join("")}
                </select>
            </label>
        `;

        const steps = [
            "Student Information",
            "Parent / Guardian",
            "Academic Information",
            "Documents",
            "Review & Submit"
        ];

        const progress = `
            <div class="im-admission-progress">
                <div class="im-admission-progress-heading">
                    <strong>Application Progress</strong>
                    <span>Step ${admissionWizardStep} of 5</span>
                </div>
                <div class="im-admission-progress-track">
                    <span style="width:${admissionWizardStep * 20}%"></span>
                </div>
                <div class="im-admission-steps">
                    ${steps.map((step, index) => `
                        <div class="${index + 1 === admissionWizardStep ? "active" : ""}
                            ${index + 1 < admissionWizardStep ? "completed" : ""}">
                            <span>${index + 1}</span>
                            <small>${step}</small>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;

        let fields = "";

        if (admissionWizardStep === 1) {
            fields = `
                <div class="im-form-grid">
                    ${input("Student Full Name", "applicantName", "text", true)}
                    ${input("Date of Birth", "dateOfBirth", "date", true)}
                    ${select("Gender", "gender", ["MALE", "FEMALE", "OTHER"], true)}
                    ${input("Class Applying For", "applyingForClass", "text", true)}
                    ${input("Previous School", "previousSchool")}
                    ${input("Nationality", "nationality", "text", true)}
                    ${input("Religion", "religion", "text", true)}
                    ${input("Health Condition (enter None if none)", "healthCondition", "text", true)}
                    ${select(
                        "Blood Group",
                        "bloodGroup",
                        ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
                        true
                    )}
                    <label class="im-field">
                        <span>Additional Student Notes</span>
                        <textarea name="notes">${value("notes")}</textarea>
                    </label>
                </div>
            `;
        }

        if (admissionWizardStep === 2) {
            fields = `
                <div class="im-form-grid">
                    ${input("Parent / Guardian Full Name", "guardianName", "text", true)}
                    ${input("Relationship to Student", "guardianRelationship", "text", true)}
                    ${input("Primary Telephone", "guardianPhone", "tel", true)}
                    ${input("WhatsApp Number", "guardianWhatsApp", "tel")}
                    ${input("Email Address", "guardianEmail", "email")}
                    ${input("Occupation", "guardianOccupation")}
                    ${input("Physical Address", "guardianAddress")}
                    ${input("Additional Contact Number", "additionalContact", "tel")}
                </div>
            `;
        }

        if (admissionWizardStep === 3) {
            fields = `
                <div class="im-form-grid">
                    ${select(
                        "Preferred Section",
                        "preferredSection",
                        ["PRE-PRIMARY", "PRIMARY", "JUNIOR SCHOOL", "SENIOR SCHOOL"],
                        true
                    )}
                    ${input("Academic Year (e.g. 2027 or 2027/2028)", "academicYear", "text", true)}
                    ${select("Term", "term", ["TERM 1", "TERM 2", "TERM 3"], true)}
                    ${input("Academic Session", "session", "text", true)}
                </div>
            `;
        }

        if (admissionWizardStep === 4) {
            fields = `
                <div class="im-information-panel">
                    <strong>Supporting Documents</strong>
                    <p>
                        Upload PDF, JPG or PNG documents.
                        Maximum 8 files, 5 MB per file.
                    </p>
                </div>

                <div class="im-form-grid">
                    ${select(
                        "Document Type",
                        "documentType",
                        [
                            "BIRTH_CERTIFICATE",
                            "PREVIOUS_SCHOOL_REPORT",
                            "TRANSFER_LETTER",
                            "IDENTIFICATION_DOCUMENT",
                            "STUDENT_PHOTO",
                            "OTHER"
                        ],
                        true
                    )}

                    <label class="im-field">
                        <span>Select Documents</span>
                        <input
                            type="file"
                            name="documents"
                            accept=".pdf,.jpg,.jpeg,.png"
                            multiple
                        >
                    </label>
                </div>

                <p class="im-message" id="imDocumentMessage" role="status"></p>
            `;
        }

        if (admissionWizardStep === 5) {

            const reviewRows = [
                ["Student", "applicantName"],
                ["Date of Birth", "dateOfBirth"],
                ["Gender", "gender"],
                ["Applying For", "applyingForClass"],
                ["Nationality", "nationality"],
                ["Previous School", "previousSchool"],
                ["Guardian", "guardianName"],
                ["Relationship", "guardianRelationship"],
                ["Guardian Phone", "guardianPhone"],
                ["Guardian Email", "guardianEmail"],
                ["Preferred Section", "preferredSection"],
                ["Academic Year", "academicYear"],
                ["Term", "term"],
                ["Session", "session"]
            ];

            fields = `
                <div class="im-admission-review">
                    ${reviewRows.map(([label, name]) => `
                        <div>
                            <span>${label}</span>
                            <strong>${value(name) || "—"}</strong>
                        </div>
                    `).join("")}
                </div>

                <label class="im-field im-admission-confirm">
                    <input type="checkbox" name="confirmApplication" value="YES" required>
                    I confirm that the information supplied is accurate.
                </label>
            `;
        }

        return `
            <form class="im-record-form" id="imAdmissionForm">
                ${progress}

                <div class="im-admission-step-content">
                    <h3>${steps[admissionWizardStep - 1]}</h3>
                    ${fields}
                </div>

                <div class="im-form-actions">
                    <button
                        type="button"
                        class="im-cancel-button"
                        data-im-cancel>
                        Cancel
                    </button>

                    ${admissionWizardStep > 1 ? `
                        <button
                            type="button"
                            class="im-secondary-button"
                            data-admission-back>
                            Back
                        </button>
                    ` : ""}

                    ${admissionWizardStep === 4 ? `
                        <button
                            type="submit"
                            name="wizardAction"
                            value="skip"
                            class="im-secondary-button">
                            Skip Documents
                        </button>
                    ` : ""}

                    <button
                        type="submit"
                        name="wizardAction"
                        value="${admissionWizardStep === 5 ? "submit" : "next"}"
                        class="im-primary-button">
                        ${admissionWizardStep === 5
                            ? "Submit Application"
                            : admissionWizardStep === 4
                                ? "Upload & Continue"
                                : "Save & Continue"}
                    </button>
                </div>

                <p class="im-message" id="imFormMessage" role="status"></p>
            </form>
        `;
    }


    function renderApplications() {
        const applications = state.data.applications;

        content.innerHTML = `
            ${renderViewHeading(
                "Admissions Applications",
                "Receive, review and manage learner admission applications."
            )}

            <div class="im-toolbar">
                <button type="button" class="im-primary-button" data-im-new-application>
                    Add Application
                </button>
            </div>

            ${state.showApplicationForm ? renderAdmissionForm() : ""}

            ${applications.length ? `
                <div class="im-record-grid">
                    ${applications.map(application => `
                        <article class="im-record-card"
                            data-im-application-card="${escapeHTML(application.applicationId)}">
                            <div class="im-record-heading">
                                <div>
                                    <span class="im-reference">
                                        ${escapeHTML(application.applicationId)}
                                    </span>
                                    <h4>${escapeHTML(application.applicantName)}</h4>
                                </div>
                                <span class="im-status">${escapeHTML(application.status)}</span>
                            </div>

                            <div class="im-record-details">
                                <div><span>Applying for</span><strong>${escapeHTML(application.applyingForClass)}</strong></div>
                                <div><span>Date of Birth</span><strong>${formatDate(application.dateOfBirth)}</strong></div>
                                <div><span>Guardian</span><strong>${escapeHTML(application.guardianName)}</strong></div>
                                <div><span>Telephone</span><strong>${escapeHTML(application.guardianPhone)}</strong></div>
                                <div><span>Previous School</span><strong>${escapeHTML(application.previousSchool || "—")}</strong></div>
                                <div><span>Submitted</span><strong>${formatDate(application.submittedAt)}</strong></div>
                            </div>

                            ${["SUBMITTED", "UNDER_REVIEW"].includes(
                                String(application.status).toUpperCase()
                            ) ? `
                                <div class="im-form-grid">
                                    <label class="im-field">
                                        <span>Review Decision</span>
                                        <select data-im-review-status>
                                            <option value="UNDER_REVIEW">Under Review</option>
                                            <option value="ACCEPTED">Accept</option>
                                            <option value="WAITLISTED">Waitlisted</option>
                                            <option value="REJECTED">Reject</option>
                                        </select>
                                    </label>
                                </div>
                                <button type="button"
                                    class="im-edit-button"
                                    data-im-review="${escapeHTML(application.applicationId)}">
                                    Save Review Decision
                                </button>
                            ` : ""}
                        </article>
                    `).join("")}
                </div>
            ` : `
                <div class="im-empty-state">
                    <strong>No admission applications</strong>
                    <p>Submitted applications will appear here.</p>
                </div>
            `}
        `;
    }


    function renderEnrolmentForm() {
    return `
        <form class="im-record-form" id="imEnrolmentForm">
            <div class="im-form-grid">
                <label class="im-field">
                    <span>Existing Learner Username *</span>
                    <input name="username" required>
                </label>
                <label class="im-field">
                    <span>Class *</span>
                    <input name="className" maxlength="60" required>
                </label>
                <label class="im-field">
                    <span>Stream</span>
                    <input name="stream" maxlength="60">
                </label>
                <label class="im-field">
                    <span>Academic Year *</span>
                    <input name="academicYear" maxlength="30" required>
                </label>
            </div>
            <div class="im-form-actions">
                <button type="button" class="im-cancel-button" data-im-cancel>
                    Cancel
                </button>
                <button type="submit" class="im-primary-button">
                    Enrol Existing Learner
                </button>
            </div>
            <p class="im-message" id="imFormMessage" role="status"></p>
        </form>
    `;
}

function renderEditEnrolmentForm() {
    const item = state.editingEnrolment;

    if (!item) return "";

    const statuses = [
        "ACTIVE",
        "INACTIVE",
        "COMPLETED",
        "TRANSFERRED",
        "WITHDRAWN"
    ];

    return `
        <form class="im-record-form" id="imEditEnrolmentForm">
            <div class="im-form-grid">
                <label class="im-field">
                    <span>Learner Username</span>
                    <input value="${escapeHTML(item.username)}" readonly>
                </label>

                <label class="im-field">
                    <span>Learner Name</span>
                    <input value="${escapeHTML(item.fullName)}" readonly>
                </label>

                <label class="im-field">
                    <span>Class *</span>
                    <input name="className"
                        maxlength="60"
                        value="${escapeHTML(item.className)}"
                        required>
                </label>

                <label class="im-field">
                    <span>Stream</span>
                    <input name="stream"
                        maxlength="60"
                        value="${escapeHTML(item.stream || "")}">
                </label>

                <label class="im-field">
                    <span>Academic Year *</span>
                    <input name="academicYear"
                        maxlength="30"
                        value="${escapeHTML(item.academicYear)}"
                        required>
                </label>

                <label class="im-field">
                    <span>Enrolment Status *</span>
                    <select name="status" required>
                        ${statuses.map(status => `
                            <option value="${status}"
                                ${String(item.status).toUpperCase() === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </label>
            </div>

            <div class="im-form-actions">
                <button type="button" class="im-cancel-button" data-im-cancel>
                    Cancel
                </button>
                <button type="submit" class="im-primary-button">
                    Update Enrolment
                </button>
            </div>

            <p class="im-message" id="imFormMessage" role="status"></p>
        </form>
    `;
}


    function renderEnrolments() {
    content.innerHTML = `
        ${renderViewHeading(
            "Enrolment Register",
            "Authoritative register of learners enrolled in the institution."
        )}

        <div class="im-toolbar">
            <button type="button" class="im-primary-button" data-im-new-enrolment>
                Enrol Existing Learner
            </button>
        </div>

        ${state.showEnrolmentForm ? renderEnrolmentForm() : ""}

        ${state.editingEnrolment ? renderEditEnrolmentForm() : ""}

        ${state.data.enrolments.length ? `
            <div class="im-record-grid">
                ${state.data.enrolments.map(item => `
                    <article class="im-record-card">
                        <div class="im-record-heading">
                            <div>
                                <span class="im-reference">${escapeHTML(item.username)}</span>
                                <h4>${escapeHTML(item.fullName)}</h4>
                            </div>
                            <span class="im-status">${escapeHTML(item.status)}</span>
                        </div>

                        <div class="im-record-details">
                            <div><span>Class</span><strong>${escapeHTML(item.className)}</strong></div>
                            <div><span>Stream</span><strong>${escapeHTML(item.stream || "—")}</strong></div>
                            <div><span>Academic Year</span><strong>${escapeHTML(item.academicYear)}</strong></div>
                            <div><span>Enrolled By</span><strong>${escapeHTML(item.enrolledBy)}</strong></div>
                            <div><span>Enrolment Date</span><strong>${formatDate(item.enrolledAt)}</strong></div>
                        </div>

                        ${state.canManage ? `
                            <div class="im-form-actions">
                                <button
                                    type="button"
                                    class="im-edit-button"
                                    data-im-edit-enrolment="${escapeHTML(item.enrolmentId)}">
                                    Edit Enrolment
                                </button>
                            </div>
                        ` : ""}
                    </article>
                `).join("")}
            </div>
        ` : `
            <div class="im-empty-state">
                <strong>No enrolment records</strong>
                <p>Enrolment records will appear here after learners are enrolled.</p>
            </div>
        `}
    `;
}


    function renderTransferRequestForm() {

    const learnerField = role === "LEARNER"
        ? `
            <input
                type="hidden"
                name="username"
                value="${escapeHTML(username)}"
            >
        `
        : role === "PARENT"
            ? ""
            : `
                <label class="im-field">
                    <span>Learner Username *</span>
                    <input
                        name="username"
                        maxlength="100"
                        required
                    >
                </label>
            `;

    const requesterNote = role === "PARENT"
        ? `
            <p class="im-information-note">
                This request will automatically be linked to your registered
                learner. You do not need to enter a learner username.
            </p>
        `
        : "";

    return `
        <form class="im-record-form" id="imTransferRequestForm">

            <div class="im-form-grid">

                ${learnerField}

                <label class="im-field">
                    <span>Destination Stream *</span>
                    <input
                        name="toStream"
                        maxlength="60"
                        placeholder="Enter the destination stream"
                        required
                    >
                </label>

                <label class="im-field">
                    <span>Reason for Transfer *</span>
                    <textarea
                        name="reason"
                        maxlength="1500"
                        placeholder="Explain why the stream transfer is requested."
                        required
                    ></textarea>
                </label>

            </div>

            ${requesterNote}

            <p class="im-information-note">
                Stream transfers are restricted to the learner's existing
                grade and class group. The destination stream must be valid
                for the learner's current academic year.
            </p>

            <div class="im-form-actions">

                <button
                    type="button"
                    class="im-cancel-button"
                    data-im-cancel>
                    Cancel
                </button>

                <button
                    type="submit"
                    class="im-primary-button">
                    Submit Transfer Request
                </button>

            </div>

            <p
                class="im-message"
                id="imFormMessage"
                role="status">
            </p>

        </form>
    `;
}


    function renderTransferRequest() {

        const transfers = state.data.transfers || [];
        const currentUsername = String(username || "").trim().toLowerCase();

        const canSubmitTransfer = [
            "LEARNER",
            "PARENT"
        ].includes(role);

        content.innerHTML = `
            ${renderViewHeading(
                "Learner Transfer Requests",
                "Submit, monitor and track the progress of learner class-transfer requests."
            )}

            <div class="im-information-panel">
                <strong>Transfer request process</strong>
                <p>
                    Learners and parents submit requests to the assigned Class Manager.
                    Only the currently assigned former Class Manager can forward requests
                    to the School Admin or ICT Admin.
                    After administrative approval, both the former and receiving
                    Class Managers must independently approve the transfer.
                    All decisions are recorded in the transfer history.
                </p>
            </div>

            ${canSubmitTransfer ? `
                <div class="im-toolbar">
                    <button
                        type="button"
                        class="im-primary-button"
                        data-im-new-transfer>
                        Create Transfer Request
                    </button>
                </div>
            ` : ""}

            ${canSubmitTransfer && state.showTransferForm
                ? renderTransferRequestForm()
                : ""}

            ${transfers.length ? `
                <div class="im-record-grid">
                    ${transfers.map(item => {

                        const status = String(
                            item.status || ""
                        ).toUpperCase();

                        const receivingManagerUsername = String(
                            item.receivingManagerUsername || ""
                        ).trim().toLowerCase();

                        const formerManagerUsername = String(
                            item.formerManagerUsername || ""
                        ).trim().toLowerCase();

                        const receivingDecision = String(
                            item.receivingManagerDecision || ""
                        ).trim().toUpperCase();

                        const formerDecision = String(
                            item.formerManagerDecision || ""
                        ).trim().toUpperCase();

                        const canForward =
                            role === "TEACHER" &&
                            currentUsername === formerManagerUsername &&
                            status === "SUBMITTED_TO_CLASS_MANAGER";

                        const canDecideReceiving =
                            role === "TEACHER" &&
                            currentUsername === receivingManagerUsername &&
                            receivingDecision === "PENDING" &&
                            (
                                status ===
                                    "ADMIN_APPROVED_AWAITING_CLASS_MANAGER_CONFIRMATION" ||
                                status ===
                                    "WAITING_FOR_RECEIVING_CLASS_MANAGER_APPROVAL"
                            );

                        const canDecideFormer =
                            role === "TEACHER" &&
                            currentUsername === formerManagerUsername &&
                            formerDecision === "PENDING" &&
                            (
                                status ===
                                    "ADMIN_APPROVED_AWAITING_CLASS_MANAGER_CONFIRMATION" ||
                                status ===
                                    "WAITING_FOR_FORMER_CLASS_MANAGER_CLEARANCE"
                            );

                        return `
                            <article
                                class="im-record-card"
                                data-transfer-card="${escapeHTML(item.transferId)}">

                                <div class="im-record-heading">
                                    <div>
                                        <span class="im-reference">
                                            ${escapeHTML(item.transferId)}
                                        </span>
                                        <h4>${escapeHTML(item.fullName)}</h4>
                                    </div>

                                    <span class="im-status">
                                        ${escapeHTML(item.status)}
                                    </span>
                                </div>

                                <div class="im-record-details">

                                    <div>
                                        <span>Username</span>
                                        <strong>${escapeHTML(item.username || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Grade</span>
                                        <strong>${escapeHTML(item.grade || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Current Class</span>
                                        <strong>${escapeHTML(item.fromClass || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Current Stream</span>
                                        <strong>${escapeHTML(item.fromStream || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Destination Stream</span>
                                        <strong>${escapeHTML(item.toStream || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Reason</span>
                                        <strong>${escapeHTML(item.reason || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Requested By</span>
                                        <strong>${escapeHTML(item.requestedBy || "—")}</strong>
                                    </div>

                                    <div>
                                        <span>Submitted On</span>
                                        <strong>${formatDate(item.requestedAt)}</strong>
                                    </div>

                                    ${item.forwardedToRole ? `
                                        <div>
                                            <span>Forwarded To</span>
                                            <strong>${escapeHTML(item.forwardedToRole)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.receivingManagerUsername ? `
                                        <div>
                                            <span>Receiving Class Manager</span>
                                            <strong>${escapeHTML(item.receivingManagerUsername)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.formerManagerUsername ? `
                                        <div>
                                            <span>Former Class Manager</span>
                                            <strong>${escapeHTML(item.formerManagerUsername)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.receivingManagerDecision ? `
                                        <div>
                                            <span>Receiving Manager Decision</span>
                                            <strong>${escapeHTML(item.receivingManagerDecision)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.formerManagerDecision ? `
                                        <div>
                                            <span>Former Manager Decision</span>
                                            <strong>${escapeHTML(item.formerManagerDecision)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.receivingManagerNote ? `
                                        <div>
                                            <span>Receiving Manager Note</span>
                                            <strong>${escapeHTML(item.receivingManagerNote)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.formerManagerNote ? `
                                        <div>
                                            <span>Former Manager Note</span>
                                            <strong>${escapeHTML(item.formerManagerNote)}</strong>
                                        </div>
                                    ` : ""}

                                    ${item.completedAt ? `
                                        <div>
                                            <span>Transfer Completed</span>
                                            <strong>${formatDate(item.completedAt)}</strong>
                                        </div>
                                    ` : ""}
                                </div>

                                ${canForward ? `
                                    <div class="im-information-panel">
                                        <strong>Class Manager Action</strong>
                                        <p>
                                            Forward this request to the appropriate
                                            administrator for review.
                                        </p>

                                        <div class="im-form-actions">
                                            <button
                                                type="button"
                                                class="im-primary-button"
                                                data-im-transfer-forward="SCHOOL_ADMIN"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Forward to School Admin
                                            </button>

                                            <button
                                                type="button"
                                                class="im-cancel-button"
                                                data-im-transfer-forward="ICT_ADMIN"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Forward to ICT Admin
                                            </button>
                                        </div>
                                    </div>
                                ` : ""}

                                ${canDecideReceiving ? `
                                    <div class="im-information-panel">
                                        <strong>Receiving Class Manager Decision</strong>
                                        <p>
                                            Confirm whether the learner can be received
                                            into the destination stream.
                                        </p>

                                        <div class="im-form-actions">
                                            <button
                                                type="button"
                                                class="im-primary-button"
                                                data-im-transfer-manager-decision="APPROVED"
                                                data-im-transfer-stage="RECEIVING"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Approve Reception
                                            </button>

                                            <button
                                                type="button"
                                                class="im-cancel-button"
                                                data-im-transfer-manager-decision="REJECTED"
                                                data-im-transfer-stage="RECEIVING"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Reject Reception
                                            </button>
                                        </div>
                                    </div>
                                ` : ""}

                                ${canDecideFormer ? `
                                    <div class="im-information-panel">
                                        <strong>Former Class Manager Clearance</strong>
                                        <p>
                                            Confirm whether the learner is cleared
                                            to leave the current stream.
                                        </p>

                                        <div class="im-form-actions">
                                            <button
                                                type="button"
                                                class="im-primary-button"
                                                data-im-transfer-manager-decision="APPROVED"
                                                data-im-transfer-stage="FORMER"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Approve Clearance
                                            </button>

                                            <button
                                                type="button"
                                                class="im-cancel-button"
                                                data-im-transfer-manager-decision="REJECTED"
                                                data-im-transfer-stage="FORMER"
                                                data-im-transfer-id="${escapeHTML(item.transferId)}">
                                                Reject Clearance
                                            </button>
                                        </div>
                                    </div>
                                ` : ""}

                                <div class="im-transfer-history">
                                    <h4>Request History</h4>

                                    <div
                                        class="im-transfer-history-content"
                                        data-transfer-history="${escapeHTML(item.transferId)}">
                                        <p class="im-loading">
                                            Loading request history...
                                        </p>
                                    </div>
                                </div>

                            </article>
                        `;
                    }).join("")}
                </div>
            ` : `
                <div class="im-empty-state">
                    <strong>No transfer requests found</strong>
                    <p>
                        Your submitted and accessible transfer requests
                        will appear here.
                    </p>
                </div>
            `}
        `;

        transfers.forEach(async item => {

            const transferId = String(item.transferId || "");

            const historyContainer = content.querySelector(
                `[data-transfer-history="${CSS.escape(transferId)}"]`
            );

            if (!historyContainer) return;

            try {

                const result = await requestAPI({
                    action: "getLearnerTransferHistory",
                    transferId
                });

                const history = result.history || [];

                if (!history.length) {
                    historyContainer.innerHTML = `
                        <p class="im-empty-state">
                            No history entries are available yet.
                        </p>
                    `;
                    return;
                }

                historyContainer.innerHTML = `
                    <div class="im-record-details">
                        ${history.map(event => `
                            <div>
                                <span>
                                    ${escapeHTML(event.eventType)}
                                </span>

                                <strong>
                                    ${escapeHTML(event.previousStatus || "—")}
                                    →
                                    ${escapeHTML(event.newStatus || "—")}
                                </strong>

                                <p>
                                    ${escapeHTML(event.note || "No additional note.")}
                                </p>

                                <small>
                                    ${escapeHTML(event.actorRole || "")}
                                    ${escapeHTML(event.actorUsername || "")}
                                    ·
                                    ${formatDate(event.eventAt)}
                                </small>
                            </div>
                        `).join("")}
                    </div>
                `;

            } catch (error) {

                historyContainer.innerHTML = `
                    <p class="im-error-state">
                        Unable to load this request's history:
                        ${escapeHTML(error.message)}
                    </p>
                `;
            }
        });
    }


    function renderTransfers() {
    const reviewableStatuses = [
        "PENDING_ADMIN_APPROVAL",
        "FORWARDED_FOR_APPROVAL"
    ];

    content.innerHTML = `
        ${renderViewHeading(
            "Learner Transfers",
            "Review, approve or reject learner stream-transfer requests."
        )}

        ${state.data.transfers.length ? `
            <div class="im-record-grid">
                ${state.data.transfers.map(item => {
                    const status = String(item.status || "").toUpperCase();

                    const canReview =
                        reviewableStatuses.includes(status) &&
                        (
                            !item.forwardedToRole ||
                            item.forwardedToRole === role
                        );

                    return `
                        <article class="im-record-card">
                            <div class="im-record-heading">
                                <div>
                                    <span class="im-reference">
                                        ${escapeHTML(item.transferId || "—")}
                                    </span>
                                    <h4>${escapeHTML(item.fullName || "Unnamed Learner")}</h4>
                                </div>

                                <span class="im-status">
                                    ${escapeHTML(item.status || "UNKNOWN")}
                                </span>
                            </div>

                            <div class="im-record-details">
                                <div>
                                    <span>Learner Username</span>
                                    <strong>${escapeHTML(item.username || "—")}</strong>
                                </div>

                                <div>
                                    <span>Grade</span>
                                    <strong>${escapeHTML(item.grade || "—")}</strong>
                                </div>

                                <div>
                                    <span>Class</span>
                                    <strong>${escapeHTML(item.fromClass || "—")}</strong>
                                </div>

                                <div>
                                    <span>Current Stream</span>
                                    <strong>${escapeHTML(item.fromStream || "—")}</strong>
                                </div>

                                <div>
                                    <span>Requested Stream</span>
                                    <strong>${escapeHTML(item.toStream || "—")}</strong>
                                </div>

                                <div>
                                    <span>Reason</span>
                                    <strong>${escapeHTML(item.reason || "—")}</strong>
                                </div>

                                <div>
                                    <span>Requested By</span>
                                    <strong>${escapeHTML(item.requestedBy || "—")}</strong>
                                </div>

                                <div>
                                    <span>Requested On</span>
                                    <strong>${formatDate(item.requestedAt)}</strong>
                                </div>

                                <div>
                                    <span>Former Class Manager</span>
                                    <strong>${escapeHTML(item.formerManagerUsername || "—")}</strong>
                                </div>

                                <div>
                                    <span>Former Manager Decision</span>
                                    <strong>${escapeHTML(item.formerManagerDecision || "PENDING")}</strong>
                                </div>

                                ${item.formerManagerNote ? `
                                    <div>
                                        <span>Former Manager Note</span>
                                        <strong>${escapeHTML(item.formerManagerNote)}</strong>
                                    </div>
                                ` : ""}

                                ${item.formerManagerDecisionAt ? `
                                    <div>
                                        <span>Former Manager Decision Date</span>
                                        <strong>${formatDate(item.formerManagerDecisionAt)}</strong>
                                    </div>
                                ` : ""}

                                <div>
                                    <span>Receiving Class Manager</span>
                                    <strong>${escapeHTML(item.receivingManagerUsername || "—")}</strong>
                                </div>

                                <div>
                                    <span>Receiving Manager Decision</span>
                                    <strong>${escapeHTML(item.receivingManagerDecision || "PENDING")}</strong>
                                </div>

                                ${item.receivingManagerNote ? `
                                    <div>
                                        <span>Receiving Manager Note</span>
                                        <strong>${escapeHTML(item.receivingManagerNote)}</strong>
                                    </div>
                                ` : ""}

                                ${item.receivingManagerDecisionAt ? `
                                    <div>
                                        <span>Receiving Manager Decision Date</span>
                                        <strong>${formatDate(item.receivingManagerDecisionAt)}</strong>
                                    </div>
                                ` : ""}

                                ${item.forwardedToRole ? `
                                    <div>
                                        <span>Forwarded To</span>
                                        <strong>${escapeHTML(item.forwardedToRole)}</strong>
                                    </div>
                                ` : ""}

                                ${item.decisionBy ? `
                                    <div>
                                        <span>Administrative Decision By</span>
                                        <strong>${escapeHTML(item.decisionBy)}</strong>
                                    </div>
                                ` : ""}

                                ${item.decisionAt ? `
                                    <div>
                                        <span>Administrative Decision Date</span>
                                        <strong>${formatDate(item.decisionAt)}</strong>
                                    </div>
                                ` : ""}

                                ${item.decisionNote ? `
                                    <div>
                                        <span>Administrative Decision Note</span>
                                        <strong>${escapeHTML(item.decisionNote)}</strong>
                                    </div>
                                ` : ""}

                                ${item.completedAt ? `
                                    <div>
                                        <span>Transfer Completed</span>
                                        <strong>${formatDate(item.completedAt)}</strong>
                                    </div>
                                ` : ""}
                            </div>

                            ${canReview ? `
                                <div class="im-form-actions">
                                    <button type="button"
                                        class="im-primary-button"
                                        data-im-transfer-decision="APPROVED"
                                        data-im-transfer-id="${escapeHTML(item.transferId)}">
                                        Approve
                                    </button>

                                    <button type="button"
                                        class="im-cancel-button"
                                        data-im-transfer-decision="REJECTED"
                                        data-im-transfer-id="${escapeHTML(item.transferId)}">
                                        Reject
                                    </button>
                                </div>
                            ` : ""}
                        </article>
                    `;
                }).join("")}
            </div>
        ` : `
            <div class="im-empty-state">
                <strong>No transfer requests</strong>
                <p>Submitted learner-transfer requests will appear here.</p>
            </div>
        `}
    `;
}


    function renderCurrentView() {

        if (!state.views.includes(state.currentView)) {
            state.currentView = "overview";
        }

        navigationElement.querySelectorAll("[data-im-view]").forEach(button => {
            const active = button.dataset.imView === state.currentView;
            button.classList.toggle("active", active);

            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

        switch (state.currentView) {
            case "overview":
                renderOverview();
                return;

            case "profile":
                renderProfileView();
                return;

            case "applications":
                renderApplications();
                return;

            case "apply":
                content.innerHTML = `
                    ${renderViewHeading(
                        "Admission Application",
                        "Submit an application for admission to GSU Embakasi Academy."
                    )}
                    ${renderAdmissionForm()}
                `;
                return;

            case "enrolments":
                renderEnrolments();
                return;

            case "transfers":
                renderTransfers();
                return;

            case "transferRequest":
                renderTransferRequest();
                return;

            default:
                if (INSTITUTIONAL_VIEW_CONFIG[state.currentView]) {
                    renderRecordSection(state.currentView);
                    return;
                }

                content.innerHTML = `
                    <div class="im-empty-state">
                        <strong>Section unavailable</strong>
                    </div>
                `;
        }
    }


    async function refreshWorkspace() {
        content.innerHTML = `
            <p class="im-loading">Refreshing institutional records...</p>
        `;

        try {
            await loadInstitutionalData();
            state.editingRecord = null;
            renderCurrentView();
        } catch (error) {
            content.innerHTML = `
                <div class="im-error-state" role="alert">
                    <strong>Unable to load institutional records</strong>
                    <p>${escapeHTML(error.message)}</p>
                    <button type="button" class="im-secondary-button" data-im-refresh>
                        Try Again
                    </button>
                </div>
            `;
        }
    }


    navigationElement.addEventListener("click", event => {
        const button = event.target.closest("[data-im-view]");
        if (!button) return;

        state.currentView = button.dataset.imView;
        state.editingRecord = null;
        state.editingProfile = false;
        state.showApplicationForm = false;
        state.showEnrolmentForm = false;
        state.showTransferForm = false;

        renderCurrentView();
    });


    root.addEventListener("click", async event => {

        if (event.target.closest("[data-im-refresh]")) {
            await refreshWorkspace();
            return;
        }

        if (event.target.closest("[data-im-cancel]")) {
            state.editingRecord = null;
            state.editingProfile = false;
            state.editingEnrolment = null;
            state.showApplicationForm = false;
            state.showEnrolmentForm = false;
            state.showTransferForm = false;
            renderCurrentView();
            return;
        }

        if (event.target.closest("[data-im-edit-profile]")) {
            state.editingProfile = !state.editingProfile;
            renderCurrentView();
            return;
        }

        if (event.target.closest("[data-im-new]")) {
            state.editingRecord = {};
            renderCurrentView();
            return;
        }

        if (event.target.closest("[data-im-new-application]")) {
            state.showApplicationForm = !state.showApplicationForm;

            admissionWizardStep = 1;
            admissionDraftId = "";
            admissionDraftData = {};

            renderCurrentView();
            return;
        }

        if (event.target.closest("[data-im-new-enrolment]")) {
            state.showEnrolmentForm = !state.showEnrolmentForm;
            state.editingEnrolment = null;
            renderCurrentView();
            return;
        }

        const enrolmentEditButton =
            event.target.closest("[data-im-edit-enrolment]");

        if (enrolmentEditButton) {
            if (!state.canManage) return;

            state.showEnrolmentForm = false;

            state.editingEnrolment = state.data.enrolments.find(item =>
                item.enrolmentId === enrolmentEditButton.dataset.imEditEnrolment
            ) || null;

            renderCurrentView();
            return;
        }

        if (event.target.closest("[data-im-new-transfer]")) {
            state.showTransferForm = !state.showTransferForm;
            renderCurrentView();
            return;
        }

        const editButton = event.target.closest("[data-im-edit]");

        if (editButton) {
            const config = INSTITUTIONAL_VIEW_CONFIG[state.currentView];

            if (!config || !state.canManage) return;

            state.editingRecord = state.data.records.find(record =>
                record.recordId === editButton.dataset.imEdit &&
                record.recordType === config.type
            ) || null;

            renderCurrentView();
            return;
        }

        const reviewButton = event.target.closest("[data-im-review]");

        if (reviewButton) {
            const card = reviewButton.closest("[data-im-application-card]");
            const selector = card?.querySelector("[data-im-review-status]");
            const status = selector?.value;

            if (!status) return;

            reviewButton.disabled = true;
            reviewButton.textContent = "Saving...";

            try {
                await requestAPI({
                    action: "reviewAdmissionApplication",
                    applicationId: reviewButton.dataset.imReview,
                    status
                });

                notify("Admission application review saved.", "success");
                await refreshWorkspace();

            } catch (error) {
                notify(error.message, "error");
                reviewButton.disabled = false;
                reviewButton.textContent = "Retry Review";
            }

            return;
        }

        const forwardButton =
            event.target.closest("[data-im-transfer-forward]");

        if (forwardButton) {

            if (role !== "TEACHER") {
                notify(
                    "Only a teacher can perform the Class Manager forwarding action.",
                    "error"
                );
                return;
            }

            const transferId =
                forwardButton.dataset.imTransferId;

            const forwardToRole =
                forwardButton.dataset.imTransferForward;

            if (!transferId) {
                notify("Transfer request reference is missing.", "error");
                return;
            }

            if (!["SCHOOL_ADMIN", "ICT_ADMIN"].includes(forwardToRole)) {
                notify("Invalid forwarding destination.", "error");
                return;
            }

            const destination = forwardToRole.replace("_", " ");

            if (!window.confirm(
                `Forward this learner transfer request to ${destination}?`
            )) {
                return;
            }

            const originalText = forwardButton.textContent;

            forwardButton.disabled = true;
            forwardButton.textContent = "Forwarding...";

            try {

                const result = await requestAPI({
                    action: "forwardLearnerTransfer",
                    transferId,
                    forwardToRole
                });

                if (result && result.success === false) {
                    throw new Error(
                        result.message || "The transfer request could not be forwarded."
                    );
                }

                notify(
                    `Transfer request forwarded to ${destination}.`,
                    "success"
                );

                await refreshWorkspace();

            } catch (error) {

                notify(error.message, "error");

                forwardButton.disabled = false;
                forwardButton.textContent = originalText;
            }

            return;
        }

        const managerDecisionButton =
            event.target.closest("[data-im-transfer-manager-decision]");

        if (managerDecisionButton) {

            if (role !== "TEACHER") {
                notify(
                    "Only an assigned Class Manager can make this decision.",
                    "error"
                );
                return;
            }

            const transferId =
                managerDecisionButton.dataset.imTransferId;

            const stage =
                managerDecisionButton.dataset.imTransferStage;

            const decision =
                managerDecisionButton.dataset.imTransferManagerDecision;

            if (!transferId) {
                notify("Transfer request reference is missing.", "error");
                return;
            }

            if (!["RECEIVING", "FORMER"].includes(stage)) {
                notify("Invalid Class Manager decision stage.", "error");
                return;
            }

            if (!["APPROVED", "REJECTED"].includes(decision)) {
                notify("Invalid Class Manager decision.", "error");
                return;
            }

            let note = "";

            if (decision === "REJECTED") {

                note = window.prompt(
                    "Enter the reason for rejecting this transfer request:"
                );

                if (note === null) {
                    return;
                }

                note = note.trim();

                if (!note) {
                    notify(
                        "A rejection reason is required.",
                        "error"
                    );
                    return;
                }
            }

            const stageLabel = stage === "RECEIVING"
                ? "receiving Class Manager"
                : "former Class Manager";

            if (!window.confirm(
                `Confirm that you want to ${decision.toLowerCase()} as the ${stageLabel}?`
            )) {
                return;
            }

            const originalText = managerDecisionButton.textContent;

            managerDecisionButton.disabled = true;
            managerDecisionButton.textContent = "Submitting...";

            try {

                const result = await requestAPI({
                    action: "decideLearnerTransferClassManager",
                    transferId,
                    stage,
                    status: decision,
                    note
                });

                if (result && result.success === false) {
                    throw new Error(
                        result.message ||
                        "The Class Manager decision could not be saved."
                    );
                }

                notify(
                    result.message ||
                    "Class Manager decision recorded successfully.",
                    "success"
                );

                await refreshWorkspace();

            } catch (error) {

                notify(error.message, "error");

                managerDecisionButton.disabled = false;
                managerDecisionButton.textContent = originalText;
            }

            return;
        }

        const transferButton =
            event.target.closest("[data-im-transfer-decision]");

        if (transferButton) {

            const decision =
                transferButton.dataset.imTransferDecision;

            let decisionNote = "";

            if (decision === "REJECTED") {

                decisionNote = window.prompt(
                    "Enter the reason for rejecting this transfer request:"
                );

                if (decisionNote === null) {
                    return;
                }

                decisionNote = decisionNote.trim();

                if (!decisionNote) {
                    notify(
                        "A rejection reason is required.",
                        "error"
                    );
                    return;
                }
            }

            if (!window.confirm(
                `Are you sure you want to ${decision.toLowerCase()} this transfer request?`
            )) {
                return;
            }

            const originalText = transferButton.textContent;

            transferButton.disabled = true;
            transferButton.textContent = "Saving...";

            try {

                const result = await requestAPI({
                    action: "approveLearnerTransfer",
                    transferId: transferButton.dataset.imTransferId,
                    status: decision,
                    decisionNote
                });

                if (result && result.success === false) {
                    throw new Error(
                        result.message ||
                        "The transfer decision could not be saved."
                    );
                }

                notify(
                    result.message ||
                    `Transfer request ${decision.toLowerCase()} successfully.`,
                    "success"
                );

                await refreshWorkspace();

            } catch (error) {

                notify(error.message, "error");

                transferButton.disabled = false;
                transferButton.textContent = originalText;
            }

            return;
        }
    });

root.addEventListener("click", event => {

        const backButton = event.target.closest("[data-admission-back]");

        if (!backButton) return;

        event.preventDefault();

        if (admissionWizardStep > 1) {
            admissionWizardStep--;
            renderCurrentView();
        }
    });


    root.addEventListener("submit", async event => {

        const form = event.target;

        if (form.id !== "imAdmissionForm") return;

        event.preventDefault();
        event.stopImmediatePropagation();

        const submitButton = event.submitter ||
            form.querySelector('button[type="submit"]');

        const message = form.querySelector("#imFormMessage");

        submitButton.disabled = true;
        submitButton.textContent = "Processing...";

        const formData = new FormData(form, submitButton);
        const values = Object.fromEntries(formData.entries());
        const wizardAction = values.wizardAction || "next";

        delete values.wizardAction;
        delete values.documents;
        delete values.confirmApplication;

        Object.assign(admissionDraftData, values);

        try {

            if (admissionWizardStep === 1) {

                const result = await requestAPI({
                    action: "saveAdmissionApplicationDraft",
                    applicationId: admissionDraftId,
                    ...admissionDraftData
                });

                admissionDraftId =
                    result.applicationId || admissionDraftId;

                if (!admissionDraftId) {
                    throw new Error(
                        "The application draft reference was not returned."
                    );
                }
            }


            if (admissionWizardStep === 2) {

                await requestAPI({
                    action: "saveAdmissionGuardianDraft",
                    applicationId: admissionDraftId,
                    ...admissionDraftData
                });
            }


            if (admissionWizardStep === 3) {

                await requestAPI({
                    action: "saveAdmissionAcademicDraft",
                    applicationId: admissionDraftId,
                    ...admissionDraftData
                });
            }


            if (admissionWizardStep === 4 && wizardAction !== "skip") {

                const files = Array.from(
                    form.querySelector('[name="documents"]').files || []
                );

                if (files.length > 8) {
                    throw new Error("You can upload a maximum of 8 documents.");
                }

                if (files.length) {

                    const documentType =
                        admissionDraftData.documentType;

                    if (!documentType) {
                        throw new Error("Select a document type.");
                    }

                    const documents = await Promise.all(
                        files.map(file => new Promise((resolve, reject) => {

                            if (file.size > 5 * 1024 * 1024) {
                                reject(new Error(
                                    file.name + " exceeds the 5 MB limit."
                                ));
                                return;
                            }

                            if (![
                                "application/pdf",
                                "image/jpeg",
                                "image/png"
                            ].includes(file.type)) {
                                reject(new Error(
                                    file.name + " has an unsupported file type."
                                ));
                                return;
                            }

                            const reader = new FileReader();

                            reader.onload = () => resolve({
                                documentType,
                                fileName: file.name,
                                mimeType: file.type,
                                base64: reader.result
                            });

                            reader.onerror = () => reject(
                                new Error("Could not read " + file.name + ".")
                            );

                            reader.readAsDataURL(file);
                        }))
                    );

                    await requestAPI({
                        action: "saveAdmissionDocumentsDraft",
                        applicationId: admissionDraftId,
                        documents
                    });
                }
            }


            if (admissionWizardStep === 5) {

                if (wizardAction !== "submit") {
                    throw new Error("Confirm the application before submitting.");
                }

                await requestAPI({
                    action: "finalizeAdmissionApplicationDraft",
                    applicationId: admissionDraftId
                });

                state.showApplicationForm = false;
                admissionWizardStep = 1;
                admissionDraftId = "";
                admissionDraftData = {};

                notify(
                    "Admission application submitted successfully.",
                    "success"
                );

                await refreshWorkspace();
                return;
            }


            admissionWizardStep++;

            renderCurrentView();

        } catch (error) {

            if (message) {
                message.textContent = error.message;
                message.classList.add("is-error");
            }

            notify(error.message, "error");

            submitButton.disabled = false;
            submitButton.textContent =
                admissionWizardStep === 5
                    ? "Submit Application"
                    : "Retry";
        }
    });
    root.addEventListener("submit", async event => {

        const form = event.target;

        if (![
    "imProfileForm",
    "imRecordForm",
    "imAdmissionForm",
    "imEnrolmentForm",
    "imEditEnrolmentForm",
    "imTransferRequestForm"
].includes(form.id)) {
    return;
}

        event.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        const message = form.querySelector("#imFormMessage");

        submitButton.disabled = true;
        submitButton.textContent = "Processing...";

        const formData = Object.fromEntries(new FormData(form).entries());

        try {

            if (form.id === "imProfileForm") {
                await requestAPI({
                    action: "saveInstitutionProfile",
                    profile: formData
                });

                state.editingProfile = false;
                notify("Institution profile saved successfully.", "success");
            }


            if (form.id === "imRecordForm") {
                let metadata = {};

                try {
                    metadata = formData.metadata
                        ? JSON.parse(formData.metadata)
                        : {};
                } catch (error) {
                    throw new Error("Additional Metadata must contain valid JSON.");
                }

                if (
                    !metadata ||
                    typeof metadata !== "object" ||
                    Array.isArray(metadata)
                ) {
                    throw new Error("Additional Metadata must be a JSON object.");
                }

                const config = INSTITUTIONAL_VIEW_CONFIG[state.currentView];

                await requestAPI({
                    action: "saveInstitutionalRecord",
                    record: {
                        recordId: state.editingRecord?.recordId || "",
                        recordType: config.type,
                        code: formData.code,
                        name: formData.name,
                        parentId: formData.parentId,
                        description: formData.description,
                        status: formData.status,
                        metadata
                    }
                });

                state.editingRecord = null;
                notify("Institutional record saved successfully.", "success");
            }


            if (form.id === "imAdmissionForm") {
                await requestAPI({
                    action: "submitAdmissionApplication",
                    ...formData
                });

                state.showApplicationForm = false;
                notify("Admission application submitted successfully.", "success");
            }


            if (form.id === "imEnrolmentForm") {
    await requestAPI({
        action: "enrolExistingLearner",
        ...formData
    });

    state.showEnrolmentForm = false;
    notify("Learner enrolled successfully.", "success");
}


if (form.id === "imEditEnrolmentForm") {
    await requestAPI({
        action: "updateLearnerEnrolment",
        enrolmentId: state.editingEnrolment.enrolmentId,
        className: formData.className,
        stream: formData.stream,
        academicYear: formData.academicYear,
        status: formData.status
    });

    state.editingEnrolment = null;
    notify("Learner enrolment updated successfully.", "success");
}


if (form.id === "imTransferRequestForm") {
    await requestAPI({
        action: "requestLearnerTransfer",
        ...formData
    });

    state.showTransferForm = false;
    notify("Transfer request submitted successfully.", "success");
}

            await refreshWorkspace();

        } catch (error) {
            if (message) {
                message.textContent = error.message;
                message.classList.add("is-error");
            }

            notify(error.message, "error");
            submitButton.disabled = false;
            submitButton.textContent = "Retry";
        }
    });


    refreshWorkspace();
}

/************************************************
 * GSU DIGITAL LEARNING CENTRE — SUBJECT WORKSPACE
 ************************************************/
async function renderDigitalLearningCentreWorkspace(container) {

    container.replaceChildren();
    container.classList.add("gsu-lms-workspace");

    const role = sessionStorage.getItem("userRole");
    const canManageTasks = [
        "ICT_ADMIN",
        "SCHOOL_ADMIN",
        "TEACHER"
    ].includes(role);

    const sessionToken = sessionStorage.getItem("sessionToken");

    const heading = document.createElement("div");
    heading.className = "aa-section-heading";

    const title = document.createElement("h2");
    title.textContent = "Digital Learning Centre";

    const description = document.createElement("p");
    description.textContent =
        "Access learning areas, assignments, projects, tests and other learning activities.";

    heading.append(title, description);
    container.appendChild(heading);

    const panel = document.createElement("section");
    panel.className = "aa-panel";

    const panelHeading = document.createElement("h3");
    panelHeading.textContent = "My Learning Areas";

    const status = document.createElement("p");
    status.className = "aa-muted";
    status.textContent = "Loading learning areas...";

    const subjectList = document.createElement("div");

    panel.append(panelHeading, status, subjectList);
    container.appendChild(panel);

    const taskCache = new Map();

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    function getTaskValue(task, ...keys) {
        for (const key of keys) {
            if (task[key] !== undefined && task[key] !== null) {
                return task[key];
            }
        }

        return "";
    }

    function formatTaskDate(value) {
        if (!value) return "Not specified";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? String(value)
            : date.toLocaleString();
    }

    async function loadTasks(subject, offering, taskContainer) {

        taskContainer.replaceChildren();

        const loading = createElement(
            "p",
            "aa-muted",
            "Loading learning activities..."
        );

        taskContainer.appendChild(loading);

        try {

            const result = await gsuApiRequest({
                action: "manageLearningCentreTasks",
                operation: "LIST",
                sessionToken: sessionToken
            });

            if (!result.success) {
                throw new Error(
                    result.message ||
                    "Unable to load learning activities."
                );
            }

            const allTasks = Array.isArray(result.tasks)
                ? result.tasks
                : [];

            const subjectID = String(
                subject.subjectID ||
                subject.SubjectID ||
                subject.id ||
                ""
            );

            const offeringID = String(
                offering.offeringID ||
                offering.OfferingID ||
                offering.id ||
                ""
            );

            const tasks = allTasks.filter(task => {

                const taskSubjectID = String(
                    getTaskValue(task, "subjectID", "SubjectID")
                );

                const taskOfferingID = String(
                    getTaskValue(task, "offeringID", "OfferingID")
                );

                return (
                    (!subjectID || taskSubjectID === subjectID) &&
                    (!offeringID || taskOfferingID === offeringID)
                );

            });

            taskContainer.replaceChildren();

            const taskHeading = createElement(
                "h4",
                "",
                "Learning Activities (" + tasks.length + ")"
            );

            taskContainer.appendChild(taskHeading);

            if (!tasks.length) {
                taskContainer.appendChild(
                    createElement(
                        "p",
                        "aa-empty",
                        "No published activities are available for this offering."
                    )
                );
            }

            tasks.forEach(task => {

                const taskCard = createElement("article", "aa-feature");

                const taskTitle = createElement(
                    "h4",
                    "",
                    getTaskValue(task, "title", "Title") ||
                    "Untitled activity"
                );

                const taskType = createElement(
                    "p",
                    "aa-muted",
                    "Type: " +
                    (getTaskValue(task, "taskType", "TaskType") || "Activity")
                );

                const instructions = createElement(
                    "p",
                    "",
                    getTaskValue(task, "instructions", "Instructions") ||
                    "No instructions provided."
                );

                const deadline = createElement(
                    "p",
                    "aa-muted",
                    "Deadline: " +
                    formatTaskDate(
                        getTaskValue(task, "deadline", "Deadline")
                    )
                );

                taskCard.append(
                    taskTitle,
                    taskType,
                    instructions,
                    deadline
                );

                taskContainer.appendChild(taskCard);

            });

            taskCache.set(
                subjectID + "|" + offeringID,
                tasks
            );

        } catch (error) {

            taskContainer.replaceChildren();

            taskContainer.appendChild(
                createElement(
                    "p",
                    "aa-muted",
                    error.message ||
                    "Unable to load learning activities."
                )
            );

            const retry = createElement(
                "button",
                "aa-btn aa-btn-primary",
                "Retry"
            );

            retry.type = "button";

            retry.addEventListener("click", () => {
                loadTasks(subject, offering, taskContainer);
            });

            taskContainer.appendChild(retry);

        }
    }

    function createTaskForm(subject, offering, taskContainer) {

        const form = document.createElement("form");
        form.className = "aa-feature";

        const formHeading = createElement(
            "h4",
            "",
            "Create Learning Activity"
        );

        const titleLabel = createElement("label", "", "Activity title");
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.required = true;
        titleInput.maxLength = 180;
        titleInput.placeholder = "Enter activity title";

        const typeLabel = createElement("label", "", "Activity type");
        const typeSelect = document.createElement("select");
        typeSelect.required = true;

        [
            ["ASSIGNMENT", "Assignment"],
            ["PROJECT", "Project"],
            ["CLASS_TEST", "Class Test"],
            ["SELF_TEST", "Self-Test"],
            ["READING_TEST", "Reading Test"],
            ["WRITING_TEST", "Writing Test"],
            ["GUIDED_TEST", "Guided Test"],
            ["GROUP_TASK", "Group Task"],
            ["INDIVIDUAL_TASK", "Individual Task"]
        ].forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            typeSelect.appendChild(option);
        });

        const instructionsLabel = createElement(
            "label",
            "",
            "Instructions"
        );

        const instructionsInput = document.createElement("textarea");
        instructionsInput.required = true;
        instructionsInput.rows = 4;
        instructionsInput.placeholder =
            "Provide instructions and requirements";

        const deadlineLabel = createElement(
            "label",
            "",
            "Submission deadline"
        );

        const deadlineInput = document.createElement("input");
        deadlineInput.type = "datetime-local";
        deadlineInput.required = true;

        const timeLabel = createElement(
            "label",
            "",
            "Time limit in minutes (optional)"
        );

        const timeInput = document.createElement("input");
        timeInput.type = "number";
        timeInput.min = "1";
        timeInput.step = "1";
        timeInput.placeholder = "Leave blank if not timed";

        const submit = createElement(
            "button",
            "aa-btn aa-btn-primary",
            "Publish Activity"
        );

        submit.type = "submit";

        const message = createElement("p", "aa-muted", "");

        titleLabel.appendChild(titleInput);
typeLabel.appendChild(typeSelect);
instructionsLabel.appendChild(instructionsInput);
deadlineLabel.appendChild(deadlineInput);
timeLabel.appendChild(timeInput);

form.append(
    formHeading,
    titleLabel,
    typeLabel,
    instructionsLabel,
    deadlineLabel,
    timeLabel,
    submit,
    message
);

        form.addEventListener("submit", async event => {

            event.preventDefault();

            const deadline = new Date(deadlineInput.value);

            if (
                !deadlineInput.value ||
                Number.isNaN(deadline.getTime()) ||
                deadline <= new Date()
            ) {
                message.textContent =
                    "Select a valid future submission deadline.";
                return;
            }

            submit.disabled = true;
            message.textContent = "Publishing activity...";

            try {

                const result = await gsuApiRequest({
                    action: "manageLearningCentreTasks",
                    operation: "CREATE",
                    sessionToken: sessionToken,
                    subjectID:
                        subject.subjectID ||
                        subject.SubjectID ||
                        subject.id,
                    subjectName: subject.name,
                    offeringID:
                        offering.offeringID ||
                        offering.OfferingID ||
                        offering.id,
                    taskType: typeSelect.value,
                    title: titleInput.value.trim(),
                    instructions: instructionsInput.value.trim(),
                    deadline: deadline.toISOString(),
                    timeLimitMinutes: timeInput.value
                        ? Number(timeInput.value)
                        : ""
                });

                if (!result.success) {
                    throw new Error(
                        result.message ||
                        "The activity could not be published."
                    );
                }

                message.textContent =
                    result.message || "Activity published successfully.";

                form.reset();

                await loadTasks(subject, offering, taskContainer);

            } catch (error) {

                message.textContent =
                    error.message ||
                    "Unable to publish this activity.";

            } finally {

                submit.disabled = false;

            }

        });

        return form;
    }

    async function loadSubjects() {

        status.textContent = "Loading learning areas...";
        subjectList.replaceChildren();

        try {

            const result = await gsuApiRequest({
                action: "getLearningCentreData",
                sessionToken: sessionToken
            });

            if (!result.success) {
                throw new Error(
                    result.message ||
                    "Unable to load your learning areas."
                );
            }

            const subjects = Array.isArray(result.subjects)
                ? result.subjects
                : [];

            status.textContent =
                subjects.length +
                " learning area(s) available";

            if (!subjects.length) {

                subjectList.appendChild(
                    createElement(
                        "p",
                        "aa-empty",
                        "No registered learning areas are currently available for your account."
                    )
                );

                return;
            }

            subjects.forEach(subject => {

                const card = createElement("article", "aa-feature");

                const subjectButton = createElement(
                    "button",
                    "aa-btn aa-btn-primary",
                    subject.name +
                    (subject.code ? " · " + subject.code : "")
                );

                subjectButton.type = "button";
                subjectButton.style.width = "100%";
                subjectButton.style.textAlign = "left";

                const details = document.createElement("div");
                details.hidden = true;
                details.style.marginTop = "14px";

                subjectButton.addEventListener("click", () => {
                    details.hidden = !details.hidden;
                });

                details.appendChild(
                    createElement(
                        "p",
                        "aa-muted",
                        "Registered learners: " +
                        Number(subject.registeredLearners || 0)
                    )
                );

                const offerings = Array.isArray(subject.offerings)
                    ? subject.offerings
                    : [];

                if (!offerings.length) {

                    details.appendChild(
                        createElement(
                            "p",
                            "aa-empty",
                            "No verified class offerings are currently available."
                        )
                    );

                } else {

                    offerings.forEach(offering => {

                        const offeringCard =
                            createElement("section", "aa-feature");

                        const offeringTitle = createElement(
                            "h4",
                            "",
                            offering.grade + " / " +
                            offering.className + " / " +
                            (offering.stream || "No stream") +
                            " · " +
                            offering.academicYear
                        );

                        const offeringCount = createElement(
                            "p",
                            "aa-muted",
                            Number(offering.registeredLearners || 0) +
                            " registered learner(s)"
                        );

                        const taskContainer =
                            document.createElement("div");

                        const viewTasks = createElement(
                            "button",
                            "aa-btn",
                            "View Learning Activities"
                        );

                        viewTasks.type = "button";

                        viewTasks.addEventListener("click", () => {
                            loadTasks(subject, offering, taskContainer);
                        });

                        offeringCard.append(
                            offeringTitle,
                            offeringCount,
                            viewTasks,
                            taskContainer
                        );

                        if (canManageTasks) {
                            offeringCard.appendChild(
                                createTaskForm(
                                    subject,
                                    offering,
                                    taskContainer
                                )
                            );
                        }

                        details.appendChild(offeringCard);

                    });

                }

                card.append(subjectButton, details);
                subjectList.appendChild(card);

            });

        } catch (error) {

            status.textContent =
                error.message ||
                "The learning workspace could not be loaded.";

            const retry = createElement(
                "button",
                "aa-btn aa-btn-primary",
                "Retry"
            );

            retry.type = "button";
            retry.addEventListener("click", loadSubjects);

            subjectList.appendChild(retry);

        }
    }

    await loadSubjects();

}
    
   function showModulePage(item) {

    const oldView =
        document.getElementById("dashboardModuleView");

    if (oldView) oldView.remove();

    dashboardSections.forEach(section => {
        section.hidden = true;
        section.style.setProperty(
            "display",
            "none",
            "important"
        );
    });

    const breadcrumb =
        document.getElementById("dashboardBreadcrumb");

    if (breadcrumb) {
        breadcrumb.textContent = "Home / " + item[1];
    }

    const heading =
        document.getElementById("dashboardHeading");

    if (heading) {
        heading.textContent = "";
        heading.hidden = true;
    }

    const moduleView = document.createElement("section");

    moduleView.id = "dashboardModuleView";
    moduleView.className = "dashboard-module-view";

    content.appendChild(moduleView);

    // Preview navigation must never execute live workspace actions.
    const isAegisPreview =
        new URLSearchParams(window.location.search)
            .get("aegisPreview") === "1";

    if (isAegisPreview) {

        const previewNotice =
            document.createElement("div");

        previewNotice.className =
            "aegis-preview-module-notice";

        previewNotice.innerHTML =
            "<strong>Dashboard module preview</strong>" +
            "<p>This is a read-only navigation preview. " +
            "Live records, account controls and write actions " +
            "are not executed here.</p>";

        moduleView.appendChild(previewNotice);
        return;
    }

    const currentRole =
        sessionStorage.getItem("userRole");

    // Digital Learning Centre workspace.
    if (item[2] === "digital_learning_centre") {
        renderDigitalLearningCentreWorkspace(moduleView);
        return;
    }

    // Academic Activities workspace.
    if (item[2] === "academic_operations") {

        // Parents use the linked-learner transfer workspace.
        // Do not call the teacher/admin academic data endpoint.
        if (currentRole === "PARENT") {

            const intro = document.createElement("div");

            intro.className = "dashboard-module-intro";

            const title = document.createElement("h2");
            title.textContent = "My Child’s Academic Activities";

            const description = document.createElement("p");
            description.textContent =
                "Submit and monitor class-transfer requests for your linked learner.";

            intro.append(title, description);
            moduleView.appendChild(intro);

            const transferRoot = document.createElement("div");
            moduleView.appendChild(transferRoot);

            renderInstitutionalManagementWorkspace(
                transferRoot,
                "transferRequest"
            );

            return;
        }

        renderAcademicAdministrationWorkspace(moduleView);
        return;
    }

    // One shared Institutional Management implementation.
    if (item[2] === "institutional_management") {
        renderInstitutionalManagementWorkspace(
            moduleView,
            item[3] || "overview"
        );
        return;
    }

    // Preserve the existing Identity & Access implementation.
    if (item[2] === "identity_access_management") {

        if (currentRole === "ICT_ADMIN") {
            renderUserManagementWorkspace(moduleView);
            renderDashboardGovernanceWorkspace(moduleView);
            return;
        }

        if (currentRole === "SCHOOL_ADMIN") {
            renderSchoolUserManagementWorkspace(moduleView);
            return;
        }
    }

    const moduleMessage = document.createElement("p");

    moduleMessage.textContent =
        "The " + item[1] + " workspace is being prepared.";

    moduleView.appendChild(moduleMessage);
}
    
    // Close Menu
    const closeItem = document.createElement("li");
    const closeLink = document.createElement("a");

    closeLink.href = "#close-menu";
    closeLink.className = "sidebar-close-link";

    const closeIcon = document.createElement("span");
    closeIcon.className = "sidebar-item-icon";
    closeIcon.textContent = "×";

    const closeLabel = document.createElement("span");
    closeLabel.className = "sidebar-item-label";
    closeLabel.textContent = "Close Menu";

    closeLink.append(closeIcon, closeLabel);

    closeLink.addEventListener("click", function(event) {
        event.preventDefault();
        closeSidebar();
    });

    closeItem.appendChild(closeLink);
    sidebar.appendChild(closeItem);

    // Existing role-based sidebar with native module dropdowns.
    menuItems.forEach(function(item) {

        const li = document.createElement("li");
        const hasChildren =
            Array.isArray(item[3]) && item[3].length > 0;

        const link = document.createElement("a");

        link.href = hasChildren
            ? "#"
            : item[2] === "dashboard_overview"
                ? "#dashboard-overview"
                : "#module-" + item[2];

        const iconElement = document.createElement("span");
        iconElement.className = "sidebar-item-icon";
        iconElement.appendChild(createSidebarIcon(item[0]));

        const label = document.createElement("span");
        label.className = "sidebar-item-label";
        label.textContent = item[1];

        link.append(iconElement, label);

        if (hasChildren) {
            link.setAttribute("aria-haspopup", "true");
            link.setAttribute("aria-expanded", "false");

            const arrow = document.createElement("span");
            arrow.className = "sidebar-submenu-arrow";
            arrow.textContent = "⌄";
            link.appendChild(arrow);

            const submenu = document.createElement("ul");
            submenu.className = "sidebar-submenu";
            submenu.hidden = true;

            item[3].forEach(child => {

                const childItem = document.createElement("li");
                const childLink = document.createElement("a");

                childLink.href = "#module-" + item[2] + "-" + child[2];

                const childIcon = document.createElement("span");
                childIcon.className = "sidebar-item-icon";
                childIcon.appendChild(createSidebarIcon(child[0]));

                const childLabel = document.createElement("span");
                childLabel.className = "sidebar-item-label";
                childLabel.textContent = child[1];

                childLink.append(childIcon, childLabel);

                childLink.addEventListener("click", function(event) {
                    event.preventDefault();
                    event.stopPropagation();

                    sidebar.querySelectorAll("a").forEach(menuLink => {
                        menuLink.classList.remove("active");
                    });

                    childLink.classList.add("active");

                    showModulePage([
                        item[0],
                        child[1],
                        item[2],
                        child[2]
                    ]);

                    closeSidebar();
                });

                childItem.appendChild(childLink);
                submenu.appendChild(childItem);
            });

            link.addEventListener("click", function(event) {
                event.preventDefault();

                const isOpen =
                    link.getAttribute("aria-expanded") === "true";

                sidebar.querySelectorAll(".sidebar-submenu")
                    .forEach(menu => menu.hidden = true);

                sidebar.querySelectorAll('a[aria-haspopup="true"]')
                    .forEach(parent => {
                        parent.setAttribute("aria-expanded", "false");
                        parent.closest("li")?.classList.remove("submenu-open");
                    });

                submenu.hidden = isOpen;
                link.setAttribute("aria-expanded", String(!isOpen));
                li.classList.toggle("submenu-open", !isOpen);
            });

            li.append(link, submenu);

        } else {

            link.addEventListener("click", function(event) {
                event.preventDefault();

                sidebar.querySelectorAll("a").forEach(menuLink => {
                    menuLink.classList.remove("active");
                });

                link.classList.add("active");

                if (item[2] === "dashboard_overview") {
                    showDashboardOverview();
                } else {
                    showModulePage(item);
                }

                closeSidebar();
            });

            li.appendChild(link);
        }

        sidebar.appendChild(li);

        if (quickIcons) {
            const iconButton = document.createElement("button");

            iconButton.type = "button";
            iconButton.appendChild(createSidebarIcon(item[0]));
            iconButton.title = item[1];
            iconButton.setAttribute("aria-label", item[1]);
            iconButton.disabled = true;
            iconButton.setAttribute("aria-disabled", "true");

            quickIcons.appendChild(iconButton);
        }
    });
}

/* UNLINKED CONTROLS — SHAKE INSTEAD OF POPUPS */

document.addEventListener("click", function (event) {
    const control = event.target.closest(
        "button, a, [role='button'], [role='tab'], .tab, .menu-item, .nav-item"
    );

    if (!control) return;
if (
    control.id === "logoutBtn" ||
    control.textContent.trim().includes("Logout") ||
    control.closest("#logoutBtn")
) return;
    const isLink = control.matches("a[href]");
    const href = isLink ? control.getAttribute("href") : "";

    const hasDestination =
        isLink &&
        href &&
        href !== "#" &&
        !href.toLowerCase().startsWith("javascript:");

    const hasAction =
        control.hasAttribute("onclick") ||
        control.hasAttribute("data-action") ||
        control.hasAttribute("data-target") ||
        control.hasAttribute("type") ||
        control.getAttribute("role") === "tab";

    if (hasDestination || hasAction) return;

    event.preventDefault();

    control.classList.remove("unlinked-shake");
    void control.offsetWidth;
    control.classList.add("unlinked-shake");

    control.addEventListener("animationend", function cleanup() {
        control.classList.remove("unlinked-shake");
        control.removeEventListener("animationend", cleanup);
    }, { once: true });
});
// RESET LOGIN PAGE WHEN RETURNING THROUGH BACK BUTTON

window.addEventListener("pageshow", function () {

    const loginForm = document.getElementById("loginForm");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const rememberMe = document.getElementById("rememberMe");
    const showPassword = document.getElementById("showPassword");
    const togglePassword = document.getElementById("togglePassword");
    const message = document.getElementById("message");

    const loginButton = document.querySelector(
        '#loginForm button[type="submit"]'
    );

    if (loginForm) {
        loginForm.reset();
    }

    if (usernameInput) {
        usernameInput.value = "";
    }

    if (passwordInput) {
        passwordInput.value = "";
        passwordInput.type = "password";
    }

    if (rememberMe) {
        rememberMe.checked = false;
    }

    if (showPassword) {
        showPassword.checked = false;
    }

    if (togglePassword) {
        togglePassword.textContent = "👁";
    }

    if (message) {
        message.textContent = "";
    }

    if (loginButton) {
        loginButton.classList.remove(
            "is-success",
            "is-authenticating"
        );

        loginButton.textContent = "LOGIN";
        loginButton.disabled = false;
    }

});
const USER_MANAGEMENT_API_URL =
    "https://script.google.com/macros/s/AKfycbwcYc2v0rRVF_AFDtluOVFCTja89vOH0HBtcI9rLGs0PCd7D3YpI5K4EVrb7XKaH_AL/exec";


async function userManagementRequest(action, data = {}) {
    const response = await fetch(USER_MANAGEMENT_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=UTF-8"
        },
        body: JSON.stringify({
            action: action,
            sessionToken: sessionStorage.getItem("sessionToken"),
            ...data
        })
    });

    if (!response.ok) {
        throw new Error("User Management service is unavailable.");
    }

    return response.json();
}


/************************************************
 * GSU AEGIS — UNIVERSAL USER PROFILE PREVIEW
 ************************************************/

async function openUserProfilePreview(username) {

    username = String(
        username || sessionStorage.getItem("username") || ""
    ).trim();

    if (!username) {
        GSUNotify.error("Unable to identify the requested account.");
        return;
    }

    const escapeHTML = value =>
        String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);

    const modal = document.createElement("div");

    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "User profile");

    modal.style.cssText = `
        position:fixed;
        inset:0;
        z-index:10050;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:14px;
        background:rgba(12,20,35,.76);
        overflow-y:auto;
    `;

    modal.innerHTML = `
        <div style="
            width:100%;
            max-width:620px;
            max-height:92vh;
            overflow-y:auto;
            padding:20px;
            border-radius:16px;
            background:#f7f8fa;
            box-shadow:0 20px 60px rgba(0,0,0,.3);
        ">
            <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:12px;
                margin-bottom:16px;
            ">
                <div>
                    <small style="
                        color:#7b8492;
                        font-weight:700;
                        letter-spacing:1px;
                    ">GSU AEGIS / USER IDENTITY</small>
                    <h2 style="
                        margin:5px 0 0;
                        color:#252d3a;
                        font-size:20px;
                    ">User Profile</h2>
                </div>

                <button type="button"
                    data-profile-close
                    aria-label="Close profile"
                    style="
                        border:0;
                        border-radius:9px;
                        width:38px;
                        height:38px;
                        font-size:22px;
                        cursor:pointer;
                        background:#e9edf2;
                    ">×</button>
            </div>

            <div class="gsu-profile-body">
                <p>Loading authorised profile information...</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const onboarding =
        sessionStorage.getItem("profileCompletionRequired") === "YES";

    if (onboarding) {
        const heading = modal.querySelector("h2");
        const closeButton = modal.querySelector("[data-profile-close]");

        if (heading) {
            heading.textContent = "Complete Your Profile";
        }

        if (closeButton) {
            closeButton.style.display = "none";
        }
    }

    const closeModal = (force = false) => {

        if (onboarding && !force) return;

        document.removeEventListener("keydown", escapeHandler);
        modal.remove();
    };

    const escapeHandler = event => {
        if (event.key === "Escape") {
            closeModal();
        }
    };

    modal.querySelector("[data-profile-close]")
        .addEventListener("click", () => closeModal());

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", escapeHandler);

    try {

        const result = await userManagementRequest(
            "getUserProfile",
            { username: username }
        );

        if (!result.success) {
            throw new Error(
                result.message || "Unable to retrieve user profile."
            );
        }

        const account = result.profile || {};
        const profile = account.profile || {};
        const related = Array.isArray(result.relatedProfiles)
            ? result.relatedProfiles
            : [];

        const editable = result.canEdit === true;
        const isICTAdmin = result.isICTAdmin === true;
        const isLearner = account.role === "LEARNER";
        const isParent = account.role === "PARENT";

        const fullName =
            profile.fullName ||
            account.fullName ||
            "Name not provided";

        const photo = String(
            profile.profilePhoto || ""
        ).trim();

        const driveMatch = photo.match(
            /(?:\/d\/|[?&]id=)([a-zA-Z0-9_-]+)/
        );

        const photoUrl = driveMatch
            ? "https://drive.google.com/thumbnail?id=" +
                encodeURIComponent(driveMatch[1]) +
                "&sz=w300"
            : /^https:\/\//i.test(photo)
                ? photo
                : "";

        const initials = fullName
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0))
            .join("")
            .toUpperCase();

        const sectionStyle = `
            padding:15px;
            border:1px solid #e4e8ef;
            border-radius:12px;
            background:#fff;
            margin-top:12px;
        `;

        const headingStyle = `
            margin:0 0 13px;
            font-size:13px;
            font-weight:800;
            color:#713b43;
            letter-spacing:.5px;
            text-transform:uppercase;
        `;

        const displayField = (label, value) => `
            <div style="margin-bottom:12px;">
                <small style="
                    display:block;
                    color:#7b8492;
                    font-weight:700;
                    font-size:11px;
                    text-transform:uppercase;
                    margin-bottom:4px;
                ">${escapeHTML(label)}</small>
                <div style="
                    font-size:14px;
                    color:#202938;
                    overflow-wrap:anywhere;
                    white-space:pre-wrap;
                ">${escapeHTML(value || "Not provided")}</div>
            </div>
        `;

        const inputField = (
            name,
            label,
            value,
            type = "text"
        ) => editable
            ? `
                <label style="
                    display:block;
                    margin-bottom:12px;
                ">
                    <span style="
                        display:block;
                        color:#7b8492;
                        font-size:11px;
                        font-weight:700;
                        text-transform:uppercase;
                        margin-bottom:5px;
                    ">${escapeHTML(label)}</span>

                    <input
                        type="${type}"
                        name="${name}"
                        value="${escapeHTML(value || "")}"
                        style="
                            box-sizing:border-box;
                            width:100%;
                            padding:11px;
                            border:1px solid #d8dee8;
                            border-radius:8px;
                            font-size:14px;
                            background:#fff;
                        ">
                </label>
            `
            : displayField(label, value);

        const textareaField = (
            name,
            label,
            value
        ) => editable
            ? `
                <label style="
                    display:block;
                    margin-bottom:12px;
                ">
                    <span style="
                        display:block;
                        color:#7b8492;
                        font-size:11px;
                        font-weight:700;
                        text-transform:uppercase;
                        margin-bottom:5px;
                    ">${escapeHTML(label)}</span>

                    <textarea
                        name="${name}"
                        rows="3"
                        style="
                            box-sizing:border-box;
                            width:100%;
                            padding:11px;
                            border:1px solid #d8dee8;
                            border-radius:8px;
                            font-size:14px;
                            resize:vertical;
                            background:#fff;
                        ">${escapeHTML(value || "")}</textarea>
                </label>
            `
            : displayField(label, value);

        let profileFields = `
            ${inputField(
                "fullName",
                "Full Name",
                fullName
            )}

            ${inputField(
                "profilePhoto",
                "Profile Photo HTTPS Link",
                profile.profilePhoto
            )}
        `;

        if (isLearner) {

            profileFields += `
                ${displayField(
                    "Assessment Number",
                    profile.assessmentNumber || account.username
                )}

                ${inputField(
                    "dateOfBirth",
                    "Date of Birth",
                    profile.dateOfBirth
                )}

                ${inputField(
                    "grade",
                    "Grade",
                    profile.grade
                )}

                ${inputField(
                    "classStream",
                    "Class / Stream",
                    profile.classStream
                )}

                ${textareaField(
                    "talent",
                    "Talent / Interests",
                    profile.talent
                )}

                ${textareaField(
                    "careerAspirations",
                    "Career Aspirations",
                    profile.careerAspirations
                )}

                ${textareaField(
                    "aboutMe",
                    "About Me",
                    profile.aboutMe
                )}

                ${inputField(
                    "guardianName",
                    "Parent / Guardian Name",
                    profile.guardianName
                )}

                ${inputField(
                    "guardianPhone",
                    "Parent / Guardian Phone",
                    profile.guardianPhone
                )}
            `;

        } else {

            profileFields += textareaField(
                "aboutMe",
                "About Me",
                profile.aboutMe
            );
        }

        let relationshipSection = "";

        if (isParent) {

            relationshipSection = `
                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">
                        Linked Learner
                    </h3>

                    ${displayField(
                        "Learner Username",
                        account.linkedLearnerUsername
                    )}
                </section>
            `;
        }

        let learnerLinkControl = "";

        if (isICTAdmin && isParent) {

            const learnerOptions = related
                .filter(item => item.role === "LEARNER")
                .map(item => `
                    <option value="${escapeHTML(item.username)}">
                        ${escapeHTML(item.fullName || item.username)}
                        (${escapeHTML(item.username)})
                    </option>
                `).join("");

            learnerLinkControl = `
                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">
                        Parent–Learner Relationship
                    </h3>

                    <label style="display:block;">
                        <span style="
                            display:block;
                            color:#7b8492;
                            font-size:11px;
                            font-weight:700;
                            text-transform:uppercase;
                            margin-bottom:5px;
                        ">Assign Linked Learner</span>

                        <select
                            name="linkedLearnerUsername"
                            id="gsuLinkedLearner"
                            style="
                                box-sizing:border-box;
                                width:100%;
                                padding:11px;
                                border:1px solid #d8dee8;
                                border-radius:8px;
                                background:#fff;
                            ">
                            <option value="">No linked learner</option>
                            ${learnerOptions}
                        </select>
                    </label>
                </section>
            `;
        }

        const relatedSection = related.length
            ? `
                <details style="${sectionStyle}">
                    <summary style="
                        cursor:pointer;
                        font-weight:800;
                        color:#713b43;
                    ">
                        Accessible Related Profiles (${related.length})
                    </summary>

                    <div style="
                        display:grid;
                        gap:8px;
                        margin-top:13px;
                        max-height:260px;
                        overflow-y:auto;
                    ">
                        ${related.map(item => `
                            <button
                                type="button"
                                data-related-profile="${escapeHTML(item.username)}"
                                style="
                                    display:flex;
                                    justify-content:space-between;
                                    align-items:center;
                                    gap:10px;
                                    padding:11px;
                                    border:1px solid #e4e8ef;
                                    border-radius:9px;
                                    background:#fff;
                                    text-align:left;
                                    cursor:pointer;
                                ">
                                <span>
                                    <strong style="
                                        display:block;
                                        color:#202938;
                                    ">${escapeHTML(item.fullName || item.username)}</strong>

                                    <small style="color:#7b8492;">
                                        ${escapeHTML(item.role)}
                                        · ${escapeHTML(item.username)}
                                    </small>
                                </span>

                                <span style="
                                    color:#713b43;
                                    font-weight:800;
                                ">VIEW</span>
                            </button>
                        `).join("")}
                    </div>
                </details>
            `
            : "";

        const body = modal.querySelector(".gsu-profile-body");

        body.innerHTML = `
            <div style="
                text-align:center;
                padding:18px;
                border-radius:13px;
                background:#fff;
            ">
                ${
                    photoUrl
                        ? `
                            <img
                                src="${escapeHTML(photoUrl)}"
                                alt="${escapeHTML(fullName)}"
                                referrerpolicy="no-referrer"
                                style="
                                    width:108px;
                                    height:108px;
                                    object-fit:cover;
                                    border-radius:50%;
                                    border:4px solid #e7edf5;
                                "
                                onerror="
                                    this.style.display='none';
                                    this.nextElementSibling.hidden=false;
                                ">
                            <div hidden style="
                                width:108px;
                                height:108px;
                                margin:auto;
                                border-radius:50%;
                                background:#e7edf5;
                                align-items:center;
                                justify-content:center;
                                font-size:28px;
                                font-weight:800;
                            ">${escapeHTML(initials)}</div>
                        `
                        : `
                            <div style="
                                width:108px;
                                height:108px;
                                margin:auto;
                                display:flex;
                                align-items:center;
                                justify-content:center;
                                border-radius:50%;
                                background:#e7edf5;
                                font-size:28px;
                                font-weight:800;
                                color:#344054;
                            ">${escapeHTML(initials)}</div>
                        `
                }

                <h3 style="
                    margin:12px 0 4px;
                    color:#202938;
                ">${escapeHTML(fullName)}</h3>

                <div style="
                    color:#737e8d;
                    font-size:13px;
                ">
                    ${escapeHTML(account.username)}
                </div>

                <span style="
                    display:inline-block;
                    margin-top:9px;
                    padding:5px 10px;
                    border-radius:20px;
                    background:#f0e8e9;
                    color:#713b43;
                    font-size:11px;
                    font-weight:800;
                ">${escapeHTML(account.role)}</span>
            </div>

            <form id="gsuUserProfileForm">

                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">
                        ${isLearner ? "Learner Bio Data" : "Personal Information"}
                    </h3>

                    ${profileFields}
                </section>

                ${relationshipSection}
                ${learnerLinkControl}

                ${
                    editable
                        ? `
                            <div style="
                                display:flex;
                                justify-content:flex-end;
                                margin-top:15px;
                            ">
                                <button type="submit"
                                    style="
                                        padding:12px 20px;
                                        border:0;
                                        border-radius:9px;
                                        background:#713b43;
                                        color:#fff;
                                        font-weight:800;
                                        cursor:pointer;
                                    ">
                                    Save Profile Changes
                                </button>
                            </div>
                        `
                        : `
                            <p style="
                                margin-top:14px;
                                color:#7b8492;
                                font-size:12px;
                            ">
                                This profile is available for authorised viewing only.
                            </p>
                        `
                }
            </form>

            ${relatedSection}
        `;

        const learnerSelect =
            modal.querySelector("#gsuLinkedLearner");

        if (learnerSelect) {
            learnerSelect.value =
                account.linkedLearnerUsername || "";
        }

        body.querySelectorAll("[data-related-profile]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const relatedUsername =
                        button.dataset.relatedProfile;

                    closeModal();

                    openUserProfilePreview(relatedUsername);
                });
            });

        const form = body.querySelector("#gsuUserProfileForm");

        if (form && editable) {

            form.addEventListener("submit", async event => {

                event.preventDefault();

                const submitButton =
                    form.querySelector('button[type="submit"]');

                submitButton.disabled = true;
                submitButton.textContent = "Saving...";

                const formData = new FormData(form);
                const updatedProfile = {};
                let linkedLearnerUsername;

                for (const [key, value] of formData.entries()) {

                    if (key === "linkedLearnerUsername") {
                        linkedLearnerUsername = value;
                    } else {
                        updatedProfile[key] = String(value).trim();
                    }
                }

                const payload = {
                    username: account.username,
                    profile: updatedProfile
                };

                if (isICTAdmin && isParent) {
                    payload.linkedLearnerUsername =
                        linkedLearnerUsername || "";
                }

                try {

                    const saveResult = await userManagementRequest(
                        "saveUserProfile",
                        payload
                    );

                    if (!saveResult.success) {
                        throw new Error(
                            saveResult.message ||
                            "Profile update failed."
                        );
                    }

                    if (
                        sessionStorage.getItem(
                            "profileCompletionRequired"
                        ) === "YES"
                    ) {

                        sessionStorage.removeItem(
                            "profileCompletionRequired"
                        );

                        GSUNotify.success(
                            "Profile completed successfully."
                        );

                        closeModal(true);

                        openDashboard(account.role);

                    } else {

                        GSUNotify.success(
                            "User profile updated successfully."
                        );

                        closeModal();

                        openUserProfilePreview(account.username);
                    }

                } catch (error) {

                    GSUNotify.error(error.message);

                    submitButton.disabled = false;
                    submitButton.textContent =
                        "Save Profile Changes";
                }
            });
        }

    } catch (error) {

        const body = modal.querySelector(".gsu-profile-body");

        if (body) {
            body.innerHTML = `
                <div role="alert" style="
                    padding:15px;
                    border-radius:10px;
                    background:#fff;
                    color:#a12d35;
                ">
                    <strong>Unable to load profile</strong>
                    <p>${escapeHTML(error.message)}</p>
                </div>
            `;
        }

        GSUNotify.error(error.message);
    }
}


/************************************************
 * PROFILE ENTRY-POINT ROUTING
 * Header Profile + Account Records
 ************************************************/

document.addEventListener("click", function(event) {

    const headerProfile = event.target.closest
        ? event.target.closest("#myProfileBtn")
        : null;

    const avatarProfile = event.target.closest
        ? event.target.closest(".aegis-profile-trigger")
        : null;

    const directoryProfile = event.target.closest
        ? event.target.closest('[data-action="profile"]')
        : null;

    if (
        !headerProfile &&
        !avatarProfile &&
        !directoryProfile
    ) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (headerProfile) {

        const profileMenu =
            document.getElementById("profileMenu");

        const profileButton =
            document.getElementById("profileBtn");

        if (profileMenu) profileMenu.hidden = true;

        if (profileButton) {
            profileButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    }

    const targetUsername = headerProfile
        ? sessionStorage.getItem("username")
        : avatarProfile
            ? avatarProfile.dataset.profileUsername
            : directoryProfile.dataset.username;

    openUserProfilePreview(targetUsername);

}, true);


/************************************************
 * SCHOOL ADMIN — USER MANAGEMENT WORKSPACE
 * School-scoped account oversight and verification
 ************************************************/

function renderSchoolUserManagementWorkspace(container) {

    container.innerHTML = `
        <section class="school-user-management">

            <header class="sum-header">
                <div>
                    <span class="sum-eyebrow">IDENTITY & ACCESS</span>
                    <h2>School User Management</h2>
                    <p>
                        Verify accounts and manage access for
                        teachers, learners and parents.
                    </p>
                </div>

                <button type="button" id="sumRefresh">
                    Refresh
                </button>
            </header>

            <div class="sum-summary">
                <article>
                    <strong id="sumTotal">0</strong>
                    <span>Total Accounts</span>
                </article>

                <article>
                    <strong id="sumPending">0</strong>
                    <span>Pending Verification</span>
                </article>

                <article>
                    <strong id="sumActive">0</strong>
                    <span>Active</span>
                </article>

                <article>
                    <strong id="sumRestricted">0</strong>
                    <span>Restricted</span>
                </article>
            </div>

            <div class="sum-directory-panel">

                <div class="sum-directory-heading">
                    <div>
                        <h3>School Account Directory</h3>
                        <p>School-scoped account records</p>
                    </div>

                    <span id="sumRecordCount">0 RECORDS</span>
                </div>

                <div class="sum-toolbar">

                    <input
                        id="sumSearch"
                        type="search"
                        placeholder="Search name or username..."
                        aria-label="Search school accounts">

                    <select id="sumRoleFilter"
                        aria-label="Filter by role">
                        <option value="ALL">All roles</option>
                        <option value="TEACHER">Teachers</option>
                        <option value="LEARNER">Learners</option>
                        <option value="PARENT">Parents</option>
                    </select>

                    <select id="sumStatusFilter"
                        aria-label="Filter by account status">
                        <option value="ALL">All statuses</option>
                        <option value="Active">Active</option>
                        <option value="Locked">Locked</option>
                        <option value="Disabled">Disabled</option>
                    </select>

                    <select id="sumVerificationFilter"
                        aria-label="Filter by verification">
                        <option value="ALL">All verification</option>
                        <option value="PENDING">Pending</option>
                        <option value="VERIFIED">Verified</option>
                    </select>

                </div>

                <p id="sumMessage" role="status"></p>

                <div id="sumDirectory" class="sum-directory">
                    <p>Loading school accounts...</p>
                </div>

            </div>

        </section>
    `;

    const directory = container.querySelector("#sumDirectory");
    const searchInput = container.querySelector("#sumSearch");
    const roleFilter = container.querySelector("#sumRoleFilter");
    const statusFilter = container.querySelector("#sumStatusFilter");
    const verificationFilter =
        container.querySelector("#sumVerificationFilter");

    let users = [];
    let loading = false;

    function notify(message, type = "success") {

        if (type === "error") {
            GSUNotify.error(message);
        } else {
            GSUNotify.success(message);
        }
    }

    function updateSummary() {

        const count = predicate =>
            users.filter(predicate).length;

        container.querySelector("#sumTotal").textContent =
            users.length;

        container.querySelector("#sumPending").textContent =
            count(user =>
                user.verificationStatus !== "VERIFIED"
            );

        container.querySelector("#sumActive").textContent =
            count(user => user.status === "Active");

        container.querySelector("#sumRestricted").textContent =
            count(user =>
                user.status === "Locked" ||
                user.status === "Disabled"
            );
    }

    function createActionButton(label, action, username) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.dataset.action = action;
        button.dataset.username = username;

        return button;
    }

    function renderDirectory() {

        const query = searchInput.value.trim().toLowerCase();
        const selectedRole = roleFilter.value;
        const selectedStatus = statusFilter.value;
        const selectedVerification = verificationFilter.value;

        const filtered = users.filter(user => {

            const matchesSearch =
                user.fullName.toLowerCase().includes(query) ||
                user.username.toLowerCase().includes(query);

            const matchesRole =
                selectedRole === "ALL" ||
                user.role === selectedRole;

            const matchesStatus =
                selectedStatus === "ALL" ||
                user.status === selectedStatus;

            const matchesVerification =
                selectedVerification === "ALL" ||
                user.verificationStatus === selectedVerification;

            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus &&
                matchesVerification
            );
        });

        directory.replaceChildren();

        container.querySelector("#sumRecordCount").textContent =
            filtered.length + " RECORDS";

        if (!filtered.length) {

            const empty = document.createElement("p");
            empty.textContent = users.length
                ? "No accounts match the selected filters."
                : "No school accounts were returned.";

            directory.appendChild(empty);
            return;
        }

        filtered.forEach(user => {

            const record = document.createElement("article");
            record.className = "sum-user-record";

            const identity = document.createElement("div");
            identity.className = "sum-user-identity";

            const name = document.createElement("strong");
            name.textContent = user.fullName || "Unnamed user";

            const username = document.createElement("small");
            username.textContent = user.username;

            identity.append(name, username);

            const role = document.createElement("span");
            role.className = "sum-user-role";
            role.textContent = user.role;

            const status = document.createElement("span");
            status.className = "sum-user-status";
            status.textContent = user.status || "Unknown";

            const verification = document.createElement("span");
            verification.className =
                "sum-user-verification " +
                (
                    user.verificationStatus === "VERIFIED"
                        ? "verified"
                        : "pending"
                );

            verification.textContent =
                user.verificationStatus === "VERIFIED"
                    ? "Verified"
                    : "Pending verification";

            const actions = document.createElement("div");
            actions.className = "sum-user-actions";

            actions.appendChild(
                createActionButton(
                    "View Profile",
                    "profile",
                    user.username
                )
            );

            if (user.verificationStatus !== "VERIFIED") {
                actions.appendChild(
                    createActionButton(
                        "Verify",
                        "verify",
                        user.username
                    )
                );
            }

            actions.appendChild(
                createActionButton(
                    "Reset Password",
                    "reset",
                    user.username
                )
            );

            if (user.status === "Active") {

                actions.appendChild(
                    createActionButton(
                        "Lock",
                        "lock",
                        user.username
                    )
                );

                actions.appendChild(
                    createActionButton(
                        "Disable",
                        "disable",
                        user.username
                    )
                );

            } else {

                actions.appendChild(
                    createActionButton(
                        "Activate",
                        "activate",
                        user.username
                    )
                );
            }

            record.append(
                identity,
                role,
                status,
                verification,
                actions
            );

            directory.appendChild(record);
        });
    }

    async function loadUsers() {

        if (loading) return;

        loading = true;

        directory.textContent = "Loading school accounts...";

        try {

            const result = await userManagementRequest(
                "getSchoolManagedUsers"
            );

            if (!result.success) {
                throw new Error(
                    result.message || "Unable to load school accounts."
                );
            }

            users = (result.users || []).map(user => ({
                username: String(user.username || ""),
                fullName: String(user.fullName || ""),
                role: String(user.role || ""),
                status: String(user.status || ""),
                verificationStatus:
                    String(user.verificationStatus || "").toUpperCase()
            }));

            updateSummary();
            renderDirectory();

        } catch (error) {

            directory.textContent = error.message;

            notify(error.message, "error");

        } finally {

            loading = false;
        }
    }

    async function performAction(button) {

        const action = button.dataset.action;
        const username = button.dataset.username;

        if (!action || !username) return;

        const actionDetails = {
            verify: {
                question: "Verify account " + username + "?",
                endpoint: "verifyManagedUserAccount",
                data: {}
            },
            reset: {
                question: "Reset the password for " + username + "?",
                endpoint: "resetSchoolManagedUserPassword",
                data: {}
            },
            lock: {
                question: "Lock account " + username + "?",
                endpoint: "updateSchoolManagedUserStatus",
                data: { status: "Locked" }
            },
            disable: {
                question: "Disable account " + username + "?",
                endpoint: "updateSchoolManagedUserStatus",
                data: { status: "Disabled" }
            },
            activate: {
                question: "Restore access for " + username + "?",
                endpoint: "updateSchoolManagedUserStatus",
                data: { status: "Active" }
            }
        };

        const selected = actionDetails[action];

        if (!selected) return;

        if (!confirm(selected.question)) return;

        button.disabled = true;

        try {

            const result = await userManagementRequest(
                selected.endpoint,
                {
                    username: username,
                    ...selected.data
                }
            );

            if (!result.success) {
                throw new Error(
                    result.message || "The operation failed."
                );
            }

            if (action === "reset") {

                const temporaryPassword =
                    result.temporaryPassword ||
                    result.tempPassword ||
                    "";

                notify(
                    temporaryPassword
                        ? "Password reset. Temporary password: " +
                          temporaryPassword
                        : result.message || "Password reset successfully."
                );

            } else {

                notify(
                    result.message || "Account updated successfully."
                );
            }

            await loadUsers();

        } catch (error) {

            notify(error.message, "error");

        } finally {

            button.disabled = false;
        }
    }

    directory.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button || !directory.contains(button)) return;

        performAction(button);
    });

    searchInput.addEventListener("input", renderDirectory);
    roleFilter.addEventListener("change", renderDirectory);
    statusFilter.addEventListener("change", renderDirectory);
    verificationFilter.addEventListener("change", renderDirectory);

    container.querySelector("#sumRefresh")
        .addEventListener("click", loadUsers);

    loadUsers();
}


function renderUserManagementModule(container) {
    container.innerHTML = `
        <div class="user-management-module">
            <div class="um-header">
                <div>
                    <h2>User Management</h2>
                    <p>Manage system accounts and access.</p>
                </div>
                <button type="button" id="umRefresh">↻ Refresh</button>
            </div>

            <div class="um-summary">
                <div><strong id="umTotal">0</strong><span>Total Users</span></div>
                <div><strong id="umActive">0</strong><span>Active</span></div>
                <div><strong id="umLocked">0</strong><span>Locked</span></div>
                <div><strong id="umDisabled">0</strong><span>Disabled</span></div>
            </div>

            <div class="um-create-panel">
                <h3>Create New Account</h3>

                <form id="umCreateForm">
                    <label>Full Name</label>
                    <input name="fullName" required maxlength="100">

                    <label>Username</label>
                    <input name="username" required maxlength="60">

                    <label>Role</label>
                    <select name="role" required>
                        <option value="">Select role</option>
                        <option value="ICT_ADMIN">ICT Administrator</option>
                        <option value="SCHOOL_ADMIN">School Administrator</option>
                        <option value="TEACHER">Teacher</option>
                        <option value="LEARNER">Learner</option>
                        <option value="PARENT">Parent</option>
                    </select>

                    <label>Class (where applicable)</label>
                    <input name="className" maxlength="60">

                    <button type="submit" id="umCreateButton">
                        Create Account
                    </button>
                </form>
            </div>

            <div class="um-users-panel">
                <div class="um-list-heading">
    <h3>Registered Users</h3>
    <input id="umSearch" type="search"
           placeholder="Search users...">
    <div class="um-export-actions">
        <button type="button" id="umDownload">↓ Download</button>
        <button type="button" id="umPrint">Print</button>
    </div>
</div>

                <p id="umMessage" role="status"></p>

                <div class="um-table-wrap">
                    <table class="um-table">
                        <thead>
                            <tr>
                                <th>Name / Username</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="umUsersBody">
                            <tr><td colspan="4">Loading users...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    const message = container.querySelector("#umMessage");
    const usersBody = container.querySelector("#umUsersBody");
    const searchInput = container.querySelector("#umSearch");

    let users = [];

    function showMessage(text, isError = false) {
        if (isError) {
            GSUNotify.error(
                text || "The operation could not be completed."
            );
        } else {
            GSUNotify.success(
                text || "Operation completed successfully."
            );
        }
    }

    function updateSummary() {
        container.querySelector("#umTotal").textContent = users.length;
        container.querySelector("#umActive").textContent =
            users.filter(user => user.status.toLowerCase() === "active").length;
        container.querySelector("#umLocked").textContent =
            users.filter(user => user.status.toLowerCase() === "locked").length;
        container.querySelector("#umDisabled").textContent =
            users.filter(user => user.status.toLowerCase() === "disabled").length;
    }

    function renderUsers() {
        const query = searchInput.value.trim().toLowerCase();

        const filtered = users.filter(user =>
            user.fullName.toLowerCase().includes(query) ||
            user.username.toLowerCase().includes(query) ||
            user.role.toLowerCase().includes(query)
        );

        usersBody.replaceChildren();

        if (!filtered.length) {
            const row = usersBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 4;
            cell.textContent = "No matching users found.";
            return;
        }

        filtered.forEach(user => {
            const row = usersBody.insertRow();

            const identity = row.insertCell();
            const name = document.createElement("strong");
            name.textContent = user.fullName || "Unnamed user";

            const username = document.createElement("small");
            username.textContent = user.username;

            identity.append(name, document.createElement("br"), username);

            row.insertCell().textContent = user.role;

            const statusCell = row.insertCell();
            statusCell.textContent = user.status;

            const actions = row.insertCell();

            const resetButton = document.createElement("button");
            resetButton.type = "button";
            resetButton.textContent = "Reset Password";
            resetButton.addEventListener("click", async () => {
                if (!confirm("Reset password for " + user.username + "?")) return;

                try {
                    const result = await userManagementRequest(
                        "resetManagedUserPassword",
                        { username: user.username }
                    );

                    if (!result.success) throw new Error(result.message);

                    const temporaryPassword =
                        result.temporaryPassword || result.tempPassword || "";

                    GSUNotify.success(
                        "Password reset successfully for " + user.username +
                        (temporaryPassword
                            ? "\nTemporary password: " + temporaryPassword
                            : "")
                    );

                } catch (error) {
                    showMessage(error.message, true);
                }
            });

            const statusButton = document.createElement("button");
            statusButton.type = "button";

            const normalizedStatus = user.status.toLowerCase();

            statusButton.textContent =
                normalizedStatus === "active" ? "Lock" :
                normalizedStatus === "locked" ? "Activate" :
                "Activate";

            statusButton.addEventListener("click", async () => {
                const nextStatus =
                    normalizedStatus === "active" ? "Locked" : "Active";

                if (!confirm(
                    nextStatus + " account " + user.username + "?"
                )) return;

                try {
                    const result = await userManagementRequest(
                        "updateManagedUserStatus",
                        {
                            username: user.username,
                            status: nextStatus
                        }
                    );

                    if (!result.success) throw new Error(result.message);

                    showMessage("Account status updated.");
                    await loadUsers();
                } catch (error) {
                    showMessage(error.message, true);
                }
            });

            const disableButton = document.createElement("button");
            disableButton.type = "button";
            disableButton.textContent = "Disable";

            disableButton.addEventListener("click", async () => {
                if (!confirm("Disable " + user.username + "?")) return;

                try {
                    const result = await userManagementRequest(
                        "updateManagedUserStatus",
                        {
                            username: user.username,
                            status: "Disabled"
                        }
                    );

                    if (!result.success) throw new Error(result.message);

                    showMessage("Account disabled.");
                    await loadUsers();
                } catch (error) {
                    showMessage(error.message, true);
                }
            });

            actions.append(resetButton, statusButton, disableButton);
        });
    }

    async function loadUsers() {
        usersBody.innerHTML =
            '<tr><td colspan="4">Loading users...</td></tr>';

        try {
            const result = await userManagementRequest("getManagedUsers");

            if (!result.success) throw new Error(result.message);

            users = (result.users || []).map(user => ({
                ...user,
                fullName: String(user.fullName || ""),
                username: String(user.username || ""),
                role: String(user.role || ""),
                status: String(user.status || "")
            }));

            updateSummary();
            renderUsers();

        } catch (error) {
            usersBody.innerHTML =
                '<tr><td colspan="4">Unable to load users.</td></tr>';
            showMessage(error.message, true);
        }
    }

    container.querySelector("#umCreateForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const form = event.currentTarget;
            const formData = new FormData(form);

            const userData = {
                fullName: String(formData.get("fullName") || "").trim(),
                username: String(formData.get("username") || "").trim(),
                role: String(formData.get("role") || ""),
                className: String(formData.get("className") || "").trim()
            };

            const button = container.querySelector("#umCreateButton");
            button.disabled = true;
            button.textContent = "Creating...";

            try {
                const result = await userManagementRequest(
                    "createManagedUser",
                    { userData: userData }
                );

                if (!result.success) throw new Error(result.message);

                const temporaryPassword =
                    result.temporaryPassword || result.tempPassword || "";

                const passwordModal = document.createElement("div");

                passwordModal.style.cssText = `
                    position:fixed;
                    inset:0;
                    z-index:20000;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    padding:16px;
                    background:rgba(10,18,30,.78);
                `;

                const passwordPanel = document.createElement("div");

                passwordPanel.style.cssText = `
                    width:100%;
                    max-width:440px;
                    padding:24px;
                    border-radius:16px;
                    background:#fff;
                    box-shadow:0 20px 60px rgba(0,0,0,.3);
                `;

                const heading = document.createElement("h2");
                heading.textContent = "Account Created Successfully";

                const usernameLabel = document.createElement("p");
                usernameLabel.textContent =
                    "Username: " + userData.username;

                const instruction = document.createElement("p");
                instruction.textContent = temporaryPassword
                    ? "Copy and securely deliver this temporary password. It will remain visible until you close this window."
                    : "The account was created, but no temporary password was returned. Check the account creation response.";

                const passwordInput = document.createElement("input");
                passwordInput.type = "text";
                passwordInput.readOnly = true;
                passwordInput.value = temporaryPassword;
                passwordInput.autocomplete = "off";
                passwordInput.style.cssText = `
                    box-sizing:border-box;
                    width:100%;
                    padding:13px;
                    margin:12px 0;
                    border:1px solid #cbd5e1;
                    border-radius:8px;
                    font-size:16px;
                    font-weight:700;
                    letter-spacing:1px;
                    background:#f5f7fa;
                `;

                const copyButton = document.createElement("button");
                copyButton.type = "button";
                copyButton.textContent = "Copy Temporary Password";
                copyButton.disabled = !temporaryPassword;

                copyButton.style.cssText = `
                    width:100%;
                    padding:12px;
                    margin-bottom:10px;
                    border:0;
                    border-radius:8px;
                    background:#713b43;
                    color:#fff;
                    font-weight:700;
                    cursor:pointer;
                `;

                const closeButton = document.createElement("button");
                closeButton.type = "button";
                closeButton.textContent = "Close";
                closeButton.style.cssText = `
                    width:100%;
                    padding:11px;
                    border:1px solid #cbd5e1;
                    border-radius:8px;
                    background:#fff;
                    color:#263244;
                    font-weight:700;
                    cursor:pointer;
                `;

                const closePasswordModal = () => {
                    passwordInput.value = "";
                    passwordModal.remove();
                };

                copyButton.addEventListener("click", async () => {
                    try {
                        if (navigator.clipboard &&
                            navigator.clipboard.writeText) {

                            await navigator.clipboard.writeText(
                                temporaryPassword
                            );

                        } else {
                            passwordInput.focus();
                            passwordInput.select();

                            if (!document.execCommand("copy")) {
                                throw new Error("Copy was unsuccessful.");
                            }
                        }

                        GSUNotify.success(
                            "Temporary password copied."
                        );

                    } catch (error) {
                        passwordInput.focus();
                        passwordInput.select();

                        GSUNotify.warning(
                            "Select and copy the password manually."
                        );
                    }
                });

                closeButton.addEventListener(
                    "click",
                    closePasswordModal
                );

                passwordPanel.append(
                    heading,
                    usernameLabel,
                    instruction
                );

                if (temporaryPassword) {
                    passwordPanel.append(passwordInput);
                }

                passwordPanel.append(copyButton, closeButton);
                passwordModal.appendChild(passwordPanel);
                document.body.appendChild(passwordModal);

                form.reset();
                await loadUsers();

            } catch (error) {
                showMessage(error.message, true);

            } finally {
                button.disabled = false;
                button.textContent = "Create Account";
            }
        }
    );

    searchInput.addEventListener("input", renderUsers);

container.querySelector("#umRefresh").addEventListener(
    "click",
    loadUsers
);

function getFilteredUsers() {
    const query = searchInput.value.trim().toLowerCase();

    return users.filter(user =>
        user.fullName.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
    );
}

function downloadUsers() {
    const records = getFilteredUsers();

    if (!records.length) {
        showMessage("There are no user records to download.", true);
        return;
    }

    const columns = [
        ["Full Name", "fullName"],
        ["Username", "username"],
        ["Role", "role"],
        ["Status", "status"]
    ];

    const csv = [
        columns.map(([heading]) => `"${heading}"`).join(","),
        ...records.map(user =>
            columns.map(([, key]) =>
                `"${String(user[key] || "").replace(/"/g, '""')}"`
            ).join(",")
        )
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "GSU-System-Users.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

function printUsers() {
    const records = getFilteredUsers();

    if (!records.length) {
        showMessage("There are no user records to print.", true);
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        showMessage("Allow pop-ups to print the user report.", true);
        return;
    }

    const rows = records.map(user => `
        <tr>
            <td>${escapeHTML(user.fullName || "Unnamed user")}</td>
            <td>${escapeHTML(user.username)}</td>
            <td>${escapeHTML(user.role)}</td>
            <td>${escapeHTML(user.status)}</td>
        </tr>
    `).join("");

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>GSU System Users</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 24px; }
                h2 { text-align: center; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #999; padding: 9px; text-align: left; }
                th { background: #eee; }
                @media print { body { padding: 0; } }
            </style>
        </head>
        <body>
            <h2>GSU EMBakasi Academy — System Users</h2>
            <p>Total records: ${records.length}</p>
            <table>
                <thead>
                    <tr>
                        <th>Full Name</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
            <script>
                window.onload = () => {
                    window.focus();
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

container.querySelector("#umDownload")
    .addEventListener("click", downloadUsers);

container.querySelector("#umPrint")
    .addEventListener("click", printUsers);

loadUsers();
}
/************************************************
 * GSU AEGIS
 * ICT USER MANAGEMENT WORKSPACE
 ************************************************/

function renderUserManagementWorkspace(root) {

    const API_URL =
        "https://script.google.com/macros/s/AKfycbwcYc2v0rRVF_AFDtluOVFCTja89vOH0HBtcI9rLGs0PCd7D3YpI5K4EVrb7XKaH_AL/exec";

    const sessionToken = sessionStorage.getItem("sessionToken");

    let managedUsers = [];

    const escapeHTML = value =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    root.innerHTML = `
        <div class="aegis-user-management">

            <section class="aegis-hero">

    <div class="aegis-brand-row">
        <div class="aegis-brand">
            <span class="aegis-brand-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2.8 20 6v5.5c0 5-3.4 8.3-8 9.7-4.6-1.4-8-4.7-8-9.7V6l8-3.2Z"/>
                    <path d="m8.5 12 2.2 2.2 4.8-4.8"/>
                </svg>
            </span>
            <div>
                <strong>GSU AEGIS</strong>
                <small>IDENTITY CONTROL</small>
            </div>
        </div>

        <span class="aegis-session-badge">
            ● ADMIN SESSION
        </span>
    </div>

    <div class="aegis-hero-heading">
        <div>
            <span>ICT ADMINISTRATION / IDENTITY CONTROL</span>
            <p>
                Account provisioning, identity records
                and access lifecycle management.
            </p>
        </div>

        <div class="aegis-fingerprint" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3a9 9 0 0 0-9 9"/>
                <path d="M12 6a6 6 0 0 0-6 6"/>
                <path d="M12 9a3 3 0 0 0-3 3"/>
                <path d="M12 3a9 9 0 0 1 9 9"/>
                <path d="M12 6a6 6 0 0 1 6 6"/>
                <path d="M12 9a3 3 0 0 1 3 3"/>
                <path d="M12 12v9"/>
            </svg>
        </div>
    </div>

    <div class="aegis-stat-grid">

        <div class="aegis-stat">
            <span aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="9" cy="8" r="3.5"/>
                    <path d="M2.5 20c.5-3.5 2.7-5.3 6.5-5.3"/>
                    <path d="M16 11a3 3 0 1 0 0-6"/>
                    <path d="M16 15c3.2 0 5 1.7 5.5 5"/>
                </svg>
            </span>
            <strong id="aegisTotal">—</strong>
            <small>TOTAL USERS</small>
        </div>

        <div class="aegis-stat">
            <span aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="m8 12 2.5 2.5L16 9"/>
                </svg>
            </span>
            <strong id="aegisActive">—</strong>
            <small>ACTIVE USERS</small>
        </div>

        <div class="aegis-stat">
            <span aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round">
                    <rect x="4" y="10" width="16" height="11" rx="2"/>
                    <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
                </svg>
            </span>
            <strong id="aegisLocked">—</strong>
            <small>LOCKED USERS</small>
        </div>

        <div class="aegis-stat">
            <span aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="m9 9 6 6m0-6-6 6"/>
                </svg>
            </span>
            <strong id="aegisDisabled">—</strong>
            <small>DISABLED USERS</small>
        </div>

    </div>
</section>
            <div class="aegis-workspace">

                <div class="aegis-section-heading">
                    <div>
                        <span>01 / CONTROL</span>
                        <h3>Account Operations</h3>
                    </div>
                    <span class="aegis-section-number">01</span>
                </div>

                <section class="aegis-panel">

                    <div class="aegis-create-heading">
                        <div>
                            <h3>Create New Account</h3>
                            <p>Register a new school system identity.</p>
                        </div>

                        <div class="aegis-operation-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <circle cx="9" cy="8" r="3.5"/>
        <path d="M2.5 20c.5-3.5 2.7-5.3 6.5-5.3"/>
        <path d="M18 8v8m-4-4h8"/>
    </svg>
</div>
                    </div>

                    <button
                        type="button"
                        class="aegis-create-button"
                        id="aegisShowCreate">
                        <span>
                            <strong>ACCOUNT PROVISIONING</strong>
                            <small>
                                Create username, assign a role and
                                generate temporary credentials.
                            </small>
                        </span>
                        <b>↗</b>
                    </button>

                    <div class="aegis-create-form" id="aegisCreatePanel" hidden>

                        <div class="aegis-form-heading">
                            <h3>New Identity Registration</h3>
                            <button type="button" id="aegisCloseCreate"
                                aria-label="Close form">✕</button>
                        </div>

                        <form id="aegisCreateForm">

                            <label>
                                Full Name
                                <input name="fullName" type="text"
                                    maxlength="100" required
                                    placeholder="Enter full name">
                            </label>

                            <label>
                                Username
                                <input name="username" type="text"
                                    minlength="4" maxlength="60" required
                                    placeholder="Enter unique username">
                            </label>

                            <label>
                                Account Role
                                <select name="role" required>
                                    <option value="">Select role</option>
                                    <option value="SCHOOL_ADMIN">School Admin</option>
                                    <option value="TEACHER">Teacher</option>
                                    <option value="LEARNER">Learner</option>
                                    <option value="PARENT">Parent</option>
                                </select>
                            </label>

                            <label>
                                Class / Assignment
                                <input name="className" type="text"
                                    maxlength="60"
                                    placeholder="Enter class or N/A">
                            </label>

                            <div class="aegis-form-actions">
                                <button type="button"
                                    class="aegis-secondary-button"
                                    id="aegisCancelCreate">
                                    Cancel
                                </button>

                                <button type="submit"
                                    class="aegis-primary-button"
                                    id="aegisSubmitCreate">
                                    Create Account
                                </button>
                            </div>

                        </form>
                    </div>

                    <div class="aegis-operation-grid">

                        <button type="button" class="aegis-operation-card"
                            data-operation="password">
                            <span>⌘</span>
                            <strong>Reset Password</strong>
                            <small>Issue temporary credentials.</small>
                        </button>

                        <button type="button" class="aegis-operation-card"
                            data-operation="status">
                            <span>⚙</span>
                            <strong>Account Controls</strong>
                            <small>Activate, lock or disable accounts.</small>
                        </button>

                    </div>

                </section>

                <div class="aegis-section-heading">
                    <div>
                        <span>02 / REGISTRY</span>
                        <h3>Identity Directory</h3>
                    </div>
                    <span class="aegis-section-number">02</span>
                </div>

                <section class="aegis-panel">

                    <div class="aegis-search-row">
                        <span>⌕</span>
                        <input id="aegisSearch" type="search"
                            placeholder="Search by name or username...">
                        <button type="button" id="aegisRefresh"
                            title="Refresh directory">↻</button>
                    </div>

                    <div class="aegis-filter-heading">
                        FILTER BY ROLE
                    </div>

                    <div class="aegis-filter-list" id="aegisRoleFilters">
                        <button class="active" data-role="ALL">All</button>
                        <button data-role="ICT_ADMIN">ICT Admin</button>
                        <button data-role="SCHOOL_ADMIN">School Admin</button>
                        <button data-role="TEACHER">Teacher</button>
                        <button data-role="LEARNER">Learner</button>
                        <button data-role="PARENT">Parent</button>
                    </div>

                    <div class="aegis-filter-heading">
                        FILTER BY STATUS
                    </div>

                    <select id="aegisStatusFilter"
                        class="aegis-status-filter">
                        <option value="ALL">All account statuses</option>
                        <option value="Active">Active</option>
                        <option value="Locked">Locked</option>
                        <option value="Disabled">Disabled</option>
                    </select>

                    <div class="aegis-filter-heading">
                        FILTER BY VERIFICATION
                    </div>

                    <select id="aegisVerificationFilter"
                        class="aegis-status-filter">
                        <option value="ALL">All verification states</option>
                        <option value="PENDING">Pending verification</option>
                        <option value="VERIFIED">Verified</option>
                    </select>

                    <div class="aegis-directory-heading">
                        <div class="aegis-directory-title">
                            <h3>Account Records</h3>
                            <small>Existing USERS database</small>
                            <span id="aegisRecordCount">0 RECORDS</span>
                        </div>

                        <div class="aegis-directory-tools">
                            <button type="button"
                                id="aegisAccountsDownload"
                                class="aegis-export-button"
                                aria-label="Download account records"
                                title="Download account records">
                                <svg viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor"
                                    stroke-width="1.8"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    aria-hidden="true">
                                    <path d="M12 3v12"/>
                                    <path d="m7 10 5 5 5-5"/>
                                    <path d="M5 17v4h14v-4"/>
                                </svg>
                            </button>

                            <button type="button"
                                id="aegisAccountsPrint"
                                class="aegis-export-button"
                                aria-label="Print account records"
                                title="Print account records">
                                <svg viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor"
                                    stroke-width="1.8"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    aria-hidden="true">
                                    <path d="M7 8V3h10v5"/>
                                    <path d="M7 17H5a2 2 0 0 1-2-2v-5
                                        a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5
                                        a2 2 0 0 1-2 2h-2"/>
                                    <path d="M7 14h10v7H7z"/>
                                    <path d="M17 11h.01"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div id="aegisDirectory" class="aegis-directory">
                        <div class="aegis-loading">
                            Loading account records...
                        </div>
                    </div>

                </section>

                <div class="aegis-section-heading">
                    <div>
                        <span>03 / SAFEGUARDS</span>
                        <h3>Account Integrity Centre</h3>
                    </div>
                    <span class="aegis-section-number">03</span>
                </div>

                <section class="aegis-integrity-centre">

                    <div class="aegis-integrity-hero">
                        <div class="aegis-integrity-hero-icon">◇</div>

                        <div>
                            <strong>IDENTITY ASSURANCE & ACCESS INTELLIGENCE</strong>
                            <p>
                                Verified account, role and access intelligence
                                from the existing security audit service.
                            </p>
                        </div>

                        <span class="aegis-monitor-state">
                            SYSTEM INTELLIGENCE
                        </span>
                    </div>

                    <div class="aegis-integrity-notice">
                        <span>●</span>

                        <div>
                            <strong id="aegisIntegrityStatus">
                                Retrieving integrity records
                            </strong>
                            <p id="aegisIntegrityUpdated">
                                Connecting to the account integrity service.
                            </p>
                        </div>

                        <button type="button"
                            id="aegisIntegrityRefresh">
                            Refresh
                        </button>
                    </div>

                    <div class="aegis-integrity-grid">

                        <button type="button"
                            class="aegis-integrity-card"
                            data-integrity="roles">

                            <span class="aegis-integrity-card-icon">♙</span>

                            <span class="aegis-integrity-card-content">
                                <strong>ROLE COMPLIANCE</strong>
                                <small>
                                    Role assignments, account anomalies
                                    and recorded role changes.
                                </small>
                                <b>INTELLIGENCE ↗</b>
                            </span>

                            <span class="aegis-integrity-card-number"
                                id="aegisRoleCount">—</span>
                        </button>

                        <button type="button"
                            class="aegis-integrity-card"
                            data-integrity="access">

                            <span class="aegis-integrity-card-icon">⌁</span>

                            <span class="aegis-integrity-card-content">
                                <strong>SYSTEM ACCESS</strong>
                                <small>
                                    Authentication, access attempts
                                    and recorded session activity.
                                </small>
                                <b>INVESTIGATE ↗</b>
                            </span>

                            <span class="aegis-integrity-card-number"
                                id="aegisAccessCount">—</span>
                        </button>

                        <button type="button"
                            class="aegis-integrity-card"
                            data-integrity="alerts">

                            <span class="aegis-integrity-card-icon">⚠</span>

                            <span class="aegis-integrity-card-content">
                                <strong>SECURITY ALERTS</strong>
                                <small>
                                    Security warnings and recorded
                                    account-related events.
                                </small>
                                <b>INVESTIGATE ↗</b>
                            </span>

                            <span class="aegis-integrity-card-number"
                                id="aegisAlertCount">—</span>
                        </button>

                        <button type="button"
                            class="aegis-integrity-card"
                            data-integrity="incidents">

                            <span class="aegis-integrity-card-icon">▤</span>

                            <span class="aegis-integrity-card-content">
                                <strong>EVENT INVESTIGATION</strong>
                                <small>
                                    Traceable audit evidence and
                                    recent account activity.
                                </small>
                                <b>INVESTIGATE ↗</b>
                            </span>

                            <span class="aegis-integrity-card-number"
                                id="aegisEventCount">—</span>
                        </button>

                    </div>

                    <div class="aegis-integrity-detail"
                        id="aegisIntegrityDetail" hidden>

                        <div class="aegis-integrity-detail-heading">
                            <div>
                                <span>INVESTIGATION WORKSPACE</span>
                                <h3 id="aegisIntegrityDetailTitle">
                                    Integrity Investigation
                                </h3>
                            </div>

                            <button type="button"
                                id="aegisIntegrityClose"
                                aria-label="Close investigation">
                                ✕
                            </button>
                        </div>

                        <p id="aegisIntegrityDetailDescription"></p>

                        <div class="aegis-integrity-data-state"
                            id="aegisIntegrityDataState">

                            <span>●</span>

                            <div>
                                <strong id="aegisIntegrityDataHeading">
                                    WAITING FOR RECORDS
                                </strong>

                                <small id="aegisIntegrityDataMessage">
                                    Select a category to inspect its records.
                                </small>
                            </div>
                        </div>

                        <div class="aegis-integrity-detail-list"
                            id="aegisIntegrityDetailList">
                        </div>

                        <div class="aegis-integrity-detail-footer">
                            <span>GSU AEGIS / ACCOUNT INTEGRITY</span>
                            <span>ICT ADMINISTRATION</span>
                        </div>

                    </div>

                    </section>

                <div id="aegisNotice" class="aegis-notice"
                    role="status" aria-live="polite"></div>

            </div>
        </div>
    `;

    const directory = root.querySelector("#aegisDirectory");
    const notice = root.querySelector("#aegisNotice");
    const createPanel = root.querySelector("#aegisCreatePanel");

    let selectedRole = "ALL";
    let selectedUser = null;

    function showNotice(message, type = "info") {
        const notificationType = [
            "success",
            "error",
            "warning",
            "info"
        ].includes(type) ? type : "info";

        GSUNotify.show(
            message || "The operation has been completed.",
            notificationType
        );
    }

    async function apiRequest(action, extra = {}) {

        if (!sessionToken) {
            throw new Error(
                "Your administrator session is missing. Please sign in again."
            );
        }

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=UTF-8"
            },
            body: JSON.stringify({
                action,
                sessionToken,
                ...extra
            })
        });

        if (!response.ok) {
            throw new Error(
                "The server could not complete the request. Please try again."
            );
        }

        const result = await response.json();

        if (!result || typeof result.success !== "boolean") {
            throw new Error(
                "The server returned an unexpected response. Check the deployed API version."
            );
        }

        if (!result.success) {
            throw new Error(
                result.message || "The requested operation could not be completed."
            );
        }

        return result;
    }

    function updateCounters() {

    const countStatus = status =>
        managedUsers.filter(user =>
            String(user.status || "").trim().toLowerCase() ===
            status.toLowerCase()
        ).length;

    const countVerification = status =>
        managedUsers.filter(user =>
            String(user.verificationStatus || "")
                .trim()
                .toUpperCase() === status
        ).length;

    const statGrid = root.querySelector(".aegis-stat-grid");

    if (!statGrid) {
        return;
    }

    /*
     * Add lifecycle indicators once.
     * Existing account-status indicators remain unchanged.
     */
    if (!root.querySelector("#aegisPendingVerification")) {

        statGrid.insertAdjacentHTML("beforeend", `
            <div class="aegis-stat aegis-lifecycle-stat">
                <span class="aegis-stat-icon aegis-pending-icon"
                    aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="28"
                        height="28"
                        fill="none"
                        stroke="#38BDF8"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round">
                        <circle cx="12" cy="12" r="9"/>
                        <path d="M12 7v5l3 2"/>
                    </svg>
                </span>

                <strong id="aegisPendingVerification">—</strong>
                <small>PENDING VERIFICATION</small>
            </div>

            <div class="aegis-stat aegis-lifecycle-stat">
                <span class="aegis-stat-icon aegis-verified-icon"
                    aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="28"
                        height="28"
                        fill="#2563EB"
                        role="img"
                        aria-label="Verified">
                        <path d="M12 2.2a2.1 2.1 0 0 1 1.48.61l1.12 1.12a2.1 2.1 0 0 0 1.49.62h1.58a2.1 2.1 0 0 1 2.1 2.1v1.58a2.1 2.1 0 0 0 .61 1.49l1.12 1.12a2.1 2.1 0 0 1 0 2.96l-1.12 1.12a2.1 2.1 0 0 0-.61 1.49v1.58a2.1 2.1 0 0 1-2.1 2.1h-1.58a2.1 2.1 0 0 0-1.49.61l-1.12 1.12a2.1 2.1 0 0 1-2.96 0l-1.12-1.12a2.1 2.1 0 0 0-1.49-.61H6.34a2.1 2.1 0 0 1-2.1-2.1v-1.58a2.1 2.1 0 0 0-.62-1.49L2.5 13.5a2.1 2.1 0 0 1 0-2.96l1.12-1.12a2.1 2.1 0 0 0 .62-1.49V6.35a2.1 2.1 0 0 1 2.1-2.1h1.58a2.1 2.1 0 0 0 1.49-.62l1.12-1.12A2.1 2.1 0 0 1 12 2.2z"/>
                        <path d="m7.8 12.2 2.8 2.8 5.8-5.8"
                            fill="none"
                            stroke="#FFFFFF"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"/>
                    </svg>
                </span>

                <strong id="aegisVerified">—</strong>
                <small>VERIFIED ACCOUNTS</small>
            </div>
        `);
    }

    const counters = {
        aegisTotal: managedUsers.length,
        aegisActive: countStatus("Active"),
        aegisLocked: countStatus("Locked"),
        aegisDisabled: countStatus("Disabled"),
        aegisPendingVerification:
            countVerification("PENDING"),
        aegisVerified:
            countVerification("VERIFIED")
    };

    Object.entries(counters).forEach(([id, value]) => {

        const element = root.querySelector("#" + id);

        if (element) {
            element.textContent = value;
        }
    });
}

    function renderDirectory() {

    const search = root.querySelector("#aegisSearch")
        .value.trim().toLowerCase();

    const status = root.querySelector("#aegisStatusFilter").value;

    const verificationFilter =
        root.querySelector("#aegisVerificationFilter").value;

    const filtered = managedUsers.filter(user => {

        const matchesSearch =
            String(user.username || "").toLowerCase().includes(search) ||
            String(user.fullName || "").toLowerCase().includes(search);

        const matchesRole =
            selectedRole === "ALL" || user.role === selectedRole;

        const matchesStatus =
            status === "ALL" || user.status === status;

        const matchesVerification =
            verificationFilter === "ALL" ||
            String(user.verificationStatus || "")
                .trim()
                .toUpperCase() === verificationFilter;

        return (
            matchesSearch &&
            matchesRole &&
            matchesStatus &&
            matchesVerification
        );
    });

    root.querySelector("#aegisRecordCount").textContent =
        filtered.length + " RECORDS";

    if (!filtered.length) {
        directory.innerHTML = `
            <div class="aegis-empty">
                <span>◎</span>
                <strong>No matching accounts</strong>
                <small>Try changing your search or filters.</small>
            </div>
        `;
        return;
    }

    const escapeAttribute = value =>
        escapeHTML(value).replace(/`/g, "&#96;");

    const getPhotoUrl = value => {

        const photo = String(value || "").trim();

        if (!photo) return "";

        const driveMatch =
            photo.match(/(?:\/d\/|[?&]id=)([a-zA-Z0-9_-]+)/);

        if (driveMatch) {
            return "https://drive.google.com/thumbnail?id=" +
                encodeURIComponent(driveMatch[1]) +
                "&sz=w300";
        }

        if (/^https:\/\/.+/i.test(photo)) {
            return photo;
        }

        return "";
    };

    directory.innerHTML = `
        <div class="aegis-table-wrap">
            <table class="aegis-table">
                <thead>
                    <tr>
                        <th>IDENTITY</th>
                        <th>ROLE</th>
                        <th>ACCOUNT STATUS</th>
                        <th>VERIFICATION</th>
                        <th>LAST LOGIN</th>
                        <th>ACTIONS</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtered.map(user => {

                        const verification =
                            String(user.verificationStatus || "")
                                .trim()
                                .toUpperCase();

                        const verificationLabel =
                            verification === "VERIFIED"
                                ? "Verified"
                                : verification === "PENDING"
                                    ? "Pending"
                                    : verification || "Not recorded";

                        const profile = user.learnerProfile || {};
                        const isLearner = user.role === "LEARNER";
                        const photoUrl = isLearner
                            ? getPhotoUrl(profile.profilePhoto || user.profilePhoto)
                            : "";

                        const initials = String(
                            user.fullName || user.username || "U"
                        )
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map(part => part.charAt(0))
                            .join("")
                            .toUpperCase();

                        return `
                            <tr>
                                <td class="aegis-identity-cell">
                                    <div class="aegis-user-identity">

                                        <button
                                            type="button"
                                            class="aegis-user-avatar aegis-profile-trigger"
                                            data-profile-username="${escapeAttribute(user.username)}"
                                            aria-label="View profile for ${escapeAttribute(user.fullName || user.username)}"
                                            title="View user profile"
                                            style="
                                                position:relative;
                                                display:flex;
                                                align-items:center;
                                                justify-content:center;
                                                padding:0;
                                                border:0;
                                                overflow:visible;
                                                cursor:pointer;
                                                background:#e8edf3;
                                                border-radius:50%;
                                                width:44px;
                                                height:44px;
                                                min-width:44px;
                                            ">

                                            ${
                                                photoUrl
                                                    ? `
                                                        <img
                                                            src="${escapeAttribute(photoUrl)}"
                                                            alt="${escapeAttribute(user.fullName)}"
                                                            loading="lazy"
                                                            referrerpolicy="no-referrer"
                                                            style="
                                                                width:100%;
                                                                height:100%;
                                                                object-fit:cover;
                                                                border-radius:50%;
                                                            "
                                                            onerror="
                                                                this.style.display='none';
                                                                this.nextElementSibling.hidden=false;
                                                            ">
                                                        <span hidden style="
                                                            font-weight:700;
                                                            font-size:13px;
                                                            color:#344054;
                                                        ">${escapeHTML(initials)}</span>
                                                    `
                                                    : `
                                                        <span style="
                                                            font-weight:700;
                                                            font-size:13px;
                                                            color:#344054;
                                                        ">${escapeHTML(initials)}</span>
                                                    `
                                            }

                                            ${user.isOnline ? `
                                                <span class="aegis-online-dot"></span>
                                            ` : ""}
                                        </button>

                                        <span class="aegis-user-details">
                                            <strong>${escapeHTML(user.fullName)}</strong>
                                            <small>${escapeHTML(user.username)}</small>
                                        </span>

                                    </div>
                                </td>

                                <td>${escapeHTML(user.role)}</td>

                                <td>
                                    <span class="aegis-status ${String(user.status || "").toLowerCase()}">
                                        ${escapeHTML(user.status || "Unknown")}
                                    </span>
                                </td>

                                <td>
                                    <span class="aegis-status">
                                        ${escapeHTML(verificationLabel)}
                                    </span>
                                </td>

                                <td>
                                    ${escapeHTML(user.lastLogin || "Never")}
                                </td>

                                <td>
                                    <div class="aegis-row-actions">

                                        ${verification === "PENDING" ? `
                                            <button type="button"
                                                data-action="verify"
                                                data-username="${escapeAttribute(user.username)}">
                                                Verify
                                            </button>
                                        ` : ""}

                                        <button type="button"
                                            data-action="reset"
                                            data-username="${escapeAttribute(user.username)}">
                                            Reset
                                        </button>

                                        <button type="button"
                                            data-action="activate"
                                            data-username="${escapeAttribute(user.username)}">
                                            Activate
                                        </button>

                                        <button type="button"
                                            data-action="lock"
                                            data-username="${escapeAttribute(user.username)}">
                                            Lock
                                        </button>

                                        <button type="button"
                                            data-action="disable"
                                            data-username="${escapeAttribute(user.username)}">
                                            Disable
                                        </button>

                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;


    function openLearnerProfilePreview(user) {

        const profile = user.learnerProfile || {};

        const photoUrl = getPhotoUrl(
            profile.profilePhoto || user.profilePhoto
        );

        const modal = document.createElement("div");

        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Learner profile preview");

        modal.style.cssText = `
            position:fixed;
            inset:0;
            z-index:10000;
            display:flex;
            align-items:center;
            justify-content:center;
            padding:16px;
            background:rgba(12,20,35,.72);
            overflow-y:auto;
        `;

        const sectionStyle = `
            padding:15px;
            border:1px solid #e4e8ef;
            border-radius:12px;
            background:#fff;
            margin-top:12px;
        `;

        const headingStyle = `
            margin:0 0 12px;
            font-size:13px;
            font-weight:800;
            color:#713b43;
            letter-spacing:.5px;
            text-transform:uppercase;
        `;

        const field = (label, value) => `
            <div style="margin:0 0 11px;">
                <div style="
                    font-size:11px;
                    color:#7b8492;
                    font-weight:700;
                    text-transform:uppercase;
                    margin-bottom:3px;
                ">${escapeHTML(label)}</div>
                <div style="
                    font-size:14px;
                    color:#202938;
                    overflow-wrap:anywhere;
                    white-space:pre-wrap;
                ">${escapeHTML(value || "Not provided")}</div>
            </div>
        `;

        const initials = String(
            profile.fullName || user.fullName || user.username || "U"
        )
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0))
            .join("")
            .toUpperCase();

        modal.innerHTML = `
            <div style="
                width:100%;
                max-width:540px;
                max-height:90vh;
                overflow-y:auto;
                padding:20px;
                border-radius:18px;
                background:#f7f8fa;
                box-shadow:0 20px 60px rgba(0,0,0,.3);
            ">

                <div style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    gap:12px;
                    margin-bottom:16px;
                ">
                    <div>
                        <small style="
                            color:#7b8492;
                            font-weight:700;
                            letter-spacing:1px;
                        ">GSU AEGIS / LEARNER RECORD</small>
                        <h2 style="
                            margin:5px 0 0;
                            color:#252d3a;
                            font-size:19px;
                        ">Learner Profile</h2>
                    </div>

                    <button type="button"
                        data-profile-close
                        aria-label="Close profile"
                        style="
                            border:0;
                            border-radius:9px;
                            width:38px;
                            height:38px;
                            font-size:20px;
                            cursor:pointer;
                            background:#e9edf2;
                        ">×</button>
                </div>

                <div style="
                    text-align:center;
                    padding:18px;
                    border-radius:14px;
                    background:#fff;
                ">
                    ${
                        photoUrl
                            ? `
                                <img
                                    src="${escapeAttribute(photoUrl)}"
                                    alt="${escapeAttribute(profile.fullName || user.fullName)}"
                                    referrerpolicy="no-referrer"
                                    style="
                                        width:112px;
                                        height:112px;
                                        object-fit:cover;
                                        border-radius:50%;
                                        border:4px solid #e7edf5;
                                    "
                                    onerror="
                                        this.style.display='none';
                                        this.nextElementSibling.hidden=false;
                                    ">
                                <div hidden style="
                                    width:112px;
                                    height:112px;
                                    margin:auto;
                                    border-radius:50%;
                                    background:#e7edf5;
                                    align-items:center;
                                    justify-content:center;
                                    font-size:28px;
                                    font-weight:800;
                                ">${escapeHTML(initials)}</div>
                            `
                            : `
                                <div style="
                                    width:112px;
                                    height:112px;
                                    margin:auto;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    border-radius:50%;
                                    background:#e7edf5;
                                    font-size:28px;
                                    font-weight:800;
                                    color:#344054;
                                ">${escapeHTML(initials)}</div>
                            `
                    }

                    <h3 style="
                        margin:12px 0 4px;
                        font-size:18px;
                        color:#202938;
                    ">${escapeHTML(profile.fullName || user.fullName || "Name not provided")}</h3>

                    <div style="
                        color:#737e8d;
                        font-size:13px;
                    ">${escapeHTML(user.username)}</div>
                </div>

                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">Bio Data</h3>
                    ${field("Full Names", profile.fullName)}
                    ${field("Date of Birth", profile.dateOfBirth)}
                    ${field("About Me", profile.aboutMe)}
                </section>

                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">School Information</h3>
                    ${field("Assessment Number", profile.assessmentNumber || user.username)}
                    ${field("Grade", profile.grade)}
                    ${field("Stream", profile.classStream)}
                </section>

                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">Career Aspirations</h3>
                    ${field("Career Aspirations", profile.careerAspirations)}
                    ${field("Talent / Interests", profile.talent)}
                </section>

                <section style="${sectionStyle}">
                    <h3 style="${headingStyle}">Emergency Contact</h3>
                    ${field("Parent / Guardian Full Names", profile.guardianName)}
                    ${field("Phone Number", profile.guardianPhone)}
                </section>

                <div style="
                    margin-top:14px;
                    text-align:right;
                    color:#7b8492;
                    font-size:11px;
                ">GSU EMBakasi ACADEMY · CONFIDENTIAL LEARNER INFORMATION</div>

            </div>
        `;

        const closeModal = () => modal.remove();

        modal.querySelector("[data-profile-close]")
            .addEventListener("click", closeModal);

        modal.addEventListener("click", event => {
            if (event.target === modal) closeModal();
        });

        const escapeKeyHandler = event => {
            if (event.key === "Escape") {
                closeModal();
                document.removeEventListener("keydown", escapeKeyHandler);
            }
        };

        document.addEventListener("keydown", escapeKeyHandler);

        document.body.appendChild(modal);
    }


    directory.querySelectorAll(".aegis-profile-trigger")
        .forEach(button => {

            button.addEventListener("click", event => {

                event.stopPropagation();

                const username = button.dataset.profileUsername;

                const user = managedUsers.find(
                    item => item.username === username
                );

                if (!user || user.role !== "LEARNER") return;

                openLearnerProfilePreview(user);
            });
        });


    directory.querySelectorAll('[data-action="verify"]')
        .forEach(button => {

            button.addEventListener("click", async event => {

                event.stopPropagation();

                const username = button.dataset.username;

                if (!username) return;

                if (!confirm(
                    "Verify the identity of " + username + "?"
                )) return;

                button.disabled = true;
                button.textContent = "Verifying...";

                try {

                    const result = await apiRequest(
                        "verifyManagedUserAccount",
                        { username }
                    );

                    showNotice(
                        result.message ||
                        "Account verified successfully.",
                        "success"
                    );

                    await loadUsers();

                } catch (error) {

                    showNotice(error.message, "error");

                    button.disabled = false;
                    button.textContent = "Verify";
                }
            });
        });
}
    async function loadUsers() {
        directory.innerHTML = `
            <div class="aegis-loading">
                Loading account records...
            </div>
        `;

        try {
            const result = await apiRequest("getManagedUsers");

            managedUsers = Array.isArray(result.users)
                ? result.users
                : [];

            updateCounters();
            renderDirectory();

        } catch (error) {
            directory.innerHTML = `
                <div class="aegis-error">
                    <strong>Unable to load account records</strong>
                    <p>${escapeHTML(error.message)}</p>
                    <button type="button" id="aegisRetry">
                        Try Again
                    </button>
                </div>
            `;

            showNotice(error.message, "error");
        }
    }

    function closeCreateForm() {
        createPanel.hidden = true;
        root.querySelector("#aegisCreateForm").reset();
    }

    root.querySelector("#aegisShowCreate")
        .addEventListener("click", () => {
            createPanel.hidden = false;
            createPanel.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        });

    root.querySelector("#aegisCloseCreate")
        .addEventListener("click", closeCreateForm);

    root.querySelector("#aegisCancelCreate")
        .addEventListener("click", closeCreateForm);

    root.querySelector("#aegisCreateForm")
        .addEventListener("submit", async event => {

            event.preventDefault();

            const form = event.currentTarget;
            const submitButton =
                root.querySelector("#aegisSubmitCreate");

            const formData = new FormData(form);

            const userData = {
                fullName: formData.get("fullName").trim(),
                username: formData.get("username").trim(),
                role: formData.get("role"),
                className: formData.get("className").trim() || "N/A"
            };

            submitButton.disabled = true;
            submitButton.textContent = "Creating account...";

            try {
                const result = await apiRequest(
                    "createManagedUser",
                    { userData }
                );

                closeCreateForm();

                const temporaryPassword =
                    result.temporaryPassword ||
                    result.tempPassword ||
                    "";

                const passwordModal = document.createElement("div");

                passwordModal.style.cssText = `
                    position:fixed;
                    inset:0;
                    z-index:30000;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    padding:16px;
                    background:rgba(10,18,30,.85);
                `;

                const panel = document.createElement("div");

                panel.style.cssText = `
                    width:100%;
                    max-width:440px;
                    box-sizing:border-box;
                    padding:24px;
                    border-radius:16px;
                    background:#fff;
                    color:#263244;
                    box-shadow:0 20px 60px rgba(0,0,0,.35);
                `;

                const heading = document.createElement("h2");
                heading.textContent = "Account Created Successfully";

                const username = document.createElement("p");
                username.textContent = "Username: " + userData.username;

                const instruction = document.createElement("p");
                instruction.textContent = temporaryPassword
                    ? "Copy the temporary password before closing this window."
                    : "No temporary password was returned. Check the account creation response.";

                const passwordField = document.createElement("input");
                passwordField.type = "text";
                passwordField.value = temporaryPassword;
                passwordField.readOnly = true;
                passwordField.autocomplete = "off";
                passwordField.style.cssText = `
                    width:100%;
                    box-sizing:border-box;
                    padding:14px;
                    margin:12px 0;
                    border:2px solid #713b43;
                    border-radius:8px;
                    font-size:17px;
                    font-weight:700;
                    background:#f5f7fa;
                    color:#172033;
                `;

                const copyButton = document.createElement("button");
                copyButton.type = "button";
                copyButton.textContent = "COPY TEMPORARY PASSWORD";
                copyButton.disabled = !temporaryPassword;
                copyButton.style.cssText = `
                    width:100%;
                    padding:14px;
                    margin:8px 0;
                    border:0;
                    border-radius:8px;
                    background:#713b43;
                    color:white;
                    font-weight:800;
                    cursor:pointer;
                `;

                const copyStatus = document.createElement("p");
                copyStatus.textContent = "";
                copyStatus.style.cssText = `
                    min-height:20px;
                    font-size:13px;
                    font-weight:700;
                    text-align:center;
                `;

                const closeButton = document.createElement("button");
                closeButton.type = "button";
                closeButton.textContent = "CLOSE";
                closeButton.style.cssText = `
                    width:100%;
                    padding:12px;
                    border:1px solid #cbd5e1;
                    border-radius:8px;
                    background:#fff;
                    color:#263244;
                    font-weight:700;
                    cursor:pointer;
                `;

                copyButton.addEventListener("click", async () => {
                    try {
                        passwordField.focus();
                        passwordField.select();

                        if (
                            navigator.clipboard &&
                            window.isSecureContext
                        ) {
                            await navigator.clipboard.writeText(
                                temporaryPassword
                            );
                        } else if (!document.execCommand("copy")) {
                            throw new Error("Copy unavailable");
                        }

                        copyStatus.textContent =
                            "Password copied successfully.";

                    } catch (error) {
                        passwordField.focus();
                        passwordField.select();

                        copyStatus.textContent =
                            "Password selected. Use Copy from your phone's menu.";
                    }
                });

                closeButton.addEventListener("click", () => {
                    passwordField.value = "";
                    passwordModal.remove();
                });

                panel.append(
                    heading,
                    username,
                    instruction,
                    passwordField,
                    copyButton,
                    copyStatus,
                    closeButton
                );

                passwordModal.appendChild(panel);
                document.body.appendChild(passwordModal);

                await loadUsers();

            } catch (error) {
                showNotice(error.message, "error");

            } finally {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }
        });

    function getFilteredAccountRecords() {

        const search = root.querySelector("#aegisSearch")
            .value.trim().toLowerCase();

        const status = root.querySelector("#aegisStatusFilter").value;

        const verificationFilter =
            root.querySelector("#aegisVerificationFilter").value;

        return managedUsers.filter(user => {

            const matchesSearch =
                String(user.username || "").toLowerCase().includes(search) ||
                String(user.fullName || "").toLowerCase().includes(search);

            const matchesRole =
                selectedRole === "ALL" || user.role === selectedRole;

            const matchesStatus =
                status === "ALL" || user.status === status;

            const matchesVerification =
                verificationFilter === "ALL" ||
                String(user.verificationStatus || "")
                    .trim()
                    .toUpperCase() === verificationFilter;

            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus &&
                matchesVerification
            );
        });
    }

    function getAccountExportRows(records) {

        return records.map(user => ({
            "Full Name": user.fullName || "Unnamed user",
            "Username": user.username || "",
            "Role": user.role || "",
            "Class": user.className || "N/A",
            "Account Status": user.status || "Unknown",
            "Verification Status":
                String(user.verificationStatus || "Not recorded")
                    .replace(/_/g, " "),
            "Last Login": user.lastLogin || "Never"
        }));
    }

    async function downloadAccountRecords(previewAction = null) {
        const records = getFilteredAccountRecords();

        if (!records.length) {
            showNotice(
                "There are no account records to download.",
                "warning"
            );
            return;
        }

        const isPreview = Boolean(previewAction);
        let previewWindow = null;
        let previewUrl = null;

        // Open exactly one preview window directly from the user's tap.
        // Never redirect the portal itself to a blank or file page.
        if (isPreview) {
            previewWindow = window.open("", "_blank");

            if (!previewWindow) {
                showNotice(
                    "Your browser blocked the preview window. Allow pop-ups for this portal and try Preview again. No file has been downloaded.",
                    "warning"
                );
                return;
            }

            previewWindow.document.open();
            previewWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport"
                        content="width=device-width, initial-scale=1">
                    <title>GSEA Document Preview</title>
                    <style>
                        body {
                            margin: 0;
                            min-height: 100vh;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background: #f1f3f5;
                            color: #54212b;
                            font-family: Arial, sans-serif;
                        }
                        p {
                            padding: 20px;
                            text-align: center;
                        }
                    </style>
                </head>
                <body>
                    <p>Preparing your document preview...</p>
                </body>
                </html>
            `);
            previewWindow.document.close();
        }

        let settings;

        try {
            settings = getSelectedExportSettings();
        } catch (error) {
            if (previewWindow && !previewWindow.closed) {
                previewWindow.close();
            }

            showNotice(error.message, "error");
            return;
        }

        const data = buildAccountExportTable(records);
        const { rows, headers, escape } = data;

        const generatedAt = new Date().toLocaleString();
        const filename = "GSEA_Account_Records";

        let content = "";
        let mimeType = "text/plain;charset=utf-8";
        let extension = settings.format;
        let blob;

        // -------------------------------------------------
        // PDF GENERATOR — PROFESSIONAL TABLE DOCUMENT
        // -------------------------------------------------

        function createAccountRecordsPDF(logoAsset) {
            const dimensions = {
                A3: [841.89, 1190.55],
                A4: [595.28, 841.89],
                A5: [419.53, 595.28],
                A6: [297.64, 419.53],
                Letter: [612, 792],
                Legal: [612, 1008],
                Executive: [522, 756]
            };

            let [pageWidth, pageHeight] =
                dimensions[settings.size] || dimensions.A4;

            if (settings.orientation === "landscape") {
                [pageWidth, pageHeight] = [pageHeight, pageWidth];
            }

            const margin = 30;
            const usableWidth = pageWidth - margin * 2;
            const fontSize = settings.scale === "fit-page" ? 7 : 8;
            const lineHeight = fontSize + 3;
            const padding = 5;
            const bottomLimit = 48;

            const pdfText = value =>
                String(value ?? "")
                    .normalize("NFKD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[–—]/g, "-")
                    .replace(/[‘’]/g, "'")
                    .replace(/[“”]/g, '"')
                    .replace(/…/g, "...")
                    .replace(/\u00A0/g, " ")
                    .replace(/[^\x20-\x7E]/g, "?");

            const pdfEscape = value =>
                pdfText(value)
                    .replace(/\\/g, "\\\\")
                    .replace(/\(/g, "\\(")
                    .replace(/\)/g, "\\)");

            const columnWidth = usableWidth / headers.length;
            const pages = [];

            let commands = [];
            let y = 0;
            let pageNumber = 0;

            function addText(
                value,
                x,
                baseline,
                size,
                bold = false,
                textColor = "0 g"
            ) {
                commands.push(
                    `${textColor} ` +
                    `BT /${bold ? "F2" : "F1"} ${size} Tf ` +
                    `${x.toFixed(2)} ${baseline.toFixed(2)} Td ` +
                    `(${pdfEscape(value)}) Tj ET`
                );
            }

            function addCenteredText(
                value,
                centerX,
                baseline,
                size,
                bold = false,
                textColor = "0 g"
            ) {
                const text = pdfText(value);
                const estimatedWidth = text.length * size * 0.52;

                addText(
                    text,
                    centerX - estimatedWidth / 2,
                    baseline,
                    size,
                    bold,
                    textColor
                );
            }

            function wrapText(value, maxWidth) {
                const words = pdfText(value)
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean);

                if (!words.length) return [""];

                const maxCharacters = Math.max(
                    3,
                    Math.floor(maxWidth / (fontSize * 0.52))
                );

                const lines = [];
                let line = "";

                words.forEach(word => {
                    if (word.length > maxCharacters) {
                        if (line) {
                            lines.push(line);
                            line = "";
                        }

                        for (
                            let index = 0;
                            index < word.length;
                            index += maxCharacters
                        ) {
                            lines.push(
                                word.slice(index, index + maxCharacters)
                            );
                        }

                        return;
                    }

                    const candidate = line
                        ? `${line} ${word}`
                        : word;

                    if (candidate.length > maxCharacters) {
                        lines.push(line);
                        line = word;
                    } else {
                        line = candidate;
                    }
                });

                if (line) lines.push(line);

                return lines.length ? lines : [""];
            }

            function drawTableHeader() {
                const headerHeight = 27;
                const top = y;
                const bottom = top - headerHeight;

                commands.push(
                    `0.33 0.13 0.17 rg ` +
                    `${margin} ${bottom} ${usableWidth} ` +
                    `${headerHeight} re f`
                );

                headers.forEach((header, index) => {
                    const x = margin + index * columnWidth;

                    addCenteredText(
                        header,
                        x + columnWidth / 2,
                        bottom + 10,
                        7,
                        true,
                        "1 g"
                    );

                    commands.push(
                        `1 1 1 RG 0.5 w ` +
                        `${x} ${bottom} ${columnWidth} ` +
                        `${headerHeight} re S`
                    );
                });

                y = bottom;
            }

            function finishPage() {
                commands.push(
                    "0.75 G 0.5 w " +
                    `${margin} 30 m ` +
                    `${pageWidth - margin} 30 l S`
                );

                addText(
                    "GSEA | GSU EMBAKASI ACADEMY",
                    margin,
                    18,
                    7
                );

                addText(
                    `Page ${pageNumber}`,
                    pageWidth - margin - 45,
                    18,
                    7
                );

                pages.push(commands.join("\n"));
            }

            function startPage() {
                pageNumber++;
                commands = [];
                y = pageHeight - margin;

                const logoWidth = 64;
                const logoHeight = 64;
                const logoX = margin;
                const logoY = y - logoHeight;

                commands.push(
                    `q ${logoWidth} 0 0 ${logoHeight} ` +
                    `${logoX} ${logoY} cm /Im1 Do Q`
                );

                const centerX = pageWidth / 2;

                addCenteredText(
                    "GSU EMBAKASI ACADEMY",
                    centerX,
                    y - 17,
                    16,
                    true,
                    "0.33 0.13 0.17 rg"
                );

                addCenteredText(
                    "P.O BOX 19098 NAIROBI",
                    centerX,
                    y - 33,
                    9
                );

                addCenteredText(
                    "ACCOUNT RECORDS REGISTER",
                    centerX,
                    y - 51,
                    11,
                    true
                );

                addText(
                    `Generated: ${generatedAt}`,
                    margin,
                    y - 78,
                    8
                );

                addText(
                    `Total records: ${records.length}`,
                    pageWidth - margin - 100,
                    y - 78,
                    8
                );

                y -= 94;

                commands.push(
                    "0.33 0.13 0.17 RG 2 w " +
                    `${margin} ${y} m ` +
                    `${pageWidth - margin} ${y} l S`
                );

                y -= 20;

                drawTableHeader();
            }
            function startContinuationPage() {
                finishPage();
                startPage();
            }

            startPage();

            rows.forEach(record => {
                const cellLines = headers.map(header =>
                    wrapText(
                        record[header],
                        columnWidth - padding * 2
                    )
                );

                const maximumLines = Math.max(
                    ...cellLines.map(lines => lines.length)
                );

                const rowHeight = Math.max(
                    25,
                    maximumLines * lineHeight + padding * 2
                );

                if (y - rowHeight < bottomLimit) {
                    startContinuationPage();
                }

                const rowTop = y;
                const rowBottom = rowTop - rowHeight;

                if (pages.length % 2 === 0) {
                    commands.push(
                        `0.96 g ${margin} ${rowBottom} ` +
                        `${usableWidth} ${rowHeight} re f`
                    );
                }

                headers.forEach((header, index) => {
                    const x = margin + index * columnWidth;

                    commands.push(
                        `0.72 G 0.45 w ` +
                        `${x} ${rowBottom} ${columnWidth} ` +
                        `${rowHeight} re S`
                    );

                    cellLines[index].forEach((line, lineIndex) => {
                        addText(
                            line,
                            x + padding,
                            rowTop - padding - fontSize -
                                lineIndex * lineHeight,
                            fontSize
                        );
                    });
                });

                y = rowBottom;
            });

            finishPage();

            // Construct the PDF objects and cross-reference table.
            const objects = [];

            objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";

            objects[3] =
                "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

            objects[4] =
                "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

            const pageReferences = [];
            const imageObject = 5 + pages.length * 2;

            objects[imageObject] =
                `<< /Type /XObject /Subtype /Image ` +
                `/Width ${logoAsset.width} ` +
                `/Height ${logoAsset.height} ` +
                `/ColorSpace /DeviceRGB /BitsPerComponent 8 ` +
                `/Filter /DCTDecode /Length ${logoAsset.bytes.length} >>\n` +
                `stream\n` +
                Array.from(
                    logoAsset.bytes,
                    byte => String.fromCharCode(byte)
                ).join("") +
                `\nendstream`;

            pages.forEach((page, index) => {
                const pageObject = 5 + index * 2;
                const streamObject = pageObject + 1;

                pageReferences.push(`${pageObject} 0 R`);

                objects[pageObject] =
                    `<< /Type /Page /Parent 2 0 R ` +
                    `/MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
                    `/Resources << ` +
                    `/Font << /F1 3 0 R /F2 4 0 R >> ` +
                    `/XObject << /Im1 ${imageObject} 0 R >> ` +
                    `>> ` +
                    `/Contents ${streamObject} 0 R >>`;

                objects[streamObject] =
                    `<< /Length ${page.length} >>\n` +
                    `stream\n${page}\nendstream`;
            });

            objects[2] =
                `<< /Type /Pages /Kids [${pageReferences.join(" ")}] ` +
                `/Count ${pageReferences.length} >>`;

            let pdf = "%PDF-1.4\n";
            const offsets = [0];

            for (let index = 1; index < objects.length; index++) {
                offsets[index] = pdf.length;

                pdf +=
                    `${index} 0 obj\n` +
                    `${objects[index]}\n` +
                    "endobj\n";
            }

            const xrefOffset = pdf.length;

            pdf += `xref\n0 ${objects.length}\n`;
            pdf += "0000000000 65535 f \n";

            for (let index = 1; index < objects.length; index++) {
                pdf +=
                    String(offsets[index]).padStart(10, "0") +
                    " 00000 n \n";
            }

            pdf +=
                `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\n` +
                `startxref\n${xrefOffset}\n%%EOF`;

            const pdfBytes = new Uint8Array(pdf.length);

            for (let index = 0; index < pdf.length; index++) {
                pdfBytes[index] = pdf.charCodeAt(index) & 0xff;
            }

            return new Blob(
                [pdfBytes],
                { type: "application/pdf" }
            );
        }

        // -------------------------------------------------
        // FILE FORMAT GENERATION
        // -------------------------------------------------

        if (settings.format === "pdf") {
            try {
                const logo = new Image();

                logo.src = new URL(
                    "logo.png",
                    window.location.href
                ).href;

                await new Promise((resolve, reject) => {
                    logo.onload = resolve;
                    logo.onerror = () => reject(
                        new Error("The school logo could not be loaded.")
                    );
                });

                const canvas = document.createElement("canvas");
                canvas.width = logo.naturalWidth;
                canvas.height = logo.naturalHeight;

                const context = canvas.getContext("2d");

                if (!context) {
                    throw new Error(
                        "Unable to prepare the school logo for PDF."
                    );
                }

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(logo, 0, 0);

                const base64 = canvas
                    .toDataURL("image/jpeg", 0.92)
                    .split(",")[1];

                const binary = atob(base64);
                const logoBytes = new Uint8Array(binary.length);

                for (let index = 0; index < binary.length; index++) {
                    logoBytes[index] = binary.charCodeAt(index);
                }

                blob = createAccountRecordsPDF({
                    bytes: logoBytes,
                    width: canvas.width,
                    height: canvas.height
                });

                mimeType = "application/pdf";
                extension = "pdf";

            } catch (error) {
                showNotice(
                    error.message || "Unable to generate the PDF.",
                    "error"
                );

                if (previewWindow && !previewWindow.closed) {
                    previewWindow.close();
                }

                return;
            }
        }

        else if (
            settings.format === "csv" ||
            settings.format === "tsv"
        ) {
            const separator =
                settings.format === "csv" ? "," : "\t";

            content = [
                headers.map(value =>
                    `"${String(value).replace(/"/g, '""')}"`
                ).join(separator),

                ...rows.map(record =>
                    headers.map(header =>
                        `"${String(record[header] ?? "")
                            .replace(/"/g, '""')}"`
                    ).join(separator)
                )
            ].join("\r\n");

            mimeType = settings.format === "csv"
                ? "text/csv;charset=utf-8"
                : "text/tab-separated-values;charset=utf-8";
        }

        else if (settings.format === "spreadsheetml") {
            const xmlRows = rows.map(record => `
                <Row>
                    ${headers.map(header => `
                        <Cell>
                            <Data ss:Type="String">${escape(record[header])}</Data>
                        </Cell>
                    `).join("")}
                </Row>
            `).join("");

            content = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook
    xmlns="urn:schemas-microsoft-com:office:spreadsheet"
    xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
    <Worksheet ss:Name="Account Records">
        <Table>
            <Row>
                ${headers.map(header => `
                    <Cell>
                        <Data ss:Type="String">${escape(header)}</Data>
                    </Cell>
                `).join("")}
            </Row>
            ${xmlRows}
        </Table>
    </Worksheet>
</Workbook>`;

            mimeType = "application/vnd.ms-excel;charset=utf-8";
            extension = "xml";
        }

        else if (settings.format === "json") {
            content = JSON.stringify(rows, null, 4);
            mimeType = "application/json;charset=utf-8";
        }

        else if (settings.format === "xml") {
            content = `<?xml version="1.0" encoding="UTF-8"?>
<accountRecords generated="${escape(generatedAt)}">
${rows.map(record => `
    <record>
        ${headers.map((header, index) => `
            <field${index + 1} name="${escape(header)}">${escape(record[header])}</field${index + 1}>
        `).join("")}
    </record>
`).join("")}
</accountRecords>`;

            mimeType = "application/xml;charset=utf-8";
        }

        else if (settings.format === "rtf") {
            const rtfEscape = value =>
                String(value ?? "")
                    .replace(/\\/g, "\\\\")
                    .replace(/[{}]/g, "\\$&")
                    .replace(/\r?\n/g, "\\line ");

            content = [
                "{\\rtf1\\ansi\\deff0",
                "{\\fonttbl{\\f0 Arial;}}",
                "\\f0\\fs20",
                "\\b GSU EMBAKASI ACADEMY\\b0\\par",
                "\\b ACCOUNT RECORDS REGISTER\\b0\\par",
                `Generated: ${rtfEscape(generatedAt)}\\par`,
                `Total records: ${records.length}\\par\\par`,
                ...rows.flatMap((record, index) => [
                    `\\b RECORD ${index + 1}\\b0\\par`,
                    ...headers.map(header =>
                        `${rtfEscape(header)}: ${rtfEscape(record[header])}\\par`
                    ),
                    "\\par"
                ]),
                "}"
            ].join("\n");

            mimeType = "application/rtf;charset=utf-8";
        }

        else if (settings.format === "html") {
            const documentHTML = buildAccountRecordsDocumentHTML(
                records,
                settings,
                generatedAt,
                data
            );

            content = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GSEA Account Records</title>
<style>
    body {
        margin: 0;
        padding: 24px;
        background: #f1f3f5;
        color: #292929;
        font-family: Arial, sans-serif;
    }
    @media print {
        body {
            padding: 0;
            background: #fff;
        }
        @page {
            size: ${settings.size} ${settings.orientation};
            margin: 0;
        }
        thead { display: table-header-group; }
        tr { break-inside: avoid; }
    }
</style>
</head>
<body>
<div style="text-align:center;">
${documentHTML}
</div>
</body>
</html>`;

            mimeType = "text/html;charset=utf-8";
        }

        else if (settings.format === "txt") {
            content = [
                "GSU EMBAKASI ACADEMY",
                "ACCOUNT RECORDS REGISTER",
                `Generated: ${generatedAt}`,
                `Total records: ${records.length}`,
                "",
                ...rows.flatMap((record, index) => [
                    `RECORD ${index + 1}`,
                    ...headers.map(header =>
                        `${header}: ${record[header]}`
                    ),
                    ""
                ])
            ].join("\r\n");

            mimeType = "text/plain;charset=utf-8";
            extension = "txt";
        }

        else {
            if (previewWindow && !previewWindow.closed) {
                previewWindow.close();
            }

            showNotice(
                "The selected export format is not supported.",
                "error"
            );
            return;
        }

        if (!blob) {
            const textBom = ["csv", "tsv", "txt"].includes(settings.format)
                ? "\uFEFF"
                : "";

            blob = new Blob(
                [textBom, content],
                { type: mimeType }
            );
        }

        const finalFilename = `${filename}.${extension}`;

        // -------------------------------------------------
        // PREVIEW — OPEN THE ACTUAL GENERATED FILE.
        // This branch never triggers a download.
        // -------------------------------------------------

        if (isPreview) {
            try {
                previewUrl = URL.createObjectURL(blob);

                if (!previewWindow || previewWindow.closed) {
                    throw new Error("The preview window is unavailable.");
                }

                previewWindow.document.title =
                    `GSEA Preview - ${finalFilename}`;

                previewWindow.location.replace(previewUrl);

                // Do not revoke the Blob URL while the native viewer
                // may still be displaying the document.
                return;

            } catch (error) {
                if (previewWindow && !previewWindow.closed) {
                    previewWindow.close();
                }

                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                }

                showNotice(
                    "The document preview could not be opened. No file was downloaded.",
                    "error"
                );
                return;
            }
        }

        // -------------------------------------------------
        // DOWNLOAD — SAVE THE FILE ONLY.
        // -------------------------------------------------

        try {
            if (typeof window.showSaveFilePicker === "function") {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: finalFilename,
                    types: [{
                        description: `${extension.toUpperCase()} file`,
                        accept: {
                            [mimeType.split(";")[0]]: [`.${extension}`]
                        }
                    }]
                });

                const writable = await fileHandle.createWritable();

                await writable.write(blob);
                await writable.close();

                showNotice(
                    `${finalFilename} has been saved successfully.`,
                    "success"
                );

                return;
            }
        } catch (error) {
            if (error.name === "AbortError") return;

            console.error("File save picker:", error);
        }

        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = downloadUrl;
        link.download = finalFilename;
        link.style.display = "none";

        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
            link.remove();
        }, 1000);

        setTimeout(() => {
            URL.revokeObjectURL(downloadUrl);
        }, 60000);

        showNotice(
            `${finalFilename} has been sent to your device's download manager. Check your Downloads folder.`,
            "success",
            { duration: 6000 }
        );
    }
    
    root.querySelector("#aegisAccountsDownload")
        .addEventListener("click", downloadAccountRecords);

    root.querySelector("#aegisAccountsPrint")
        .addEventListener("click", printAccountRecords);

    // ACCOUNT RECORD EXPORT FORMAT CONTROLS

    const exportTools = root.querySelector(".aegis-directory-tools");

    if (exportTools && !root.querySelector("#aegisExportFormatPanel")) {
        exportTools.insertAdjacentHTML("beforebegin", `
            <div id="aegisExportFormatPanel"
                style="display:none;">

                <label>
                    DOCUMENT TYPE
                    <select id="aegisExportType">
                        <option value="paper">Paper / PDF</option>
                        <option value="spreadsheet">Spreadsheet</option>
                        <option value="document">Document</option>
                        <option value="webdata">Web / Data</option>
                    </select>
                </label>

                <label>
                    PAGE SIZE
                    <select id="aegisExportSize">
                        <option value="A3">A3</option>
                        <option value="A4" selected>A4</option>
                        <option value="A5">A5</option>
                        <option value="A6">A6</option>
                        <option value="Letter">Letter</option>
                        <option value="Legal">Legal</option>
                        <option value="Executive">Executive</option>
                    </select>
                </label>

                <label>
                    ORIENTATION
                    <select id="aegisExportOrientation">
                        <option value="portrait">Portrait</option>
                        <option value="landscape" selected>Landscape</option>
                    </select>
                </label>

                <label>
                    PDF SCALING
                    <select id="aegisExportScale">
                        <option value="fit-page" selected>Fit to Page</option>
                        <option value="fit-width">Fit to Width</option>
                        <option value="100">Actual Size (100%)</option>
                        <option value="90">90%</option>
                        <option value="80">80%</option>
                        <option value="70">70%</option>
                        <option value="60">60%</option>
                    </select>
                </label>

                <label>
                    FILE FORMAT
                    <select id="aegisExportFileFormat"></select>
                </label>
            </div>
        `);

        const typeSelect = root.querySelector("#aegisExportType");
        const formatSelect = root.querySelector("#aegisExportFileFormat");
        const sizeSelect = root.querySelector("#aegisExportSize");
        const orientationSelect = root.querySelector("#aegisExportOrientation");

        const formatOptions = {
            paper: [
                ["pdf", "PDF Document (.pdf)"]
            ],
            spreadsheet: [
                ["csv", "CSV Spreadsheet (.csv)"],
                ["tsv", "Tab-separated Spreadsheet (.tsv)"],
                ["spreadsheetml", "Excel XML Spreadsheet (.xml)"]
            ],
            document: [
                ["rtf", "Rich Text Format (.rtf)"],
                ["html", "HTML Document (.html)"],
                ["txt", "Plain Text (.txt)"]
            ],
            webdata: [
                ["json", "JSON Data (.json)"],
                ["xml", "XML Data (.xml)"],
                ["html", "HTML Document (.html)"],
                ["txt", "Plain Text (.txt)"]
            ]
        };

        function updateExportFormats() {
            const selectedType = typeSelect.value;
            const options = formatOptions[selectedType] || formatOptions.paper;

            const previousFormat = formatSelect.value;

            formatSelect.innerHTML = options.map(option =>
                `<option value="${option[0]}">${option[1]}</option>`
            ).join("");

            if (options.some(option => option[0] === previousFormat)) {
                formatSelect.value = previousFormat;
            }

            const isPaper = selectedType === "paper";
            const isPdf = isPaper && formatSelect.value === "pdf";

            sizeSelect.disabled = !isPaper;
            orientationSelect.disabled = !isPaper;

            const scaleSelect = root.querySelector("#aegisExportScale");

            if (scaleSelect) {
                scaleSelect.disabled = !isPdf;
                scaleSelect.style.opacity = isPdf ? "1" : "0.55";
            }
        }

        typeSelect.addEventListener("change", updateExportFormats);
        updateExportFormats();

        function buildAccountRecordsDocumentHTML(records, settings, generatedAt, data) {
            const { headers, tableRows, escape } = data;
            const logoUrl = new URL("logo.png", window.location.href).href;

            const pageDimensions = {
                A3: [1123, 1587],
                A4: [794, 1123],
                A5: [559, 794],
                A6: [397, 559],
                Letter: [816, 1056],
                Legal: [816, 1344],
                Executive: [696, 1008]
            };

            let [pageWidth, pageHeight] =
                pageDimensions[settings.size] || pageDimensions.A4;

            if (settings.orientation === "landscape") {
                [pageWidth, pageHeight] = [pageHeight, pageWidth];
            }

            return `
                <div style="
                    display:inline-block;
                    width:100%;
                    max-width:${pageWidth}px;
                    min-height:${pageHeight}px;
                    box-sizing:border-box;
                    padding:30px;
                    background:#fff;
                    color:#292929;
                    text-align:center;
                    box-shadow:0 3px 16px rgba(0,0,0,.16);
                ">
                    <div style="
                        display:flex;
                        align-items:center;
                        gap:14px;
                        width:100%;
                        min-width:0;
                        box-sizing:border-box;
                        padding-bottom:15px;
                        border-bottom:3px solid #54212b;
                    ">
                        <img
                            src="${logoUrl}"
                            alt="GSU Embakasi Academy Logo"
                            style="
                                display:block;
                                flex:0 0 64px;
                                width:64px;
                                height:64px;
                                object-fit:contain;
                            "
                        >

                        <div style="
                            flex:1;
                            min-width:0;
                            text-align:center;
                        ">
                            <h2 style="
                                margin:0;
                                color:#54212b;
                                font-size:20px;
                                text-align:center;
                            ">GSU EMBAKASI ACADEMY</h2>

                            <div style="
                                margin-top:4px;
                                color:#54212b;
                                font-size:12px;
                                font-weight:700;
                                text-align:center;
                            ">P.O BOX 19098 NAIROBI</div>

                            <h3 style="
                                margin:7px 0 0;
                                color:#333;
                                font-size:15px;
                                text-align:center;
                            ">ACCOUNT RECORDS REGISTER</h3>

                            <div style="
                                display:flex;
                                justify-content:space-between;
                                align-items:center;
                                flex-wrap:wrap;
                                gap:8px;
                                margin-top:9px;
                                color:#666;
                                font-size:11px;
                                text-align:left;
                            ">
                                <span>Generated: ${escape(generatedAt)}</span>
                                <span>Total records: ${records.length}</span>
                            </div>
                        </div>
                    </div>

                    <div style="
                        width:100%;
                        overflow-x:auto;
                        margin-top:20px;
                    ">
                        <table style="
                            width:100%;
                            min-width:650px;
                            border-collapse:collapse;
                            table-layout:auto;
                            font-size:11px;
                            text-align:left;
                        ">
                            <thead>
                                <tr>
                                    ${headers.map(header => `
                                        <th style="
                                            padding:10px 7px;
                                            border:1px solid #54212b;
                                            background:#54212b;
                                            color:#fff;
                                            text-align:center;
                                            vertical-align:middle;
                                        ">${escape(header)}</th>
                                    `).join("")}
                                </tr>
                            </thead>

                            <tbody>
                                ${tableRows}
                            </tbody>
                        </table>
                    </div>

                    <div style="
                        margin-top:25px;
                        padding-top:10px;
                        border-top:1px solid #ccc;
                        color:#777;
                        font-size:10px;
                        text-align:center;
                    ">
                        GSEA | GSU EMBAKASI ACADEMY
                    </div>
                </div>
            `;
        }

        function openExportDialog(action) {
    const existingDialog = root.querySelector("#aegisExportDialog");
    if (existingDialog) existingDialog.remove();

    const overlay = document.createElement("div");
    overlay.id = "aegisExportDialog";
    overlay.className = "aegis-export-dialog-overlay";

    const isPrint = action === "print";

    overlay.innerHTML = `
        <div class="aegis-export-dialog">
            <div class="aegis-export-dialog-header">
                <h3 class="aegis-export-dialog-title">
                    ${isPrint ? "Print Account Records" : "Download Account Records"}
                </h3>
                <button type="button"
                    data-export-close
                    class="aegis-export-dialog-close"
                    aria-label="Close">&times;</button>
            </div>

            <p class="aegis-export-dialog-description">
                ${isPrint
                    ? "Select your preferred paper size and page orientation."
                    : "Choose the export category and file format for your account records."}
            </p>

            <div data-export-fields
                class="aegis-export-dialog-fields"></div>

            <div class="aegis-export-dialog-actions">
                <button type="button"
                    data-export-cancel
                    class="aegis-export-cancel">Cancel</button>

                <button type="button"
                    data-export-preview
                    class="aegis-export-preview">
                    <svg viewBox="0 0 24 24"
                        width="17"
                        height="17"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                    Preview
                </button>

                <button type="button"
                    data-export-confirm
                    class="aegis-export-confirm">
                    ${isPrint ? "Continue to Print" : "Download"}
                </button>
            </div>
        </div>
    `;

    const fields = overlay.querySelector("[data-export-fields]");

    const controls = [
        ["aegisExportType", "Document type"],
        ["aegisExportSize", "Page size"],
        ["aegisExportOrientation", "Orientation"],
        ["aegisExportScale", "PDF scaling"],
        ["aegisExportFileFormat", "File format"]
    ];

    controls.forEach(([id, label]) => {
        if (isPrint && (
            id === "aegisExportType" ||
            id === "aegisExportFileFormat"
        )) return;

        const original = root.querySelector("#" + id);
        if (!original) return;

        const wrapper = document.createElement("label");
        wrapper.className = "aegis-export-field";
        wrapper.textContent = label;

        const select = original.cloneNode(true);
        select.removeAttribute("id");
        select.dataset.originalId = id;
        select.value = original.value;

        wrapper.appendChild(select);
        fields.appendChild(wrapper);
    });

    const modalType = fields.querySelector(
        '[data-original-id="aegisExportType"]'
    );
    const modalFormat = fields.querySelector(
        '[data-original-id="aegisExportFileFormat"]'
    );
    const modalSize = fields.querySelector(
        '[data-original-id="aegisExportSize"]'
    );
    const modalOrientation = fields.querySelector(
        '[data-original-id="aegisExportOrientation"]'
    );
    const modalScale = fields.querySelector(
        '[data-original-id="aegisExportScale"]'
    );

    function refreshModalFormats() {
        const selectedType = modalType
            ? modalType.value
            : (isPrint ? "paper" : typeSelect.value);

        let selectedFormat = modalFormat
            ? modalFormat.value
            : (isPrint ? "pdf" : formatSelect.value);

        if (modalType && modalFormat) {
            const previousFormat = modalFormat.value;
            const availableFormats =
                formatOptions[selectedType] || formatOptions.paper;

            modalFormat.innerHTML = availableFormats
                .map(option =>
                    '<option value="' + option[0] + '">' +
                    option[1] + '</option>'
                ).join("");

            if (availableFormats.some(option =>
                option[0] === previousFormat
            )) {
                modalFormat.value = previousFormat;
            }

            selectedFormat = modalFormat.value;
        }

        const isPaper = selectedType === "paper";
        const isPdf = isPaper && selectedFormat === "pdf";

        if (modalSize) modalSize.disabled = !isPaper;
        if (modalOrientation) modalOrientation.disabled = !isPaper;
        if (modalScale) modalScale.disabled = !isPdf;
    }

    if (modalType) {
        modalType.addEventListener("change", refreshModalFormats);
    }

    if (modalFormat) {
        modalFormat.addEventListener("change", refreshModalFormats);
    }

    refreshModalFormats();

    function synchronizeExportControls() {
        controls.forEach(([id]) => {
            const modalControl = fields.querySelector(
                '[data-original-id="' + id + '"]'
            );
            if (!modalControl) return;

            const original = root.querySelector("#" + id);
            if (!original) return;

            original.value = modalControl.value;
            original.dispatchEvent(
                new Event("change", { bubbles: true })
            );
        });
    }

    function closeDialog() {
        overlay.remove();
    }

    function previewAccountRecords() {
        const records = getFilteredAccountRecords();

        if (!records.length) {
            showNotice(
                "There are no account records to preview.",
                "warning"
            );
            return;
        }

        let settings;

        try {
            settings = getSelectedExportSettings();
        } catch (error) {
            showNotice(error.message, "error");
            return;
        }

        const existingPreview =
            document.querySelector("#gseaAccountRecordsPreview");

        if (existingPreview) existingPreview.remove();

        const data = buildAccountExportTable(records);
        const generatedAt = new Date().toLocaleString();

        const preview = document.createElement("div");
        preview.id = "gseaAccountRecordsPreview";

        const documentHTML = buildAccountRecordsDocumentHTML(
            records,
            settings,
            generatedAt,
            data
        );

        preview.innerHTML = `
            <div class="gsea-account-preview-toolbar">
                <div class="gsea-account-preview-heading">
                    <strong>${isPrint ? "PRINT PREVIEW" : "DOWNLOAD PREVIEW"}</strong>
                    <span>GSEA Account Records · ${settings.format.toUpperCase()}</span>
                </div>

                <button type="button"
                    data-close-account-preview
                    class="gsea-account-preview-close">
                    CLOSE
                </button>
            </div>

            <div class="gsea-account-preview-content">
                ${documentHTML}
            </div>
        `;

        function closeAccountPreview() {
            preview.remove();
            document.removeEventListener(
                "keydown",
                handlePreviewEscape
            );
        }

        function handlePreviewEscape(event) {
            if (event.key === "Escape") closeAccountPreview();
        }

        preview.querySelector("[data-close-account-preview]")
            .addEventListener("click", closeAccountPreview);

        preview.addEventListener("click", event => {
            if (event.target === preview) closeAccountPreview();
        });

        document.addEventListener(
            "keydown",
            handlePreviewEscape
        );

        document.body.appendChild(preview);
    }

    overlay.querySelectorAll(
        "[data-export-close], [data-export-cancel]"
    ).forEach(button => {
        button.addEventListener("click", closeDialog);
    });

    overlay.addEventListener("click", event => {
        if (event.target === overlay) closeDialog();
    });

    overlay.querySelector("[data-export-preview]")
        .addEventListener("click", () => {
            synchronizeExportControls();

            if (isPrint) {
                typeSelect.value = "paper";
                updateExportFormats();
            }

            previewAccountRecords();
        });

    overlay.querySelector("[data-export-confirm]")
        .addEventListener("click", () => {
            synchronizeExportControls();
            closeDialog();

            if (isPrint) {
                typeSelect.value = "paper";
                updateExportFormats();
                printAccountRecords();
            } else {
                downloadAccountRecords();
            }
        });

    root.appendChild(overlay);
}

        function openExportDialog(action) {
            const existingDialog = root.querySelector("#aegisExportDialog");
            if (existingDialog) existingDialog.remove();

            const overlay = document.createElement("div");
            overlay.id = "aegisExportDialog";
            overlay.className = "aegis-export-dialog-overlay";

            const isPrint = action === "print";

            overlay.innerHTML = `
                <div style="
                    width:100%;
                    max-width:480px;
                    max-height:90vh;
                    overflow-y:auto;
                    padding:22px;
                    background:#fff;
                    border-radius:14px;
                    box-shadow:0 18px 55px rgba(0,0,0,.3);
                    font-family:Arial,sans-serif;
                ">
                    <div style="
                        display:flex;
                        align-items:center;
                        justify-content:space-between;
                        gap:12px;
                        margin-bottom:8px;
                    ">
                        <h3 style="
                            margin:0;
                            color:#54212b;
                            font-size:19px;
                        ">
                            ${isPrint ? "Print Account Records" : "Download Account Records"}
                        </h3>

                        <button type="button"
                            data-export-close
                            aria-label="Close"
                            style="
                                border:0;
                                background:transparent;
                                color:#54212b;
                                font-size:25px;
                                cursor:pointer;
                            ">&times;</button>
                    </div>

                    <p style="
                        margin:0 0 18px;
                        color:#666;
                        font-size:13px;
                        line-height:1.5;
                    ">
                        ${isPrint
                            ? "Select your preferred paper size and page orientation."
                            : "Choose the export category and file format for your account records."}
                    </p>

                    <div data-export-fields style="
                        display:grid;
                        grid-template-columns:1fr;
                        gap:13px;
                    "></div>

                    <div style="
                        display:flex;
                        justify-content:flex-end;
                        align-items:center;
                        flex-wrap:wrap;
                        gap:10px;
                        margin-top:22px;
                    ">
                        <button type="button"
                            data-export-cancel
                            style="
                                padding:11px 17px;
                                border:1px solid #c8cbd0;
                                border-radius:7px;
                                background:#f3f4f6;
                                color:#444;
                                font-weight:700;
                                cursor:pointer;
                            ">Cancel</button>

                        <button type="button"
                            data-export-preview
                            style="
                                display:flex;
                                align-items:center;
                                gap:7px;
                                padding:11px 16px;
                                border:1px solid #54212b;
                                border-radius:7px;
                                background:#fff;
                                color:#54212b;
                                font-weight:700;
                                cursor:pointer;
                            ">
                            <svg viewBox="0 0 24 24"
                                width="17"
                                height="17"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.8"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true">
                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>
                            Preview
                        </button>

                        <button type="button"
                            data-export-confirm
                            style="
                                padding:11px 18px;
                                border:0;
                                border-radius:7px;
                                background:#54212b;
                                color:#fff;
                                font-weight:700;
                                cursor:pointer;
                            ">
                            ${isPrint ? "Continue to Print" : "Download"}
                        </button>
                    </div>
                </div>
            `;

            const fields = overlay.querySelector("[data-export-fields]");

            const controls = [
                ["aegisExportType", "Document type"],
                ["aegisExportSize", "Page size"],
                ["aegisExportOrientation", "Orientation"],
                ["aegisExportScale", "PDF scaling"],
                ["aegisExportFileFormat", "File format"]
            ];

            controls.forEach(([id, label]) => {
                if (isPrint && (
                    id === "aegisExportType" ||
                    id === "aegisExportFileFormat"
                )) {
                    return;
                }

                const original = root.querySelector(`#${id}`);
                const wrapper = document.createElement("label");

                wrapper.style.cssText = `
                    display:block;
                    color:#54212b;
                    font-size:12px;
                    font-weight:700;
                `;

                wrapper.textContent = label;

                const select = original.cloneNode(true);
                select.removeAttribute("id");
                select.style.cssText = `
                    display:block;
                    width:100%;
                    margin-top:6px;
                    padding:11px;
                    border:1px solid #c8cbd0;
                    border-radius:7px;
                    background:#fff;
                    color:#292929;
                    font-size:14px;
                `;

                select.dataset.originalId = id;
                select.value = original.value;

                wrapper.appendChild(select);
                fields.appendChild(wrapper);
            });

            const modalType = fields.querySelector(
                '[data-original-id="aegisExportType"]'
            );

            const modalFormat = fields.querySelector(
                '[data-original-id="aegisExportFileFormat"]'
            );

            const modalSize = fields.querySelector(
                '[data-original-id="aegisExportSize"]'
            );

            const modalOrientation = fields.querySelector(
                '[data-original-id="aegisExportOrientation"]'
            );

            const modalScale = fields.querySelector(
                '[data-original-id="aegisExportScale"]'
            );

            function refreshModalFormats() {
                const selectedType = modalType
                    ? modalType.value
                    : (isPrint ? "paper" : typeSelect.value);

                let selectedFormat = modalFormat
                    ? modalFormat.value
                    : (isPrint ? "pdf" : formatSelect.value);

                if (modalType && modalFormat) {
                    const previousFormat = modalFormat.value;

                    const availableFormats =
                        formatOptions[selectedType] || formatOptions.paper;

                    modalFormat.innerHTML = availableFormats
                        .map(option =>
                            `<option value="${option[0]}">${option[1]}</option>`
                        ).join("");

                    if (availableFormats.some(option =>
                        option[0] === previousFormat
                    )) {
                        modalFormat.value = previousFormat;
                    }

                    // Read the actual selected option after rebuilding.
                    selectedFormat = modalFormat.value;
                }

                const isPaper = selectedType === "paper";
                const isPdf = isPaper && selectedFormat === "pdf";

                if (modalSize) {
                    modalSize.disabled = !isPaper;
                    modalSize.style.opacity = isPaper ? "1" : ".55";
                }

                if (modalOrientation) {
                    modalOrientation.disabled = !isPaper;
                    modalOrientation.style.opacity = isPaper ? "1" : ".55";
                }

                if (modalScale) {
                    modalScale.disabled = !isPdf;
                    modalScale.style.opacity = isPdf ? "1" : ".55";
                }
            }
            if (modalType) {
                modalType.addEventListener("change", refreshModalFormats);
            }

            if (modalFormat) {
                modalFormat.addEventListener("change", refreshModalFormats);
            }

            refreshModalFormats();

            function closeDialog() {
                overlay.remove();
            }

            overlay.querySelectorAll(
                "[data-export-close], [data-export-cancel]"
            ).forEach(button => {
                button.addEventListener("click", closeDialog);
            });

            overlay.addEventListener("click", event => {
                if (event.target === overlay) closeDialog();
            });

            overlay.querySelector("[data-export-preview]")
                .addEventListener("click", () => {
                    controls.forEach(([id]) => {
                        const modalControl = fields.querySelector(
                            `[data-original-id="${id}"]`
                        );

                        if (!modalControl) return;

                        const original = root.querySelector(`#${id}`);
                        original.value = modalControl.value;

                        original.dispatchEvent(
                            new Event("change", { bubbles: true })
                        );
                    });

                    if (action === "print") {
                        typeSelect.value = "paper";
                        updateExportFormats();
                        previewAccountRecords("print");
                    } else {
                        downloadAccountRecords("preview");
                    }
                });
            
            overlay.querySelector("[data-export-confirm]")
                .addEventListener("click", () => {
                    controls.forEach(([id]) => {
                        const modalControl = fields.querySelector(
                            `[data-original-id="${id}"]`
                        );

                        if (!modalControl) return;

                        const original = root.querySelector(`#${id}`);
                        original.value = modalControl.value;

                        original.dispatchEvent(
                            new Event("change", { bubbles: true })
                        );
                    });

                    closeDialog();

                    if (action === "print") {
                        typeSelect.value = "paper";
                        updateExportFormats();
                        printAccountRecords();
                    } else {
                        downloadAccountRecords();
                    }
                });

            root.appendChild(overlay);
        }

        root.querySelector("#aegisAccountsDownload")
            .addEventListener("click", event => {
                event.preventDefault();
                event.stopImmediatePropagation();
                openExportDialog("download");
            }, true);

        root.querySelector("#aegisAccountsPrint")
            .addEventListener("click", event => {
                event.preventDefault();
                event.stopImmediatePropagation();
                openExportDialog("print");
            }, true);
    }

    function getSelectedExportSettings() {
        const typeSelect = root.querySelector("#aegisExportType");
        const formatSelect = root.querySelector("#aegisExportFileFormat");
        const sizeSelect = root.querySelector("#aegisExportSize");
        const orientationSelect = root.querySelector("#aegisExportOrientation");
        const scaleSelect = root.querySelector("#aegisExportScale");

        if (
            !typeSelect ||
            !formatSelect ||
            !sizeSelect ||
            !orientationSelect
        ) {
            throw new Error(
                "Account Records export settings are incomplete."
            );
        }

        return {
            type: typeSelect.value,
            format: formatSelect.value,
            size: sizeSelect.value,
            orientation: orientationSelect.value,
            scale: scaleSelect?.value || "fit-page"
        };
    }

    function buildAccountExportTable(records) {
        const rows = getAccountExportRows(records);
        const headers = Object.keys(rows[0]);

        const escape = value =>
            String(value ?? "").replace(/[&<>"']/g, character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]);

        const tableRows = rows.map(record => `
            <tr>
                ${headers.map(header =>
                    `<td>${escape(record[header])}</td>`
                ).join("")}
            </tr>
        `).join("");

        return { rows, headers, tableRows, escape };
    }

    function printAccountRecords() {
        const records = getFilteredAccountRecords();

        if (!records.length) {
            showNotice(
                "There are no account records to print.",
                "warning"
            );
            return;
        }

        let settings;

        try {
            settings = getSelectedExportSettings();
        } catch (error) {
            showNotice(error.message, "error");
            return;
        }

        const data = buildAccountExportTable(records);
        const { headers, tableRows, escape } = data;

        const generatedAt = new Date().toLocaleString();

        const pageSize = settings.size || "A4";
        const orientation = settings.orientation || "landscape";

        const existingPrintPage =
            document.querySelector("#gseaAccountRecordsPrintPage");

        if (existingPrintPage) {
            existingPrintPage.remove();
        }

        const existingPrintStyle =
            document.querySelector("#gseaAccountRecordsPrintStyle");

        if (existingPrintStyle) {
            existingPrintStyle.remove();
        }

        const printPage = document.createElement("div");

        printPage.id = "gseaAccountRecordsPrintPage";

        printPage.innerHTML = `
            <header class="gsea-print-header">
                <img
                    class="gsea-print-logo"
                    src="${new URL("logo.png", window.location.href).href}"
                    alt="GSU Embakasi Academy Logo"
                >

                <div class="gsea-print-identity">
                    <h1>GSU EMBAKASI ACADEMY</h1>

                    <div class="gsea-print-address">
                        P.O BOX 19098 NAIROBI
                    </div>

                    <h2>ACCOUNT RECORDS REGISTER</h2>
                </div>

                <div class="gsea-print-meta">
                    <span>
                        Generated: ${escape(generatedAt)}
                    </span>

                    <span>
                        Total records: ${records.length}
                    </span>
                </div>
            </header>
            <table>
                <thead>
                    <tr>
                        ${headers.map(header => `
                            <th>${escape(header)}</th>
                        `).join("")}
                    </tr>
                </thead>

                <tbody>
                    ${tableRows}
                </tbody>
            </table>

            <footer class="gsea-print-footer">
                GSEA | GSU EMBAKASI ACADEMY
            </footer>
        `;

        const printStyle = document.createElement("style");

        printStyle.id = "gseaAccountRecordsPrintStyle";

        printStyle.textContent = `
            @media screen {
                #gseaAccountRecordsPrintPage {
                    display: none !important;
                }
            }

            @media print {
                @page {
                    size: ${pageSize} ${orientation};
                    margin: 12mm;
                }

                html,
                body {
                    background: #fff !important;
                    min-height: 100% !important;
                }

                body * {
                    visibility: hidden !important;
                }

                #gseaAccountRecordsPrintPage,
                #gseaAccountRecordsPrintPage * {
                    visibility: visible !important;
                }

                #gseaAccountRecordsPrintPage {
                    display: block !important;
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #fff !important;
                    color: #292929 !important;
                    font-family: Arial, sans-serif !important;
                    z-index: 2147483647 !important;
                }

                #gseaAccountRecordsPrintPage .gsea-print-header {
                    display: grid;
                    grid-template-columns: 64px 1fr;
                    align-items: center;
                    column-gap: 14px;
                    padding-bottom: 15px;
                    margin-bottom: 20px;
                    border-bottom: 3px solid #54212b;
                }

                #gseaAccountRecordsPrintPage .gsea-print-logo {
                    display: block;
                    width: 64px;
                    height: 64px;
                    object-fit: contain;
                }

                #gseaAccountRecordsPrintPage .gsea-print-identity {
                    min-width: 0;
                    text-align: center;
                }

                #gseaAccountRecordsPrintPage h1 {
                    margin: 0;
                    color: #54212b;
                    font-size: 22px;
                }

                #gseaAccountRecordsPrintPage .gsea-print-address {
                    margin-top: 4px;
                    color: #555;
                    font-size: 11px;
                }

                #gseaAccountRecordsPrintPage h2 {
                    margin: 9px 0 0;
                    color: #333;
                    font-size: 16px;
                }

                #gseaAccountRecordsPrintPage .gsea-print-meta {
                    grid-column: 1 / -1;
                    display: flex;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 8px;
                    margin-top: 12px;
                    color: #666;
                    font-size: 11px;
                }

                #gseaAccountRecordsPrintPage table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: auto;
                    font-size: 10px;
                }

                #gseaAccountRecordsPrintPage thead {
                    display: table-header-group;
                }

                #gseaAccountRecordsPrintPage th {
                    padding: 9px 7px;
                    border: 1px solid #54212b;
                    background: #54212b !important;
                    color: #fff !important;
                    text-align: center;
                    vertical-align: middle;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }

                #gseaAccountRecordsPrintPage td {
                    padding: 8px 7px;
                    border: 1px solid #c9c9c9;
                    color: #292929 !important;
                    text-align: left;
                    vertical-align: middle;
                    overflow-wrap: anywhere;
                }

                #gseaAccountRecordsPrintPage tbody tr:nth-child(even) {
                    background: #f1f3f5 !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }

                #gseaAccountRecordsPrintPage tr {
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                #gseaAccountRecordsPrintPage .gsea-print-footer {
                    margin-top: 25px;
                    padding-top: 10px;
                    border-top: 1px solid #ccc;
                    color: #777;
                    font-size: 10px;
                }
            }
        `;

        let cleanedUp = false;

        function cleanupPrintPage() {
            if (cleanedUp) return;

            cleanedUp = true;

            window.removeEventListener(
                "afterprint",
                cleanupPrintPage
            );

            printPage.remove();
            printStyle.remove();
        }

        try {
            document.head.appendChild(printStyle);
            document.body.appendChild(printPage);

            window.addEventListener(
                "afterprint",
                cleanupPrintPage,
                { once: true }
            );

            window.focus();
            window.print();

        } catch (error) {
            cleanupPrintPage();

            showNotice(
                "Unable to open the account records printer interface.",
                "error"
            );

            console.error(
                "Account records printing:",
                error
            );
        }
    }
    root.querySelector("#aegisStatusFilter")
        .addEventListener("change", renderDirectory);

    root.querySelector("#aegisVerificationFilter")
        .addEventListener("change", renderDirectory);

    root.querySelector("#aegisRoleFilters")
        .addEventListener("click", event => {

            const button = event.target.closest("[data-role]");
            if (!button) return;

            selectedRole = button.dataset.role;

            root.querySelectorAll("#aegisRoleFilters button")
                .forEach(item => item.classList.remove("active"));

            button.classList.add("active");

            renderDirectory();
        });

    root.querySelector("#aegisRefresh")
        .addEventListener("click", loadUsers);

    directory.addEventListener("click", async event => {

        if (event.target.id === "aegisRetry") {
            loadUsers();
            return;
        }

        const button = event.target.closest("[data-action]");
        if (!button) return;

        const username = button.dataset.username;
        const action = button.dataset.action;

        if (!username) return;

        if (action === "reset") {

            if (!confirm(
                "Reset the password for " + username + "?"
            )) return;

            button.disabled = true;

            try {
                const result = await apiRequest(
                    "resetManagedUserPassword",
                    { username }
                );

                showNotice(
                    "Password reset successfully. Temporary password: " +
                    result.temporaryPassword,
                    "success"
                );

            } catch (error) {
                showNotice(error.message, "error");

            } finally {
                button.disabled = false;
            }

            return;
        }

        const statusMap = {
            activate: "Active",
            lock: "Locked",
            disable: "Disabled"
        };

        const newStatus = statusMap[action];

        if (!newStatus) return;

        if (!confirm(
            "Change " + username + "'s account status to " +
            newStatus + "?"
        )) return;

        button.disabled = true;

        try {
            await apiRequest(
                "updateManagedUserStatus",
                { username, status: newStatus }
            );

            showNotice(
                "Account status updated successfully.",
                "success"
            );

            await loadUsers();

        } catch (error) {
            showNotice(error.message, "error");
            button.disabled = false;
        }
    });

   root.querySelectorAll("[data-operation]").forEach(button => {
        button.addEventListener("click", () => {

            if (button.dataset.operation === "password") {
                root.querySelector("#aegisSearch").focus();

                showNotice(
                    "Find the account in the directory and select Reset.",
                    "info"
                );
            }

            if (button.dataset.operation === "status") {
                root.querySelector("#aegisStatusFilter").focus();

                showNotice(
                    "Select an account in the directory to manage its status.",
                    "info"
                );
            }
        });
    });


    // ACCOUNT INTEGRITY CENTRE

    let integrityData = null;
    let integrityLoading = false;

    const integrityDetail =
        root.querySelector("#aegisIntegrityDetail");

    const integrityDetailList =
        root.querySelector("#aegisIntegrityDetailList");

    const integritySections = {

        roles: {
            title: "Role Compliance",
            description:
                "Recorded role assignments, role changes, " +
                "invalid roles, duplicate usernames and account anomalies."
        },

        access: {
            title: "System Access",
            description:
                "Recorded login outcomes, access attempts, session activity " +
                "and the current monitoring coverage."
        },

        alerts: {
            title: "Security Alerts",
            description:
                "Security alert records returned by the existing audit service."
        },

        incidents: {
            title: "Event Investigation",
            description:
                "Recent traceable audit events. This view does not create " +
                "or imply a separate incident-management record."
        }
    };


    function integrityArray(value) {
        return Array.isArray(value) ? value : [];
    }


    function integrityCount(value) {

        if (Array.isArray(value)) {
            return value.length;
        }

        return Number.isFinite(Number(value))
            ? Number(value)
            : 0;
    }


    function integrityValue(value) {

        if (value === null || value === undefined || value === "") {
            return "Not recorded";
        }

        if (typeof value === "boolean") {
            return value ? "Enabled" : "Not enabled";
        }

        if (typeof value === "object") {
            return JSON.stringify(value);
        }

        return String(value);
    }


    function integrityTimestamp(value) {

        if (!value) return "Time not recorded";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return integrityValue(value);
        }

        return date.toLocaleString();
    }


    function integrityRecordMarkup(record, label) {

        if (typeof record !== "object" || record === null) {
            return `
                <article class="aegis-integrity-detail-item">
                    <strong>${escapeHTML(label)}</strong>
                    <p>${escapeHTML(integrityValue(record))}</p>
                </article>
            `;
        }

        const fields = Object.entries(record).filter(
            ([key, value]) =>
                value !== undefined &&
                value !== null &&
                value !== ""
        );

        const findField = keys => {
            const entry = fields.find(([key]) =>
                keys.includes(key.toLowerCase())
            );

            return entry ? entry[1] : null;
        };

        const eventType = findField([
            "recordtype", "eventtype", "type", "action"
        ]);

        const actor = findField([
            "administrator", "username", "actor",
            "performedby", "initiatedby"
        ]);

        const affectedAccount = findField([
            "affectedaccount", "targetusername",
            "targetuser", "account", "affecteduser"
        ]);

        const timestamp = findField([
            "timestamp", "createdat", "datetime",
            "eventtime", "time"
        ]);

        const outcome = findField([
            "result", "status", "outcome"
        ]);

        const role = findField(["role"]);

        const isRoleDistribution =
            String(findField(["recordtype"]) || "")
                .toLowerCase() === "current role distribution";

        const heading =
            (isRoleDistribution && role) ||
            eventType ||
            record.username ||
            record.affectedAccount ||
            record.administrator ||
            label;

        const roleDescriptions = {
            "System Admin":
                "Accounts assigned system-wide administration responsibilities.",
            "School Admin":
                "Accounts assigned school-level administration responsibilities.",
            "Staff":
                "Staff accounts registered to support school activities.",
            "Learners":
                "Learner accounts registered in the e-Portfolio system.",
            "Parent/Guardian":
                "Parent and guardian accounts associated with learner profiles."
        };

        const evidenceMessage =
            isRoleDistribution && role
                ? roleDescriptions[role] ||
                  "Recorded account information for this role."
                : "Additional recorded evidence is available below.";

        const metadata = [
            ["Actor", actor],
            ["Affected account", affectedAccount],
            ["Time", timestamp],
            ["Outcome", outcome]
        ].filter(([, value]) => value !== null);

        return `
            <article class="aegis-integrity-detail-item">

                <div class="aegis-evidence-heading">
                    <span>◇</span>
                    <strong>${escapeHTML(heading)}</strong>
                </div>

                <div class="aegis-evidence-meta">
                    ${metadata.length
                        ? metadata.map(([key, value]) => `
                            <div>
                                <span>${escapeHTML(key)}</span>
                                <strong>${escapeHTML(
                                    key === "Time"
                                        ? integrityTimestamp(value)
                                        : integrityValue(value)
                                )}</strong>
                            </div>
                        `).join("")
                        : `<p>${escapeHTML(evidenceMessage)}</p>`
                    }
                </div>

                <details class="aegis-evidence-details">
                    <summary>
                        <span class="aegis-evidence-action">
                            <span class="aegis-evidence-action-icon">⌘</span>
                            <span>EXPLORE DETAILS</span>
                        </span>
                        <span class="aegis-evidence-arrow">↗</span>
                    </summary>

                    <div class="aegis-evidence-fields">
                        ${fields.map(([key, value]) => `
                            <div>
                                <span>${escapeHTML(key)}</span>
                                <strong>${escapeHTML(
                                    /timestamp|createdat|datetime|eventtime|^time$/i.test(key)
                                        ? integrityTimestamp(value)
                                        : integrityValue(value)
                                )}</strong>
                            </div>
                        `).join("")}
                    </div>
                </details>

            </article>
        `;
    }

    function integrityStatus(message, heading = "SYSTEM DATA") {

        root.querySelector("#aegisIntegrityDataHeading")
            .textContent = heading;

        root.querySelector("#aegisIntegrityDataMessage")
            .textContent = message;
    }


    function renderIntegrityRecords(records, emptyMessage) {

        if (!records.length) {
            integrityDetailList.innerHTML = `
                <div class="aegis-integrity-detail-item">
                    <span>◇</span>
                    <strong>No records returned</strong>
                    <small>${escapeHTML(emptyMessage)}</small>
                </div>
            `;
            return;
        }

        integrityDetailList.innerHTML = records
            .map((record, index) =>
                integrityRecordMarkup(record, "Record " + (index + 1))
            )
            .join("");
    }


    function renderIntegrityCoverage(coverage) {

        const entries = Object.entries(coverage || {});

        if (!entries.length) {
            return [{
                label: "Monitoring coverage",
                value: "Coverage information currently unavailable"
            }];
        }

        const consolidatedCoverage = {};

        entries.forEach(([key, value]) => {
            consolidatedCoverage[key] = integrityValue(value);
        });

        return [{
            label: "Monitoring coverage",
            ...consolidatedCoverage
        }];
    }

       
    function renderIntegrityView(view) {

        if (!integrityData) {
            integrityStatus(
                "Integrity records have not been loaded. Refresh and try again.",
                "DATA UNAVAILABLE"
            );
            return;
        }

        const section = integritySections[view];

        if (!section) return;

        const data = integrityData;
        const summary = data.summary || {};
        const roles = data.roleCompliance || {};
        const access = data.systemAccess || {};

        root.querySelector("#aegisIntegrityDetailTitle")
            .textContent = section.title;

        root.querySelector("#aegisIntegrityDetailDescription")
            .textContent = section.description;

        integrityDetailList.innerHTML = "";

        const records = [];

        if (view === "roles") {

            const roleCounts = roles.roleCounts || {};

            const roleTitles = {
                ICT_ADMIN: "System Admin",
                SCHOOL_ADMIN: "School Admin",
                TEACHER: "Staff",
                LEARNER: "Learners",
                PARENT: "Parent/Guardian"
            };

            Object.entries(roleCounts).forEach(([role, count]) => {
                records.push({
                    recordType: "Current role distribution",
                    role: roleTitles[role] || role,
                    accountCount: count
                });
            });

            integrityArray(roles.invalidAccounts).forEach(record => {
                records.push({
                    recordType: "Invalid role account",
                    ...(
                        typeof record === "object" && record !== null
                            ? record
                            : { account: record }
                    )
                });
            });

            integrityArray(roles.duplicateUsernames).forEach(record => {
                records.push({
                    recordType: "Duplicate username",
                    ...(
                        typeof record === "object" && record !== null
                            ? record
                            : { username: record }
                    )
                });
            });

            integrityArray(roles.invalidStatusAccounts).forEach(record => {
                records.push({
                    recordType: "Invalid account status",
                    ...(
                        typeof record === "object" && record !== null
                            ? record
                            : { account: record }
                    )
                });
            });

            integrityArray(roles.roleChangeRecords).forEach(record => {
                records.push({
                    recordType: "Role change",
                    ...record
                });
            });

            integrityStatus(
                "Role compliance overview. " +
                "Recorded role changes: " +
                integrityCount(summary.roleChangeEvents) + "."
            );

            renderIntegrityRecords(
                records,
                "No role compliance records are currently available."
            );
        }


        if (view === "access") {

            const accessRecords =
                integrityArray(access.accessRecords);
            const coverage =
                renderIntegrityCoverage(data.monitoringCoverage);

            integrityStatus(
                "ACCESS SUMMARY  |  Successful logins: " +
                integrityCount(summary.successfulLogins) +
                "  |  Failed logins: " +
                integrityCount(summary.failedLogins) +
                "  |  Access events: " +
                integrityCount(summary.accessEvents) +
                "  |  Logout events: " +
                integrityCount(summary.logoutEvents)
            );

            coverage.forEach(record => {
                records.push({
                    recordType: "MONITORING COVERAGE",
                    ...record
                });
            });

            accessRecords.forEach(record => {
                records.push(record);
            });

            renderIntegrityRecords(
                records,
                "No individual access records are currently available. " +
                "The summary figures are displayed above."
            );
        }

        if (view === "alerts") {

            integrityArray(data.securityAlerts).forEach(record => {
                records.push(record);
            });

            integrityStatus(
                integrityCount(summary.securityAlertEvents) +
                " security alert events recorded."
            );

            renderIntegrityRecords(
                records,
                "No security alert records are currently available."
            );
        }


        if (view === "incidents") {

            const recentEvents =
                integrityArray(data.recentEvents);

            const accessPattern =
                /LOGIN|ACCESS|SESSION|LOGOUT/i;

            const seenEvents = new Set();

            recentEvents.forEach(record => {

                const eventType =
                    String(record.eventType || "");

                const action =
                    String(record.action || "");

                const category =
                    String(record.category || "");

                // Access events belong in System Access.
                if (
                    accessPattern.test(eventType) ||
                    accessPattern.test(action) ||
                    accessPattern.test(category)
                ) {
                    return;
                }

                // Prevent duplicate copies of the same audit record.
                const fingerprint = JSON.stringify(record);

                if (seenEvents.has(fingerprint)) {
                    return;
                }

                seenEvents.add(fingerprint);
                records.push(record);
            });

            integrityStatus(
                "Administrative and security audit evidence. " +
                "Authentication, access and session records are " +
                "presented separately under System Access."
            );

            renderIntegrityRecords(
                records,
                "No non-access audit events are currently available."
            );
        }

        integrityDetail.hidden = false;

        const dashboardMain =
            root.closest(".dashboard-main");

        if (dashboardMain) {

            const detailPosition =
                integrityDetail.getBoundingClientRect();

            const mainPosition =
                dashboardMain.getBoundingClientRect();

            const targetScrollTop =
                dashboardMain.scrollTop +
                detailPosition.top -
                mainPosition.top -
                20;

            dashboardMain.scrollTo({
                top: Math.max(0, targetScrollTop),
                behavior: "smooth"
            });
        }
    }


    function getIntegrityNotificationRecords(data, view) {

        const roles = data.roleCompliance || {};
        const access = data.systemAccess || {};

        if (view === "roles") {
            return [
                ...integrityArray(roles.invalidAccounts),
                ...integrityArray(roles.duplicateUsernames),
                ...integrityArray(roles.invalidStatusAccounts),
                ...integrityArray(roles.roleChangeRecords)
            ];
        }

        if (view === "access") {
            return integrityArray(access.accessRecords);
        }

        if (view === "alerts") {
            return integrityArray(data.securityAlerts);
        }

        if (view === "incidents") {

            const accessPattern =
                /LOGIN|ACCESS|SESSION|LOGOUT/i;

            const seenEvents = new Set();

            return integrityArray(data.recentEvents).filter(record => {

                const eventType =
                    String(record.eventType || "");

                const action =
                    String(record.action || "");

                const category =
                    String(record.category || "");

                if (
                    accessPattern.test(eventType) ||
                    accessPattern.test(action) ||
                    accessPattern.test(category)
                ) {
                    return false;
                }

                const fingerprint = JSON.stringify(record);

                if (seenEvents.has(fingerprint)) return false;

                seenEvents.add(fingerprint);
                return true;
            });
        }

        return [];
    }


    function integrityNotificationKey(view) {

        const username =
            sessionStorage.getItem("username") ||
            sessionStorage.getItem("loggedUser") ||
            "ict-admin";

        return "gsu_aegis_read_" + username + "_" + view;
    }


    function updateIntegrityNotifications(data) {

        Object.keys(integritySections).forEach(view => {

            const records =
                getIntegrityNotificationRecords(data, view);

            const storageKey =
                integrityNotificationKey(view);

            const currentKeys =
                records.map(record => JSON.stringify(record));

            let readRecords = [];

            try {

                const stored =
                    localStorage.getItem(storageKey);

                if (stored === null) {

                    // Existing records become the initial baseline.
                    localStorage.setItem(
                        storageKey,
                        JSON.stringify(currentKeys)
                    );

                    readRecords = currentKeys;

                } else {

                    readRecords = JSON.parse(stored);

                    if (!Array.isArray(readRecords)) {
                        readRecords = currentKeys;
                    }
                }

            } catch (error) {
                readRecords = currentKeys;
            }

            const readSet = new Set(readRecords);

            const unreadCount = currentKeys.filter(
                key => !readSet.has(key)
            ).length;

            const card = root.querySelector(
                `[data-integrity="${view}"]`
            );

            if (!card) return;

            const icon = card.querySelector(
                ".aegis-integrity-card-icon"
            );

            if (!icon) return;

            let badge = icon.querySelector(
                ".aegis-integrity-unread"
            );

            if (!badge) {

                badge = document.createElement("span");

                badge.className = "aegis-integrity-unread";

                badge.setAttribute("aria-live", "polite");

                icon.appendChild(badge);
            }

            badge.textContent =
                unreadCount > 99 ? "99+" : unreadCount;

            badge.hidden = unreadCount === 0;
        });
    }


    function markIntegrityCategoryRead(view) {

        if (!integrityData) return;

        const records =
            getIntegrityNotificationRecords(integrityData, view);

        const currentKeys =
            records.map(record => JSON.stringify(record));

        try {

            localStorage.setItem(
                integrityNotificationKey(view),
                JSON.stringify(currentKeys)
            );

        } catch (error) {

            console.warn(
                "Unable to save notification read status.",
                error
            );
        }

        updateIntegrityNotifications(integrityData);
    }


    function updateIntegrityCounters(data) {

        const summary = data.summary || {};

        const roleCount =
            integrityCount(summary.roleChangeEvents) +
            integrityCount(summary.invalidRoleAccounts) +
            integrityCount(summary.invalidStatusAccounts) +
            integrityCount(summary.duplicateUsernames);

        root.querySelector("#aegisRoleCount").textContent =
            roleCount;

        root.querySelector("#aegisAccessCount").textContent =
            integrityCount(summary.accessEvents);

        root.querySelector("#aegisAlertCount").textContent =
            integrityCount(summary.securityAlertEvents);

        const investigationEvents =
            getIntegrityNotificationRecords(data, "incidents");

        root.querySelector("#aegisEventCount").textContent =
            investigationEvents.length;

        updateIntegrityNotifications(data);
    }


    async function loadAccountIntegrity() {

        if (integrityLoading) return;

        integrityLoading = true;

        const refreshButton =
            root.querySelector("#aegisIntegrityRefresh");

        refreshButton.disabled = true;
        refreshButton.textContent = "Loading...";

        root.querySelector("#aegisIntegrityStatus")
            .textContent = "Retrieving integrity records";

        try {

            const result = await apiRequest(
                "getAccountIntegrityData"
            );

            if (!result.summary || !result.roleCompliance) {
                throw new Error(
                    "Account integrity information is incomplete. Please refresh or contact ICT support."
                );
            }

            integrityData = result;

            updateIntegrityCounters(result);

            root.querySelector("#aegisIntegrityStatus")
                .textContent = "Integrity records loaded";

            root.querySelector("#aegisIntegrityUpdated")
                .textContent = result.generatedAt
                    ? "Last updated: " + integrityTimestamp(result.generatedAt)
                    : "Integrity records retrieved successfully.";

            if (!integrityDetail.hidden) {
                const activeView = Object.keys(integritySections).find(
                    key =>
                        integritySections[key].title ===
                        root.querySelector("#aegisIntegrityDetailTitle")
                            .textContent
                );

                if (activeView) {
                    renderIntegrityView(activeView);
                }
            }

        } catch (error) {

            integrityData = null;

            root.querySelector("#aegisIntegrityStatus")
                .textContent = "Integrity data unavailable";

            root.querySelector("#aegisIntegrityUpdated")
                .textContent = error.message;

            root.querySelector("#aegisRoleCount").textContent = "—";
            root.querySelector("#aegisAccessCount").textContent = "—";
            root.querySelector("#aegisAlertCount").textContent = "—";
            root.querySelector("#aegisEventCount").textContent = "—";

            if (!integrityDetail.hidden) {
                integrityStatus(
                    error.message,
                    "UNABLE TO RETRIEVE DATA"
                );

                integrityDetailList.innerHTML = "";
            }

            showNotice(
                "Account integrity data could not be loaded. " +
                "Refresh and try again.",
                "error"
            );

        } finally {

            integrityLoading = false;
            refreshButton.disabled = false;
            refreshButton.textContent = "Refresh";
        }
    }


    root.querySelectorAll("[data-integrity]").forEach(button => {

        button.addEventListener("click", () => {

            const view = button.dataset.integrity;

            markIntegrityCategoryRead(view);

            renderIntegrityView(view);
        });

    });


    root.querySelector("#aegisIntegrityRefresh")
        .addEventListener("click", loadAccountIntegrity);


    root.querySelector("#aegisIntegrityClose")
        .addEventListener("click", () => {
            integrityDetail.hidden = true;
        });


    loadUsers();

    if (window.aegisPresenceRefreshTimer) {
        clearInterval(window.aegisPresenceRefreshTimer);
    }

    window.aegisPresenceRefreshTimer = setInterval(async () => {

        if (!root.isConnected) {
            clearInterval(window.aegisPresenceRefreshTimer);
            window.aegisPresenceRefreshTimer = null;
            return;
        }

        try {
            const result = await apiRequest("getManagedUsers");

            managedUsers = Array.isArray(result.users)
                ? result.users
                : [];

            updateCounters();
            renderDirectory();

        } catch (error) {
            console.warn(
                "Online presence refresh failed:",
                error
            );
        }

    }, 30000);

    loadAccountIntegrity();

}
/************************************************
 * GSU AEGIS
 * MASTER DASHBOARD MODULE CATALOGUE
 ************************************************/

const DASHBOARD_MODULE_CATALOG = [

    ["users", "Identity & Access Management",
        "identity_access_management"],

    ["building-2", "Institutional Management",
        "institutional_management"],

    ["graduation-cap", "Academic Operations",
        "academic_operations"],

    ["book-open", "Digital Learning Centre",
        "digital_learning_centre"],

    ["chart-no-axes-combined", "Academic Intelligence (AAARS)",
        "academic_intelligence"],

    ["folder-kanban", "Portfolio & Project Studio",
        "portfolio_project_studio"],

    ["vote", "Electoral Management (GSEC)",
        "electoral_management"],

    ["users-round", "Student Affairs",
        "student_affairs"],

    ["trophy", "Co-Curricular Activities",
        "co_curricular_activities"],

    ["wallet", "Financial Management",
        "financial_management"],

    ["messages-square", "Communications Centre",
        "communications_centre"],

    ["shield-check", "Security & Compliance",
        "security_compliance"],

    ["compass", "System Intelligence",
        "platform_intelligence_navigation"],

    ["settings", "System Settings",
        "system_settings"],

    ["database-backup", "Data Protection & Recovery",
        "data_protection_recovery"],

    ["life-buoy", "Digital Support Centre",
        "digital_support"]
];


/************************************************
 * BUILD EFFECTIVE ROLE DASHBOARD MENU
 ************************************************/

function getEffectiveDashboardMenu(
    role,
    allowedModules
) {

    const config = DASHBOARD_ROLES[role];

    if (!config) return [];

    const menu = config.menu.filter(item =>
        item[2] === "dashboard_overview" ||
        allowedModules.has(item[2])
    );

    const existingKeys = new Set(
        menu.map(item => item[2])
    );

    DASHBOARD_MODULE_CATALOG.forEach(item => {

        if (
            allowedModules.has(item[2]) &&
            !existingKeys.has(item[2])
        ) {
            menu.push(item);
        }
    });

    return menu;
}


/************************************************
 * AEGIS — DASHBOARD ACCESS CONTROL & PREVIEW
 ************************************************/

function renderDashboardGovernanceWorkspace(root) {

    if (
        root.querySelector("#aegisDashboardGovernance")
    ) return;

    const panel = document.createElement("section");

    panel.id = "aegisDashboardGovernance";
    panel.className = "aegis-governance";

    panel.innerHTML = `

        <div class="aegis-governance-header">

            <div>
                <span>GSU AEGIS / DASHBOARD GOVERNANCE</span>
                <h2>Dashboard Access Control</h2>

                <p>
                    Configure role-based module access,
                    individual exceptions and inspect
                    the role dashboard navigation.
                </p>
            </div>

            <span class="aegis-governance-status">
                ICT CONTROL
            </span>

        </div>


        <div class="aegis-governance-tabs">

            <button type="button"
                class="active"
                data-governance-tab="access">
                Access Control
            </button>

            <button type="button"
                data-governance-tab="preview">
                Dashboard Preview
            </button>

        </div>


        <div id="aegisGovernanceAccess"
            class="aegis-governance-content">

            <div class="aegis-governance-panel">

                <h3>Role-Based Module Allocation</h3>

                <p>
                    Select a role and control the modules
                    available to its dashboard.
                </p>

                <label for="aegisGovernanceRole">
                    Select dashboard role
                </label>

                <select id="aegisGovernanceRole">

                    <option value="ICT_ADMIN">
                        ICT Administrator
                    </option>

                    <option value="SCHOOL_ADMIN">
                        School Administrator
                    </option>

                    <option value="TEACHER">
                        Teacher
                    </option>

                    <option value="LEARNER">
                        Learner
                    </option>

                    <option value="PARENT">
                        Parent / Guardian
                    </option>

                </select>

                <div id="aegisGovernanceRoleModules">
                    Loading module permissions...
                </div>

            </div>


            <div class="aegis-governance-panel">

                <h3>Individual Access Exceptions</h3>

                <p>
                    Grant or deny a specific module
                    for an individual account.
                </p>

                <label for="aegisGovernanceUser">
                    Select account
                </label>

                <select id="aegisGovernanceUser">
                    <option value="">Loading accounts...</option>
                </select>

                <label for="aegisGovernanceModule">
                    Select module
                </label>

                <select id="aegisGovernanceModule"></select>

                <label for="aegisGovernanceDecision">
                    Permission
                </label>

                <select id="aegisGovernanceDecision">
                    <option value="ALLOW">Allow access</option>
                    <option value="DENY">Deny access</option>
                </select>

                <button type="button"
                    id="aegisGovernanceAddOverride">
                    Add Individual Exception
                </button>

                <div id="aegisGovernanceOverrides"></div>

            </div>


            <button type="button"
                id="aegisGovernanceSave">
                Save Access Configuration
            </button>

            <p id="aegisGovernanceMessage"
                role="status"
                aria-live="polite"></p>

        </div>


        <div id="aegisGovernancePreview"
            class="aegis-governance-content"
            hidden>

            <div class="aegis-governance-panel aegis-dashboard-preview-panel">

                <h3>Live Dashboard Mockup</h3>

                <p>
                    Preview the actual GSU dashboard with its real
                    layout, branding, role navigation, academic
                    command centre and dashboard features.
                </p>

                <label for="aegisGovernancePreviewRole">
                    Select dashboard role
                </label>

                <select id="aegisGovernancePreviewRole">

                    <option value="ICT_ADMIN">
                        ICT Administrator
                    </option>

                    <option value="SCHOOL_ADMIN">
                        School Administrator
                    </option>

                    <option value="TEACHER">
                        Teacher
                    </option>

                    <option value="LEARNER">
                        Learner
                    </option>

                    <option value="PARENT">
                        Parent / Guardian
                    </option>

                </select>

                <div class="aegis-governance-preview-shell aegis-live-dashboard-shell">

                    <div class="aegis-governance-preview-heading">

                        <strong>
                            GSU Embakasi Academy — Dashboard Preview
                        </strong>

                        <small>
                            LIVE SOURCE · READ-ONLY PREVIEW
                        </small>

                    </div>

                    <iframe
                        id="aegisGovernanceDashboardFrame"
                        title="GSU role dashboard preview"
                        loading="lazy"
                        referrerpolicy="same-origin">
                    </iframe>

                </div>

                <p class="aegis-governance-note">
                    This preview loads the actual MasterDashboard page
                    and its stylesheet. Role selection uses the saved
                    dashboard permissions. Navigation is simulated;
                    live account and data-changing actions are disabled.
                </p>

            </div>

        </div>

    `;

    root.appendChild(panel);


    const roles = Object.keys(DASHBOARD_ROLES);

    let rolePolicies = {};
    let overrides = [];
    let managedUsers = [];

    const roleSelect =
        panel.querySelector("#aegisGovernanceRole");

    const moduleContainer =
        panel.querySelector("#aegisGovernanceRoleModules");

    const userSelect =
        panel.querySelector("#aegisGovernanceUser");

    const moduleSelect =
        panel.querySelector("#aegisGovernanceModule");

    const decisionSelect =
        panel.querySelector("#aegisGovernanceDecision");

    const overrideContainer =
        panel.querySelector("#aegisGovernanceOverrides");

    const message =
        panel.querySelector("#aegisGovernanceMessage");


    function notify(text, error = false) {

        message.textContent = text;

        message.classList.toggle(
            "is-error",
            error
        );
    }


    function getModuleLabel(moduleKey) {

        const item = DASHBOARD_MODULE_CATALOG.find(
            entry => entry[2] === moduleKey
        );

        return item ? item[1] : moduleKey;
    }


    function renderRoleModules() {

        const role = roleSelect.value;

        const allowed =
            new Set(rolePolicies[role] || []);

        moduleContainer.replaceChildren();

        if (role === "ICT_ADMIN") {

            const notice = document.createElement("p");

            notice.textContent =
                "ICT Administrator access is protected and cannot be restricted.";

            moduleContainer.appendChild(notice);
        }

        DASHBOARD_MODULE_CATALOG.forEach(item => {

            const row = document.createElement("label");

            row.className =
                "aegis-governance-module-row";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.dataset.moduleKey = item[2];
            checkbox.checked = allowed.has(item[2]);

            checkbox.disabled = role === "ICT_ADMIN";

            const title = document.createElement("span");
            title.textContent = item[1];

            row.append(checkbox, title);

            moduleContainer.appendChild(row);
        });
    }


    function renderUserOptions() {

        userSelect.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";
        placeholder.textContent = "Select an account";

        userSelect.appendChild(placeholder);

        managedUsers
            .filter(user => user.role !== "ICT_ADMIN")
            .forEach(user => {

                const option = document.createElement("option");

                option.value = user.username;

                option.textContent =
                    user.fullName +
                    " (" + user.username + ")";

                userSelect.appendChild(option);
            });
    }


    function renderModuleOptions() {

        moduleSelect.replaceChildren();

        DASHBOARD_MODULE_CATALOG.forEach(item => {

            const option = document.createElement("option");

            option.value = item[2];
            option.textContent = item[1];

            moduleSelect.appendChild(option);
        });
    }


    function renderOverrides() {

        overrideContainer.replaceChildren();

        const heading = document.createElement("h4");

        heading.textContent =
            "Configured Individual Exceptions";

        overrideContainer.appendChild(heading);

        if (!overrides.length) {

            const empty = document.createElement("p");

            empty.textContent =
                "No individual exceptions configured.";

            overrideContainer.appendChild(empty);
            return;
        }

        overrides.forEach((item, index) => {

            const row = document.createElement("div");

            row.className =
                "aegis-governance-override-row";

            const details = document.createElement("span");

            details.textContent =
                item.username + " — " +
                getModuleLabel(item.moduleKey) + " — " +
                (item.allowed ? "ALLOWED" : "DENIED");

            const remove = document.createElement("button");

            remove.type = "button";
            remove.textContent = "Remove";

            remove.addEventListener("click", () => {

                overrides.splice(index, 1);

                renderOverrides();

            });

            row.append(details, remove);

            overrideContainer.appendChild(row);
        });
    }


    function renderPreview() {

        const roleSelect =
            panel.querySelector(
                "#aegisGovernancePreviewRole"
            );

        const frame =
            panel.querySelector(
                "#aegisGovernanceDashboardFrame"
            );

        if (!roleSelect || !frame) return;

        const role = roleSelect.value;

        if (!DASHBOARD_ROLES[role]) return;

        // Unique URL forces a fresh dashboard document load.
        const nextSource =
            "MasterDashboard.html?aegisPreview=1&role=" +
            encodeURIComponent(role) +
            "&refresh=" + Date.now();

        frame.setAttribute("src", nextSource);
    }


    async function loadGovernanceData() {

        notify("Loading dashboard access configuration...");

        try {

            const results = await Promise.all([

                userManagementRequest(
                    "getDashboardAccessConfig"
                ),

                userManagementRequest(
                    "getManagedUsers"
                )

            ]);

            const configResult = results[0];
            const usersResult = results[1];

            if (
                !configResult.success ||
                !usersResult.success
            ) {
                throw new Error(
                    configResult.message ||
                    usersResult.message ||
                    "Unable to load dashboard governance data."
                );
            }

            rolePolicies = configResult.rolePolicies || {};

            overrides = configResult.overrides || [];

            managedUsers = usersResult.users || [];

            renderRoleModules();
            renderUserOptions();
            renderModuleOptions();
            renderOverrides();
            renderPreview();

            notify(
                "Dashboard access configuration loaded."
            );

        } catch (error) {

            notify(error.message, true);
        }
    }


    roleSelect.addEventListener(
        "change",
        renderRoleModules
    );


    panel.querySelector(
        "#aegisGovernancePreviewRole"
    ).addEventListener(
        "change",
        renderPreview
    );


    panel.querySelectorAll(
        "[data-governance-tab]"
    ).forEach(button => {

        button.addEventListener("click", () => {

            panel.querySelectorAll(
                "[data-governance-tab]"
            ).forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            const showAccess =
                button.dataset.governanceTab === "access";

            panel.querySelector(
                "#aegisGovernanceAccess"
            ).hidden = !showAccess;

            panel.querySelector(
                "#aegisGovernancePreview"
            ).hidden = showAccess;
        });
    });


    userSelect.addEventListener(
        "change",
        renderModuleOptions
    );


    panel.querySelector(
        "#aegisGovernanceAddOverride"
    ).addEventListener("click", () => {

        const username = userSelect.value;

        if (!username) {
            notify("Select an account first.", true);
            return;
        }

        const selectedUser = managedUsers.find(
            user => user.username === username
        );

        if (
            !selectedUser ||
            selectedUser.role === "ICT_ADMIN"
        ) {
            notify(
                "This account cannot receive an individual restriction.",
                true
            );
            return;
        }

        const moduleKey = moduleSelect.value;

        const allowed =
            decisionSelect.value === "ALLOW";

        const existingIndex = overrides.findIndex(item =>
            item.username.toLowerCase() ===
                username.toLowerCase() &&
            item.moduleKey === moduleKey
        );

        const entry = {
            username: username,
            role: selectedUser.role,
            moduleKey: moduleKey,
            allowed: allowed
        };

        if (existingIndex >= 0) {
            overrides[existingIndex] = entry;
        } else {
            overrides.push(entry);
        }

        renderOverrides();

        notify(
            "Individual exception added. Save to apply it."
        );
    });


    panel.querySelector(
        "#aegisGovernanceSave"
    ).addEventListener("click", async buttonEvent => {

        const button = buttonEvent.currentTarget;

        const selectedRole = roleSelect.value;

        if (selectedRole !== "ICT_ADMIN") {

            rolePolicies[selectedRole] = Array.from(
                moduleContainer.querySelectorAll(
                    "input[data-module-key]"
                )
            )
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.dataset.moduleKey);
        }

        const policies = [];

        roles.forEach(role => {

            DASHBOARD_MODULE_CATALOG.forEach(item => {

                policies.push({
                    role: role,
                    moduleKey: item[2],
                    allowed: (
                        rolePolicies[role] || []
                    ).includes(item[2])
                });
            });
        });

        button.disabled = true;
        button.textContent = "Saving...";

        try {

            const result = await userManagementRequest(
                "saveDashboardAccessConfig",
                {
                    policies: policies,
                    overrides: overrides
                }
            );

            if (!result.success) {
                throw new Error(
                    result.message ||
                    "Unable to save dashboard permissions."
                );
            }

            notify(
                result.message ||
                "Dashboard permissions saved successfully."
            );

            await loadGovernanceData();

        } catch (error) {

            notify(error.message, true);

        } finally {

            button.disabled = false;
            button.textContent =
                "Save Access Configuration";
        }
    });


    loadGovernanceData();
}

/************************************************
 * GSU SYSTEM-WIDE LOADING CONTROLLER
 ************************************************/

function hideGSUSystemLoader() {

    const loader = document.getElementById("gsuSystemLoader");

    if (!loader) return;

    loader.classList.add("gsu-loader-hidden");

    setTimeout(() => {
        loader.remove();
    }, 180);
}

// Login page: hide after the page and its resources finish loading.
window.addEventListener("load", function () {

    if (!document.body.classList.contains("dashboard-page")) {
        hideGSUSystemLoader();
    }

});

async function renderAcademicAdministrationWorkspace(container) {
    if (!container) return;

    const SESSION_TOKEN = sessionStorage.getItem("sessionToken");

    const state = {
        data: null,
        view: "overview",
        search: "",
        gradeFilter: "ALL"
    };

    const STYLE_ID = "gsu-academic-administration-styles";

    const styleContent = `
        .aa-workspace{--maroon:#4b1727;--maroon-dark:#2d101a;--sky:#8ed3ee;--sky-dark:#3199bd;--silver:#e9eef2;--ink:#26343e;--muted:#74818b;--line:#e2e8ed;color:var(--ink);width:100%;padding:3px 2px 25px}
        .aa-workspace *{box-sizing:border-box}
        .aa-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;min-height:160px;padding:27px 28px;border-radius:17px;color:#fff;background:radial-gradient(circle at 86% 8%,rgba(142,211,238,.3),transparent 32%),linear-gradient(120deg,#2d101a,#4b1727 60%,#713149);box-shadow:0 12px 27px rgba(45,16,26,.18)}
        .aa-kicker{display:block;color:#3199bd;font-size:10px;font-weight:850;letter-spacing:1.5px;text-transform:uppercase}
        .aa-hero .aa-kicker{color:#a8e5fa}
        .aa-hero h1{margin:8px 0;color:#fff;font-size:clamp(23px,3vw,31px);font-weight:850}
        .aa-hero p{max-width:650px;margin:0;color:rgba(255,255,255,.8);font-size:12px;line-height:1.6}
        .aa-hero-status{flex-shrink:0;padding:9px 13px;border:1px solid rgba(255,255,255,.2);border-radius:30px;background:rgba(255,255,255,.09);font-size:10px;font-weight:750}
        .aa-dot{display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:#7de0a3}
        .aa-nav{display:flex;gap:6px;overflow-x:auto;padding:13px 1px;margin:5px 0 17px;border-bottom:1px solid var(--line);scrollbar-width:thin}
        .aa-nav button{display:flex;align-items:center;gap:7px;flex:0 0 auto;padding:10px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:#64717c;font-size:10px;font-weight:800;cursor:pointer}
        .aa-nav button:hover{background:#f8f1f4;color:var(--maroon)}
        .aa-nav button.active{border-color:var(--maroon);background:linear-gradient(135deg,var(--maroon),#713149);color:#fff;box-shadow:0 4px 11px rgba(75,23,39,.18)}
        .aa-nav-icon{font-size:14px}
        .aa-content{min-width:0;animation:aaAppear .2s ease}
        @keyframes aaAppear{from{opacity:.45;transform:translateY(4px)}to{opacity:1;transform:none}}
        .aa-heading{margin:3px 0 17px}
        .aa-heading h2{margin:5px 0;color:var(--maroon);font-size:21px;font-weight:850}
        .aa-heading p{margin:0;color:var(--muted);font-size:11px;line-height:1.6}
        .aa-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
        .aa-stat{display:flex;align-items:center;gap:11px;min-height:83px;padding:14px;border:1px solid var(--line);border-radius:13px;background:#fff;box-shadow:0 4px 14px rgba(30,48,60,.045)}
        .aa-stat-icon{display:grid;place-items:center;flex:0 0 37px;width:37px;height:37px;border-radius:11px;background:#f5e9ed;color:var(--maroon);font-size:17px;font-weight:850}
        .aa-stat:nth-child(2) .aa-stat-icon{background:#e7f5fa;color:#2789ad}
        .aa-stat:nth-child(3) .aa-stat-icon{background:#edf1f4;color:#687784}
        .aa-stat:nth-child(4) .aa-stat-icon{background:#fbf3df;color:#a77a20}
        .aa-stat small{display:block;color:var(--muted);font-size:9px;font-weight:750}
        .aa-stat strong{display:block;margin-top:4px;color:var(--maroon);font-size:22px;font-weight:850}
        .aa-grid-two{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-bottom:14px}
        .aa-panel{min-width:0;margin-bottom:13px;padding:17px;border:1px solid var(--line);border-radius:13px;background:#fff;box-shadow:0 4px 15px rgba(30,48,60,.04)}
        .aa-panel h3{margin:0 0 12px;color:var(--maroon);font-size:13px;font-weight:850}
        .aa-muted{color:var(--muted);font-size:10px;line-height:1.6}
        .aa-gender-row{margin:12px 0}
        .aa-gender-label{display:flex;justify-content:space-between;margin-bottom:5px;color:#65727c;font-size:10px}
        .aa-meter{height:7px;overflow:hidden;border-radius:9px;background:#edf1f4}
        .aa-meter span{display:block;height:100%;border-radius:9px;background:var(--maroon)}
        .aa-meter .female{background:#55afd1}
        .aa-meter .other{background:#aab4bd}
        .aa-big-number{color:var(--maroon);font-size:34px;font-weight:850}
        .aa-coverage{margin-top:12px;padding:10px;border-left:3px solid var(--sky-dark);border-radius:6px;background:#eff8fb;color:#52616d;font-size:10px}
        .aa-actions{display:flex;flex-wrap:wrap;gap:8px}
        .aa-btn{display:inline-flex;justify-content:center;align-items:center;min-height:36px;padding:8px 13px;border:1px solid transparent;border-radius:8px;font-size:10px;font-weight:850;cursor:pointer}
        .aa-btn-primary{background:linear-gradient(135deg,var(--maroon),#713149);color:#fff}
        .aa-btn-light{border-color:#e6d8de;background:#fbf7f8;color:var(--maroon)}
        .aa-btn-danger{border-color:#f0d5d9;background:#fff7f8;color:#a33c49}
        .aa-btn-small{min-height:28px;padding:5px 9px;font-size:9px}
        .aa-toolbar{display:grid;grid-template-columns:2fr 1fr;gap:11px;margin-bottom:13px;padding:13px;border:1px solid var(--line);border-radius:11px;background:#f9fbfc}
        .aa-field{display:grid;gap:5px;min-width:0;margin:8px 0;color:#586570;font-size:10px;font-weight:800}
        .aa-control{width:100%;min-width:0;min-height:38px;padding:9px 10px;border:1px solid #d8e0e6;border-radius:8px;outline:none;background:#fff;color:#293640;font-size:11px}
        .aa-control:focus{border-color:#65b9d9;box-shadow:0 0 0 3px rgba(101,185,217,.14)}
        .aa-grade-list{display:grid;gap:10px}
        .aa-grade-card{overflow:hidden;border:1px solid var(--line);border-radius:12px;background:#fff}
        .aa-grade-summary{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px;background:linear-gradient(90deg,#fbf6f8,#fff);cursor:pointer;list-style:none}
        .aa-grade-summary::-webkit-details-marker,.aa-class-summary::-webkit-details-marker{display:none}
        .aa-grade-title{display:flex;align-items:center;gap:10px}
        .aa-grade-mark{display:grid;place-items:center;width:33px;height:33px;border-radius:9px;background:var(--maroon);color:#fff;font-weight:850}
        .aa-grade-title strong{display:block;color:var(--maroon);font-size:12px}
        .aa-grade-title small{display:block;margin-top:3px;color:var(--muted);font-size:9px}
        .aa-grade-count,.aa-roll{padding:6px 9px;border-radius:20px;background:#eaf6fa;color:#287f9f;font-size:9px;font-weight:850;white-space:nowrap}
        .aa-class-card{margin:0 10px 10px;overflow:hidden;border:1px solid #e4e9ed;border-radius:10px}
        .aa-class-summary{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 12px;background:#f7fafb;cursor:pointer;list-style:none}
        .aa-class-summary strong{display:block;color:var(--maroon);font-size:11px}
        .aa-class-summary small{display:block;margin-top:3px;color:var(--muted);font-size:9px}
        .aa-mini-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;padding:10px}
        .aa-mini-stat{padding:8px;border-radius:7px;background:#f6f8fa}
        .aa-mini-stat small{display:block;color:var(--muted);font-size:8px}
        .aa-mini-stat strong{display:block;margin-top:3px;color:var(--maroon);font-size:15px}
        .aa-manager{display:flex;justify-content:space-between;gap:8px;margin:0 10px 10px;padding:9px 11px;border-radius:7px;background:#f8eff2}
        .aa-manager span{color:#8b6572;font-size:8px;font-weight:850;letter-spacing:.7px}
        .aa-manager strong{color:var(--maroon);font-size:10px}
        .aa-subpanel{margin:9px 10px;padding:11px;border:1px solid #edf0f2;border-radius:8px}
        .aa-subpanel h4{margin:0 0 9px;color:#485660;font-size:10px;font-weight:850}
        .aa-roster{overflow-x:auto}
        .aa-roster-row{display:grid;grid-template-columns:1.3fr 1fr .7fr 1.1fr;gap:9px;min-width:550px;padding:8px 6px;border-top:1px solid #edf0f2;color:#5b6872;font-size:9px}
        .aa-roster-row strong{color:#34414b}
        .aa-roster-head{border-top:0;background:#f5f8fa;color:#78858e;font-size:8px;font-weight:850;text-transform:uppercase}
        .aa-record-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #edf0f2;color:#485660;font-size:10px}
        .aa-record-row:first-of-type{border-top:0}
        .aa-record-row strong{color:var(--maroon)}
        .aa-record-row small{display:block;margin-top:3px;color:var(--muted);font-size:9px}
        .aa-pill,.aa-status{flex-shrink:0;padding:5px 8px;border-radius:20px;background:#eef5f8;color:#397f9a;font-size:8px;font-weight:850}
        .aa-status-approved{background:#e8f6ed;color:#27784a}
        .aa-status-pending{background:#fff5df;color:#956d19}
        .aa-status-rejected{background:#fff0f1;color:#a33c49}
        .aa-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
        .aa-textarea{min-height:115px;resize:vertical}
        .aa-notice{margin:11px 0;padding:12px 14px;border:1px solid #f0dfb9;border-left:4px solid #c89a3d;border-radius:8px;background:#fffaf0;color:#725b2c;font-size:10px;line-height:1.65}
        .aa-feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .aa-feature{padding:14px;border:1px solid var(--line);border-radius:10px;background:#fff}
        .aa-feature h3{margin:7px 0 5px;color:var(--maroon);font-size:11px}
        .aa-feature p{color:var(--muted);font-size:9px;line-height:1.5}
        .aa-empty{padding:24px;border:1px dashed #ccd6dd;border-radius:10px;background:#fafcfd;color:#78858e;text-align:center;font-size:10px;line-height:1.6}
        .aa-loading,.aa-error{padding:35px 15px;text-align:center;color:var(--muted);font-size:11px}
        .aa-spinner{display:inline-block;width:25px;height:25px;border:3px solid #e6edf1;border-top-color:var(--maroon);border-radius:50%;animation:aaSpin .8s linear infinite}
        @keyframes aaSpin{to{transform:rotate(360deg)}}
        .aa-toast{margin:10px 0;padding:10px 13px;border-radius:8px;background:#e8f6ed;color:#276b43;font-size:10px;font-weight:750}
        .aa-toast.error{background:#fff0f1;color:#a33c49}
        @media(max-width:900px){.aa-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.aa-mini-stats{grid-template-columns:repeat(3,minmax(0,1fr))}.aa-form-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:600px){.aa-hero{align-items:flex-start;flex-direction:column;padding:20px 17px}.aa-grid-two,.aa-feature-grid{grid-template-columns:1fr}.aa-toolbar,.aa-form-grid{grid-template-columns:1fr}.aa-stat{min-height:72px;padding:10px;gap:8px}.aa-stat-icon{width:31px;height:31px;flex-basis:31px}.aa-stat strong{font-size:19px}.aa-grade-summary{padding:11px}.aa-class-card{margin:0 6px 8px}.aa-mini-stats{padding:7px}.aa-mini-stat{padding:6px}.aa-mini-stat strong{font-size:14px}.aa-subpanel{margin:7px;padding:8px}.aa-record-row{flex-wrap:wrap}}
    `;

    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = styleContent;
        document.head.appendChild(style);
    }

    const api = async (operation, extra = {}) => {
        const response = await gsuApiRequest(Object.assign({
            action: "academicAdministration",
            operation: operation,
            sessionToken: SESSION_TOKEN
        }, extra));

        if (!response || response.success !== true) {
            throw new Error(
                response && response.message
                    ? response.message
                    : "The academic request could not be completed."
            );
        }

        return response;
    };

    const create = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) {
            node.textContent = String(text);
        }
        return node;
    };

    const makeButton = (label, className, callback) => {
        const node = create("button", className, label);
        node.type = "button";
        node.addEventListener("click", callback);
        return node;
    };

    const makeField = (label, control) => {
        const wrapper = create("label", "aa-field");
        wrapper.appendChild(create("span", "", label));
        wrapper.appendChild(control);
        return wrapper;
    };

    const makeInput = (placeholder, value = "", type = "text") => {
        const node = create("input", "aa-control");
        node.type = type;
        node.placeholder = placeholder;
        node.value = value;
        return node;
    };

    const makeSelect = options => {
        const node = create("select", "aa-control");
        options.forEach(item => {
            const option = create("option", "", item.label);
            option.value = item.value;
            node.appendChild(option);
        });
        return node;
    };

    const allClasses = () =>
        (state.data.grades || []).flatMap(grade => grade.classes || []);

    const classKey = item =>
        [
            item.grade,
            item.className,
            item.stream || ""
        ].map(value => String(value || "").trim().toLowerCase()).join("|");

    const showToast = (message, isError = false) => {
        const oldToast = container.querySelector(".aa-toast");
        if (oldToast) oldToast.remove();

        const toast = create(
            "div",
            "aa-toast" + (isError ? " error" : ""),
            message
        );

        container.insertBefore(toast, container.firstChild);
    };

    const sectionHeading = (kicker, heading, description) => {
        const section = create("div", "aa-heading");
        section.appendChild(create("span", "aa-kicker", kicker));
        section.appendChild(create("h2", "", heading));
        if (description) {
            section.appendChild(create("p", "", description));
        }
        return section;
    };

    const statCard = (label, value, icon) => {
        const card = create("article", "aa-stat");
        card.appendChild(create("span", "aa-stat-icon", icon));

        const copy = create("div");
        copy.appendChild(create("small", "", label));
        copy.appendChild(create("strong", "", value));

        card.appendChild(copy);
        return card;
    };

    const reload = async () => {
        container.innerHTML = "";

        const loading = create("div", "aa-loading");
        loading.appendChild(create("span", "aa-spinner"));
        loading.appendChild(create("p", "", "Loading authorised academic records…"));
        container.appendChild(loading);

        try {
            state.data = await api("getData");
            render();
        } catch (error) {
            container.innerHTML = "";

            const panel = create("div", "aa-error");
            panel.appendChild(create("h3", "", "Academic Administration unavailable"));
            panel.appendChild(create("p", "", error.message));
            panel.appendChild(
                makeButton("Retry", "aa-btn aa-btn-primary", reload)
            );

            container.appendChild(panel);
            console.error("Academic Administration:", error);
        }
    };

    const renderShell = () => {
        container.innerHTML = "";

        const shell = create("div", "aa-workspace");

        const hero = create("header", "aa-hero");
        const heroCopy = create("div");

        heroCopy.appendChild(
            create("span", "aa-kicker", "GSU AEGIS  /  ACADEMIC OPERATIONS")
        );
        heroCopy.appendChild(
            create("h1", "", "Academic Administration")
        );
        heroCopy.appendChild(
            create(
                "p",
                "",
                "Manage grade structures, class leadership, learning areas and learner administration."
            )
        );

        hero.appendChild(heroCopy);

        const roleLabel = state.data.isAdministrator
            ? "Administrative oversight"
            : state.data.role === "TEACHER"
                ? "Teacher workspace"
                : "Academic workspace";

        const roleStatus = create("div", "aa-hero-status");
        roleStatus.appendChild(create("span", "aa-dot"));
        roleStatus.appendChild(document.createTextNode(roleLabel));
        hero.appendChild(roleStatus);

        shell.appendChild(hero);

        const navigation = create("nav", "aa-nav");
        navigation.setAttribute(
            "aria-label",
            "Academic Administration navigation"
        );

        const currentRole = String(
            sessionStorage.getItem("userRole") || ""
        ).trim().toUpperCase();

        const navItems = [
            ["overview", "Overview", "▦"],
            ["register", "Grade & Class Register", "▤"],
            ["learning", "Learning Areas", "◈"],
            ["allocations", "Teacher Allocations", "♙"],
            ["registration", "Learner Registration", "☷"],
            ["clubs", "Clubs & Societies", "◎"],
            ["houses", "Houses", "⌂"],
            ["monitoring", "Class Monitoring", "◷"],
            [
                "progression",
                currentRole === "PARENT"
                    ? "My Child’s Learner Transfers"
                    : "Learner Transfers",
                "⇄"
            ]
        ];

        navItems.forEach(([key, label, icon]) => {
            const button = makeButton(
                "",
                state.view === key ? "active" : "",
                () => {
                    state.view = key;
                    render();
                }
            );

            button.appendChild(create("span", "aa-nav-icon", icon));
            button.appendChild(document.createTextNode(label));

            if (state.view === key) {
                button.classList.add("active");
            }

            navigation.appendChild(button);
        });

        shell.appendChild(navigation);

        const content = create("main", "aa-content");
        shell.appendChild(content);

        container.appendChild(shell);

        return content;
    };

    const renderOverview = content => {
        const classes = allClasses();
        const learners = classes.flatMap(item => item.learners || []);

        const male = classes.reduce(
            (sum, item) => sum + Number(item.male || 0), 0
        );
        const female = classes.reduce(
            (sum, item) => sum + Number(item.female || 0), 0
        );
        const special = classes.reduce(
            (sum, item) => sum + Number(item.specialCases || 0), 0
        );

        content.appendChild(
            sectionHeading(
                "COMMAND OVERVIEW",
                "Academic snapshot",
                "A summary of the learner groups and teacher allocations available to your account."
            )
        );

        const stats = create("div", "aa-stats");
        stats.appendChild(statCard("Grades", state.data.grades.length, "▦"));
        stats.appendChild(statCard("Class / stream groups", classes.length, "▤"));
        stats.appendChild(statCard("Learners in scope", learners.length, "♙"));
        stats.appendChild(statCard("Special cases recorded", special, "✚"));
        content.appendChild(stats);

        const split = create("div", "aa-grid-two");

        const population = create("section", "aa-panel");
        population.appendChild(create("h3", "", "Learner population"));

        const total = Math.max(learners.length, 1);

        [
            ["Male", male, "male"],
            ["Female", female, "female"],
            [
                "Other / unspecified",
                Math.max(0, learners.length - male - female),
                "other"
            ]
        ].forEach(([label, count, className]) => {
            const row = create("div", "aa-gender-row");
            const labelRow = create("div", "aa-gender-label");
            labelRow.appendChild(create("span", "", label));
            labelRow.appendChild(create("strong", "", count));
            row.appendChild(labelRow);

            const meter = create("div", "aa-meter");
            const fill = create("span", className);
            fill.style.width = Math.min(100, count / total * 100) + "%";
            meter.appendChild(fill);
            row.appendChild(meter);

            population.appendChild(row);
        });

        split.appendChild(population);

        const allocations = create("section", "aa-panel");
        allocations.appendChild(
            create("h3", "", "Teacher allocation coverage")
        );

        const assignmentCount = (state.data.assignments || []).length;
        allocations.appendChild(
            create("div", "aa-big-number", assignmentCount)
        );
        allocations.appendChild(
            create(
                "p",
                "aa-muted",
                "Active allocation records visible to this account."
            )
        );

        const managedCount = classes.filter(
            item => item.classTeacher
        ).length;

        allocations.appendChild(
            create(
                "div",
                "aa-coverage",
                managedCount + " of " + classes.length +
                " class/stream groups have a Class Manager."
            )
        );

        split.appendChild(allocations);
        content.appendChild(split);

        const quick = create("section", "aa-panel");
        quick.appendChild(create("h3", "", "Quick access"));

        const actions = create("div", "aa-actions");

        [
            ["Open class register", "register"],
            ["View learning areas", "learning"],
            ...(state.data.isAdministrator
                ? [["Manage allocations", "allocations"]]
                : []),
            ...(state.data.role === "TEACHER"
                ? [["Class monitoring", "monitoring"]]
                : [])
        ].forEach(([label, view]) => {
            actions.appendChild(
                makeButton(label, "aa-btn aa-btn-light", () => {
                    state.view = view;
                    render();
                })
            );
        });

        quick.appendChild(actions);
        content.appendChild(quick);
    };

    const renderRegister = content => {
        content.appendChild(
            sectionHeading(
                "LEARNER DIRECTORY",
                "Grade & Class Register",
                "Expand each grade and class/stream to inspect the learner roll, gender profile, Class Manager and learning-area allocations."
            )
        );

        const toolbar = create("div", "aa-toolbar");

        const search = makeInput(
            "Search learner, username, class or stream…",
            state.search
        );

        const gradeSelect = makeSelect([
            { value: "ALL", label: "All grades" },
            ...(state.data.grades || []).map(grade => ({
                value: grade.grade,
                label: grade.grade
            }))
        ]);

        gradeSelect.value = state.gradeFilter;

        const list = create("div", "aa-grade-list");

        const buildList = () => {
            list.innerHTML = "";

            const term = state.search.trim().toLowerCase();

            const grades = state.data.grades.filter(grade =>
                state.gradeFilter === "ALL" ||
                grade.grade === state.gradeFilter
            );

            if (!grades.length) {
                list.appendChild(
                    create("div", "aa-empty", "No grades are available in your authorised scope.")
                );
                return;
            }

            grades.forEach(grade => {
                const gradeDetails = create("details", "aa-grade-card");

                const gradeSummary = create("summary", "aa-grade-summary");
                const title = create("div", "aa-grade-title");

                title.appendChild(create("span", "aa-grade-mark", "G"));

                const titleCopy = create("div");
                titleCopy.appendChild(create("strong", "", grade.grade));
                titleCopy.appendChild(
                    create(
                        "small",
                        "",
                        (grade.classes || []).length + " class/stream groups"
                    )
                );

                title.appendChild(titleCopy);
                gradeSummary.appendChild(title);

                const learnerCount = (grade.classes || []).reduce(
                    (sum, group) => sum + (group.learners || []).length,
                    0
                );

                gradeSummary.appendChild(
                    create("span", "aa-grade-count", learnerCount + " learners")
                );

                gradeDetails.appendChild(gradeSummary);

                (grade.classes || []).forEach(group => {
                    const matchingLearners = (group.learners || []).filter(
                        learner => {
                            if (!term) return true;

                            return [
                                learner.fullName,
                                learner.username,
                                group.grade,
                                group.className,
                                group.stream
                            ].join(" ").toLowerCase().includes(term);
                        }
                    );

                    if (term && !matchingLearners.length) return;

                    const classDetails = create("details", "aa-class-card");

                    const classSummary = create("summary", "aa-class-summary");
                    const identity = create("div");

                    identity.appendChild(
                        create(
                            "strong",
                            "",
                            group.className + " / " + (group.stream || "No stream")
                        )
                    );
                    identity.appendChild(
                        create("small", "", group.grade)
                    );

                    classSummary.appendChild(identity);
                    classSummary.appendChild(
                        create("span", "aa-roll", "Roll " + group.total)
                    );

                    classDetails.appendChild(classSummary);

                    const metrics = create("div", "aa-mini-stats");

                    [
                        ["Total roll", group.total],
                        ["Male", group.male],
                        ["Female", group.female],
                        ["Other", group.other],
                        ["Unspecified", group.unspecifiedGender],
                        ["Special cases", group.specialCases]
                    ].forEach(([label, value]) => {
                        const metric = create("div", "aa-mini-stat");
                        metric.appendChild(create("small", "", label));
                        metric.appendChild(create("strong", "", value));
                        metrics.appendChild(metric);
                    });

                    classDetails.appendChild(metrics);

                    const manager = create("div", "aa-manager");
                    manager.appendChild(
                        create("span", "", "CLASS MANAGER")
                    );
                    manager.appendChild(
                        create(
                            "strong",
                            "",
                            group.classTeacher
                                ? group.classTeacher.teacherUsername
                                : "Not allocated"
                        )
                    );

                    classDetails.appendChild(manager);

                    const areasPanel = create("div", "aa-subpanel");
                    areasPanel.appendChild(
                        create("h4", "", "Learning-area teacher allocations")
                    );

                    if (!(group.subjectTeachers || []).length) {
                        areasPanel.appendChild(
                            create(
                                "p",
                                "aa-muted",
                                "No learning-area teachers are allocated to this class/stream."
                            )
                        );
                    } else {
                        group.subjectTeachers.forEach(item => {
                            const row = create("div", "aa-record-row");
                            row.appendChild(
                                create("span", "", item.subject)
                            );
                            row.appendChild(
                                create("strong", "", item.teacherUsername)
                            );
                            areasPanel.appendChild(row);
                        });
                    }

                    classDetails.appendChild(areasPanel);

                    const roster = create("div", "aa-subpanel");
                    const rosterHeading = create("h4", "");
                    rosterHeading.textContent =
                        "Registered learners (" + matchingLearners.length + ")";
                    roster.appendChild(rosterHeading);

                    if (!matchingLearners.length) {
                        roster.appendChild(
                            create("p", "aa-muted", "No learners match this search.")
                        );
                    } else {
                        const table = create("div", "aa-roster");

                        const header = create(
                            "div",
                            "aa-roster-row aa-roster-head"
                        );

                        [
                            "Learner",
                            "Username / admission no.",
                            "Gender",
                            "Special case"
                        ].forEach(label => {
                            header.appendChild(create("span", "", label));
                        });

                        table.appendChild(header);

                        matchingLearners.forEach(learner => {
                            const row = create("div", "aa-roster-row");

                            row.appendChild(
                                create(
                                    "strong",
                                    "",
                                    learner.fullName || "Unnamed learner"
                                )
                            );
                            row.appendChild(
                                create("span", "", learner.username || "—")
                            );
                            row.appendChild(
                                create("span", "", learner.gender || "Unspecified")
                            );
                            row.appendChild(
                                create("span", "", learner.specialCases || "—")
                            );

                            table.appendChild(row);
                        });

                        roster.appendChild(table);
                    }

                    classDetails.appendChild(roster);

                    const groupRecords = (state.data.groups || []).filter(
                        item =>
                            item.grade === group.grade &&
                            item.className === group.className &&
                            item.stream === group.stream
                    );

                    const groupPanel = create("div", "aa-subpanel");
                    groupPanel.appendChild(
                        create("h4", "", "Clubs, societies and houses")
                    );

                    if (!groupRecords.length) {
                        groupPanel.appendChild(
                            create("p", "aa-muted", "No group submissions are recorded.")
                        );
                    }

                    groupRecords.forEach(item => {
                        const row = create("div", "aa-record-row");
                        const details = create("div");

                        details.appendChild(
                            create("strong", "", item.name)
                        );
                        details.appendChild(
                            create(
                                "small",
                                "",
                                item.type + " · " +
                                (item.members || []).length + " learners"
                            )
                        );

                        row.appendChild(details);

                        row.appendChild(
                            create(
                                "span",
                                "aa-status aa-status-" +
                                String(item.status || "").toLowerCase(),
                                item.status
                            )
                        );

                        if (
                            state.data.isAdministrator &&
                            item.status === "PENDING"
                        ) {
                            const approve = makeButton(
                                "Approve",
                                "aa-btn aa-btn-small aa-btn-primary",
                                async () => {
                                    await reviewGroup(item.id, "APPROVED");
                                }
                            );

                            const reject = makeButton(
                                "Reject",
                                "aa-btn aa-btn-small aa-btn-danger",
                                async () => {
                                    await reviewGroup(item.id, "REJECTED");
                                }
                            );

                            row.appendChild(approve);
                            row.appendChild(reject);
                        }

                        groupPanel.appendChild(row);
                    });

                    classDetails.appendChild(groupPanel);
                    gradeDetails.appendChild(classDetails);
                });

                list.appendChild(gradeDetails);
            });
        };

        search.addEventListener("input", () => {
            state.search = search.value;
            buildList();
        });

        gradeSelect.addEventListener("change", () => {
            state.gradeFilter = gradeSelect.value;
            buildList();
        });

        toolbar.appendChild(makeField("Search register", search));
        toolbar.appendChild(makeField("Grade filter", gradeSelect));

        content.appendChild(toolbar);
        content.appendChild(list);

        buildList();
    };

    const reviewGroup = async (groupId, decision) => {
        try {
            await api("reviewGroup", {
                groupId: groupId,
                decision: decision
            });

            showToast("Group review completed.");
            await reload();
        } catch (error) {
            showToast(error.message, true);
        }
    };

    const renderAllocations = content => {
        content.appendChild(
            sectionHeading(
                "STAFF DEPLOYMENT",
                "Teacher Allocations",
                "Assign Class Managers and Learning Area Teachers to the appropriate grade, class and stream."
            )
        );

        if (!state.data.isAdministrator) {
            content.appendChild(
                create(
                    "div",
                    "aa-notice",
                    "Your account provides access to your assigned teaching responsibilities. For allocation changes, contact the authorised school administration team."
                )
            );

            const panel = create("section", "aa-panel");
            panel.appendChild(create("h3", "", "My active allocations"));

            (state.data.assignments || []).forEach(item => {
                const row = create("div", "aa-record-row");

                row.appendChild(
                    create(
                        "span",
                        "",
                        (item.type === "CLASS_TEACHER"
                            ? "Class Manager"
                            : "Learning Area Teacher") +
                        " · " + item.grade + " / " + item.className +
                        " / " + (item.stream || "No stream")
                    )
                );

                row.appendChild(
                    create(
                        "strong",
                        "",
                        item.type === "CLASS_TEACHER"
                            ? "Class leadership"
                            : item.subject
                    )
                );

                panel.appendChild(row);
            });

            content.appendChild(panel);
            return;
        }

        const panel = create("section", "aa-panel");
        panel.appendChild(create("h3", "", "Create or change an allocation"));
        panel.appendChild(
            create(
                "p",
                "aa-muted",
                "Choose a registered class/stream and an active teacher account."
            )
        );

        const classes = allClasses();

        const gradeSelect = makeSelect(
            state.data.grades.map(grade => ({
                value: grade.grade,
                label: grade.grade
            }))
        );

        const classSelect = makeSelect([]);

        const teacherInput = makeInput("Enter active teacher username");

        const typeSelect = makeSelect([
            { value: "CLASS_TEACHER", label: "Class Manager" },
            { value: "SUBJECT_TEACHER", label: "Learning Area Teacher" }
        ]);

        const areaSelect = makeSelect([
            { value: "", label: "Select offered learning area" },
            ...(state.data.subjects || []).map(item => ({
                value: item.name,
                label: item.name
            }))
        ]);

        const yearInput = makeInput(
            "Academic year",
            String(new Date().getFullYear())
        );

        const gradeField = makeField("Grade", gradeSelect);
        const classField = makeField("Class / stream", classSelect);
        const teacherField = makeField("Teacher username", teacherInput);
        const typeField = makeField("Allocation role", typeSelect);
        const areaField = makeField("Learning area", areaSelect);
        const yearField = makeField("Academic year", yearInput);

        const form = create("div", "aa-form-grid");

        [
            gradeField,
            classField,
            teacherField,
            typeField,
            areaField,
            yearField
        ].forEach(field => form.appendChild(field));

        panel.appendChild(form);

        const updateClassOptions = () => {
            classSelect.innerHTML = "";

            const available = classes.filter(
                item => item.grade === gradeSelect.value
            );

            available.forEach(item => {
                const option = create(
                    "option",
                    "",
                    item.className + " / " + (item.stream || "No stream")
                );

                option.value = classKey(item);
                classSelect.appendChild(option);
            });
        };

        gradeSelect.addEventListener("change", updateClassOptions);
        updateClassOptions();

        const updateAreaVisibility = () => {
            areaField.hidden = typeSelect.value !== "SUBJECT_TEACHER";
        };

        typeSelect.addEventListener("change", updateAreaVisibility);
        updateAreaVisibility();

        panel.appendChild(
            makeButton(
                "Save allocation",
                "aa-btn aa-btn-primary",
                async () => {
                    try {
                        const selected = classes.find(
                            item => classKey(item) === classSelect.value
                        );

                        if (!selected) {
                            throw new Error("Select a valid class and stream.");
                        }

                        if (!teacherInput.value.trim()) {
                            throw new Error("Enter the teacher username.");
                        }

                        if (
                            typeSelect.value === "SUBJECT_TEACHER" &&
                            !areaSelect.value
                        ) {
                            throw new Error("Select an offered learning area.");
                        }

                        await api("saveAllocation", {
                            data: {
                                grade: selected.grade,
                                className: selected.className,
                                stream: selected.stream || "",
                                academicYear: yearInput.value.trim(),
                                type: typeSelect.value,
                                subject: areaSelect.value,
                                teacherUsername: teacherInput.value.trim()
                            }
                        });

                        showToast("Teacher allocation saved successfully.");
                        await reload();

                    } catch (error) {
                        showToast(error.message, true);
                    }
                }
            )
        );

        content.appendChild(panel);

        const current = create("section", "aa-panel");
        current.appendChild(
            create("h3", "", "Current allocation register")
        );

        (state.data.assignments || []).forEach(item => {
            const row = create("div", "aa-record-row");
            const details = create("div");

            details.appendChild(
                create("strong", "", item.teacherUsername)
            );
            details.appendChild(
                create(
                    "small",
                    "",
                    item.grade + " / " + item.className +
                    " / " + (item.stream || "No stream")
                )
            );

            row.appendChild(details);
            row.appendChild(
                create(
                    "span",
                    "aa-pill",
                    item.type === "CLASS_TEACHER"
                        ? "CLASS MANAGER"
                        : item.subject
                )
            );

            current.appendChild(row);
        });

        content.appendChild(current);
    };
    const renderLearningAreas = content => {

    content.appendChild(
        sectionHeading(
            "CURRICULUM STRUCTURE",
            "Learning Area Catalogue",
            "Create, maintain and review the official learning areas that power academic operations and the Digital Learning Centre."
        )
    );

    const available = state.data.isAdministrator
        ? (state.data.subjects || [])
        : (state.data.assignments || [])
            .filter(item => item.type === "SUBJECT_TEACHER")
            .map(item => ({
                name: item.subject,
                code: ""
            }));

    const catalogue = create("section", "aa-panel");

    const catalogueHeading = create("div");
    catalogueHeading.appendChild(
        create("h3", "", "Institutional Learning Areas")
    );
    catalogueHeading.appendChild(
        create(
            "p",
            "aa-muted",
            available.length + " learning area(s) currently available."
        )
    );

    catalogue.appendChild(catalogueHeading);

    if (state.data.isAdministrator) {

        const formPanel = create("section", "aa-feature");

        formPanel.appendChild(
            create("span", "aa-kicker", "CURRICULUM CONFIGURATION")
        );

        formPanel.appendChild(
            create("h3", "", "Add a Learning Area")
        );

        formPanel.appendChild(
            create(
                "p",
                "aa-muted",
                "Register a new official learning area. Active records become available for class offerings and LMS activities."
            )
        );

        const codeInput = makeInput("e.g. ENG-001");
        const nameInput = makeInput("Enter learning area name");
        const descriptionInput = create("textarea", "aa-control aa-textarea");
        descriptionInput.placeholder =
            "Learning area description (optional)";
        descriptionInput.maxLength = 2000;

        const form = create("div", "aa-form-grid");

        form.appendChild(makeField("Learning Area Code", codeInput));
        form.appendChild(makeField("Learning Area Name", nameInput));
        form.appendChild(makeField("Description", descriptionInput));

        const feedback = create("p", "aa-muted", "");

        const saveButton = makeButton(
            "＋ Create Learning Area",
            "aa-btn aa-btn-primary",
            async () => {

                const code = codeInput.value.trim();
                const name = nameInput.value.trim();

                if (!code || !name) {
                    showToast(
                        "Enter both the learning-area code and name.",
                        true
                    );
                    return;
                }

                saveButton.disabled = true;
                saveButton.textContent = "Creating...";

                feedback.textContent =
                    "Saving the learning area to the institutional catalogue...";

                try {

                    const result = await gsuApiRequest({
                        action: "saveInstitutionalRecord",
                        sessionToken: SESSION_TOKEN,
                        record: {
                            recordType: "SUBJECT",
                            code: code,
                            name: name,
                            parentId: "",
                            description: descriptionInput.value.trim(),
                            status: "ACTIVE",
                            metadata: {}
                        }
                    });

                    if (!result || result.success !== true) {
                        throw new Error(
                            result && result.message
                                ? result.message
                                : "The learning area could not be created."
                        );
                    }

                    showToast(
                        result.message ||
                        "Learning area created successfully."
                    );

                    await reload();

                } catch (error) {

                    feedback.textContent = error.message;
                    showToast(error.message, true);

                } finally {

                    saveButton.disabled = false;
                    saveButton.textContent = "＋ Create Learning Area";

                }
            }
        );

        formPanel.appendChild(form);
        formPanel.appendChild(saveButton);
        formPanel.appendChild(feedback);

        content.appendChild(formPanel);
    }

    if (!available.length) {

        catalogue.appendChild(
            create(
                "div",
                "aa-empty",
                state.data.isAdministrator
                    ? "The institutional catalogue is empty. Use the form above to create the first learning area."
                    : "No learning areas are currently allocated to your account."
            )
        );

    } else {

        const grid = create("div", "aa-feature-grid");

        available.forEach(item => {

            const card = create("article", "aa-feature");

            card.appendChild(
                create("span", "aa-kicker", "OFFICIAL LEARNING AREA")
            );

            card.appendChild(
                create("h3", "", item.name || "Unnamed Learning Area")
            );

            card.appendChild(
                create(
                    "p",
                    "aa-muted",
                    item.code
                        ? "Catalogue code: " + item.code
                        : "Your allocated learning area"
                )
            );

            card.appendChild(
                create(
                    "span",
                    "aa-pill",
                    item.status || "ACTIVE"
                )
            );

            grid.appendChild(card);
        });

        catalogue.appendChild(grid);
    }

    content.appendChild(catalogue);

    const features = create("div", "aa-feature-grid");

    [
        [
            "Compulsory Learning Areas",
            "Required learning-area offerings assigned to grades and classes."
        ],
        [
            "Elective Learning Areas",
            "Optional learning-area offerings and eligibility."
        ],
        [
            "Learner Registration",
            "Learner selection and registration of approved offerings."
        ],
        [
            "Registration Approvals",
            "Verification and supervision of learner registrations."
        ]
    ].forEach(([title, description]) => {

        const card = create("article", "aa-feature");

        card.appendChild(
            create("span", "aa-kicker", "ACADEMIC PROCESS")
        );

        card.appendChild(create("h3", "", title));
        card.appendChild(create("p", "", description));

        features.appendChild(card);
    });

    content.appendChild(features);
};

    const renderLearnerRegistration = content => {
        const role = String(state.data?.role || "").toUpperCase();
        const isAdministrator = state.data?.isAdministrator === true;
        const isTeacher = role === "TEACHER";

        content.appendChild(
            sectionHeading(
                "LEARNER ENROLMENT",
                "Learning-Area Registration",
                "Manage compulsory and elective learning-area offerings and learner registration."
            )
        );

        if (!isAdministrator && !isTeacher) {
            content.appendChild(
                create(
                    "div",
                    "aa-notice",
                    "You are not authorised to access this workspace."
                )
            );
            return;
        }

        const assignments = Array.isArray(state.data?.assignments)
            ? state.data.assignments
            : [];

        const classManagerAssignments = assignments.filter(item =>
            item &&
            item.type === "CLASS_TEACHER"
        );

        if (!isAdministrator && !classManagerAssignments.length) {
            content.appendChild(
                create(
                    "div",
                    "aa-notice",
                    "Your account does not have permission to manage learning-area offerings."
                )
            );

            content.appendChild(
                create(
                    "div",
                    "aa-empty",
                    "No registration management actions are currently available."
                )
            );
            return;
        }

        const learningAreas = Array.isArray(state.data?.subjects)
            ? state.data.subjects.filter(item =>
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                item.id.trim() &&
                item.name.trim()
            )
            : [];

        const classes = Array.isArray(allClasses())
            ? allClasses()
            : [];

        if (!learningAreas.length || !classes.length) {
            content.appendChild(
                create(
                    "div",
                    "aa-notice",
                    "The registration workspace is temporarily unavailable. Please contact your system administrator."
                )
            );
            return;
        }

        const panel = create("section", "aa-panel");

        panel.appendChild(
            create(
                "h3",
                "",
                "Create learning-area offering"
            )
        );

        panel.appendChild(
            create(
                "p",
                "aa-muted",
                "Create an offering for an authorised grade, class and stream."
            )
        );

        const classSelect = makeSelect(
            classes.map(item => ({
                value: classKey(item),
                label:
                    item.grade + " / " +
                    item.className + " / " +
                    (item.stream || "No stream")
            }))
        );

        const areaSelect = makeSelect([
            {
                value: "",
                label: "Select learning area"
            },
            ...learningAreas.map(item => ({
                value: item.id,
                label: item.name
            }))
        ]);

        const categorySelect = makeSelect([
            {
                value: "COMPULSORY",
                label: "Compulsory"
            },
            {
                value: "ELECTIVE",
                label: "Elective"
            }
        ]);

        const yearInput = makeInput(
            "Academic year",
            String(new Date().getFullYear())
        );

        const form = create("div", "aa-form-grid");

        form.appendChild(
            makeField("Grade / class / stream", classSelect)
        );

        form.appendChild(
            makeField("Learning area", areaSelect)
        );

        form.appendChild(
            makeField("Registration category", categorySelect)
        );

        form.appendChild(
            makeField("Academic year", yearInput)
        );

        panel.appendChild(form);

        const submitButton = makeButton(
            "Create offering",
            "aa-btn aa-btn-primary",
            async () => {
                if (submitButton.disabled) return;

                const selectedClass = classes.find(item =>
                    classKey(item) === classSelect.value
                );

                const selectedArea = learningAreas.find(item =>
                    item.id === areaSelect.value
                );

                if (!selectedClass || !selectedArea) {
                    showToast(
                        "Select a valid class and learning area.",
                        true
                    );
                    return;
                }

                const academicYear = yearInput.value.trim();

                if (!/^[0-9]{4}$/.test(academicYear)) {
                    showToast(
                        "Enter a valid four-digit academic year.",
                        true
                    );
                    return;
                }

                if (
                    !["COMPULSORY", "ELECTIVE"].includes(
                        categorySelect.value
                    )
                ) {
                    showToast(
                        "Select a valid registration category.",
                        true
                    );
                    return;
                }

                submitButton.disabled = true;
                submitButton.textContent = "Processing...";

                try {
                    await api("createOffering", {
                        data: {
                            grade: selectedClass.grade,
                            className: selectedClass.className,
                            stream: selectedClass.stream || "",
                            academicYear: academicYear,
                            learningAreaId: selectedArea.id,
                            category: categorySelect.value
                        }
                    });

                    showToast(
                        "Learning-area offering created successfully."
                    );

                    await reload();

                } catch (error) {
                    showToast(
                        "The request could not be completed. Please verify your access and try again.",
                        true
                    );

                } finally {
                    submitButton.disabled = false;
                    submitButton.textContent = "Create offering";
                }
            }
        );

        panel.appendChild(submitButton);
        content.appendChild(panel);

        const workflow = create("section", "aa-panel");

        workflow.appendChild(
            create("h3", "", "Registration workflow")
        );

        [
            [
                "01",
                "Offering creation",
                "Authorised administrators and Class Managers create compulsory or elective offerings."
            ],
            [
                "02",
                "Learner registration",
                "Learners request registration for offerings available to their current class."
            ],
            [
                "03",
                "Registration verification",
                "Authorised Class Managers and relevant Learning Area Teachers review requests."
            ],
            [
                "04",
                "Deregistration",
                "Learners submit deregistration requests for authorised review."
            ]
        ].forEach(([number, title, description]) => {
            const row = create("div", "aa-record-row");
            const details = create("div");

            details.appendChild(
                create("strong", "", number + " · " + title)
            );

            details.appendChild(
                create("small", "", description)
            );

            row.appendChild(details);
            workflow.appendChild(row);
        });

        content.appendChild(workflow);
    };

    const renderGroups = (content, type) => {
        const title = type === "HOUSE" ? "Houses" : "Clubs & Societies";

        content.appendChild(
            sectionHeading(
                "LEARNER COMMUNITIES",
                title,
                "Review group submissions and membership details for the classes and streams available to your account."
            )
        );

        const records = (state.data.groups || []).filter(item =>
            type === "HOUSE"
                ? item.type === "HOUSE"
                : item.type === "CLUB" || item.type === "SOCIETY"
        );

        const panel = create("section", "aa-panel");
        panel.appendChild(create("h3", "", "Group register"));

        if (!records.length) {
            panel.appendChild(
                create(
                    "p",
                    "aa-muted",
                    "No " + title.toLowerCase() + " records are currently available."
                )
            );
        }

        records.forEach(item => {
            const row = create("div", "aa-record-row");
            const details = create("div");

            details.appendChild(create("strong", "", item.name));
            details.appendChild(
                create(
                    "small",
                    "",
                    item.grade + " / " + item.className +
                    " / " + (item.stream || "No stream") +
                    " · " + (item.members || []).length + " learners"
                )
            );

            row.appendChild(details);
            row.appendChild(
                create(
                    "span",
                    "aa-status aa-status-" +
                    String(item.status || "").toLowerCase(),
                    item.status
                )
            );

            if (
                state.data.isAdministrator &&
                item.status === "PENDING"
            ) {
                row.appendChild(
                    makeButton(
                        "Approve",
                        "aa-btn aa-btn-small aa-btn-primary",
                        () => reviewGroup(item.id, "APPROVED")
                    )
                );

                row.appendChild(
                    makeButton(
                        "Reject",
                        "aa-btn aa-btn-small aa-btn-danger",
                        () => reviewGroup(item.id, "REJECTED")
                    )
                );
            }

            panel.appendChild(row);
        });

        content.appendChild(panel);
    };

    // Duplicate renderGroups declaration removed.

    const renderProgression = content => {
        const role = String(
            sessionStorage.getItem("userRole") || ""
        ).trim().toUpperCase();

        if (!["TEACHER", "PARENT"].includes(role)) {
            content.appendChild(
                sectionHeading(
                    "LEARNER MOVEMENT",
                    "Learner Transfers",
                    "Transfer administration is available through Institutional Management."
                )
            );
            return;
        }

        const wrapper = create("section", "aa-panel");

        wrapper.appendChild(
            makeButton(
                "Back to Academic Workspace",
                "aa-btn aa-btn-primary",
                () => {
                    state.view = "overview";
                    render();
                }
            )
        );

        const transferRoot = create("div");
        wrapper.appendChild(transferRoot);
        content.appendChild(wrapper);

        renderInstitutionalManagementWorkspace(
            transferRoot,
            "transferRequest"
        );
    };

    const render = () => {
        const content = renderShell();

        switch (state.view) {
            case "overview":
                renderOverview(content);
                break;

            case "register":
                renderRegister(content);
                break;

            case "learning":
                renderLearningAreas(content);
                break;

            case "allocations":
                renderAllocations(content);
                break;

            case "registration":
                renderLearnerRegistration(content);
                break;

            case "clubs":
                renderGroups(content, "CLUB");
                break;

            case "houses":
                renderGroups(content, "HOUSE");
                break;

            case "monitoring":
                renderMonitoring(content);
                break;

            case "progression":
                renderProgression(content);
                break;

            default:
                renderOverview(content);
        }
    };

    const renderLearnerWorkspace = () => {
        const learnerName =
            sessionStorage.getItem("loggedUser") || "Learner";

        const learnerViews = [
            ["overview", "My Overview", "▦"],
            ["myLearningAreas", "My Learning Areas", "◈"],
            ["registerAreas", "Register Learning Areas", "☷"],
            ["myTeachers", "My Teachers", "♙"],
            ["myClubs", "Clubs & Societies", "◎"],
            ["myHouse", "My House", "⌂"],
            ["myProgress", "My Academic Progress", "↗"],
            ["transferRequest", "Learner Transfer", "⇄"]
        ];

        const learnerContent = {
            overview: {
                kicker: "LEARNER DASHBOARD",
                title: "My Academic Overview",
                description:
                    "Your personal academic workspace, learning-area registrations, academic team and learning progress.",
                panels: [
                    {
                        title: "My Class Information",
                        description:
                            "Your current grade, class, stream and assigned Class Manager will appear here."
                    },
                    {
                        title: "My Learning-Area Summary",
                        description:
                            "Your verified, pending and previously registered learning areas will appear here."
                    },
                    {
                        title: "My Academic Team",
                        description:
                            "Your Class Manager and the teachers allocated to your registered learning areas will appear here."
                    },
                    {
                        title: "My Learning Progress",
                        description:
                            "Your individual assessment performance, learning progress and teacher feedback will appear here."
                    }
                ]
            },

            myLearningAreas: {
                kicker: "MY CURRICULUM",
                title: "My Learning Areas",
                description:
                    "View your current registrations and complete learning-area registration history.",
                panels: [
                    {
                        title: "Verified Learning Areas",
                        description:
                            "Your approved and currently active learning-area registrations will appear here."
                    },
                    {
                        title: "Pending Verification",
                        description:
                            "Registrations awaiting review by the authorised Class Manager or relevant Learning Area Teacher will appear here."
                    },
                    {
                        title: "Registration History",
                        description:
                            "Your previous registrations, registration dates, academic years, verification decisions and recorded changes will be preserved here."
                    },
                    {
                        title: "Rejected or Deregistered Learning Areas",
                        description:
                            "Any rejected or formally deregistered learning areas, together with the recorded reasons and dates, will appear here."
                    }
                ]
            },

            registerAreas: {
                kicker: "REGISTRATION WORKSPACE",
                title: "Register Learning Areas",
                description:
                    "Browse the learning areas officially offered to your grade and submit eligible registration requests.",
                panels: [
                    {
                        title: "Compulsory Learning Areas",
                        description:
                            "Approved compulsory learning areas applicable to your grade will be listed here."
                    },
                    {
                        title: "Elective Learning Areas",
                        description:
                            "Approved elective offerings, eligibility requirements and available choices will be listed here."
                    },
                    {
                        title: "Registration Verification",
                        description:
                            "After registration is enabled, you will be able to track each request, its responsible verifier and the decision or feedback."
                    }
                ]
            },

            myTeachers: {
                kicker: "MY ACADEMIC TEAM",
                title: "My Teachers",
                description:
                    "Identify the academic staff responsible for your class and registered learning areas.",
                panels: [
                    {
                        title: "My Class Manager",
                        description:
                            "Your currently assigned Class Manager and authorised contact information will appear here."
                    },
                    {
                        title: "My Learning Area Teachers",
                        description:
                            "Each verified learning area will be linked to its relevant allocated teacher."
                    },
                    {
                        title: "Academic Support",
                        description:
                            "Authorised academic guidance and support information from your teaching team will appear here."
                    }
                ]
            },

            myClubs: {
                kicker: "STUDENT COMMUNITY",
                title: "Clubs & Societies",
                description:
                    "Discover school-published clubs and societies and manage your membership.",
                panels: [
                    {
                        title: "Published Clubs",
                        description:
                            "Approved and published school clubs, their descriptions, membership requirements and available membership opportunities will appear here."
                    },
                    {
                        title: "Published Societies",
                        description:
                            "Approved and published societies and their membership information will appear here."
                    },
                    {
                        title: "My Memberships",
                        description:
                            "Your membership requests, approval status and currently joined clubs or societies will appear here."
                    }
                ]
            },

            myHouse: {
                kicker: "SCHOOL COMMUNITY",
                title: "My House",
                description:
                    "View your officially assigned school house and its published information.",
                panels: [
                    {
                        title: "My Assigned House",
                        description:
                            "Your current house assignment and authorised house information will appear here."
                    },
                    {
                        title: "House Activities",
                        description:
                            "Published house activities, participation information and relevant announcements will appear here."
                    }
                ]
            },

            myProgress: {
                kicker: "ACADEMIC PERFORMANCE",
                title: "My Academic Progress",
                description:
                    "Follow your individual learning progress using verified academic records.",
                panels: [
                    {
                        title: "Learning-Area Performance",
                        description:
                            "Your individual performance in each registered learning area will appear here."
                    },
                    {
                        title: "Assessment History",
                        description:
                            "Your recorded assessments, results, dates and academic feedback will appear here."
                    },
                    {
                        title: "Progress Over Time",
                        description:
                            "Your academic performance trends and recorded improvements will be presented here."
                    },
                    {
                        title: "Teacher Feedback & Learning Support",
                        description:
                            "Published teacher feedback, identified strengths and areas requiring improvement will appear here."
                    },
                    {
                        title: "Syllabus Progress",
                        description:
                            "Published syllabus coverage and your relevant learning progress will appear here."
                    }
                ]
            }
        };

        const renderLearnerPage = async () => {
            if (!state.data) {
                container.innerHTML = "";

                const loading = create("div", "aa-loading");
                loading.appendChild(create("span", "aa-spinner"));
                loading.appendChild(
                    create("p", "", "Loading your academic records...")
                );
                container.appendChild(loading);

                try {
                    state.data = await api("getData");
                } catch (error) {
                    container.innerHTML = "";

                    const panel = create("div", "aa-error");
                    panel.appendChild(
                        create("h3", "", "Academic workspace unavailable")
                    );
                    panel.appendChild(
                        create(
                            "p",
                            "",
                            "Your academic records could not be loaded. Please try again."
                        )
                    );
                    panel.appendChild(
                        makeButton(
                            "Retry",
                            "aa-btn aa-btn-primary",
                            () => renderLearnerPage()
                        )
                    );

                    container.appendChild(panel);
                    return;
                }
            }

            if (state.view === "transferRequest") {
                container.innerHTML = "";

                const wrapper = create("div", "aa-workspace");

                wrapper.appendChild(
                    makeButton(
                        "Back to Academic Activities",
                        "aa-btn aa-btn-primary",
                        () => {
                            state.view = "overview";
                            renderLearnerPage();
                        }
                    )
                );

                const transferWorkspace = create("div");
                wrapper.appendChild(transferWorkspace);
                container.appendChild(wrapper);

                renderInstitutionalManagementWorkspace(
                    transferWorkspace,
                    "transferRequest"
                );

                return;
            }

            const data = state.data;
            const learner = data.learner || {};
            const registrations = Array.isArray(data.registrations)
                ? data.registrations
                : [];
            const offerings = Array.isArray(data.offerings)
                ? data.offerings
                : [];
            const history = Array.isArray(data.registrationHistory)
                ? data.registrationHistory
                : [];
            const teachers = Array.isArray(data.learningAreaTeachers)
                ? data.learningAreaTeachers
                : [];
            const groups = Array.isArray(data.groups)
                ? data.groups
                : [];
            const memberships = Array.isArray(data.memberships)
                ? data.memberships
                : [];

            const page = learnerContent[state.view] ||
                learnerContent.overview;

            const shell = create("div", "aa-workspace");
            const hero = create("header", "aa-hero");
            const heroCopy = create("div");

            heroCopy.appendChild(
                create(
                    "span",
                    "aa-kicker",
                    "GSU AEGIS  /  LEARNER WORKSPACE"
                )
            );

            heroCopy.appendChild(
                create("h1", "", "My Academic Workspace")
            );

            heroCopy.appendChild(
                create(
                    "p",
                    "",
                    "Welcome, " +
                    (learner.fullName || learnerName) +
                    ". Access your learning areas, academic team and school communities."
                )
            );

            hero.appendChild(heroCopy);

            const status = create("div", "aa-hero-status");
            status.appendChild(create("span", "aa-dot"));
            status.appendChild(
                document.createTextNode("Learner account")
            );

            hero.appendChild(status);
            shell.appendChild(hero);

            const navigation = create("nav", "aa-nav");
            navigation.setAttribute(
                "aria-label",
                "Learner academic navigation"
            );

            learnerViews.forEach(([key, label, icon]) => {
                const button = makeButton(
                    "",
                    state.view === key ? "active" : "",
                    () => {
                        state.view = key;
                        renderLearnerPage();
                    }
                );

                button.appendChild(
                    create("span", "aa-nav-icon", icon)
                );
                button.appendChild(
                    document.createTextNode(label)
                );

                navigation.appendChild(button);
            });

            shell.appendChild(navigation);

            const content = create("main", "aa-content");

            content.appendChild(
                sectionHeading(
                    page.kicker,
                    page.title,
                    page.description
                )
            );

            const addPanel = (heading, description) => {
                const panel = create("section", "aa-panel");
                panel.appendChild(create("h3", "", heading));

                if (description) {
                    panel.appendChild(
                        create("p", "aa-muted", description)
                    );
                }

                content.appendChild(panel);
                return panel;
            };

            const addEmpty = (panel, message) => {
                panel.appendChild(
                    create("div", "aa-empty", message)
                );
            };

            const addRecord = (panel, heading, detail, statusText) => {
                const row = create("div", "aa-record-row");
                const copy = create("div");

                copy.appendChild(create("strong", "", heading));

                if (detail) {
                    copy.appendChild(create("small", "", detail));
                }

                row.appendChild(copy);

                if (statusText) {
                    const statusClass = String(statusText)
                        .toLowerCase()
                        .replace(/[^a-z0-9_-]/g, "");

                    row.appendChild(
                        create(
                            "span",
                            "aa-status aa-status-" + statusClass,
                            statusText.replace(/_/g, " ")
                        )
                    );
                }

                panel.appendChild(row);
                return row;
            };

            const refreshLearnerData = async () => {
                state.data = await api("getData");
                await renderLearnerPage();
            };

            const runLearnerAction = async (
                event,
                operation,
                payload,
                successMessage
            ) => {
                const button = event.currentTarget;

                if (!button || button.disabled) return;

                const originalLabel = button.textContent;

                button.disabled = true;
                button.textContent = "Processing...";

                try {
                    await api(operation, payload);
                } catch (error) {
                    showToast(
                        "Your request could not be submitted. Please try again or contact School Administration.",
                        true
                    );

                    button.disabled = false;
                    button.textContent = originalLabel;
                    return;
                }

                button.textContent = "Submitted";
                showToast(successMessage);

                try {
                    await refreshLearnerData();
                } catch (error) {
                    console.error(
                        "Academic learner data refresh failed after successful submission:",
                        error
                    );

                    button.textContent = "Submitted — refresh required";

                    showToast(
                        "Your request was submitted successfully, but your records could not be refreshed. Reload your academic workspace before making another request.",
                        true
                    );
                }
            };

            if (state.view === "overview") {
                const panel = addPanel("My Class Information");

                addRecord(
                    panel,
                    learner.grade || "Grade not available",
                    (learner.className || "") +
                    (learner.stream ? " / " + learner.stream : ""),
                    "CURRENT"
                );

                const summary = addPanel("My Learning-Area Summary");

                const verified = registrations.filter(
                    item => item.status === "VERIFIED"
                ).length;

                const pending = registrations.filter(
                    item => item.status === "PENDING"
                ).length;

                addRecord(summary, "Verified learning areas", verified);
                addRecord(summary, "Pending registrations", pending);
                addRecord(
                    summary,
                    "Total registration records",
                    registrations.length
                );

                const manager = addPanel("My Class Manager");

                if (data.classManager) {
                    addRecord(
                        manager,
                        data.classManager.username,
                        "Your allocated Class Manager"
                    );
                } else {
                    addEmpty(
                        manager,
                        "A Class Manager has not been assigned to your class."
                    );
                }

                const progress = addPanel("My Academic Progress");

                addEmpty(
                    progress,
                    "Assessment results and academic progress are not currently available."
                );
            }

            if (state.view === "myLearningAreas") {
                const panel = addPanel(
                    "My Learning-Area Registrations",
                    "Your current registration records and their verification status."
                );

                if (!registrations.length) {
                    addEmpty(
                        panel,
                        "You do not have any learning-area registration records yet."
                    );
                }

                registrations.forEach(item => {
                    const row = addRecord(
                        panel,
                        item.learningArea,
                        item.grade + " / " + item.className +
                        " / " + (item.academicYear || ""),
                        item.status
                    );

                    if (item.status === "VERIFIED") {
                        row.appendChild(
                            makeButton(
                                "Request deregistration",
                                "aa-btn aa-btn-danger aa-btn-small",
                                button => runLearnerAction(
                                    button,
                                    "requestDeregistration",
                                    { registrationId: item.id },
                                    "Your deregistration request has been submitted."
                                )
                            )
                        );
                    }
                });

                const historyPanel = addPanel(
                    "Registration History",
                    "Recorded changes to your learning-area registrations."
                );

                if (!history.length) {
                    addEmpty(
                        historyPanel,
                        "No registration history is available."
                    );
                }

                history.forEach(item => {
                    addRecord(
                        historyPanel,
                        item.eventType.replace(/_/g, " "),
                        item.date
                            ? new Date(item.date).toLocaleString()
                            : "",
                        item.status || "RECORDED"
                    );
                });
            }

            if (state.view === "registerAreas") {
                const compulsory = offerings.filter(
                    item => item.category === "COMPULSORY"
                );

                const elective = offerings.filter(
                    item => item.category === "ELECTIVE"
                );

                const renderOfferings = (heading, records) => {
                    const panel = addPanel(heading);

                    if (!records.length) {
                        addEmpty(
                            panel,
                            "No offerings are currently available in this category for your class."
                        );
                        return;
                    }

                    records.forEach(item => {
                        const existing = registrations.find(registration =>
                            registration.offeringId === item.id &&
                            [
                                "PENDING",
                                "VERIFIED",
                                "PENDING_DEREGISTRATION"
                            ].includes(registration.status)
                        );

                        const row = addRecord(
                            panel,
                            item.learningArea,
                            item.grade + " / " + item.className +
                            (item.stream ? " / " + item.stream : "") +
                            " · " + item.academicYear,
                            existing
                                ? existing.status
                                : item.category
                        );

                        if (!existing) {
                            row.appendChild(
                                makeButton(
                                    "Request registration",
                                    "aa-btn aa-btn-primary aa-btn-small",
                                    button => runLearnerAction(
                                        button,
                                        "registerLearningArea",
                                        { offeringId: item.id },
                                        "Your registration request has been submitted for verification."
                                    )
                                )
                            );
                        }
                    });
                };

                renderOfferings(
                    "Compulsory Learning Areas",
                    compulsory
                );

                renderOfferings(
                    "Elective Learning Areas",
                    elective
                );
            }

            if (state.view === "myTeachers") {
                const manager = addPanel("My Class Manager");

                if (data.classManager) {
                    addRecord(
                        manager,
                        data.classManager.username,
                        data.classManager.grade + " / " +
                        data.classManager.className
                    );
                } else {
                    addEmpty(
                        manager,
                        "No Class Manager is currently assigned."
                    );
                }

                const teacherPanel = addPanel(
                    "My Learning Area Teachers",
                    "Teachers associated with your verified learning areas."
                );

                const verifiedAreas = registrations.filter(
                    item => item.status === "VERIFIED"
                );

                if (!verifiedAreas.length) {
                    addEmpty(
                        teacherPanel,
                        "Your Learning Area Teachers will appear after your registrations are verified."
                    );
                }

                verifiedAreas.forEach(registration => {
                    const teacher = teachers.find(item =>
                        item.learningArea.toLowerCase() ===
                        registration.learningArea.toLowerCase()
                    );

                    addRecord(
                        teacherPanel,
                        registration.learningArea,
                        teacher && teacher.allocationAvailable
                            ? "Allocated teacher account: " +
                                teacher.teacherUsername
                            : "A teacher allocation is not currently available."
                    );
                });
            }

            if (state.view === "myClubs") {
                const panel = addPanel(
                    "Published Clubs & Societies",
                    "Request membership in a published school group."
                );

                if (!groups.length) {
                    addEmpty(
                        panel,
                        "No clubs or societies are currently available to your class."
                    );
                }

                groups.forEach(item => {
                    const row = addRecord(
                        panel,
                        item.name,
                        item.type,
                        item.membershipStatus
                    );

                    if (
                        item.membershipStatus === "NOT_JOINED" ||
                        item.membershipStatus === "REJECTED"
                    ) {
                        row.appendChild(
                            makeButton(
                                "Request membership",
                                "aa-btn aa-btn-primary aa-btn-small",
                                button => runLearnerAction(
                                    button,
                                    "requestGroupMembership",
                                    { groupId: item.id },
                                    "Your membership request has been submitted."
                                )
                            )
                        );
                    }
                });

                const membershipPanel = addPanel("My Membership Requests");

                if (!memberships.length) {
                    addEmpty(
                        membershipPanel,
                        "You have not submitted any membership requests."
                    );
                }

                memberships.forEach(item => {
                    addRecord(
                        membershipPanel,
                        item.groupId,
                        item.requestedAt
                            ? new Date(item.requestedAt).toLocaleDateString()
                            : "",
                        item.status
                    );
                });
            }

            if (state.view === "myHouse") {
                const panel = addPanel("My Assigned House");

                if (data.house) {
                    addRecord(panel, data.house.name, "Current house assignment");
                } else {
                    addEmpty(
                        panel,
                        "A house assignment is not currently available."
                    );
                }
            }

            if (state.view === "myProgress") {
                const panel = addPanel("Academic Performance");

                addEmpty(
                    panel,
                    "Verified assessment results, learning progress and teacher feedback are not currently available."
                );
            }

            shell.appendChild(content);

            container.innerHTML = "";
            container.appendChild(shell);
        };

        renderLearnerPage();
    };

    const currentRole = String(
        sessionStorage.getItem("userRole") || ""
    ).trim().toUpperCase();

    if (currentRole === "LEARNER") {
        renderLearnerWorkspace();
        return;
    }

    await reload();
}
