"use strict";
var isDE = true;
const translations = {
    DE: {
        title: "Server Dashboard",
        loading: "Server wird geladen...",
        back: "Zurück",
        settings: "⚙️ Bot-Einstellungen",
        maintenance: "Die Einstellungen befinden sich derzeit in Wartung und sind vorübergehend nicht verfügbar.",
        save: "💾 Einstellungen speichern",
        config: "⚙️ Bot-Konfiguration",
        configDescription: "Verwalte alle wichtigen Einstellungen deines Discord-Bots zentral und übersichtlich an einem Ort.",
        welcome: "👋 Willkommens Kanal",
        welcomeDescription: "Lege fest, in welchem Channel neue Mitglieder automatisch begrüßt werden.",
        joinLeave: "📋 Join-/Leave-Logs",
        joinLeaveDescription: "Konfiguriere den Channel, in dem Beitritte und Austritte von Mitgliedern protokolliert werden.",
        ban: "🔨 Ban-Logs",
        banDescription: "Bestimme den Channel, in dem Sperrungen von Mitgliedern protokolliert werden.",
        teamRoles: "🔨 Team-Rollen",
        teamRolesDescription: "Lege fest, welche Rollen zu deinem Server-Team gehören.",
        teamList: "🔨 Team-Liste",
        teamListDescription: "Lege fest, in welchem Channel deine Team-Liste angezeigt wird.",
        status: "📡 Status-Channel",
        statusDescription: "Lege fest, in welchem Channel der Bot seinen aktuellen Status veröffentlicht.",
        application: "📝 Bewerbungs-Channel",
        applicationDescription: "Wähle den Channel, in dem Bewerbungen eingereicht und verwaltet werden.",
        timeout: "⏳ Timeout-Logs",
        timeoutDescription: "Lege fest, in welchem Channel Timeout-Aktionen dokumentiert werden.",
        messages: "💬 Nachrichten-Logs",
        messagesDescription: "Bestimme den Channel, in dem Nachrichtenereignisse protokolliert werden.",
        tickets: "🎫 Ticket-Logs",
        ticketsDescription: "Wähle den Channel, in dem Ticket-Erstellungen und weitere Ticket-Aktionen protokolliert werden.",
        embed: "🛡️ Embed-Berechtigungen",
        embedDescription: "Lege fest, welche Rollen die Berechtigung haben, die Embed-Funktionen zu nutzen.",
        supportRole: "🧑‍💻 Support-Rolle",
        supportRoleDescription: "Wähle die Rolle aus, die für die Bearbeitung von Support-Anfragen zuständig ist.",
        supportChannel: "🆘 Support-Channel",
        supportChannelDescription: "Lege fest, in welchem Channel Support-Anfragen entgegengenommen und bearbeitet werden.",
        admin: "⚙️ Admin-Berechtigungsrollen",
        adminDescription: "Bestimme, welche Rollen administrative Berechtigungen für den Bot erhalten.",
        joinRoles: "⚙️ Join-Rollen",
        joinRolesDescription: "Lege fest, welche Rollen Mitglieder automatisch beim Beitreten auf deinem Server erhalten.",
        trustedUrls: "✅ Vertrauenswürdige URLs",
        trustedUrlsDescription: "Verwalte vertrauenswürdige URLs, die von deinem Bot als sicher eingestuft werden.",
        ticketSystem: "🎟️ Ticket-System",
        ticketSystemDescription: "Aktiviere oder deaktiviere das Ticket-System deines Bots.",
        ticketStatus: "Aktueller Status: Unbekannt",
        statistics: "📊 Server-Statistik",
        statisticsDescription: "Verfolge die Entwicklung und wichtige Kennzahlen deines Discord-Servers übersichtlich in einer Statistik.",
        channelPlaceholder: "Channel-ID eingeben",
        rolePlaceholder: "Rollen-ID eingeben ",
        rolesPlaceholder: "Rollen-IDs eingeben (mit Komma trennen)",
        joinRolesPlaceholder: "Rollen-IDs eingeben (mit Komma trennen)",
        urlsPlaceholder: "https://example.com, ...",
        ticketPlaceholder: "1 = Aktiviert, 0 = Deaktiviert",
        langDisplay: "Deutsch"
    },
    EN: {
        title: "Server Dashboard",
        loading: "Loading server...",
        back: "Back",
        settings: "⚙️ Bot Settings",
        maintenance: "The settings are currently under maintenance and temporarily unavailable.",
        save: "💾 Save Settings",
        config: "⚙️ Bot Configuration",
        configDescription: "Manage all important settings of your Discord bot centrally and clearly in one place.",
        welcome: "👋 Welcome Channel",
        welcomeDescription: "Choose the channel where new members are automatically welcomed.",
        joinLeave: "📋 Join/Leave Logs",
        joinLeaveDescription: "Configure the channel where member joins and leaves are logged.",
        ban: "🔨 Ban Logs",
        banDescription: "Choose the channel where member bans are logged.",
        teamRoles: "🔨 Team Roles",
        teamRolesDescription: "Choose which roles belong to your server team.",
        teamList: "🔨 TEAM LIST",
        teamListDescription: "Choose the channel where your team list is displayed.",
        status: "📡 Status Channel",
        statusDescription: "Choose the channel where the bot publishes its current status.",
        application: "📝 Application Channel",
        applicationDescription: "Choose the channel where applications are submitted and managed.",
        timeout: "⏳ Timeout Logs",
        timeoutDescription: "Choose the channel where timeout actions are documented.",
        messages: "💬 Message Logs",
        messagesDescription: "Choose the channel where message events are logged.",
        tickets: "🎫 Ticket Logs",
        ticketsDescription: "Choose the channel where ticket creations and other ticket actions are logged.",
        embed: "🛡️ Embed Permissions",
        embedDescription: "Choose which roles are allowed to use the embed features.",
        supportRole: "🧑‍💻 Support Role",
        supportRoleDescription: "Select the role responsible for handling support requests.",
        supportChannel: "🆘 Support Channel",
        supportChannelDescription: "Choose the channel where support requests are received and handled.",
        admin: "⚙️ Admin Permission Roles",
        adminDescription: "Choose which roles receive administrative permissions for the bot.",
        joinRoles: "⚙️ Join Roles",
        joinRolesDescription: "Choose which roles members automatically receive when joining your server.",
        trustedUrls: "✅ Trusted URLs",
        trustedUrlsDescription: "Manage trusted URLs that are considered safe by your bot.",
        ticketSystem: "🎟️ Ticket System",
        ticketSystemDescription: "Enable or disable your bot's ticket system.",
        ticketStatus: "Current status: Unknown",
        statistics: "📊 Server Statistics",
        statisticsDescription: "Track the development and important metrics of your Discord server in a clear overview.",
        channelPlaceholder: "Enter Channel ID",
        rolePlaceholder: "Enter Role ID",
        rolesPlaceholder: "Enter Role IDs",
        joinRolesPlaceholder: "Enter Role IDs (separated by commas)",
        urlsPlaceholder: "https://example.com, ...",
        ticketPlaceholder: "1 = Enabled, 0 = Disabled",
        langDisplay: "English"
    }
};
function changeLanguage() {
    isDE = !isDE;
    applyLanguage();
}
function applyLanguage() {
    const lang = isDE ? "DE" : "EN";
    // Website
    document.documentElement.lang = isDE ? "de" : "en";
    const serverTitle = document.getElementById("serverTitle");
    if (!serverTitle)
        return;
    serverTitle.textContent = translations[lang].title;
    // Buttons
    const backButton = document.getElementById("backButton");
    if (!backButton)
        return;
    backButton.textContent = translations[lang].back;
    const saveButton = document.getElementById("saveButton");
    if (!saveButton)
        return;
    saveButton.textContent = translations[lang].save;
    const translateButton = document.getElementById("translateButton");
    if (!translateButton)
        return;
    translateButton.textContent = translations[lang].langDisplay;
    // Info Cards
    const settingsTitle = document.getElementById("settingsTitle");
    if (!settingsTitle)
        return;
    settingsTitle.textContent = translations[lang].settings;
    const maintenanceDescription = document.getElementById("maintenanceDescription");
    if (!maintenanceDescription)
        return;
    maintenanceDescription.textContent = translations[lang].maintenance;
    const configTitle = document.getElementById("configTitle");
    if (!configTitle)
        return;
    configTitle.textContent = translations[lang].config;
    const configDescription = document.getElementById("configDescription");
    if (!configDescription)
        return;
    configDescription.textContent = translations[lang].configDescription;
    // Welcome
    const welcomeTitle = document.getElementById("welcomeTitle");
    if (!welcomeTitle)
        return;
    welcomeTitle.textContent = translations[lang].welcome;
    const welcomeDescription = document.getElementById("welcomeDescription");
    if (!welcomeDescription)
        return;
    welcomeDescription.textContent = translations[lang].welcomeDescription;
    // Join / Leave
    const joinLeaveTitle = document.getElementById("joinLeaveTitle");
    if (!joinLeaveTitle)
        return;
    joinLeaveTitle.textContent = translations[lang].joinLeave;
    const joinLeaveDescription = document.getElementById("joinLeaveDescription");
    if (!joinLeaveDescription)
        return;
    joinLeaveDescription.textContent = translations[lang].joinLeaveDescription;
    // Ban
    const banTitle = document.getElementById("banTitle");
    if (!banTitle)
        return;
    banTitle.textContent = translations[lang].ban;
    const banDescription = document.getElementById("banDescription");
    if (!banDescription)
        return;
    banDescription.textContent = translations[lang].banDescription;
    // Team Roles
    const TeamRoles_Title = document.getElementById("TeamRoles_Title");
    if (!TeamRoles_Title)
        return;
    TeamRoles_Title.textContent = translations[lang].teamRoles;
    const TeamRoles_Description = document.getElementById("TeamRoles_Description");
    if (!TeamRoles_Description)
        return;
    TeamRoles_Description.textContent = translations[lang].teamRolesDescription;
    // Team List
    const teamListTitle = document.getElementById("teamListTitle");
    if (!teamListTitle)
        return;
    teamListTitle.textContent = translations[lang].teamList;
    const teamListDescription = document.getElementById("teamListDescription");
    if (!teamListDescription)
        return;
    teamListDescription.textContent = translations[lang].teamListDescription;
    // Status
    const statusTitle = document.getElementById("statusTitle");
    if (!statusTitle)
        return;
    statusTitle.textContent = translations[lang].status;
    const statusDescription = document.getElementById("statusDescription");
    if (!statusDescription)
        return;
    statusDescription.textContent = translations[lang].statusDescription;
    // Applications
    const applicationTitle = document.getElementById("applicationTitle");
    if (!applicationTitle)
        return;
    applicationTitle.textContent = translations[lang].application;
    const applicationDescription = document.getElementById("applicationDescription");
    if (!applicationDescription)
        return;
    applicationDescription.textContent = translations[lang].applicationDescription;
    // Timeout
    const timeoutTitle = document.getElementById("timeoutTitle");
    if (!timeoutTitle)
        return;
    timeoutTitle.textContent = translations[lang].timeout;
    const timeoutDescription = document.getElementById("timeoutDescription");
    if (!timeoutDescription)
        return;
    timeoutDescription.textContent = translations[lang].timeoutDescription;
    // Messages
    const messagesTitle = document.getElementById("messagesTitle");
    if (!messagesTitle)
        return;
    messagesTitle.textContent = translations[lang].messages;
    const messagesDescription = document.getElementById("messagesDescription");
    if (!messagesDescription)
        return;
    messagesDescription.textContent = translations[lang].messagesDescription;
    // Tickets
    const ticketsTitle = document.getElementById("ticketsTitle");
    if (!ticketsTitle)
        return;
    ticketsTitle.textContent = translations[lang].tickets;
    const ticketsDescription = document.getElementById("ticketsDescription");
    if (!ticketsDescription)
        return;
    ticketsDescription.textContent = translations[lang].ticketsDescription;
    // Embed
    const embedTitle = document.getElementById("embedTitle");
    if (!embedTitle)
        return;
    embedTitle.textContent = translations[lang].embed;
    const embedDescription = document.getElementById("embedDescription");
    if (!embedDescription)
        return;
    embedDescription.textContent = translations[lang].embedDescription;
    // Support
    const supportRoleTitle = document.getElementById("supportRoleTitle");
    if (!supportRoleTitle)
        return;
    supportRoleTitle.textContent = translations[lang].supportRole;
    const supportRoleDescription = document.getElementById("supportRoleDescription");
    if (!supportRoleDescription)
        return;
    supportRoleDescription.textContent = translations[lang].supportRoleDescription;
    const supportChannelTitle = document.getElementById("supportChannelTitle");
    if (!supportChannelTitle)
        return;
    supportChannelTitle.textContent = translations[lang].supportChannel;
    const supportChannelDescription = document.getElementById("supportChannelDescription");
    if (!supportChannelDescription)
        return;
    supportChannelDescription.textContent = translations[lang].supportChannelDescription;
    // Admin
    const adminTitle = document.getElementById("adminTitle");
    if (!adminTitle)
        return;
    adminTitle.textContent = translations[lang].admin;
    const adminDescription = document.getElementById("adminDescription");
    if (!adminDescription)
        return;
    adminDescription.textContent = translations[lang].adminDescription;
    // Join Roles
    const joinRolesTitle = document.getElementById("joinRolesTitle");
    if (!joinRolesTitle)
        return;
    joinRolesTitle.textContent = translations[lang].joinRoles;
    const joinRolesDescription = document.getElementById("joinRolesDescription");
    if (!joinRolesDescription)
        return;
    joinRolesDescription.textContent = translations[lang].joinRolesDescription;
    // Trusted URLs
    const trustedUrlsTitle = document.getElementById("trustedUrlsTitle");
    if (!trustedUrlsTitle)
        return;
    trustedUrlsTitle.textContent = translations[lang].trustedUrls;
    const trustedUrlsDescription = document.getElementById("trustedUrlsDescription");
    if (!trustedUrlsDescription)
        return;
    trustedUrlsDescription.textContent = translations[lang].trustedUrlsDescription;
    // Ticket System
    const ticketSystemTitle = document.getElementById("ticketSystemTitle");
    if (!ticketSystemTitle)
        return;
    ticketSystemTitle.textContent = translations[lang].ticketSystem;
    const ticketSystemDescription = document.getElementById("ticketSystemDescription");
    if (!ticketSystemDescription)
        return;
    ticketSystemDescription.textContent = translations[lang].ticketSystemDescription;
    const Input_Ticket_System_Display = document.getElementById("Input_Ticket_System_Display");
    if (!Input_Ticket_System_Display)
        return;
    Input_Ticket_System_Display.textContent = translations[lang].ticketStatus;
    // Statistics
    const statisticsTitle = document.getElementById("statisticsTitle");
    if (!statisticsTitle)
        return;
    statisticsTitle.textContent = translations[lang].statistics;
    const statisticsDescription = document.getElementById("statisticsDescription");
    if (!statisticsDescription)
        return;
    statisticsDescription.textContent = translations[lang].statisticsDescription;
    // Placeholders
    const Input_Welcome_Channel_ID = document.getElementById("Input_Welcome_Channel_ID");
    if (!Input_Welcome_Channel_ID)
        return;
    Input_Welcome_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Join_Leave_Log_Channel_ID = document.getElementById("Input_Join_Leave_Log_Channel_ID");
    if (!Input_Join_Leave_Log_Channel_ID)
        return;
    Input_Join_Leave_Log_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Ban_Log_Channel_ID = document.getElementById("Input_Ban_Log_Channel_ID");
    if (!Input_Ban_Log_Channel_ID)
        return;
    Input_Ban_Log_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_TeamRoles_List = document.getElementById("Input_TeamRoles_List");
    if (!Input_TeamRoles_List)
        return;
    Input_TeamRoles_List.placeholder = translations[lang].rolesPlaceholder;
    const Input_Teamlist_Channel_ID = document.getElementById("Input_Teamlist_Channel_ID");
    if (!Input_Teamlist_Channel_ID)
        return;
    Input_Teamlist_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Status_Channel_ID = document.getElementById("Input_Status_Channel_ID");
    if (!Input_Status_Channel_ID)
        return;
    Input_Status_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Apply_Channel_ID = document.getElementById("Input_Apply_Channel_ID");
    if (!Input_Apply_Channel_ID)
        return;
    Input_Apply_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Timeout_Channel_ID = document.getElementById("Input_Timeout_Channel_ID");
    if (!Input_Timeout_Channel_ID)
        return;
    Input_Timeout_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Message_Log_Channel_ID = document.getElementById("Input_Message_Log_Channel_ID");
    if (!Input_Message_Log_Channel_ID)
        return;
    Input_Message_Log_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Ticket_Log_Channel_ID = document.getElementById("Input_Ticket_Log_Channel_ID");
    if (!Input_Ticket_Log_Channel_ID)
        return;
    Input_Ticket_Log_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Embed_Allowed_Roles_ID = document.getElementById("Input_Embed_Allowed_Roles_ID");
    if (!Input_Embed_Allowed_Roles_ID)
        return;
    Input_Embed_Allowed_Roles_ID.placeholder = translations[lang].rolesPlaceholder;
    const Input_Support_Role = document.getElementById("Input_Support_Role");
    if (!Input_Support_Role)
        return;
    Input_Support_Role.placeholder = translations[lang].rolePlaceholder;
    const Input_Support_Channel_ID = document.getElementById("Input_Support_Channel_ID");
    if (!Input_Support_Channel_ID)
        return;
    Input_Support_Channel_ID.placeholder = translations[lang].channelPlaceholder;
    const Input_Admin_Perm_Roles = document.getElementById("Input_Admin_Perm_Roles");
    if (!Input_Admin_Perm_Roles)
        return;
    Input_Admin_Perm_Roles.placeholder = translations[lang].rolesPlaceholder;
    const Input_Join_Roles = document.getElementById("Input_Join_Roles");
    if (!Input_Join_Roles)
        return;
    Input_Join_Roles.placeholder = translations[lang].joinRolesPlaceholder;
    const Input_trusted_urls = document.getElementById("Input_trusted_urls");
    if (!Input_trusted_urls)
        return;
    Input_trusted_urls.placeholder = translations[lang].urlsPlaceholder;
    const Input_Ticket = document.getElementById("Input_Ticket");
    if (!Input_Ticket)
        return;
    Input_Ticket.placeholder = translations[lang].ticketPlaceholder;
}
applyLanguage();
