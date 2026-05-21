// Default configuration
let config = {
    isDemoMode: true, // Force active by default for easy testing
    startTime: "22:00",
    endTime: "06:00",
    blockedHosts: [
        "baemin.com",
        "yogiyo.co.kr",
        "eats.coupang.com",
        "coupangeats.com"
    ]
};

// Sync config from storage
function updateConfig() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['isDemoMode', 'startTime', 'endTime'], (result) => {
            if (result.isDemoMode !== undefined) config.isDemoMode = result.isDemoMode;
            if (result.startTime !== undefined) config.startTime = result.startTime;
            if (result.endTime !== undefined) config.endTime = result.endTime;
        });
    }
}

// Initial settings setup
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({
        isDemoMode: true,
        startTime: "22:00",
        endTime: "06:00"
    }, () => {
        updateConfig();
    });
});

// Watch settings updates
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local') {
        updateConfig();
    }
});

// Load settings initially
updateConfig();

// Verify if time-lock defense is active
function checkDefenseActive() {
    if (config.isDemoMode) return true;

    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = config.startTime.split(':').map(Number);
    const [endH, endM] = config.endTime.split(':').map(Number);

    const startMin = startH * 60 + startM;
    const endMin = endH * 60 + endM;

    if (startMin <= endMin) {
        // Normal daytime window (e.g. 10:00 ~ 18:00)
        return currentMin >= startMin && currentMin <= endMin;
    } else {
        // Overnight window (e.g. 22:00 ~ 06:00)
        return currentMin >= startMin || currentMin <= endMin;
    }
}

// Intercept tabs web navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url) {
        const urlString = changeInfo.url.toLowerCase();
        
        // Skip redirection if we're already loading our extension resource
        if (urlString.startsWith("chrome-extension://")) return;

        // Match blocked delivery hostnames
        const matchesBlocked = config.blockedHosts.some(host => urlString.includes(host));

        if (matchesBlocked && checkDefenseActive()) {
            // Redirect the user to local extension landing resource
            const redirectUrl = chrome.runtime.getURL("index.html") + "?intercepted=true";
            chrome.tabs.update(tabId, { url: redirectUrl });
        }
    }
});
