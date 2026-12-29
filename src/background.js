const videosByTab = new Map();

function cleanStreamUrl (rawUrl) {
    try {
        const urlObj = new URL(rawUrl);

        urlObj.searchParams.delete('bytes');
        return urlObj.toString();
    } catch {
        return rawUrl;
    }
}

chrome.webRequest.onBeforeRequest.addListener(
    (details) => {

        if (details.tabId < 0) return;

        const url = details.url;
        if (!url.includes('expires=') || !url.includes('bytes=')) return;

        const cleanUrl = cleanStreamUrl(url);

        if (!videosByTab.has(details.tabId)) {
            videosByTab.set(details.tabId, new Map());
        }

        const tabVideos = videosByTab.get(details.tabId);
        if (!tabVideos.has(cleanUrl)) {
            tabVideos.set(cleanUrl, {
                url: cleanUrl,
                title: `Видеопоток #${tabVideos.size + 1}`,
                detectedAt: Date.now()
            });
        }
    },

    { urls: ['<all_urls>']}
);

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
        videosByTab.delete(tabId);
    }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_VIDEOS') {

        const tabVideos = videosByTab.get(message.tabId);
        const list = tabVideos ? Array.from(tabVideos.values()) : [];
        sendResponse({ videos: list});
    }
    return true;
});