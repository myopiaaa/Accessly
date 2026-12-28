
const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");

async function loadProfile() {
    try {
        const response = await fetch("/profile");

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message;
            return;
        }

        document.getElementById("student_id").value = data.student_id;
        document.getElementById("full_name").value = data.full_name;
        document.getElementById("email").value = data.email;
        document.getElementById("course").value = data.course;
        document.getElementById("section").value = data.section;

        document.getElementById("displayName").textContent = data.full_name;

    } catch (error) {
        message.textContent = "Unable to load profile.";
    }
}

profileForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const updatedProfile = {
        full_name: document.getElementById("full_name").value,
        course: document.getElementById("course").value,
        section: document.getElementById("section").value
    };

    try {
        const response = await fetch("/profile", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedProfile)
        });

        const data = await response.json();

        if (response.ok) {
            message.style.color = "green";
            message.textContent = data.message;

            document.getElementById("displayName").textContent =
                updatedProfile.full_name;
        } else {
            message.style.color = "red";
            message.textContent = data.message;
        }

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Something went wrong.";
    }
});

loadProfile();
