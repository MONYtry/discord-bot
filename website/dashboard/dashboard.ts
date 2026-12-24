import { api, auth, clientID, MESSAGE_LOG, MESSAGE_ERROR, ELEMENT_NOT_FOUND, frontend, loginPath } from "../config.js";

async function loadProfile() {
    let response: Response;
    try 
    {
        response = await fetch(api + auth + "/me", {
            credentials: "include"
        });
        
        if (!response.ok)
        {
            console.log("Du bist nicht Angemeldet, bitte melde dich zuerst an!");
            return false;
        }
    }
    catch (error)
    {
        console.error(`${MESSAGE_ERROR} Konnte nicht fetchen`);
        return;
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
    const actions = document.getElementById("actions");
    actions?.replaceChildren();

    // Cleart den gesamten Inhalt
    guilds.replaceChildren();
    profile.replaceChildren();
    
    const returnButton = document.createElement("a") as HTMLAnchorElement;
    returnButton.textContent = "Go Back";
    returnButton.href = frontend + "/website/landingPage/landingPage.html";
    returnButton.classList = "btn primary";

    actions?.appendChild(returnButton);

    console.log(`${MESSAGE_LOG} Profil wurde neugeladen!`);
    if (!await loadProfile())
    {
        console.log(`${MESSAGE_ERROR} Profil konnte nicht geladen werden`);
        const refreshButton = document.getElementById("refreshButton");
        refreshButton?.remove();

        const logoutButton = document.getElementById("logoutButton");
        logoutButton?.remove();
        
        const loginButton = document.createElement("a") as HTMLAnchorElement;
        loginButton.href = api + loginPath;
        loginButton.classList = "btn primary";
        loginButton.textContent = "Login";

        const parent = document.getElementById("actions");
        parent?.appendChild(loginButton);

        const infoText = document.createElement("p");
        infoText.textContent = "Bitte melde dich zuvor an!";
        infoText.id = "infotext";
        document.body.appendChild(infoText);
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

        const addBotButton: HTMLAnchorElement = document.createElement("a");
        addBotButton.textContent = "Add Bot";
        addBotButton.classList = "btn";
        addBotButton.id = "addBot";
        addBotButton.href = clientID;

        const logoutButton = document.createElement("button");
        logoutButton.id = "logoutButton";
        logoutButton.classList = "btn";
        logoutButton.textContent = "Logout";
        logoutButton.addEventListener("click", () =>{
            logout();
        });

        

        const parent = document.getElementById("actions");
        if (!parent) {
            console.error("Element #actions nicht gefunden!");
            return;
        }
        
        parent?.appendChild(logoutButton);
        parent?.appendChild(addBotButton);
        parent?.appendChild(refreshButton);


        const infoText = document.getElementById("infotext");
        infoText?.remove();
    }
}



function hookEvents()
{
    const loginButton = document.getElementById("loginButton") as HTMLLinkElement;

    if (!loginButton)
    {
        console.log(`${MESSAGE_ERROR} ${ELEMENT_NOT_FOUND}`);
        return;
    }

    loginButton.href = api + "/auth/login";
}

hookEvents();
refreshProfile();
