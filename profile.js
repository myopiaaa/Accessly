
const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");

const editButton = document.getElementById("editButton");
const saveContainer = document.getElementById("saveContainer");

const courseInput = document.getElementById("course");
const sectionInput = document.getElementById("section");

editButton.addEventListener("click", function () {
    courseInput.readOnly = false;
    sectionInput.readOnly = false;

    saveContainer.style.display = "flex";
    editButton.style.display = "none";
});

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
        courseInput.value = data.course;
        sectionInput.value = data.section;

        document.getElementById("displayName").textContent = data.full_name;
        document.getElementById("sidebarName").textContent = data.full_name;

        document.getElementById("sidebarAvatar").textContent =
            data.full_name.split(" ")
                .map(name => name[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

    } catch (error) {
        console.error("Profile loading error:", error);
        message.textContent = "Unable to load profile.";
    }
}

profileForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const updatedProfile = {
        course: courseInput.value,
        section: sectionInput.value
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

            courseInput.readOnly = true;
            sectionInput.readOnly = true;

            saveContainer.style.display = "none";
            editButton.style.display = "inline-block";

        } else {
            message.style.color = "red";
            message.textContent = data.message;
        }

    } catch (error) {
        console.error("Profile update error:", error);
        message.style.color = "red";
        message.textContent = "Something went wrong.";
    }
});

loadProfile();
