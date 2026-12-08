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

function New-ServiceWorkerTemplate {
    param(
        [string]$Version,
        [string]$AppFilesArray
    )

    $nl = "`r`n"

    return @"
/* ==========================================
   COMPENDIO DI PREGHIERE
   SERVICE WORKER
========================================== */

const CACHE_NAME = "compendio-v$Version";
const UPDATE_CACHE_NAME = CACHE_NAME + "-update";
const STAGING_CACHE_NAME = CACHE_NAME + "-staging";
const BACKUP_CACHE_NAME = CACHE_NAME + "-backup";

/* ==========================================
   FILES TO CACHE (Relative paths)
========================================== */

$AppFilesArray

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

/* ==========================================
   ACTIVATE
   Delete only old Compendio caches.
   Never delete unrelated browser caches.
========================================== */

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();

        const compendioCachePattern =
            /^compendio-v\d+\.\d+\.\d+(?:-(?:update|staging|backup))?$/;

        for (const key of keys) {
            if (
                compendioCachePattern.test(key) &&
                key !== CACHE_NAME
            ) {
                await caches.delete(key);
            }
        }

        await self.clients.claim();
    })());
});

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

/* ==========================================
   FETCH
   Cache-first for files inside app scope.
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

        if (
            request.mode === "navigate" &&
            url.pathname === scopeURL.pathname
        ) {
            const indexResponse = await cache.match(
                appURL("index.html")
            );

            if (indexResponse) {
                return indexResponse;
            }
        }

        if (
            request.mode === "navigate" &&
            url.pathname.endsWith("/songbook-viewer.html")
        ) {
            const viewerResponse = await cache.match(
                appURL("songbook-viewer.html")
            );

            if (viewerResponse) {
                return viewerResponse;
            }
        }

        let cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        cached = await cache.match(request, {
            ignoreSearch: true
        });

        if (cached) {
            return cached;
        }

        if (request.mode === "navigate") {
            cached = await findCachedNavigation(
                cache,
                url
            );

            if (cached) {
                return cached;
            }
        }

        try {
            return await fetch(request);
        } catch (error) {
            console.warn(
                "Network unavailable:",
                url.href
            );

            if (request.mode === "navigate") {
                const fallback = await cache.match(
                    appURL("index.html")
                );

                if (fallback) {
                    return fallback;
                }
            }

            return new Response(
                "You are offline and this file is not available in the cache.",
                {
                    status: 503,
                    statusText: "Offline",
                    headers: {
                        "Content-Type":
                            "text/plain; charset=utf-8"
                    }
                }
            );
        }
    })());
});
"@.Replace("`n", $nl)
}

try {
    # =========================================================
    # 0. PROJECT LOCATION
    # =========================================================

    $basePath = $PSScriptRoot

    if ([string]::IsNullOrWhiteSpace($basePath)) {
        throw "Could not determine the project directory."
    }

    $serviceWorkerPath = Join-Path $basePath "service-worker.js"
    $backupPath = Join-Path $basePath "service-worker.js.bak"
    $tempPath = Join-Path $basePath "service-worker.tmp.js"

    # =========================================================
    # 1. EXCLUDED FOLDERS, FILES, AND EXTENSIONS
    # =========================================================

$excludedFolders = @(
        '.git',
        'node_modules',
        'android',
        'ios',
        '.gradle',
        '.idea',
        '.vscode',
        'net'
    )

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
                if ($part -in $excludedFolders) {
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
    # 4. CREATE FROM SCRATCH OR INCREMENT EXISTING VERSION
    # =========================================================

    $createdFromScratch = $false
    $backupCreated = $false
    $versionPattern = 'const\s+CACHE_NAME\s*=\s*["'']compendio-v(\d+)\.(\d+)\.(\d+)["'']\s*;'

    if (-not (Test-Path -LiteralPath $serviceWorkerPath -PathType Leaf)) {
        $version = "1.0.0"
        $content = New-ServiceWorkerTemplate -Version $version -AppFilesArray $appFilesArray
        $createdFromScratch = $true
    }
    else {
        $content = Get-Content -LiteralPath $serviceWorkerPath -Raw
        $match = [regex]::Match($content, $versionPattern)

        if (-not $match.Success) {
            throw 'Existing service-worker.js does not have a valid CACHE_NAME (expected: compendio-vX.Y.Z).'
        }

        $major = [int]$match.Groups[1].Value
        $minor = [int]$match.Groups[2].Value
        $patch = [int]$match.Groups[3].Value + 1

        $version = "$major.$minor.$patch"
        $newVersionLine = 'const CACHE_NAME = "compendio-v' + $version + '";'

        $content = [regex]::Replace(
            $content,
            $versionPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $newVersionLine
            },
            1
        )

        $arrayPattern = 'const\s+APP_FILES\s*=\s*\[[\s\S]*?\r?\n\];'

        if (-not [regex]::IsMatch($content, $arrayPattern)) {
            throw 'Could not find the APP_FILES array in service-worker.js.'
        }

        $content = [regex]::Replace(
            $content,
            $arrayPattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                return $appFilesArray
            },
            1
        )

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
    Write-Host "Mode              : $(if ($createdFromScratch) { 'Created from scratch' } else { 'Updated existing' })"
    Write-Host "Cache version     : compendio-v$version"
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
