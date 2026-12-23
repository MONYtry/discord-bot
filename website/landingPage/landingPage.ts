import { api, clientID, ELEMENT_NOT_FOUND, frontend, MESSAGE_ERROR, status } from "../config.js";

async function getData() 
{
    try {
        const response = await fetch(api + status);
        if (!response.ok) {
            console.log("Error");
            return false;
        }
        const result = await response.json();

        const display_server = document.getElementById("used_by_servers");
        const display_userCount = document.getElementById("used_by_users");

        if (!display_server || !display_userCount)
        {
            console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
            return false;
        }

        display_server.textContent = result.guild_count;
        display_userCount.textContent = result.user_count;
        return true;
    }
    catch (error) {
        console.log("Error:", error);
        return false;
    }
}


function setupEvents()
{
    const dashboardButton = document.getElementById("dashboardButton") as HTMLLinkElement;
    const inviteBotButton = document.getElementById("inviteBot") as HTMLLinkElement;
    const getStartedButton = document.getElementById("inviteBotGetStarted") as HTMLLinkElement;

    if (!dashboardButton || !inviteBotButton || !getStartedButton)
        return;

    dashboardButton.href = frontend + "/website/dashboard/dashboard.html";
    inviteBotButton.href = clientID;
    getStartedButton.href = clientID;
}

async function checkIfAvailable()
{
    const statusDisplay = document.getElementById("onlineStatus");
    if (!statusDisplay)
        return;

    if (await getData())    
        statusDisplay.textContent = "🟢 Erreichbar";
    else
        statusDisplay.textContent = "🟥 Nicht erreichbar";
}

setupEvents();
checkIfAvailable();

