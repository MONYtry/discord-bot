import { api, clientID, frontend, status } from "../config.js";

async function getData() {
    try {
        const response = await fetch(api + status);
        if (!response.ok) {
            console.log("Error");
        }
        const result = await response.json();

        const display_server = document.getElementById("used_by_servers");
        const display_userCount = document.getElementById("used_by_users");

        if (!display_server || !display_userCount)
            return;

        display_server.textContent = result.guild_count;
        display_userCount.textContent = result.user_count;
    }
    catch (error) {
        console.log("Error:", error);
    }
}


function replaceValues()
{
    const dashboardButton = document.getElementById("dashboardButton") as HTMLLinkElement;
    const inviteBotButton = document.getElementById("inviteBot") as HTMLLinkElement;

    if (!dashboardButton || !inviteBotButton)
        return;

    dashboardButton.href = frontend + "/website/dashboard/dashboard.html";
    inviteBotButton.href = clientID;
}
replaceValues();
getData();



