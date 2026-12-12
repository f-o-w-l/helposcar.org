const form = document.querySelector("#contact-form");
const status = document.querySelector("#form-status");
if (form && status) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const fields = new FormData(form);
        const submission = {
            name: String(fields.get("name") ?? ""),
            email: String(fields.get("email") ?? ""),
            message: String(fields.get("message") ?? ""),
        };
        const body = new URLSearchParams();
        body.set("name", submission.name);
        body.set("email", submission.email);
        body.set("message", submission.message);
        body.set("enablefastpriority", String(fields.get("enablefastpriority") ?? ""));
        status.textContent = "Sending...";
        try {
            const response = await fetch(form.action, { method: "POST", body });
            status.textContent = response.ok
                ? "Your message has been sent."
                : "Your message could not be sent. Please try again.";
        }
        catch {
            status.textContent = "Your message could not be sent. Please try again.";
        }
    });
}
export {};
