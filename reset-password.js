import { supabase } from "./supabaseClient.js";

const resetForm = document.querySelector("#reset-password-form");
const newPasswordInput = document.querySelector("#new-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const resetButton = document.querySelector("#reset-password-button");
const resetMessage = document.querySelector("#reset-message");
const recoveryStatus = document.querySelector("#recovery-status");
let recoveryEventReceived = false;

function showRecoveryStatus(message, type = "info") {
    recoveryStatus.textContent = message;
    recoveryStatus.className = `form-message is-${type}`;
    recoveryStatus.hidden = false;
}

function showResetMessage(message) {
    resetMessage.textContent = message;
    resetMessage.hidden = false;
}

function showResetForm() {
    recoveryStatus.hidden = true;
    resetForm.hidden = false;
}

function setLoading(isLoading) {
    resetButton.disabled = isLoading;
    resetButton.textContent = isLoading ? "Saving password..." : "Save new password";
}

supabase.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
        recoveryEventReceived = true;
        showResetForm();
    }
});

async function initializeRecovery() {
    const urlParameters = new URLSearchParams(
        `${window.location.search.slice(1)}&${window.location.hash.slice(1)}`
    );
    if (urlParameters.has("error") || urlParameters.has("error_description")) {
        showRecoveryStatus("This recovery link is invalid or expired. Request a new recovery email.", "error");
        return;
    }

    try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
            throw sessionError;
        }

        if (!sessionData.session) {
            if (!recoveryEventReceived) {
                showRecoveryStatus("This recovery link is invalid or expired. Request a new recovery email.", "error");
            }
            return;
        }

        const { data, error } = await supabase.auth.getUser();
        if (error) {
            throw error;
        }
        if (!data.user) {
            showRecoveryStatus("This recovery link is invalid or expired. Request a new recovery email.", "error");
            return;
        }

        showResetForm();
    } catch (error) {
        console.error("Could not verify the password recovery session.", error);
        showRecoveryStatus("We could not verify this recovery link. Request a new recovery email and try again.", "error");
    }
}

resetForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    resetMessage.hidden = true;

    if (!resetForm.reportValidity()) {
        return;
    }

    const newPassword = newPasswordInput.value;
    if (newPassword !== confirmPasswordInput.value) {
        showResetMessage("The passwords do not match.");
        confirmPasswordInput.focus();
        return;
    }

    setLoading(true);
    try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
            showResetMessage(error.message || "We could not update your password. Try again.");
            return;
        }

        resetForm.reset();
        const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
        if (signOutError) {
            console.error("Password was updated, but the recovery session could not be cleared.", signOutError);
        }
        window.location.replace(new URL("./admin.html", window.location.href).href);
    } catch (error) {
        console.error("Password update failed.", error);
        showResetMessage("We could not update your password. Check your connection and try again.");
    } finally {
        setLoading(false);
    }
});

initializeRecovery();
