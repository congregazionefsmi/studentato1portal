$ErrorActionPreference = 'Stop'

function Convert-ToJsStringLiteral {
    param([string]$Value)

    $escaped = $Value.
        Replace('\', '\\').
        Replace('"', '\"').
        Replace("`r", '\r').
        Replace("`n", '\n')

    return '"' + $escaped + '"'
}

function Get-ProjectCachePrefix {
    param([string]$ProjectPath)

    $folderName = Split-Path -Path $ProjectPath -Leaf
    if ([string]::IsNullOrWhiteSpace($folderName)) {
        return 'app'
    }

    $slug = $folderName.ToLowerInvariant()
    $slug = [regex]::Replace($slug, '[^a-z0-9]+', '-')
    $slug = $slug.Trim('-')

    if ([string]::IsNullOrWhiteSpace($slug)) {
        return 'app'
    }

    return $slug
}

function ConvertTo-JsStringArray {
    param([string[]]$Items)

    if (-not $Items -or $Items.Count -eq 0) {
        return '[]'
    }

    $literals = foreach ($item in $Items) {
        Convert-ToJsStringLiteral $item
    }

    return '[ ' + ($literals -join ', ') + ' ]'
}

function New-DefaultOfflineHtml {
    return @'
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Connessione Internet necessaria</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f4f6f9;
      --card: #ffffff;
      --text: #1b2430;
      --muted: #526071;
      --accent: #1d5fa7;
      --accent-hover: #154880;
      --border: #d9e0e8;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f141a;
        --card: #182029;
        --text: #eef2f6;
        --muted: #a3b1c2;
        --accent: #4c8dff;
        --accent-hover: #3674e0;
        --border: #2a3644;
      }
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.5;
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 2rem 1.5rem;
      text-align: center;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
    }
    h1 {
      margin: 0 0 0.75rem;
      font-size: 1.35rem;
      font-weight: 700;
    }
    p {
      margin: 0 0 1.5rem;
      color: var(--muted);
      font-size: 0.98rem;
    }
    button {
      appearance: none;
      border: 0;
      border-radius: 10px;
      background: var(--accent);
      color: #ffffff;
      font-size: 1rem;
      font-weight: 600;
      padding: 0.75rem 1.5rem;
      cursor: pointer;
      width: 100%;
      max-width: 240px;
    }
    button:hover {
      background: var(--accent-hover);
    }
    button:active {
      transform: scale(0.99);
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>Connessione Internet necessaria</h1>
    <p>Questa risorsa o pagina richiede una connessione Internet attiva. Controlla la rete e riprova.</p>
    <button type="button" onclick="location.reload()">Riprova</button>
  </main>
</body>
</html>
'@
}

function Get-CacheConstantsBlock {
    param(
        [string]$CachePrefix,
        [string]$Version
    )

    $jsPrefix = Convert-ToJsStringLiteral $CachePrefix
    $jsVersion = Convert-ToJsStringLiteral $Version

    return @"
const CACHE_PREFIX = $jsPrefix;
const CACHE_VERSION = $jsVersion;
const CACHE_NAME = CACHE_PREFIX + "-v" + CACHE_VERSION;
const UPDATE_CACHE_NAME = CACHE_NAME + "-update";
const STAGING_CACHE_NAME = CACHE_NAME + "-staging";
const BACKUP_CACHE_NAME = CACHE_NAME + "-backup";
"@
}

function Get-OnlineOnlyConfigBlock {
    param([string[]]$OnlineOnlyFolders)

    $normalized = @(
        $OnlineOnlyFolders |
        Where-Object { -not [string]::IsNullOrWhiteSpace($_) } |
        ForEach-Object { $_.Trim().Trim('/').ToLowerInvariant() } |
        Where-Object { $_ -ne '' } |
        Sort-Object -Unique
    )

    $jsArray = ConvertTo-JsStringArray $normalized
    return "const ONLINE_ONLY_FOLDERS = $jsArray;"
}

function Get-OfflineHelpersBlock {
    return @'
function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getOfflineResponse(cache) {
    const activeCache = cache || await caches.open(CACHE_NAME);
    const offlineURL = appURL("offline.html");
    const cachedOfflinePage = await activeCache.match(offlineURL) || await activeCache.match(offlineURL, { ignoreSearch: true });

    if (cachedOfflinePage) {
        return cachedOfflinePage;
    }

    return new Response(
        "<!doctype html><html lang=\"it\"><meta charset=\"utf-8\">" +
        "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
        "<title>Connessione necessaria</title>" +
        "<body style=\"font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:3rem 1.5rem;color:#1b2430\">" +
        "<h1>Connessione Internet necessaria</h1>" +
        "<p>Questa pagina richiede una connessione Internet attiva.</p>" +
        "<button onclick=\"location.reload()\">Riprova</button>" +
        "</body></html>",
        {
            status: 503,
            statusText: "Offline",
            headers: { "Content-Type": "text/html; charset=utf-8" }
        }
    );
}

function isOnlineOnlyPath(url, scopeURL) {
    if (!url || !scopeURL || !isInsideScope(url)) {
        return false;
    }

    const relativePath = url.pathname
        .slice(scopeURL.pathname.length)
        .replace(/^\/+|\/+$/g, "")
        .toLowerCase();

    if (!relativePath) {
        return false;
    }

    const firstSegment = relativePath.split("/")[0];
    return ONLINE_ONLY_FOLDERS.includes(firstSegment);
}

function isApiRequest(request, url, scopeURL) {
    if (!request || request.mode === "navigate") {
        return false;
    }

    const relativePath = (url && scopeURL && url.pathname.startsWith(scopeURL.pathname))
        ? url.pathname.slice(scopeURL.pathname.length)
        : (url ? url.pathname : "");

    const accept = (request.headers.get("Accept") || "").toLowerCase();

    return /(^|\/)api(\/|$)/i.test(relativePath) ||
        accept.includes("application/json");
}

function createOfflineJsonResponse(message) {
    return new Response(
        JSON.stringify({
            success: false,
            offline: true,
            error: message || "You are offline and the requested API is unavailable."
        }),
        {
            status: 503,
            statusText: "Offline",
            headers: {
                "Content-Type": "application/json; charset=utf-8"
            }
        }
    );
}

function createOfflineTextResponse(message) {
    return new Response(
        message || "You are offline and this file is not available in the cache.",
        {
            status: 503,
            statusText: "Offline",
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            }
        }
    );
}

/* ==========================================
   OFFLINE NAVIGATION RESOLUTION
   Supports:
- page.html
- page
- nested/page.html
- nested/page
- trailing slashes
- query parameters
========================================== */

async function findCachedNavigation(cache, url) {
    const scopeURL = new URL(self.registration.scope);

    const pathname = url.pathname;
    const search = url.search;

    const candidates = [];

    function addCandidate(path) {
        if (!path) return;

        if (!candidates.includes(path)) {
            candidates.push(path);
        }
    }

    // 1. Original URL
    addCandidate(pathname);

    // 2. Remove trailing slash
    let cleanPath = pathname;

    if (
        cleanPath.endsWith("/") &&
        cleanPath !== scopeURL.pathname
    ) {
        cleanPath = cleanPath.slice(0, -1);
        addCandidate(cleanPath);
    }

    // 3. Add or remove .html
    const lastSegment = cleanPath.split("/").pop();

    if (lastSegment && !lastSegment.includes(".")) {
        // Extensionless URL -> HTML file
        addCandidate(cleanPath + ".html");

        // Also try directory index
        addCandidate(cleanPath + "/index.html");
    } else if (lastSegment && lastSegment.toLowerCase().endsWith(".html")) {
        // HTML URL -> extensionless URL
        addCandidate(
            cleanPath.slice(0, -5)
        );
    }

    // 4. Try all candidates in the active cache
    for (const candidate of candidates) {
        const candidateURL = new URL(
            candidate + search,
            url.origin
        );

        // First: exact URL, including query
        let response = await cache.match(candidateURL.href);

        if (response) {
            return response;
        }

        // Second: ignore query parameters
        response = await cache.match(candidateURL.href, {
            ignoreSearch: true
        });

        if (response) {
            return response;
        }
    }

    return null;
}
'@
}

function Get-ActivateHandlerBlock {
    return @'
/* ==========================================
   ACTIVATE
   Delete only old caches belonging to this project.
   Never delete unrelated browser caches.
========================================== */

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();

        const projectCachePattern = new RegExp(
            "^" + escapeRegExp(CACHE_PREFIX) + "-v\\d+\\.\\d+\\.\\d+(?:-(?:update|staging|backup))?$"
        );

        for (const key of keys) {
            if (
                projectCachePattern.test(key) &&
                key !== CACHE_NAME
            ) {
                await caches.delete(key);
            }
        }

        await self.clients.claim();
    })());
});
'@
}

function Get-UniversalFetchHandlerBlock {
    return @'
/* ==========================================
   FETCH
   Universal offline handling for scope requests,
   online-only folders, HTML navigations, and APIs.
========================================== */

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    if (!isInsideScope(url)) {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const scopeURL = new URL(self.registration.scope);
        const onlineOnly = isOnlineOnlyPath(url, scopeURL);

        // Online-only folders always bypass cache and request fresh network data.
        if (onlineOnly) {
            try {
                const networkResponse = await fetch(request.url, {
                    method: "GET",
                    cache: "no-store",
                    credentials: request.credentials || "same-origin"
                });

                return networkResponse;
            } catch (error) {
                console.warn("Online-only network unavailable:", url.href, error);

                if (request.mode === "navigate") {
                    return await getOfflineResponse(cache);
                }

                if (isApiRequest(request, url, scopeURL)) {
                    return createOfflineJsonResponse(
                        "You are offline and this online-only endpoint requires an active connection."
                    );
                }

                return createOfflineTextResponse(
                    "You are offline and this online-only resource requires an active connection."
                );
            }
        }

        // Same-origin HTML navigation (top-level or iframe) within scope.
        if (request.mode === "navigate") {
            if (url.pathname === scopeURL.pathname) {
                const indexResponse = await cache.match(appURL("index.html"));
                if (indexResponse) {
                    return indexResponse;
                }
            }

            let cachedNav = await findCachedNavigation(cache, url);
            if (cachedNav) {
                return cachedNav;
            }

            cachedNav = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
            if (cachedNav) {
                return cachedNav;
            }

            try {
                return await fetch(request);
            } catch (error) {
                console.warn("Navigation network unavailable:", url.href, error);
                return await getOfflineResponse(cache);
            }
        }

        // Non-navigation requests within scope.
        if (!isApiRequest(request, url, scopeURL)) {
            let cachedAsset = await cache.match(request);
            if (cachedAsset) {
                return cachedAsset;
            }

            cachedAsset = await cache.match(request, { ignoreSearch: true });
            if (cachedAsset) {
                return cachedAsset;
            }
        }

        try {
            return await fetch(request);
        } catch (error) {
            console.warn("Network unavailable:", url.href, error);

            if (isApiRequest(request, url, scopeURL)) {
                return createOfflineJsonResponse(
                    "You are offline and the requested API is unavailable."
                );
            }

            return createOfflineTextResponse(
                "You are offline and this file is not available in the cache."
            );
        }
    })());
});
'@
}

function Get-CacheManagerAndMessageBlock {
    return @'
/* ==========================================
   FETCH MISSING FILES
   Existing cached files are preserved.
========================================== */

async function fetchMissingFiles(port) {
    const mainCache = await caches.open(CACHE_NAME);

    let downloaded = 0;
    let alreadyCached = 0;
    const errors = [];

    const total = APP_FILES.length;

    for (let i = 0; i < total; i++) {
        const file = APP_FILES[i];
        const url = appURL(file);

        const existing = await mainCache.match(url);

        if (existing) {
            alreadyCached++;

            sendProgress(port, {
                operation: "FETCH_MISSING",
                current: i + 1,
                total,
                file,
                status: "cached",
                downloaded,
                alreadyCached,
                failed: errors.length
            });

            continue;
        }

        try {
            await downloadFile(file, mainCache);
            downloaded++;

            sendProgress(port, {
                operation: "FETCH_MISSING",
                current: i + 1,
                total,
                file,
                status: "downloaded",
                downloaded,
                alreadyCached,
                failed: errors.length
            });
        } catch (error) {
            console.error("Download failed:", file, error);

            errors.push({
                file,
                error: error.message
            });

            sendProgress(port, {
                operation: "FETCH_MISSING",
                current: i + 1,
                total,
                file,
                status: "failed",
                error: error.message,
                downloaded,
                alreadyCached,
                failed: errors.length
            });
        }
    }

    return {
        success: errors.length === 0,
        total,
        downloaded,
        alreadyCached,
        failed: errors.length,
        errors
    };
}

/* ==========================================
   BACK UP MAIN CACHE
========================================== */

async function backupMainCache() {
    await caches.delete(BACKUP_CACHE_NAME);

    const backup = await caches.open(BACKUP_CACHE_NAME);
    const main = await caches.open(CACHE_NAME);

    const requests = await main.keys();

    try {
        for (const request of requests) {
            const response = await main.match(request);

            if (!response) {
                throw new Error(
                    "Could not read existing cache entry: " + request.url
                );
            }

            await backup.put(request, response.clone());
        }
    } catch (error) {
        await caches.delete(BACKUP_CACHE_NAME);
        throw error;
    }

    return requests.length;
}

/* ==========================================
   RESTORE MAIN CACHE FROM BACKUP
========================================== */

async function restoreMainCache() {
    const backup = await caches.open(BACKUP_CACHE_NAME);
    const backupRequests = await backup.keys();

    await caches.delete(CACHE_NAME);

    const main = await caches.open(CACHE_NAME);

    for (const request of backupRequests) {
        const response = await backup.match(request);

        if (!response) {
            throw new Error(
                "Could not restore cache entry: " + request.url
            );
        }

        await main.put(request, response.clone());
    }

    return backupRequests.length;
}

/* ==========================================
   REBUILD CACHE
========================================== */

async function rebuildCache(port) {
    await caches.delete(STAGING_CACHE_NAME);

    const staging = await caches.open(STAGING_CACHE_NAME);

    const total = APP_FILES.length;
    const errors = [];

    for (let i = 0; i < total; i++) {
        const file = APP_FILES[i];

        try {
            await downloadFile(file, staging);

            sendProgress(port, {
                operation: "CLEAR_CACHE_AND_FETCH_ALL",
                phase: "downloading",
                current: i + 1,
                total,
                file,
                status: "downloaded",
                failed: errors.length
            });
        } catch (error) {
            console.error("Staging download failed:", file, error);

            errors.push({
                file,
                error: error.message
            });

            sendProgress(port, {
                operation: "CLEAR_CACHE_AND_FETCH_ALL",
                phase: "downloading",
                current: i + 1,
                total,
                file,
                status: "failed",
                error: error.message,
                failed: errors.length
            });
        }
    }

    if (errors.length > 0) {
        await caches.delete(STAGING_CACHE_NAME);

        return {
            success: false,
            stage: "download",
            message: "Some files could not be downloaded. Existing cache was preserved.",
            total,
            downloaded: total - errors.length,
            failed: errors.length,
            errors
        };
    }

    sendProgress(port, {
        operation: "CLEAR_CACHE_AND_FETCH_ALL",
        phase: "backup",
        message: "Backing up existing cache..."
    });

    try {
        await backupMainCache();
    } catch (error) {
        await caches.delete(STAGING_CACHE_NAME);

        return {
            success: false,
            stage: "backup",
            message: "Backup failed. Existing cache was not replaced.",
            error: error.message
        };
    }

    try {
        sendProgress(port, {
            operation: "CLEAR_CACHE_AND_FETCH_ALL",
            phase: "replacing",
            message: "Replacing existing cache..."
        });

        await caches.delete(CACHE_NAME);

        const main = await caches.open(CACHE_NAME);
        const stagingRequests = await staging.keys();

        for (let i = 0; i < stagingRequests.length; i++) {
            const request = stagingRequests[i];
            const response = await staging.match(request);

            if (!response) {
                throw new Error(
                    "Staged file could not be read: " + request.url
                );
            }

            await main.put(request, response.clone());

            sendProgress(port, {
                operation: "CLEAR_CACHE_AND_FETCH_ALL",
                phase: "replacing",
                current: i + 1,
                total: stagingRequests.length,
                file: request.url,
                status: "copied"
            });
        }

        const verification = await getCacheStatus();

        if (verification.missing > 0) {
            throw new Error(
                verification.missing +
                " files are missing after cache replacement."
            );
        }

        await caches.delete(STAGING_CACHE_NAME);
        await caches.delete(BACKUP_CACHE_NAME);

        return {
            success: true,
            total,
            downloaded: total,
            cached: verification.cached,
            message: "All files were downloaded and cached successfully."
        };
    } catch (error) {
        console.error("Cache replacement failed:", error);

        try {
            sendProgress(port, {
                operation: "CLEAR_CACHE_AND_FETCH_ALL",
                phase: "rollback",
                message: "Replacement failed. Restoring previous cache..."
            });

            await restoreMainCache();

            await caches.delete(STAGING_CACHE_NAME);
            await caches.delete(BACKUP_CACHE_NAME);

            return {
                success: false,
                stage: "replacement",
                restored: true,
                message: "Replacement failed. Previous cache was restored.",
                error: error.message
            };
        } catch (restoreError) {
            console.error("Cache restoration failed:", restoreError);

            return {
                success: false,
                stage: "rollback",
                restored: false,
                message: "Replacement and restoration both failed. Backup cache was retained.",
                error: error.message,
                restoreError: restoreError.message
            };
        }
    }
}

/* ==========================================
   MESSAGE HANDLER
========================================== */

self.addEventListener("message", event => {
    if (!event.data || !event.data.type) {
        return;
    }

    const type = event.data.type;
    const port = event.ports && event.ports[0];

    event.waitUntil((async () => {
        try {
            let result;

            switch (type) {
                case "SKIP_WAITING":
                    await self.skipWaiting();
                    result = {
                        success: true,
                        skippedWaiting: true
                    };
                    break;

                case "GET_CACHE_STATUS":
                    result = await getCacheStatus();
                    break;

                case "FETCH_MISSING":
                    result = await fetchMissingFiles(port);
                    break;

                case "CLEAR_CACHE_AND_FETCH_ALL":
                    result = await rebuildCache(port);
                    break;

                case "UPDATE_APP":
                    result = await rebuildCache(port);
                    break;

                default:
                    return;
            }

            sendFinal(port, result);
        } catch (error) {
            console.error("Service Worker operation failed:", error);

            sendFinal(port, {
                success: false,
                error: error.message || "Unknown Service Worker error"
            });
        }
    })());
});
'@
}

function New-ServiceWorkerTemplate {
    param(
        [string]$CachePrefix,
        [string]$Version,
        [string]$AppFilesArray,
        [string[]]$OnlineOnlyFolders
    )

    $cacheConstants = Get-CacheConstantsBlock -CachePrefix $CachePrefix -Version $Version
    $onlineOnlyBlock = Get-OnlineOnlyConfigBlock -OnlineOnlyFolders $OnlineOnlyFolders
    $offlineHelpers = Get-OfflineHelpersBlock
    $activateHandler = Get-ActivateHandlerBlock
    $fetchHandler = Get-UniversalFetchHandlerBlock
    $cacheManagerAndMessage = Get-CacheManagerAndMessageBlock

    $rawTemplate = @'
/* ==========================================
   PROJECT SERVICE WORKER
========================================== */

__CACHE_CONSTANTS__

/* ==========================================
   ONLINE-ONLY FOLDERS
========================================== */

__ONLINE_ONLY_CONFIG__

/* ==========================================
   FILES TO CACHE (Relative paths)
========================================== */

__APP_FILES_ARRAY__

/* ==========================================
   URL HELPERS
   Works at domain root or inside a subfolder.
========================================== */

function appURL(file) {
    return new URL(file, self.registration.scope).href;
}

function isInsideScope(url) {
    return url.href.startsWith(self.registration.scope);
}

/* ==========================================
   UNIVERSAL OFFLINE & NAVIGATION HELPERS
========================================== */

__OFFLINE_HELPERS__

function sendProgress(port, data) {
    if (!port) return;

    try {
        port.postMessage({
            type: "PROGRESS",
            ...data
        });
    } catch (error) {
        console.error("Could not send progress:", error);
    }
}

function sendFinal(port, data) {
    if (!port) return;

    try {
        port.postMessage({
            final: true,
            ...data
        });
    } catch (error) {
        console.error("Could not send final response:", error);
    }
}

/* ==========================================
   INSTALL
   Do not download files automatically.
   Cache Manager controls the download.
========================================== */

self.addEventListener("install", event => {
    event.waitUntil(self.skipWaiting());
});

__ACTIVATE_HANDLER__

/* ==========================================
   CACHE STATUS
========================================== */

async function getCacheStatus() {
    const cache = await caches.open(CACHE_NAME);

    const files = [];
    let cachedCount = 0;

    for (const file of APP_FILES) {
        const url = appURL(file);
        const response = await cache.match(url);

        const isCached = !!response;

        if (isCached) {
            cachedCount++;
        }

        files.push({
            file,
            cached: isCached
        });
    }

    return {
        success: true,
        total: APP_FILES.length,
        cached: cachedCount,
        missing: APP_FILES.length - cachedCount,
        files
    };
}

/* ==========================================
   DOWNLOAD ONE FILE
   Normalize HTTP response before caching.
========================================== */

async function downloadFile(file, cache) {
    const url = appURL(file);

    const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin"
    });

    if (!response.ok) {
        throw new Error(
            "HTTP " + response.status + " - " + file
        );
    }

    if (response.type === "opaque") {
        throw new Error("Opaque response - " + file);
    }

    const headers = new Headers(response.headers);

    headers.delete("content-encoding");
    headers.delete("content-length");
    headers.delete("transfer-encoding");

    const cleanResponse = new Response(
        response.body,
        {
            status: response.status,
            statusText: response.statusText,
            headers: headers
        }
    );

    await cache.put(url, cleanResponse);

    return true;
}

__CACHE_MANAGER_AND_MESSAGE__

__FETCH_HANDLER__
'@

    $rendered = $rawTemplate.
        Replace('__CACHE_CONSTANTS__', $cacheConstants).
        Replace('__ONLINE_ONLY_CONFIG__', $onlineOnlyBlock).
        Replace('__APP_FILES_ARRAY__', $AppFilesArray).
        Replace('__OFFLINE_HELPERS__', $offlineHelpers).
        Replace('__ACTIVATE_HANDLER__', $activateHandler).
        Replace('__CACHE_MANAGER_AND_MESSAGE__', $cacheManagerAndMessage).
        Replace('__FETCH_HANDLER__', $fetchHandler)

    return $rendered.Replace("`r`n", "`n").Replace("`n", "`r`n")
}

function Update-ExistingServiceWorker {
    param(
        [string]$ExistingContent,
        [string]$CachePrefix,
        [string]$Version,
        [string]$AppFilesArray,
        [string[]]$OnlineOnlyFolders
    )

    $normalized = $ExistingContent.Replace("`r`n", "`n")

    $versionPattern = '(?m)^(?:const|let|var)\s+CACHE_(?:NAME|VERSION)\s*=\s*["''`][^"''`\r\n]*?v?(\d+)\.(\d+)\.(\d+)["''`]\s*;'
    $versionMatch = [regex]::Match($normalized, $versionPattern)

    if (-not $versionMatch.Success) {
        throw 'Existing service-worker.js does not have a recognizable CACHE_NAME version (expected *-vX.Y.Z).'
    }

    $arrayPattern = '(?s)const\s+APP_FILES\s*=\s*\[[\s\S]*?\n\];'
    if (-not [regex]::IsMatch($normalized, $arrayPattern)) {
        throw 'Could not find a recognizable APP_FILES array in service-worker.js.'
    }

    $hasFetch = [regex]::IsMatch($normalized, 'self\.addEventListener\(\s*["'']fetch["'']')
    $hasActivate = [regex]::IsMatch($normalized, 'self\.addEventListener\(\s*["'']activate["'']')
    $hasCacheManager = ($normalized -match 'GET_CACHE_STATUS|FETCH_MISSING|CLEAR_CACHE_AND_FETCH_ALL|UPDATE_APP|getCacheStatus|rebuildCache|fetchMissingFiles')

    if (-not ($hasFetch -and $hasActivate -and $hasCacheManager)) {
        throw 'Existing service-worker.js structure is incomplete or unrecognized. Aborting before writing a partial update.'
    }

    $major = [int]$versionMatch.Groups[1].Value
    $minor = [int]$versionMatch.Groups[2].Value
    $patch = [int]$versionMatch.Groups[3].Value + 1
    $nextVersion = "$major.$minor.$patch"

    $cacheConstantsBlock = (Get-CacheConstantsBlock -CachePrefix $CachePrefix -Version $nextVersion).Replace("`r`n", "`n")
    $onlineOnlyBlock = (Get-OnlineOnlyConfigBlock -OnlineOnlyFolders $OnlineOnlyFolders).Replace("`r`n", "`n")
    $offlineHelpersBlock = (Get-OfflineHelpersBlock).Replace("`r`n", "`n")
    $activateHandlerBlock = (Get-ActivateHandlerBlock).Replace("`r`n", "`n")
    $fetchHandlerBlock = (Get-UniversalFetchHandlerBlock).Replace("`r`n", "`n")
    $cacheManagerAndMessageBlock = (Get-CacheManagerAndMessageBlock).Replace("`r`n", "`n")
    $cleanAppFilesArray = $AppFilesArray.Replace("`r`n", "`n")

    $updated = $normalized

    # 1. Replace cache constants block
    $constantsSpanPattern = '(?s)(?:(?:const|let|var)\s+CACHE_PREFIX\s*=[^\n]*\n)?(?:(?:const|let|var)\s+CACHE_VERSION\s*=[^\n]*\n)?(?:const|let|var)\s+CACHE_NAME\s*=[^\n]*\n(?:(?:const|let|var)\s+UPDATE_CACHE_NAME\s*=[^\n]*\n)?(?:(?:const|let|var)\s+STAGING_CACHE_NAME\s*=[^\n]*\n)?(?:(?:const|let|var)\s+BACKUP_CACHE_NAME\s*=[^\n]*\n)?'
    if ([regex]::IsMatch($updated, $constantsSpanPattern)) {
        $updated = [regex]::Replace(
            $updated,
            $constantsSpanPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $cacheConstantsBlock + "`n"
            },
            1
        )
    }
    else {
        throw 'Failed to locate cache constants block in existing service-worker.js.'
    }

    # 2. Insert or update ONLINE_ONLY_FOLDERS
    $onlineOnlyPattern = '(?m)^(?:const|let|var)\s+ONLINE_ONLY_FOLDERS\s*=\s*\[[^\n]*\];?'
    if ([regex]::IsMatch($updated, $onlineOnlyPattern)) {
        $updated = [regex]::Replace(
            $updated,
            $onlineOnlyPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $onlineOnlyBlock
            },
            1
        )
    }
    elseif ([regex]::IsMatch($updated, $arrayPattern)) {
        $updated = [regex]::Replace(
            $updated,
            $arrayPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $onlineOnlyBlock + "`n`n" + $m.Value
            },
            1
        )
    }

    # 3. Update APP_FILES
    $updated = [regex]::Replace(
        $updated,
        $arrayPattern,
        [System.Text.RegularExpressions.MatchEvaluator]{
            param($m)
            return $cleanAppFilesArray
        },
        1
    )

    # 4. Replace or insert offline & navigation helper functions
    $helpersPattern = '(?s)(?:function\s+escapeRegExp\b[\s\S]*?)?(?:async\s+)?function\s+findCachedNavigation\s*\([\s\S]*?\n\}'
    if ([regex]::IsMatch($updated, $helpersPattern)) {
        $updated = [regex]::Replace(
            $updated,
            $helpersPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $offlineHelpersBlock
            },
            1
        )
    }
    elseif ($updated -match 'function\s+sendProgress\s*\(') {
        $updated = [regex]::Replace(
            $updated,
            '(?m)^function\s+sendProgress\s*\(',
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $offlineHelpersBlock + "`n`n" + $m.Value
            },
            1
        )
    }
    else {
        throw 'Could not locate navigation/helper anchor in existing service-worker.js.'
    }

    # 5. Replace activate listener
    $activatePattern = '(?s)(?:/\* =+\n\s*ACTIVATE[\s\S]*?\*/\s*\n)?self\.addEventListener\(\s*["'']activate["'']\s*,[\s\S]*?\n\}\);\s*'
    if ([regex]::IsMatch($updated, $activatePattern)) {
        $updated = [regex]::Replace(
            $updated,
            $activatePattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $activateHandlerBlock + "`n`n"
            },
            1
        )
    }
    else {
        throw 'Could not replace activate listener in existing service-worker.js.'
    }

    # 6. Replace fetch listener WITHOUT eating trailing message handler or functions
    $fetchPattern = '(?s)(?:/\* =+\n\s*FETCH[\s\S]*?\*/\s*\n)?self\.addEventListener\(\s*["'']fetch["'']\s*,[\s\S]*?\n\}\);'
    if ([regex]::IsMatch($updated, $fetchPattern)) {
        $updated = [regex]::Replace(
            $updated,
            $fetchPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $fetchHandlerBlock
            },
            1
        )
    }
    else {
        throw 'Could not replace fetch listener in existing service-worker.js.'
    }

    # 7. Ensure cache-manager helpers and message listener exist after update
    $hasMessageAfterUpdate = [regex]::IsMatch($updated, 'self\.addEventListener\(\s*["'']message["'']')
    $hasRebuildAfterUpdate = ($updated -match 'async\s+function\s+rebuildCache\s*\(')
    if (-not ($hasMessageAfterUpdate -and $hasRebuildAfterUpdate)) {
        $updated = $updated.TrimEnd() + "`n`n" + $cacheManagerAndMessageBlock + "`n"
    }

    return [PSCustomObject]@{
        Version = $nextVersion
        Content = ($updated.Replace("`n", "`r`n"))
    }
}

try {
    # =========================================================
    # 0. PROJECT LOCATION & DYNAMIC CACHE PREFIX
    # =========================================================

    $basePath = $PSScriptRoot

    if ([string]::IsNullOrWhiteSpace($basePath)) {
        throw "Could not determine the project directory."
    }

    $cachePrefix = Get-ProjectCachePrefix -ProjectPath $basePath
    $offlineHtmlPath = Join-Path $basePath "offline.html"
    $serviceWorkerPath = Join-Path $basePath "service-worker.js"
    $backupPath = Join-Path $basePath "service-worker.js.bak"
    $tempPath = Join-Path $basePath "service-worker.tmp.js"

    # =========================================================
    # 1. ONLINE-ONLY FOLDERS & EXCLUDED FOLDERS / FILES / EXTENSIONS
    # =========================================================

    $onlineOnlyFolders = @(
        'net'
    )

    $excludedFolders = @(
        '.git',
        'node_modules',
        'android',
        'ios',
        '.gradle',
        '.idea',
        '.vscode'
    )

    foreach ($onlineFolder in $onlineOnlyFolders) {
        if (-not [string]::IsNullOrWhiteSpace($onlineFolder)) {
            $cleanOnline = $onlineFolder.Trim().Trim('/').ToLowerInvariant()
            if ($cleanOnline -notin $excludedFolders) {
                $excludedFolders += $cleanOnline
            }
        }
    }

    $excludedFiles = @(
        'service-worker.js',
        'service-worker.js.bak',
        'service-worker.tmp.js',
        'update-service-worker.ps1',
        'update-service-worker.bat',
        '.DS_Store',
        'Thumbs.db'
    )

    $excludedExtensions = @(
        '.bat',
        '.ps1',
        '.bak',
        '.tmp'
    )

    # =========================================================
    # 1B. ENSURE offline.html EXISTS WITHOUT OVERWRITING CUSTOM FILE
    # =========================================================

    $offlineCreated = $false
    if (-not (Test-Path -LiteralPath $offlineHtmlPath -PathType Leaf)) {
        $offlineHtmlContent = (New-DefaultOfflineHtml).Replace("`r`n", "`n").Replace("`n", "`r`n")
        [System.IO.File]::WriteAllText(
            $offlineHtmlPath,
            $offlineHtmlContent,
            [System.Text.UTF8Encoding]::new($false)
        )
        $offlineCreated = $true
    }

    # =========================================================
    # 2. SCAN ALL FILES IN FOLDER & SUBFOLDERS
    # =========================================================

    Write-Host ''
    Write-Host 'Scanning project files...' -ForegroundColor Cyan

    $files = @(
        Get-ChildItem -LiteralPath $basePath -Recurse -File -Force |
        Where-Object {
            $relative = $_.FullName.Substring($basePath.Length).
                TrimStart([char[]]@('\', '/'))

            $parts = $relative -split '[\\/]'
            $folderExcluded = $false

            foreach ($part in $parts) {
                if ($part.ToLowerInvariant() -in $excludedFolders) {
                    $folderExcluded = $true
                    break
                }
            }

            (-not $folderExcluded) -and
            ($_.Name -notin $excludedFiles) -and
            ($_.Extension.ToLowerInvariant() -notin $excludedExtensions)
        } |
        ForEach-Object {
            $_.FullName.Substring($basePath.Length).
                TrimStart([char[]]@('\', '/')).Replace('\', '/')
        } |
        Sort-Object -Unique
    )

    if ('offline.html' -notin $files) {
        $files = @($files + 'offline.html') | Sort-Object -Unique
    }

    if ($files.Count -eq 0) {
        throw 'No project files found to include in APP_FILES.'
    }

    Write-Host "Files discovered: $($files.Count)" -ForegroundColor Cyan

    # =========================================================
    # 3. BUILD APP_FILES ARRAY
    # =========================================================

    $entries = ($files | ForEach-Object {
        '    ' + (Convert-ToJsStringLiteral $_)
    }) -join ",`r`n"

    $appFilesArray = "const APP_FILES = [`r`n$entries`r`n];"

    # =========================================================
    # 4. CREATE FROM SCRATCH OR UPDATE EXISTING SERVICE WORKER
    # =========================================================

    $createdFromScratch = $false
    $backupCreated = $false

    if (-not (Test-Path -LiteralPath $serviceWorkerPath -PathType Leaf)) {
        $version = "1.0.0"
        $content = New-ServiceWorkerTemplate `
            -CachePrefix $cachePrefix `
            -Version $version `
            -AppFilesArray $appFilesArray `
            -OnlineOnlyFolders $onlineOnlyFolders
        $createdFromScratch = $true
    }
    else {
        $existingContent = Get-Content -LiteralPath $serviceWorkerPath -Raw
        $updateResult = Update-ExistingServiceWorker `
            -ExistingContent $existingContent `
            -CachePrefix $cachePrefix `
            -Version "0.0.0" `
            -AppFilesArray $appFilesArray `
            -OnlineOnlyFolders $onlineOnlyFolders

        $version = $updateResult.Version
        $content = $updateResult.Content

        Copy-Item -LiteralPath $serviceWorkerPath -Destination $backupPath -Force
        $backupCreated = $true
    }

    # =========================================================
    # 5. WRITE SERVICE WORKER (UTF-8 NO BOM)
    # =========================================================

    try {
        [System.IO.File]::WriteAllText(
            $tempPath,
            $content,
            [System.Text.UTF8Encoding]::new($false)
        )

        Move-Item -LiteralPath $tempPath -Destination $serviceWorkerPath -Force
    }
    catch {
        if (Test-Path -LiteralPath $tempPath) {
            Remove-Item -LiteralPath $tempPath -Force
        }
        throw
    }

    # =========================================================
    # 6. SUMMARY REPORT
    # =========================================================

    Write-Host ''
    Write-Host '==========================================' -ForegroundColor Green
    Write-Host '  SERVICE WORKER READY' -ForegroundColor Green
    Write-Host '==========================================' -ForegroundColor Green
    Write-Host ''
    Write-Host "Project directory : $basePath"
    Write-Host "Cache prefix      : $cachePrefix"
    Write-Host "Mode              : $(if ($createdFromScratch) { 'Created from scratch' } else { 'Updated existing' })"
    Write-Host "Cache version     : $cachePrefix-v$version"
    Write-Host "Online-only dirs  : $($onlineOnlyFolders -join ', ')"
    Write-Host "offline.html      : $(if ($offlineCreated) { 'Created default offline.html' } else { 'Preserved existing offline.html' })"
    Write-Host "Files in APP_FILES: $($files.Count)"
    if ($backupCreated) {
        Write-Host "Backup created    : service-worker.js.bak"
    }
}
catch {
    Write-Host ''
    Write-Host '==========================================' -ForegroundColor Red
    Write-Host '  SERVICE WORKER UPDATE FAILED' -ForegroundColor Red
    Write-Host '==========================================' -ForegroundColor Red
    Write-Host ''
    Write-Host $_.Exception.Message -ForegroundColor Red

    if ($_.ScriptStackTrace) {
        Write-Host $_.ScriptStackTrace -ForegroundColor Yellow
    }

    exit 1
}
finally {
    Write-Host ''
    Read-Host 'Press ENTER to close'
}