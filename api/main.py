from __future__ import annotations
import os
import time

from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import RedirectResponse
import httpx

from urllib.parse import urlencode
from starlette.middleware.sessions import SessionMiddleware
import secrets
from dotenv import load_dotenv
import asyncio
from typing import Optional

from api.database import (
    DB_PATH,
    get_total_tickets,
    get_open_tickets,
    get_closed_tickets,
    save_ticket_setting,
    get_ticket_setting,
    get_value_channel,
    set_value_channel,
    get_member_history,
    set_role_id_list,
    get_role_id_list,
    get_trusted_urls,
    set_trusted_urls
)

load_dotenv()
CLIENT_ID = os.getenv("DISCORD_CLIENT_ID")
CLIENT_SECRET = os.getenv("DISCORD_CLIENT_SECRET")
REDIRECT_URI = os.getenv("DISCORD_REDIRECT_URI")
SESSION_SECRET = os.getenv("SESSION_SECRET")

FRONTEND_PORT = os.getenv("FRONTEND_PORT")
FRONTEND_URL = os.getenv("FRONTEND_URL")
BACKEND_URL = os.getenv("BACKEND_URL","http://127.0.0.1:8800")

app = FastAPI()

app.add_middleware(
    SessionMiddleware,
    secret_key=SESSION_SECRET,
    same_site="lax",
    max_age=2592000, # 30 Tage
    https_only=False
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        f"{FRONTEND_URL}",
        f"http://127.0.0.1:{FRONTEND_PORT}",
        f"http://localhost:{FRONTEND_PORT}"
    ],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)

# Type of Request.session, new definition to make it less confusing
Session: type = dict[str, any]

bot = None
start_time = None
saved_tokens = []

# Key is token, Value is Cached Result
cacheList: dict[str, DiscordCache] = {}
CACHE_TIME = 60 # seconds
RETRY_DELAY = 0.1 # seconds
CACHE_CLEAR_TIME = 1 # minutes

class DiscordCache:
    def __init__(self, token: str):
        self.token = token
        self.cachedResponse: Optional[httpx.Response] = None
        self.cacheValidUntil: int = 0
        self.lock = asyncio.Lock()

    @staticmethod
    async def autoclear():
        global cacheList
        print("Auto-Clear wurde gestartet " + str(cacheList))
        while (True):
            await asyncio.sleep(60 * CACHE_CLEAR_TIME)
            cacheList.clear()
            print("Globale-Cache wurde gecleared")

    @staticmethod # <- wird genutzt um es ohne self aufzurufen
    def getCache(token: str) -> DiscordCache:
        # Wenn der Token innerhalb der Liste ist
        if token in cacheList.keys():
            return cacheList.get(token)
        
        # Erstellt anhand des Tokens eine cache
        cache = DiscordCache(token)
        
        # Fügt die Cache der Liste hinzu
        cacheList[token] = cache
        return cache

    # Definiert eine Variable (Lesen)
    def getCacheTimeRemaining(self) -> bool:
        return self.cacheValidUntil - time.time()
    
    # Definierung von der Nutzung der Variable (Schreiben)
    def setCacheTimeRemaining(self, remaining: int):
        # Holt sich die aktuelle Zeit und rechnet übrige Zeit hinzu
        self.cacheValidUntil = time.time() + remaining

    # -> definiert das es eine httpx.Response zurück gibt
    async def getGuildResponse(self) -> httpx.Response:
        async with self.lock:
            # Falls etwas gecached ist und auch Zeit noch nicht abgelaufen ist
            if not self.cachedResponse is None and self.getCacheTimeRemaining() >= 0:
                return self.cachedResponse
            
            # Erneutes cachen 
            response = await self._fetchResponse()

            # Falls es erfolgreich ist
            self.cachedResponse = response
            self.setCacheTimeRemaining(CACHE_TIME)
        return response

    async def _fetchResponse(self) -> httpx.Response:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://discord.com/api/v10/users/@me/guilds",
                headers={"Authorization": f"Bearer {self.token}"}
            )
        # Falls Rate-Limited wird
        if response.status_code == 429:
            # Holt sich den Value (Retry-After) als Float, nutzung eines default-values
            retry_after: float = float(response.headers.get("Retry-After", 0))
            if retry_after <= 0:
                print("[DiscordCache]: WARING: Retry-After <= 0")

            # Wartet solange Rate-Limitiert ist
            print(f"[DiscordCache]: Retrying fetch after {retry_after + RETRY_DELAY} seconds")
            await asyncio.sleep(retry_after + RETRY_DELAY)
            
            # Fetched antwort
            response = await self._fetchResponse()
        return response

def set_bot(discord_bot):
    global bot,start_time
    bot = discord_bot
    start_time = time.time()

# STARTING COMMAND:
# python -m uvicorn api.main:app --reload
# unvicorn = Startet Webserver
# api.main = Sucht in dem Ordner (API) eine Datei (main)
# :app verwendet die Variable app
# --reload = Startet die API neu bei Code änderungen

# Registriert eine Route für HTTP-GET Anfragen an /
# "/" = standard request (home)
@app.get("/")
def home(): # home() wird aufgerufen sobald API gecalled wird
    return{"message": "API erreichbar!"}


def getTime():
    # Rechnet von der aktuellen Zeit - start_time
    uptime_seconds = int(time.time() - start_time)
    
    # Durch // wird keine Kommazahl gemacht
    days = uptime_seconds // 86400
    # Gibt den Wert der Division zurück und nutzt diesen
    hours = (uptime_seconds % 86400) // 3600
    minutes = (uptime_seconds % 3600) // 60
    seconds = uptime_seconds % 60

    uptime = f"{days}d {hours}h {minutes}m {seconds}s"
    return uptime

def getBotOnline():
    if bot is None:
        #print("Bot wurde nicht geladen!")
        return False
    if bot.is_ready() is False:
        #print("Bot wurde nicht geladen!")     
        return False       
    return True

def getMembersCount():
    # Setzt Member_Count auf 0
    member_count = 0
    
    # Geht durch alle Server
    for server in bot.guilds:
    
        # Holt sich die Mitglieder-Anzahl
        # Falls Fehler Auftritt setzt es 0
        member_count += server.member_count or 0
    return member_count

@app.get("/status")
def status():
    if getBotOnline() is False:
        return {
            "bot_online": False,
            "message": "Bot hasn't loaded"
        }
    
    # Holt sich die Latency des Bot's    
    raw_ping = bot.latency
    
    # Rundet den Ping ab
    ping = round(raw_ping * 1000)

    # Übergibt die Infos an die API
    return {
            "bot_online": True,
            "username": str(bot.user),
            "ping_ms": ping,
            "uptime": getTime(),
            "api_status": "online",
            "message": "Bot ist online"
        }

@app.get("/config")
def config():
    return {
        "apiBase": BACKEND_URL
    }

@app.get("/stats")
def stats():
    if getBotOnline() is False:
        return {
            "message": "Bot hasn't loaded"
        }
    
    # Gibt Statistiken zurück
    return {
        "guild_count": len(bot.guilds),
        "user_count": getMembersCount(),
        "cog_count": len(bot.extensions),
        "open_tickets": get_open_tickets(),
        "total_tickets": get_total_tickets(),
        "total_closed_tickets": get_closed_tickets()
    }

@app.get("/guilds")
def guilds():
    if getBotOnline() is False:
        return {
            "message": "Bot hasn't loaded"
        }
    # Erstellt leeren-Array
    guild_list = []

    # Geht durch alle Server (Wo der Bot drauf ist)
    for server in bot.guilds:
        # Fügt Infomationen in Array
        guild_list.append({
            "id": str(server.id),
            "name": server.name,
            "member_count": server.member_count
        })
    # Gibt Array-Infos zurück
    return {
        "guild_count":  len(guild_list),
        "guilds": guild_list
    }

@app.get("/commands")
def commands():

    if getBotOnline() is False:
        return {"message": "Hey it looks like the Bot isn't reachable"}
    
    command_list = []

    # Geht durch jeden Eintrag (Geladene Discord Commands)
    for command in bot.tree.get_commands():
        # Fügt Discord-Commands in Array ein
        command_list.append({
            "name": command.name,
            "description": command.description
        })

    # Gibt Liste zurück an API 
    return {
        "command_count": len(command_list),
        "commands": command_list
    }

@app.get("/stats/{guild_id}")
def member_stats(guild_id: str, minutes: int = 5):
    if minutes < 1 or minutes > 10080:
        raise HTTPException(
            status_code=400,
            detail="minutes muss zwischen 1 und 10080 liegen"
        )

    history = get_member_history(guild_id, minutes=minutes)

    return {
        "guild_id": guild_id,
        "history": history
    }

# Gibt ein neues access token von discord zurück
# Wenn der refresh fehlschlägt gibt die Funktion None zurück
async def refresh_discord_session_token(session: Session) -> Optional[str]:

    discord_user = session.get("discord_user", None)
    if discord_user is None:
        return None

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://discord.com/api/oauth2/token",
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            data={
                "grant_type": "refresh_token",
                "refresh_token": discord_user.get("refresh_token", "")
            },
            auth=(CLIENT_ID, CLIENT_SECRET)
        )

    # Refresh Fehlgeschlagen
    if response.status_code != 200:

        # refresh request wurde von discord abgelehnt
        if response.status_code == 400 and response.json().get("error", None) == "invalid_grant":
            # die aktuelle session löschen, user muss sich neu anmelden
            session["discord_user"] = None

        return None

    data = response.json()

    # Speichern vom access token
    access_token = data.get("access_token", None)
    refresh_token = data.get("refresh_token", None)
    if access_token is None or refresh_token is None:
        # Access token oder refresh token nicht gegeben, wir brechen ab
        return None
    discord_user["saved_token"] = access_token
    discord_user["refresh_token"] = refresh_token

    # Timestamp, wann das neue token abläuft
    expires_at = time.time() + data.get("expires_in", 0)
    discord_user["access_token_expires_at"] = expires_at

    session["discord_user"] = discord_user
    return access_token

# Gibt das aktuelle access token zurrück, und refresht es falls nötig
async def get_access_token(session: Session) -> Optional[str]:

    discord_user = session.get("discord_user", None)
    if discord_user is None:
        return None

    expires_in = discord_user.get("access_token_expires_at", 0) - time.time()
    if expires_in >= 300:
        # Wenn das aktuelle token mehr als 5 minuten übrig hat geben wir es direkt zurrück
        return discord_user.get("saved_token", None)

    # Wir returnen das neue token
    # discord_user wird in der funktion geupdated also müssen wir das hier nicht machen
    return await refresh_discord_session_token(session)

@app.get("/auth/login")
async def auth_logging(request: Request):

    # Erstellt einen 32-Bit langen sicherheits String
    state = secrets.token_urlsafe(32)

    # Setzt den Sicherheits-String in die Session
    request.session["oauth_state"] = state
    
    # Werte über die Anfrage
    # client_id = Anwendungs ID
    # redirect_uri = Wohin zurück geben
    # response_type = Autorisierungscode
    # scope = Was wir erhalten wollen (profil)
    parameter = {
        "client_id": CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": "identify guilds",
        "state": state
    }
    
    discord_url = "https://discord.com/oauth2/authorize?" + urlencode(parameter)
    return RedirectResponse(discord_url)


@app.get("/auth/callback")
async def auth_callback(request: Request, code: str | None = None, error: str | None = None):
    if error or code is None:
        raise HTTPException(status_code=400, detail=f"An OAUTH error occurred{error}")

    # Nullpointer Vermeiden
    if FRONTEND_URL is None:
        print("Critical error! main.py line 306 NO FRONTEND_URL was found!")
        raise HTTPException(status_code=500, detail="An internal error occurred, please contact an admin!")
            
    # Holt den Wert aus der Antwort von Discord
    incoming_state = request.query_params.get("state")

    # Holt sich den gespeichtern State
    saved_state = request.session.get("oauth_state")

    # Falls State manipuliert / falsch ist, Abbruch
    if incoming_state != saved_state:
        raise HTTPException(status_code=400, detail=f"Invalid OAuth state {error}")

    # Löschung des Verifizierungs-States
    request.session.pop("oauth_state", None)

    async with httpx.AsyncClient() as client:
        token_response = await client.post(
            "https://discord.com/api/oauth2/token",
            data={
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": REDIRECT_URI
            }
        )

        if token_response.status_code != 200:
            raise HTTPException(status_code=400,detail=f"Etwas ist schief gelaufen")

        # Macht aus Json -> dictionary
        token_data = token_response.json()
        
        # Holt sich den Accsess Token aus der Antwort
        access_token = token_data["access_token"]
        saved_tokens.append(access_token)

        user_response = await client.get(
            "https://discord.com/api/v10/users/@me",
            headers= {"Authorization": f"Bearer {access_token}"})
    
        if user_response.status_code != 200:
            raise HTTPException(status_code=400,detail=f"Etwas ist schief gelaufen")
        
        user_data = user_response.json()
        
        # Erstellt eine Session
        # Name der Session wird in den Klammern Definiert
        # Alles was innerhalb der geschweiften Klammern steht ist verfügbarer Inhalt
        request.session["discord_user"] = {
            "id": user_data["id"],
            "username": user_data["username"],
            "avatar": user_data.get("avatar"),
            "saved_token": access_token,
            "access_token_expires_at": time.time() + token_data.get("expires_in", 0),
            "refresh_token": token_data.get("refresh_token", None)
        }
        
        # Setzt die erhaltenen Server in die Client-Side Cache
        response = await DiscordCache.getCache(access_token).getGuildResponse()

        if response.status_code != 200:
            raise HTTPException(status_code=502, detail="Discord Guild API Fehler")

        response = response.json()
        request.session["discord_guilds"] = []

        for guild in response:
            # Prüft ob die Person Owner und ob der Bot auf diesem ist
            if guild["owner"] and bot.get_guild(int(guild["id"])) is not None:
                request.session["discord_guilds"].append(
                    {
                        "id": guild["id"],
                        "owner": guild["owner"]
                    })

        # Schickt Nutzer zurück auf die Startseite 
        return RedirectResponse(url=f"{FRONTEND_URL}/website/dashboard/dashboard.html")

@app.get("/auth/me")
async def get_current_user(request: Request):
    # Holt sich anhand der Anfrage die Session
    user = request.session.get("discord_user")
    # Falls keine Session gefunden wurde
    if user is None:
        raise HTTPException(status_code=401, detail="Nicht angemeldet")

    # Filtert für nur auserwählte daten weiter
    # die tokens sollten wir nicht übertragen
    filtered_user_data = {
        "id": user.get("id"),
        "username": user.get("username"),
        "avatar": user.get("avatar")
    }

    # Gibt die Nutzer-Daten zurück
    return filtered_user_data

@app.get("/auth/guilds")
async def getUserGuilds(request: Request):
    # Holt sich den User
    user = request.session.get("discord_user")
    # Falls er keinen User findet 
    if not user:
        raise HTTPException(status_code=401, detail="Nicht angemeldet")
    # Holt sich den savedToken aus der Session
    access_token = await get_access_token(request.session)

    if not access_token:
        raise HTTPException(status_code=401, detail="Access Token ungültig")

    response = await DiscordCache.getCache(access_token).getGuildResponse()

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Discord API Fehler: {response.status_code}")

    # Erstellt leeren Array
    all_guilds = []

    # Holt sich die Antwort als Dictanary
    user_guilds = response.json()

    # Geht durch alle Server wo der Bot ist
    for guild in user_guilds:
        # Holt sich die guild-id
        guild_id = int(guild["id"])
        # Falls eine Guild-Id gefunden wurde
        if bot.get_guild(guild_id) is not None:
            # Falls Nutzer Inhaber des Servers ist
            if guild["owner"]:
                all_guilds.append(guild)

    return all_guilds

@app.post("/auth/logout")
async def logout_user(request: Request):
    discord_user = request.session.get("discord_user", None)

    # Keine userdaten gespeichert
    if discord_user is None:
        # Löscht alles aus der Session
        request.session.clear()
        return {"message": "Session storage cleared"}
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://discord.com/api/oauth2/token/revoke",
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            data={"token": discord_user.get("refresh_token", "")},
            auth=(CLIENT_ID, CLIENT_SECRET)
        )
    
    if response.is_success:
        # Löscht alles aus der Session
        request.session.clear()
        return {"message": "Erfolgreich ausgeloggt und token revoked"}

    # Löscht alles aus der Session
    request.session.clear()
    return {"message": "Erfolgreich ausgeloggt"}

@app.post("/servers/{guild_id}/settings")
async def save_settings(guild_id: str, request: Request):
    user = request.session.get("discord_user")
    # Falls Nutzer nicht gefunden wird
    if not user:
        raise HTTPException(status_code=401, detail="Nicht eingeloggt")

    # Variable wird gesetzt mit der gegebenen exception
    exception = await isOwner(guild_id, request.session)
    if exception:
        raise exception

    data = await request.json()

    # Bestehende Einstellungen speichern
    tickets_enabled = data.get("tickets_enabled")
    apply_channel_id = data.get("Input_Apply_Channel_ID")
    bot_status_channel_id = data.get("Input_Status_Channel_ID")
    welcome_channel_id = data.get("Input_Welcome_Channel_ID")
    ban_channel_id = data.get("Input_Ban_Channel_ID")
    join_leave_log_channel_id = data.get("Input_Join_Leave_Log_Channel_ID")
    support_channel_id = data.get("support_channel_id")
    support_log_channel_id = data.get("support_log_channel_id")
    timeout_channel_id = data.get("timeout_channel_id")
    message_channel_id = data.get("message_channel_id")
    embed_allowed_roles = data.get("embed_allowed_roles", [])
    admin_perm_roles = data.get("admin_perm_roles", [])
    support_perm_roles = data.get("support_roles",[])
    trusted_urls = data.get("trusted_urls", [])
    join_roles = data.get("join_roles", [])
    team_roles = data.get("team_roles", [])

    TEAMLIST_CHANNEL_ID = data.get("TEAMLIST_CHANNEL_ID")

    save_ticket_setting(guild_id, tickets_enabled, apply_channel_id)

    set_role_id_list(guild_id, admin_perm_roles, "admin_perm_roles")
    set_role_id_list(guild_id, team_roles, "team_roles")
    set_role_id_list(guild_id, support_perm_roles, "supporting_roles")
    set_role_id_list(guild_id, embed_allowed_roles, "embed_allowed_roles")
    set_role_id_list(guild_id, join_roles, "join_roles")

    set_trusted_urls(guild_id, trusted_urls)

    set_value_channel(guild_id,"TEAMLIST_CHANNEL_ID",TEAMLIST_CHANNEL_ID)
    set_value_channel(guild_id, "apply_channel_id", apply_channel_id)
    set_value_channel(guild_id, "BOT_STATUS_CHANNEL_ID", bot_status_channel_id)
    set_value_channel(guild_id, "WELCOME_CHANNEL_ID", welcome_channel_id)
    set_value_channel(guild_id, "SUPPORT_CHANNEL_ID", support_channel_id)
    set_value_channel(guild_id, "MESSAGE_LOG_CHANNEL", message_channel_id)
    set_value_channel(guild_id, "SUPPORT_CHANNEL_LOG_ID", support_log_channel_id)
    set_value_channel(guild_id, "BAN_CHANNEL_ID", ban_channel_id)
    set_value_channel(guild_id, "JOIN_LEAVE_LOG_CHANNEL_ID", join_leave_log_channel_id)
    set_value_channel(guild_id, "TIMEOUT_LOG_CHANNEL", timeout_channel_id)

    # Direkt aus SQLite zurücklesen
    admin_perm_role = get_role_id_list(guild_id, "admin_perm_roles")
    team_role = get_role_id_list(guild_id, "team_roles")
    support_perm_role = get_role_id_list(guild_id, "supporting_roles")
    embed_role = get_role_id_list(guild_id, "embed_allowed_roles")
    final_join_roles = get_role_id_list(guild_id, "join_roles")
    
    trusted_url = get_trusted_urls(guild_id)
    
    print(f"[SAVE] Guild: {guild_id}")

    print(f"[SAVE] Empfangene Rollen: {support_perm_role}")
    print(f"[SAVE] Aus SQLite gelesen: {final_join_roles}")
    print(f"[SAVE] Aus SQLite gelesen: {trusted_url}")

    return {
        "tickets_enabled": tickets_enabled,
        "apply_channel_id": apply_channel_id,
        "statusInput": bot_status_channel_id,
        "welcomeChannelInput": welcome_channel_id,
        "Input_Join_Leave_Log_Channel_ID": join_leave_log_channel_id,
        "ban_channel_id": ban_channel_id,
        "support_channel_id": support_channel_id,
        "support_log_channel_id": support_log_channel_id,
        "timeout_channel_id": timeout_channel_id,
        "message_channel_id": message_channel_id,
        "TEAMLIST_CHANNEL_ID": TEAMLIST_CHANNEL_ID,
        "embed_allowed_roles": [str(role_id) for role_id in embed_role],
        "support_roles": [str(role_id) for role_id in support_perm_role],
        "admin_perm_roles": [str(role_id) for role_id in admin_perm_role],
        "trusted_urls": [str(url) for url in trusted_url],
        "join_roles": [str(joinRole) for joinRole in final_join_roles],
        "team_roles": [str(teamRole) for teamRole in team_role]
    }

def to_str(value):
    # Falls die DatenBank eine ganze Zeile (Tuple) zurückgibt nur den Wert nehmen
    if isinstance(value, (tuple, list)):
        # Nimmt den ersten Wert, falls exisiert 
        if value:
            value = value[0]
        else:
            # Value wird Null
            value = None

    # Falls Value nichts ist gibt Null zurück
    if value is None:
        return None
    
    return str(value)

def to_str_list(values):
    # Falls kein Value exisiert
    if not values:
        # Setzt Values auf Null
        values = []

    # Erstellt leeren Array
    final_value = []
    
    # Geht durch jedes Ergebnis in Values
    for value in values:
        if isinstance(value, (tuple,list)):
            value = value[0]
        # Fügt value hinzu
        final_value.append(str(value))
    # Gibt Final Value zurück
    return final_value



settings_cache = {}

@app.get("/servers/{guild_id}/settings")
async def getSettings(guild_id: str, request: Request):
    user = request.session.get("discord_user")
    if not user:
        raise HTTPException(status_code=401, detail="Nicht eingeloggt")

    # Variable wird gesetzt mit der gegebenen exception
    exception = await isOwner(guild_id, request.session)
    if exception:
        raise exception
    if guild_id in settings_cache:
        return settings_cache[guild_id]
    
    status_channel_id = get_value_channel(guild_id, "BOT_STATUS_CHANNEL_ID")
    welcome_channel_id = get_value_channel(guild_id, "WELCOME_CHANNEL_ID")
    join_leave_channel_id = get_value_channel(guild_id,"JOIN_LEAVE_LOG_CHANNEL_ID")
    ban_log_channel_id = get_value_channel(guild_id, "BAN_CHANNEL_ID")
    apply_channel_id = get_value_channel(guild_id, "apply_channel_id")
    support_channel_id = get_value_channel(guild_id,"SUPPORT_CHANNEL_ID")
    timeout_channel_id = get_value_channel(guild_id, "TIMEOUT_LOG_CHANNEL")
    message_channel_id = get_value_channel(guild_id, "MESSAGE_LOG_CHANNEL")
    support_channel_id_log = get_value_channel(guild_id, "SUPPORT_CHANNEL_LOG_ID")
    TEAMLIST_CHANNEL_ID = get_value_channel(guild_id, "TEAMLIST_CHANNEL_ID")

    ticket_setting = get_ticket_setting(guild_id)
    
    embed_allowed_roles = get_role_id_list(guild_id, "embed_allowed_roles")
    admin_perm_role = get_role_id_list(guild_id,"admin_perm_roles")
    support_role = get_role_id_list(guild_id,"supporting_roles")
    trusted_url = get_trusted_urls(guild_id)
    join_roles = get_role_id_list(guild_id, "join_roles")
    team_roles = get_role_id_list(guild_id, "team_roles")

    settings = {
        "apply_channel_id": to_str(apply_channel_id),
        "TEAMLIST_CHANNEL_ID": to_str(TEAMLIST_CHANNEL_ID),
        "statusInput": to_str(status_channel_id),
        "welcomeChannelInput": to_str(welcome_channel_id),
        "join_leave_log_channel_id": to_str(join_leave_channel_id),
        "ban_channel_id": to_str(ban_log_channel_id),
        "tickets_enabled": ticket_setting,
        "support_channel_id": to_str(support_channel_id),
        "support_log_channel_id": to_str(support_channel_id_log),
        "timeout_channel_id": to_str(timeout_channel_id),
        "message_channel_id": to_str(message_channel_id),
        "embed_allowed_roles": to_str_list(embed_allowed_roles),
        "support_roles": to_str_list(support_role),
        "admin_perm_roles": to_str_list(admin_perm_role),
        "trusted_urls": to_str_list(trusted_url),
        "join_roles": to_str_list(join_roles),
        "team_roles": to_str_list(team_roles)
    }
    
    settings_cache[guild_id] = settings
    return settings

# Nutzung von -> Optional[HTTPException] 
# Um entweder HTTPException zurück zu geben oder None
# Fancy Schreibweise für HTTPException | None
async def isOwner(guild_id: int, session: Session) -> Optional[HTTPException]:
    access_token = await get_access_token(session)
    if access_token is None:
        return HTTPException(status_code=401, detail="Access Token ungültig")

    response = await DiscordCache.getCache(access_token).getGuildResponse()
    
    if response.status_code != 200:
        # 429 = Rate Limit
        if response.status_code == 429:
            test = response.json()
            print(test.get("retry_after", -1))
            return HTTPException(status_code=429, detail="Rate Limit Reached")
        
        print(f"Status Code: {response.status_code}\nContents: {response.content.decode('UTF-8', errors='ignore')}")
        return HTTPException(status_code=502, detail="Discord API Fehler")
    
    is_owner = False
    # Geht durch alle zurückgegbenen Server und überprüft ob der Nutzer Inhaber des Servers ist
    for guild in response.json():
        if guild["id"] == guild_id and guild["owner"]:
            is_owner = True
            break

    if not is_owner:
        return HTTPException(status_code=403, detail="Keine Berechtigung")
    
    return None

# eine testfunktion um das automatische refreshen vom discord token zu testen
# @app.post("/test/set_access_token_time")
# async def test(request: Request, new_time: Optional[str] = None):
#     if new_time is None or not new_time.isnumeric():
#         return HTTPException(status_code=400, detail="time parameter fehlt")
#
#     discord_user = request.session.get("discord_user", None)
#     if discord_user is None:
#         return HTTPException(status_code=401, detail="Unauthorized")
#
#     old_expire_time = discord_user["access_token_expires_at"]
#     discord_user["access_token_expires_at"] = time.time() + int(new_time)
#     request.session["discord_user"] = discord_user
#
#     return {"message": f"Vorher: {old_expire_time}, Nacher: {discord_user['access_token_expires_at']}"}
