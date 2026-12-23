import { api, auth, clientID, MESSAGE_LOG, MESSAGE_ERROR, ELEMENT_NOT_FOUND } from "../config.js";

async function loadProfile() {
    const response = await fetch(api + auth + "/me", {
        credentials: "include"
    });
    
    if (!response.ok)
    {
        console.log("Du bist nicht Angemeldet, bitte melde dich zuerst an!");
        return false;
    }

    const user = await response.json();
    loadGuilds();
    
    console.log(user);
    const profile = document.getElementById("profile");
    if (!profile)
        return false;

    if (user.avatar) {
        const avatar = document.createElement("img");
        avatar.className = "avatar-img"
        avatar.width = 80;
        avatar.alt = "Discord-Avatar";
        avatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`;

        profile.append(avatar);
    }

    const name = document.createElement("p");
    name.textContent = "Name: " + user.username;

    const id = document.createElement("p");
    id.textContent = "Discord-ID: #" + user.id;

    profile.append(name, id);
    return true;
}


async function loadGuilds() {
    const response = await fetch(api + auth + "/guilds", {
        credentials: "include"
    });

    if (!response.ok) {
        console.log("Du bist nicht angemeldet oder die Server konnten nicht geladen werden.");
        return;
    }

    const guilds = await response.json();
    const profile = document.getElementById("guildsElement");
    if (!profile)
    {
        console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
        return;
    }

    // Geht durch alle Server
    for (const guild of guilds) {

        const card = document.createElement("div");
        card.className = "server-card";

        const name = document.createElement("h3");
        name.textContent = guild.name;

        card.append(name);

        const guildId = guild.id;
        
        card.onclick = () => {
            window.location.href = `../userServer/server.html?id=${guildId}`;
        };
        profile.append(card);
    }
}

async function logout() {
    const response = await fetch(api + auth + "/logout", { method: "POST", credentials: "include" });
    if (!response.ok)
    {
        console.log(`${MESSAGE_ERROR} Etwas ist schiefgelaufen!`);
        return;
    }
    const profile = document.getElementById("profile");
    const guildList = document.getElementById("guildsElement");
    
    if (!profile || !guildList)
    {
        console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
        return;
    }

    profile.replaceChildren();
    guildList.replaceChildren();

    console.log(`${MESSAGE_LOG} Erfolgreich abgemeldet`);
}

async function refreshProfile() {
    const profile = document.getElementById("profile");
    const guilds = document.getElementById("guildsElement");
    if (!profile || !guilds)
    {
        console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
        return;
    }

    // Cleart den gesamten Inhalt
    guilds.replaceChildren();
    profile.replaceChildren();

    console.log(`${MESSAGE_LOG} Profil wurde neugeladen!`);
    if (!await loadProfile())
    {
        console.log(`${MESSAGE_ERROR} Profil konnte nicht geladen werden`);
        const refreshButton = document.getElementById("refreshButton");
        refreshButton?.remove();
    }
    else
    {
        const refreshButton = document.createElement("button");
        refreshButton.classList = "btn";
        refreshButton.textContent = "Refresh";
        refreshButton.id = "refreshButton";
        refreshButton.addEventListener("click", () => {
            refreshProfile();
        });

        const parent = document.getElementById("actions");
        parent?.appendChild(refreshButton);
    }
}



function hookEvents()
{
    const loginButton = document.getElementById("loginButton") as HTMLLinkElement;
    const addBot = document.getElementById("addBot") as HTMLLinkElement;
    const refreshButton = document.getElementById("refreshButton");
    const logoutButton = document.getElementById("logoutButton");

    if (!addBot || !loginButton || !refreshButton || !logoutButton)
    {
        console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
        return;
    }

    refreshButton.addEventListener("click", () =>{
        refreshProfile();
    });

    loginButton.href = api + "/auth/login";
    addBot.href = clientID;

    logoutButton.addEventListener("click", () => {
        logout();
    });

}

hookEvents();
refreshProfile();
