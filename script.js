{\rtf1\ansi\ansicpg1252\cocoartf2761
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;\f1\froman\fcharset0 Times-Roman;\f2\fnil\fcharset0 AppleColorEmoji;
}
{\colortbl;\red255\green255\blue255;\red0\green0\blue0;}
{\*\expandedcolortbl;;\cssrgb\c0\c0\c0;}
\paperw11900\paperh16840\margl1440\margr1440\vieww16340\viewh15060\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 // ============================================\
// KONFIGURATION - HIER DEINE DATEN EINTRAGEN\
// ============================================\
\
const AIRTABLE_CONFIG = \{\
    apiKey: '
\f1 \expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 pat1Y85pDsqNFkvMS.1e1d9694cafc296077cae982ee7895693237018de83d07c5273e47e13262871d
\f0 \kerning1\expnd0\expndtw0 \outl0\strokewidth0 ',  // Dein Personal Access Token\
    baseId: '
\f1 \expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 appwuMsnxQsZ9IvPu
\f0 \kerning1\expnd0\expndtw0 \outl0\strokewidth0 ',  // Deine Base ID (beginnt mit "app")\
    tables: \{\
        players: 'spieler',           // Name deiner Spieler-Tabelle\
        trainings: 'trainingseinheiten'  // Name deiner Trainingseinheiten-Tabelle\
    \}\
\};\
\
const TEAM_GOAL = 500; // Gemeinsames Ziel\
\
// ============================================\
// AIRTABLE API FUNKTIONEN\
// ============================================\
\
async function fetchAirtableData(tableName) \{\
    const url = `https://api.airtable.com/v0/$\{AIRTABLE_CONFIG.baseId\}/$\{tableName\}`;\
    \
    try \{\
        const response = await fetch(url, \{\
            headers: \{\
                'Authorization': `Bearer $\{AIRTABLE_CONFIG.apiKey\}`\
            \}\
        \});\
        \
        if (!response.ok) \{\
            throw new Error(`HTTP error! status: $\{response.status\}`);\
        \}\
        \
        const data = await response.json();\
        return data.records;\
    \} catch (error) \{\
        console.error('Fehler beim Laden der Daten:', error);\
        return [];\
    \}\
\}\
\
// ============================================\
// DATEN VERARBEITUNG\
// ============================================\
\
async function loadAllData() \{\
    const [players, trainings] = await Promise.all([\
        fetchAirtableData(AIRTABLE_CONFIG.tables.players),\
        fetchAirtableData(AIRTABLE_CONFIG.tables.trainings)\
    ]);\
    \
    return \{ players, trainings \};\
\}\
\
function calculateLeaderboard(players, trainings) \{\
    // Trainings pro Spieler z\'e4hlen\
    const trainingCounts = \{\};\
    const totalKm = \{\};\
    \
    trainings.forEach(training => \{\
        const playerName = training.fields.Spieler?.[0]; // Linked Record gibt Array zur\'fcck\
        if (playerName) \{\
            trainingCounts[playerName] = (trainingCounts[playerName] || 0) + 1;\
            \
            // Kilometer summieren\
            const km = training.fields.km || 0;\
            totalKm[playerName] = (totalKm[playerName] || 0) + km;\
        \}\
    \});\
    \
    // Spieler-Daten anreichern\
    const leaderboardData = players.map(player => \{\
        const name = player.fields.Name;\
        const goal = player.fields['Pers\'f6nliches Ziel'] || 20;\
        const completed = trainingCounts[name] || 0;\
        const km = totalKm[name] || 0;\
        const progress = Math.round((completed / goal) * 100);\
        const photo = player.fields.Foto?.[0]?.url || null;\
        \
        return \{\
            name,\
            goal,\
            completed,\
            km,\
            progress,\
            photo\
        \};\
    \});\
    \
    // Sortieren nach absolvierten Trainings\
    leaderboardData.sort((a, b) => b.completed - a.completed);\
    \
    return leaderboardData;\
\}\
\
function prepareActivityFeed(trainings, players) \{\
    // Spieler-Map f\'fcr schnellen Zugriff\
    const playerMap = \{\};\
    players.forEach(player => \{\
        playerMap[player.fields.Name] = \{\
            photo: player.fields.Foto?.[0]?.url || null\
        \};\
    \});\
    \
    // Trainings vorbereiten\
    const feedItems = trainings.map(training => \{\
        const playerName = training.fields.Spieler?.[0];\
        const trainingType = training.fields['Training-Typ'];\
        const km = training.fields.km;\
        const date = training.fields['Datum (Erstellung)'];\
        const photo = training.fields.Bild?.[0]?.url || null;\
        \
        return \{\
            playerName,\
            playerPhoto: playerMap[playerName]?.photo || null,\
            trainingType,\
            km,\
            date: new Date(date),\
            photo\
        \};\
    \});\
    \
    // Nach Datum sortieren (neueste zuerst)\
    feedItems.sort((a, b) => b.date - a.date);\
    \
    return feedItems.slice(0, 20); // Top 20 neueste\
\}\
\
// ============================================\
// UI RENDERING\
// ============================================\
\
function updateTeamProgress(totalTrainings) \{\
    const progressPercent = Math.round((totalTrainings / TEAM_GOAL) * 100);\
    \
    document.getElementById('totalTrainings').textContent = totalTrainings;\
    document.getElementById('progressPercent').textContent = progressPercent;\
    document.getElementById('progressBar').style.width = `$\{Math.min(progressPercent, 100)\}%`;\
\}\
\
function renderLeaderboard(leaderboardData) \{\
    const container = document.getElementById('leaderboardContent');\
    \
    if (leaderboardData.length === 0) \{\
        container.innerHTML = '<p class="loading">Noch keine Daten vorhanden.</p>';\
        return;\
    \}\
    \
    let html = '';\
    \
    leaderboardData.forEach((player, index) => \{\
        const rank = index + 1;\
        let rankClass = '';\
        let rankEmoji = `$\{rank\}`;\
        \
        if (rank === 1) \{ rankClass = 'gold'; rankEmoji = '
\f2 \uc0\u55358 \u56647 
\f0 '; \}\
        else if (rank === 2) \{ rankClass = 'silver'; rankEmoji = '
\f2 \uc0\u55358 \u56648 
\f0 '; \}\
        else if (rank === 3) \{ rankClass = 'bronze'; rankEmoji = '
\f2 \uc0\u55358 \u56649 
\f0 '; \}\
        \
        const avatarHtml = player.photo \
            ? `<img src="$\{player.photo\}" alt="$\{player.name\}" class="player-avatar">`\
            : `<div class="player-avatar placeholder">$\{player.name.charAt(0)\}</div>`;\
        \
        html += `\
            <div class="player-card">\
                <div class="rank-badge $\{rankClass\}">$\{rankEmoji\}</div>\
                $\{avatarHtml\}\
                <div class="player-info">\
                    <div class="player-name">$\{player.name\}</div>\
                    <div class="player-stats">\
                        $\{player.completed\} / $\{player.goal\} Trainings\
                        $\{player.km > 0 ? ` \'b7 $\{player.km\} km` : ''\}\
                    </div>\
                    <div class="player-progress">\
                        <div class="mini-progress-bar">\
                            <div class="mini-progress-fill" style="width: $\{Math.min(player.progress, 100)\}%"></div>\
                        </div>\
                    </div>\
                </div>\
            </div>\
        `;\
    \});\
    \
    container.innerHTML = html;\
\}\
\
function renderActivityFeed(feedItems) \{\
    const container = document.getElementById('feedContent');\
    \
    if (feedItems.length === 0) \{\
        container.innerHTML = '<p class="loading">Noch keine Aktivit\'e4ten vorhanden.</p>';\
        return;\
    \}\
    \
    let html = '';\
    \
    feedItems.forEach(item => \{\
        const timeAgo = getTimeAgo(item.date);\
        const avatarHtml = item.playerPhoto\
            ? `<img src="$\{item.playerPhoto\}" alt="$\{item.playerName\}" class="feed-avatar">`\
            : `<div class="feed-avatar placeholder">$\{item.playerName.charAt(0)\}</div>`;\
        \
        let badgeClass = 'other';\
        if (item.trainingType === 'Laufen') badgeClass = 'running';\
        else if (item.trainingType === 'Krafttraining') badgeClass = 'gym';\
        else if (item.trainingType === 'Fu\'dfball-Training') badgeClass = 'football';\
        \
        const imageHtml = item.photo \
            ? `<img src="$\{item.photo\}" alt="Training Bild" class="feed-image">` \
            : '';\
        \
        html += `\
            <div class="feed-item">\
                <div class="feed-header">\
                    $\{avatarHtml\}\
                    <div class="feed-info">\
                        <div class="feed-name">$\{item.playerName\}</div>\
                        <div class="feed-time">$\{timeAgo\}</div>\
                    </div>\
                </div>\
                <div class="feed-content">\
                    <div class="feed-activity">\
                        <span class="activity-badge $\{badgeClass\}">$\{item.trainingType\}</span>\
                        $\{item.km > 0 ? `$\{item.km\} km` : ''\}\
                    </div>\
                </div>\
                $\{imageHtml\}\
            </div>\
        `;\
    \});\
    \
    container.innerHTML = html;\
\}\
\
function getTimeAgo(date) \{\
    const seconds = Math.floor((new Date() - date) / 1000);\
    \
    if (seconds < 60) return 'gerade eben';\
    if (seconds < 3600) return `vor $\{Math.floor(seconds / 60)\} Min`;\
    if (seconds < 86400) return `vor $\{Math.floor(seconds / 3600)\} Std`;\
    if (seconds < 604800) return `vor $\{Math.floor(seconds / 86400)\} Tagen`;\
    \
    return date.toLocaleDateString('de-DE');\
\}\
\
// ============================================\
// TAB NAVIGATION\
// ============================================\
\
function initTabs() \{\
    const tabButtons = document.querySelectorAll('.tab-btn');\
    const tabContents = document.querySelectorAll('.tab-content');\
    \
    tabButtons.forEach(button => \{\
        button.addEventListener('click', () => \{\
            const targetTab = button.dataset.tab;\
            \
            // Remove active class from all\
            tabButtons.forEach(btn => btn.classList.remove('active'));\
            tabContents.forEach(content => content.classList.remove('active'));\
            \
            // Add active class to clicked\
            button.classList.add('active');\
            document.getElementById(targetTab).classList.add('active');\
        \});\
    \});\
\}\
\
// ============================================\
// INITIALISIERUNG\
// ============================================\
\
async function init() \{\
    console.log('Lade Daten von Airtable...');\
    \
    try \{\
        const \{ players, trainings \} = await loadAllData();\
        \
        console.log(`$\{players.length\} Spieler geladen`);\
        console.log(`$\{trainings.length\} Trainings geladen`);\
        \
        // Team-Fortschritt aktualisieren\
        updateTeamProgress(trainings.length);\
        \
        // Leaderboard berechnen und anzeigen\
        const leaderboard = calculateLeaderboard(players, trainings);\
        renderLeaderboard(leaderboard);\
        \
        // Activity Feed vorbereiten und anzeigen\
        const feed = prepareActivityFeed(trainings, players);\
        renderActivityFeed(feed);\
        \
        console.log('Alle Daten geladen!');\
    \} catch (error) \{\
        console.error('Fehler beim Initialisieren:', error);\
        document.getElementById('leaderboardContent').innerHTML = \
            '<p class="loading">
\f2 \uc0\u9888 \u65039 
\f0  Fehler beim Laden der Daten. Bitte API-Key und Base-ID pr\'fcfen.</p>';\
        document.getElementById('feedContent').innerHTML = \
            '<p class="loading">
\f2 \uc0\u9888 \u65039 
\f0  Fehler beim Laden der Daten.</p>';\
    \}\
\}\
\
// Tabs initialisieren\
initTabs();\
\
// Daten laden beim Start\
init();\
\
// Auto-Refresh alle 30 Sekunden\
setInterval(init, 30000);}