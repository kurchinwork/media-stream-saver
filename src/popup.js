const scanBtn = document.getElementById("scanBtn");
const statusEl = document.getElementById("status");
const videoListEl = document.getElementById("videoList");

/*
function findVideosOnPage() {
    const videos = document.querySelectorAll('video');
    return Array.from(videos).map((video) => video.currentSrc || video.src).filter(Boolean);
}

scanBtn.addEventListener("click", async() => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true});

    if (!tab.url || tab.url.startsWith('chrome://')) {
        statusEl.textContent = 'На этой странице нельзя искать видео';
        return;
    }

    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: findVideosOnPage
    });

    const urls = results[0].result;

    if (urls.length === 0) {
        statusEl.textContent = "Ни одно видео на странице не найдено";
        return;
    } else if (urls.length === 1) {
        statusEl.textContent = `Найдено одно видео: ${urls}`;
    } else if (urls.length > 1) {
        statusEl.textContent = `Найденные видео: ${urls.length}\n${urls.join('\n')}`;
    }


});
*/
/*
function findVideosOnPage() {
    const videos = Array.from(document.querySelectorAll("video"));
    const results = [];
    const seen = new Set();

    videos.forEach((video) => {
        const url = video.currentSrc || video.src;
        if (!url || seen.has(url)) return;
        seen.add(url);

        const card = video.closest('article, [data-testid], .video_item, .wall_post_cont');
        const heading = card ? card.querySelector('h1, h2, h3, a[title]') : null;
        const rawTitle =
            video.getAttribute('aria-label') ||
            video.getAttribute('title') ||
            heading?.textContent ||
            document.title || '';

        const title = rawTitle.trim().slice(0, 60) || `Видео${results.length + 1}`;
        results.push({url, title});

    });

    return results;
}
*/

function sanitizeFilename(name) {
    return name
        .replace(/[<>:"/\\|?*]+/g, '')
        .trim()
        .slice(0, 60) || 'vk_video';
}

scanBtn.addEventListener("click", async () => {
    videoListEl.innerHTML = '';

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.url || tab.url.startsWith('chrome://')) {
        statusEl.textContent = 'На этой странице нельзя искать видео';
        return;
    }

/*
    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id},
        func: findVideosOnPage
    });
*/

    const response = await chrome.runtime.sendMessage({
        type: 'GET_VIDEOS',
        tabId: tab.id
    });

    //const videos = results.flatMap((frameResult) => frameResult.result || []);

    const videos = response?.videos || [];

    if (videos.length === 0) {
        statusEl.textContent = 'Видео не найдено. Нажмите Play и через пару секунд попробуйте снова.';
        return;
    }
    /*
    console.log('Найдено на странице:', videos);

    if (videos.length === 0) {
        statusEl.textContent = 'Ни одного видео не было найдено на этой странице';
        return;
    }
*/

    statusEl.textContent = videos.length === 1 ? 'Найдено одно видео:' : `Найденные видео: ${videos.length}`;
    /*
    videos.forEach((video, index) => {
        const item = document.createElement('div');
        item.style.marginTop = '8px';

        const label = document.createElement('div');
        label.textContent = `${index + 1}. ${video.title}`;

        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Скачать';
        downloadBtn.addEventListener('click', () => {
            chrome.downloads.download({ url: video.url });
        });

        item.appendChild(label);
        item.appendChild(downloadBtn);
        videoListEl.appendChild(item);
    });
});
*/

    const baseName = sanitizeFilename(tab.title || 'vk_video');

    videos.forEach((video, index) => {
        const item = document.createElement('div');
        item.style.marginTop = '8px';

        const label = document.createElement('div');
        label.textContent = `${index + 1}. ${baseName}`;

        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Скачать (.mp4)';
        downloadBtn.addEventListener('click', () => {
            const filename = videos.length === 1 ? `${baseName}.mp4` : `${baseName}_${index + 1}.mp4`;

            chrome.downloads.download({
                url: video.url, filename
            });
        });

        item.appendChild(label);
        item.appendChild(downloadBtn);
        videoListEl.appendChild(item);
    });
});



