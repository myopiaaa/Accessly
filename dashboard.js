async function loadDashboard() {
    try {
        const response = await fetch("/profile");
        const data = await response.json();

        if (!response.ok) {
            window.location.href = "/signin.html";
            return;
        }

        const fullName = data.full_name;
        const firstName = fullName.split(" ")[0];

        document.getElementById("sidebarName").textContent = fullName;
        document.getElementById("topbarName").textContent = fullName;

        const initials = fullName
            .split(" ")
            .map(name => name[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();

        document.getElementById("sidebarAvatar").textContent = initials;
        document.getElementById("topbarAvatar").textContent = initials;

        const hour = new Date().getHours();
        let greeting;

        if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 18) {
            greeting = "Good afternoon";
        } else {
            greeting = "Good evening";
        }

        document.getElementById("welcomeMessage").textContent =
            `${greeting}, ${firstName}!`;

        document.getElementById("dashboardDate").textContent =
            new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });

        document.getElementById("pendingCount").textContent = 0;
        document.getElementById("approvedCount").textContent = 0;
        document.getElementById("borrowedCount").textContent = 0;
        document.getElementById("overdueCount").textContent = 0;

    } catch (error) {
        console.error("Dashboard loading error:", error);
        document.getElementById("welcomeMessage").textContent =
            "Unable to load dashboard.";
    }
}

loadDashboard();