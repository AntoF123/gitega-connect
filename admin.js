import { supabase } from "./supabaseClient.js";

const loginForm = document.querySelector("#admin-login-form");
const loginButton = document.querySelector("#login-button");
const loginMessage = document.querySelector("#login-message");
const emailInput = document.querySelector("#admin-email");
const forgotPasswordButton = document.querySelector("#forgot-password-button");
const originalButtonText = loginButton.textContent;
const originalRecoveryButtonText = forgotPasswordButton.textContent;

function isAdministrator(user) {
    return user?.app_metadata?.role === "admin";
}

function showMessage(message, type = "error") {
    loginMessage.textContent = message;
    loginMessage.className = `form-message is-${type}`;
    loginMessage.hidden = false;
}

function setLoading(isLoading) {
    loginButton.disabled = isLoading;
    loginButton.textContent = isLoading ? "Signing in..." : originalButtonText;
}

async function getVerifiedUser() {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
        throw sessionError;
    }

    if (!sessionData.session) {
        return null;
    }

    const { data, error } = await supabase.auth.getUser();
    if (error) {
        throw error;
    }

    return data.user;
}

async function redirectExistingAdministrator() {
    try {
        const user = await getVerifiedUser();
        if (isAdministrator(user)) {
            window.location.replace(new URL("./admin-dashboard.html", window.location.href).href);
        } else if (user) {
            showMessage("This account is signed in but is not authorized for administrator access.");
        }
    } catch (error) {
        console.error("Could not verify the current administrator session.", error);
        showMessage("We could not verify your session. Check your connection and try again.");
    }
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginMessage.hidden = true;

    if (!loginForm.reportValidity()) {
        return;
    }

    const formData = new FormData(loginForm);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setLoading(true);
    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            showMessage(error.message === "Invalid login credentials"
                ? "The email address or password is incorrect."
                : "We could not sign you in. Check your details and try again.");
            return;
        }

        if (!isAdministrator(data.user)) {
            const { error: signOutError } = await supabase.auth.signOut();
            if (signOutError) {
                console.error("Could not clear the unauthorized session.", signOutError);
            }
            showMessage("This account is not authorized for administrator access.");
            return;
        }

        window.location.assign(new URL("./admin-dashboard.html", window.location.href).href);
    } catch (error) {
        console.error("Administrator sign-in request failed.", error);
        showMessage("We could not reach Supabase Auth. Check your connection and try again.");
    } finally {
        setLoading(false);
    }
});

forgotPasswordButton.addEventListener("click", async () => {
    loginMessage.hidden = true;
    if (!emailInput.checkValidity()) {
        emailInput.reportValidity();
        return;
    }

    forgotPasswordButton.disabled = true;
    forgotPasswordButton.textContent = "Sending recovery email...";
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(emailInput.value.trim(), {
            redirectTo: new URL("./reset-password.html", window.location.href).href
        });
        if (error) {
            throw error;
        }

        showMessage("If an account exists for that email, a recovery link will be sent.", "success");
    } catch (error) {
        console.error("Could not send the password recovery email.", error);
        showMessage("We could not send a recovery email. Check your connection and try again.");
    } finally {
        forgotPasswordButton.disabled = false;
        forgotPasswordButton.textContent = originalRecoveryButtonText;
    }
});

if (new URLSearchParams(window.location.search).get("access") === "denied") {
    showMessage("This account is not authorized for administrator access.");
}

redirectExistingAdministrator();
