// Frontend auth: signup, login, role routing, and nav toggles
// Assumed endpoints (adjust if different):
//  POST /api/auth/signup { name, email, password, role }
//  POST /api/auth/login  { email, password }
// Both return: { token, user: { id, name, email, role } }

(function () {
    const STORAGE_KEY = "nsp_auth";

    function getAuth() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
        catch { return null; }
    }
    function setAuth(value) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    }
    function clearAuth() {
        localStorage.removeItem(STORAGE_KEY);
    }

    function updateNav() {
        const auth = getAuth();
        const btnLogin = document.getElementById("btn-login");
        const btnSignup = document.getElementById("btn-signup");
        const btnLogout = document.getElementById("btn-logout");
        if (auth && auth.token) {
            if (btnLogin) btnLogin.style.display = "none";
            if (btnSignup) btnSignup.style.display = "none";
            if (btnLogout) btnLogout.style.display = "inline-flex";
        } else {
            if (btnLogin) btnLogin.style.display = "inline-flex";
            if (btnSignup) btnSignup.style.display = "inline-flex";
            if (btnLogout) btnLogout.style.display = "none";
        }
    }

    function routeAfterLogin(role) {
        if (role === "teacher") {
            window.location.href = "teacher-notes.html";
        } else {
            window.location.href = "all-notes.html";
        }
    }

    async function signup(payload) {
        const res = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Signup failed: ${res.status}`);
        return await res.json();
    }

    async function login(payload) {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Login failed: ${res.status}`);
        return await res.json();
    }

    // Handle logout
    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) {
        btnLogout.addEventListener("click", function (e) {
            e.preventDefault();
            clearAuth();
            updateNav();
            window.location.href = "index.html";
        });
    }

    // Handle signup form
    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
        signupForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const form = e.currentTarget;
            const name = form.querySelector("#u-name").value.trim();
            const email = form.querySelector("#email-add").value.trim();
            const password = form.querySelector("#password").value;
            const role = (form.querySelector("#role")?.value || "student").toLowerCase();
            try {
                const data = await signup({ name, email, password, role });
                setAuth(data);
                updateNav();
                routeAfterLogin(data?.user?.role);
            } catch (err) {
                // eslint-disable-next-line no-alert
                alert("Sign up failed. Please try again.");
                // eslint-disable-next-line no-console
                console.error(err);
            }
        });
    }

    // Handle login form
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const form = e.currentTarget;
            const email = form.querySelector("#email-add").value.trim();
            const password = form.querySelector("#password").value;
            try {
                const data = await login({ email, password });
                setAuth(data);
                updateNav();
                routeAfterLogin(data?.user?.role);
            } catch (err) {
                // eslint-disable-next-line no-alert
                alert("Login failed. Please check your credentials.");
                // eslint-disable-next-line no-console
                console.error(err);
            }
        });
    }

    // Initial nav paint
    updateNav();
})();


