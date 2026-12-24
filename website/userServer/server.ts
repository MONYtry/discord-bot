import { api, frontend, ip } from "../config.js";

const redirectPage = frontend + "/website/userServer/landingPage/ladingPage.html";

// Holt sich die ID aus der URL 
const serverId = new URLSearchParams(window.location.search).get("id");

async function getServer() {
    const servernameText = document.getElementById("serverName") as HTMLParagraphElement;

    try {
        // Falls keine Server-ID gefunden wurde
        checkServerID();

        // Holt sich eine Antwort
        const response = await fetch(api + "/auth/guilds", {
            credentials: "include"
        });

        // Falls Fehler auftrit
        if (!response.ok) {
            
            servernameText.textContent = "Bitte anmelden!";
            alert("Deine Session ist abgelaufen. Melde dich erneut an!");
            window.location.href = redirectPage;
            return;
        }

        const guilds = await response.json();
        
        // Erstellt leeres Guild-Objekt
        let guild = null;

        // Geht durch alle Server
        for (let i = 0; i < guilds.length; i++) {
            // Falls der Server übereinstimmt
            if (guilds[i].id == serverId) {
                guild = guilds[i];
                break; 
            }
        }
        // Falls kein Server gefunden wurde
        if (!guild) {
            servernameText.textContent = "Server nicht gefunden!";
            return;
        }
        // Servr-Name setzen
        servernameText.textContent = guild.name;
        
        const serverAvatar = document.getElementById("serverAvatar") as HTMLImageElement;
        if (serverAvatar) {
            // Falls der Server ein Icon hat
            if (guild.icon) {
                serverAvatar.src = `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`;
            }
            else {
                // Standard Icon
                serverAvatar.src = "https://cdn.discordapp.com/embed/avatars/0.png";
            }
            serverAvatar.style.display = "block";
        }
            
        // Läd Settings
        getSettings();
    } 
    catch (error) 
    {
        console.error("Fehler beim Laden des Servers:", error);
        servernameText.textContent = "Fehler beim Laden des Servers!";
    }
}

async function checkServerID()
{
    if (!serverId) {
        alert("Keine Server-ID gefunden!");
        return;
    }
}

async function getSettings()
{
    try { 
        checkServerID();
     
        // Sendet Anfrage
        const response = await fetch(api + "/servers/" + serverId + "/settings",
            {
                // Methode = Get <= (Holen von Infomationen)
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            });

        if (!response.ok) {
            console.error("Settings-Fehler:", response.status);
            console.error("Antwort:", await response.text());
            console.error("Retry-After:", response.headers.get("Retry-After"));
            return;
        }

        // Antwort
        const antwort = await response.json();
        
        // Kleiner Dynamischer String zur Anzeige für Ticket_Status
        var ticket_status = "Stauts: ";
        if (antwort.tickets_enabled == "1")
            ticket_status += "[✅] - Aktiviert !"
        else
            ticket_status += "[💥] - Deaktiviert!"
        
        const InputTicketSystemDisplay = document.getElementById("Input_Ticket_System_Display");
        if (!InputTicketSystemDisplay)
            return;
        InputTicketSystemDisplay.textContent = ticket_status;

        const Input_trusted_urls = document.getElementById("Input_trusted_urls") as HTMLInputElement;
        if (!Input_trusted_urls)
            return;
        Input_trusted_urls.value = (antwort.trusted_urls || []).join(",");
        Input_trusted_urls.value = Number(antwort.tickets_enabled) === 1 ? "1" : "0";
 
        const Input_Ticket = document.getElementById("Input_Ticket") as HTMLInputElement;
        if (!Input_Ticket)
            return;
        

        const Input_Admin_Perm_Roles = document.getElementById("Input_Admin_Perm_Roles") as HTMLInputElement;
        if (!Input_Admin_Perm_Roles)
            return;
        Input_Admin_Perm_Roles.value = (antwort.admin_perm_roles || []).join(",");

        const Input_Status_Channel_ID = document.getElementById("Input_Status_Channel_ID") as HTMLInputElement;
        if (!Input_Status_Channel_ID)
            return;
        Input_Status_Channel_ID.value = antwort.statusInput;

        const Input_Welcome_Channel_ID = document.getElementById("Input_Welcome_Channel_ID") as HTMLInputElement;
        if (!Input_Welcome_Channel_ID)
            return;
        Input_Welcome_Channel_ID.value = antwort.welcomeChannelInput;

        const Input_Join_Leave_Log_Channel_ID = document.getElementById("Input_Join_Leave_Log_Channel_ID") as HTMLInputElement;
        if (!Input_Join_Leave_Log_Channel_ID)
            return;
        Input_Join_Leave_Log_Channel_ID.value = antwort.join_leave_log_channel_id;

        const Input_Ban_Log_Channel_ID = document.getElementById("Input_Ban_Log_Channel_ID") as HTMLInputElement;
        if (!Input_Ban_Log_Channel_ID)
            return;
        Input_Ban_Log_Channel_ID.value = antwort.ban_channel_id;
        
        const Input_Apply_Channel_ID = document.getElementById("Input_Apply_Channel_ID") as HTMLInputElement;
        if (!Input_Apply_Channel_ID)
            return;
        Input_Apply_Channel_ID.value = antwort.apply_channel_id;
        
        const Input_Support_Channel_ID = document.getElementById("Input_Support_Channel_ID") as HTMLInputElement;
        if (!Input_Support_Channel_ID)
            return;
        Input_Support_Channel_ID.value = antwort.support_channel_id;
        
        const Input_Ticket_Log_Channel_ID = document.getElementById("Input_Ticket_Log_Channel_ID") as HTMLInputElement;
        if (!Input_Ticket_Log_Channel_ID)
            return;
        Input_Ticket_Log_Channel_ID.value = antwort.support_log_channel_id;
        
        const Input_Timeout_Channel_ID = document.getElementById("Input_Timeout_Channel_ID") as HTMLInputElement;
        if (!Input_Timeout_Channel_ID)
            return;
        Input_Timeout_Channel_ID.value = antwort.timeout_channel_id;

        const Input_Message_Log_Channel_ID = document.getElementById("Input_Message_Log_Channel_ID") as HTMLInputElement;
        if (!Input_Message_Log_Channel_ID)
            return;
        Input_Message_Log_Channel_ID.value = antwort.message_channel_id;
        
        const Input_Teamlist_Channel_ID = document.getElementById("Input_Teamlist_Channel_ID") as HTMLInputElement;
        if (!Input_Teamlist_Channel_ID)
            return;
        Input_Teamlist_Channel_ID.value = antwort.TEAMLIST_CHANNEL_ID;
        
        const Input_TeamRoles_List = document.getElementById("Input_TeamRoles_List") as HTMLInputElement;
        if (!Input_TeamRoles_List) return;
        Input_TeamRoles_List.value = (antwort.team_roles || []).join(",");
        
        const Input_Embed_Allowed_Roles_ID = document.getElementById("Input_Embed_Allowed_Roles_ID") as HTMLInputElement;
        if (!Input_Embed_Allowed_Roles_ID) return;
        Input_Embed_Allowed_Roles_ID.value = (antwort.embed_allowed_roles || []).join(",");

        const Input_Support_Role = document.getElementById("Input_Support_Role") as HTMLInputElement;
        if (!Input_Support_Role) return;
        Input_Support_Role.value = (antwort.support_roles || []).join(",");
        
        const Input_Join_Roles = document.getElementById("Input_Join_Roles") as HTMLInputElement;
        if (!Input_Join_Roles)
            return;
        Input_Join_Roles.value = (antwort.join_roles || []).join(",");
    }
    catch (error)
    {
        console.log("Es ist ein Fehler aufgetreten!", error)
    }
}


async function saveSettings() 
{
    // Nullpointer vermeiden
    checkServerID();

    // Holt sich die Eingabe-Felder
    const Input_Status_Channel_ID = document.getElementById("Input_Status_Channel_ID") as HTMLInputElement;
    if (!Input_Status_Channel_ID) return;
    const Input_Welcome_Channel_ID = document.getElementById("Input_Welcome_Channel_ID") as HTMLInputElement;
    if (!Input_Welcome_Channel_ID) return;
    const Input_Join_Leave_Log_Channel_ID = document.getElementById("Input_Join_Leave_Log_Channel_ID") as HTMLInputElement;
    if (!Input_Join_Leave_Log_Channel_ID) return;
    const Input_Ban_Channel_ID = document.getElementById("Input_Ban_Log_Channel_ID") as HTMLInputElement;
    if (!Input_Ban_Channel_ID) return;
    const Input_Apply_Channel_ID = document.getElementById("Input_Apply_Channel_ID") as HTMLInputElement;
    if (!Input_Apply_Channel_ID) return;
    const Input_Support_Channel_ID = document.getElementById("Input_Support_Channel_ID") as HTMLInputElement;
    if (!Input_Support_Channel_ID) return;
    const Input_Support_Log_Channel_ID = document.getElementById("Input_Ticket_Log_Channel_ID") as HTMLInputElement;
    if (!Input_Support_Log_Channel_ID) return;
    const Input_Timeout_Channel_ID = document.getElementById("Input_Timeout_Channel_ID") as HTMLInputElement;
    if (!Input_Timeout_Channel_ID) return;
    const Input_Message_Log_Channel_ID = document.getElementById("Input_Message_Log_Channel_ID") as HTMLInputElement;
    if (!Input_Message_Log_Channel_ID) return;
    const Input_Teamlist_Channel_ID = document.getElementById("Input_Teamlist_Channel_ID") as HTMLInputElement;
    if (!Input_Teamlist_Channel_ID) return;
    
    const Input_TeamRole = document.getElementById("Input_TeamRoles_List") as HTMLInputElement;
    if (!Input_TeamRole) return;
    const Input_Embed_Allowed_Role = document.getElementById("Input_Embed_Allowed_Roles_ID") as HTMLInputElement;
    if (!Input_Embed_Allowed_Role) return;
    const Input_Support_Role = document.getElementById("Input_Support_Role") as HTMLInputElement;
    if (!Input_Support_Role) return;
    const Input_admin_roles = document.getElementById("Input_Admin_Perm_Roles") as HTMLInputElement;
    if (!Input_admin_roles) return;
    const use_tickets = document.getElementById("Input_Ticket") as HTMLInputElement;
    if (!use_tickets) return;
    const Input_URLs = document.getElementById("Input_trusted_urls") as HTMLInputElement;
    if (!Input_URLs) return;
    const Input_Join_Roles = document.getElementById("Input_Join_Roles") as HTMLInputElement;
    if (!Input_Join_Roles) return;

    // Kleine Hilfe zum Debuggen etc.
    console.log("----- DEVELOPMENT-INFOMATION'S -----");
    console.log("Admin-Roles: " + Input_admin_roles.value);
    console.log("Tickets: " + use_tickets.value);
    console.log("Status-Channel-ID: " + Input_Status_Channel_ID.value);
    console.log("Welcome-Channel-ID: " + Input_Welcome_Channel_ID.value);
    console.log("Join_leave_log-Channel-ID: " + Input_Join_Leave_Log_Channel_ID.value);
    console.log("ban_Channel_Id_Input: " + Input_Ban_Channel_ID.value);
    console.log("Bewerbungs ID: " + Input_Apply_Channel_ID.value);
    console.log("Support ID: " + Input_Support_Channel_ID.value);
    console.log("Timeout ID: " + Input_Timeout_Channel_ID.value);
    console.log("MessageLoggingChannel: " + Input_Message_Log_Channel_ID.value);
    console.log("Input_Support_Log_Channel_ID: " + Input_Support_Log_Channel_ID.value);
    console.log("Input_Embed_Allowed_Role: " + Input_Embed_Allowed_Role.value);
    console.log("Input_Support_Role: " + Input_Support_Role.value);
    console.log("Vertraute Links: " + Input_URLs.value);
    console.log("Rollen beim betreten: " + Input_Join_Roles.value);
    console.log("Teamlist Channel: " +Input_Teamlist_Channel_ID.value);
    console.log("TeamRollen Channel: " + Input_TeamRole.value);
    console.log("Tickets aktiv: " + use_tickets.value);
    console.log("----- DEVELOPMENT-INFOMATION'S -----");
    
    const response = await fetch(
        api + "/servers/" + serverId + "/settings",
        {
            // Method POST = (Senden von Infomationen)
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },

            // Sendet angegebene Daten an das Backend 
            // Kleiner Reminder an mich selbst!!
            // Der erste Parameter muss mit dem Backend übereinstimmen!
            body: JSON.stringify({
                tickets_enabled: Number(use_tickets.value) === 1,
                Input_Status_Channel_ID: Input_Status_Channel_ID.value || null,
                Input_Welcome_Channel_ID: Input_Welcome_Channel_ID.value || null,
                Input_Ban_Channel_ID: Input_Ban_Channel_ID.value || null,
                Input_Apply_Channel_ID: Input_Apply_Channel_ID.value || null,
                support_channel_id: Input_Support_Channel_ID.value || null,
                timeout_channel_id: Input_Timeout_Channel_ID.value || null,
                message_channel_id: Input_Message_Log_Channel_ID.value || null,
                support_log_channel_id: Input_Support_Log_Channel_ID.value || null,
                Input_Join_Leave_Log_Channel_ID: Input_Join_Leave_Log_Channel_ID.value || null,
                TEAMLIST_CHANNEL_ID: Input_Teamlist_Channel_ID.value || null,
                
                // map = Entfernt Leerzeichen am Anfang und Ende
                // Filter = Entfernt Leere Array Einträge
                embed_allowed_roles: Input_Embed_Allowed_Role.value.split(",").map(id => id.trim()).filter(id => id !== ""),
                support_roles: Input_Support_Role.value.split(",").map(id => id.trim()).filter(id => id !== ""),
                admin_perm_roles: Input_admin_roles.value.split(",").map(id => id.trim()).filter(id => id !== ""),
                trusted_urls: Input_URLs.value.split(",").map(id => id.trim()).filter(id => id !== ""),
                join_roles: Input_Join_Roles.value.split(",").map(id => id.trim()).filter(id => id !== ""),
                team_roles: Input_TeamRole.value.split(",").map(id => id.trim()).filter(id => id !== "")
            })
        }
    );

    const result = await response.json();

    console.log("=== SERVER ANTWORT NACH DEM SPEICHERN ===");
    console.log(JSON.stringify(result, null, 2));

    if (response.ok) {
        alert("Einstellungen gespeichert!");
    } else {
        console.error("Speicherfehler:", result);
        alert("Speichern fehlgeschlagen: " + response.status);
    }
}

function setupEvents()
{
    const saveButton = document.getElementById("saveButton");
    if (!saveButton) return;
    saveButton.addEventListener("click", () =>{
        saveSettings();
    });
}
setupEvents();

getServer();