"use strict";

/* ==========================================
   PORTAL APP
   CACHE MANAGER
========================================== */

(() => {
    /* ======================================
       CONFIG
    ====================================== */

    const SW_SCRIPT_URL = "./service-worker.js";
    const SW_SCOPE = "./";


    /* ======================================
       HTML ELEMENTS
    ====================================== */

    const workerStatus = document.getElementById("workerStatus");
    const currentWorkerVersion = document.getElementById("currentWorkerVersion");
    const serverWorkerVersion = document.getElementById("serverWorkerVersion");
    const cacheStatus = document.getElementById("cacheStatus");
    const totalFiles = document.getElementById("totalFiles");

    const installButton = document.getElementById("installPwaButton");
    const installOfflineButton = document.getElementById("installOfflineButton");
    const pwaMessage = document.getElementById("pwaMessage");

    const verifyButton = document.getElementById("verifyButton");
    const fetchMissingButton = document.getElementById("fetchMissingButton");
    const viewFilesButton = document.getElementById("viewFilesButton");
    const rebuildButton = document.getElementById("rebuildButton");

    const progressTitle = document.getElementById("progressTitle");
    const progressPercent = document.getElementById("progressPercent");
    const progressTrack = document.getElementById("progressTrack");
    const progressBar = document.getElementById("progressBar");
    const progressCount = document.getElementById("progressCount");
    const progressPhase = document.getElementById("progressPhase");
    const currentFile = document.getElementById("currentFile");
    const operationMessage = document.getElementById("operationMessage");

    const cachedCount = document.getElementById("cachedCount");
    const missingCount = document.getElementById("missingCount");
    const failedCount = document.getElementById("failedCount");

    const fileListSection = document.getElementById("fileListSection");
    const fileList = document.getElementById("fileList");

    const showAllFiles = document.getElementById("showAllFiles");
    const showCachedFiles = document.getElementById("showCachedFiles");
    const showMissingFiles = document.getElementById("showMissingFiles");
    const sectionButtons = document.querySelectorAll(".section-filter");

    const errorSection = document.getElementById("errorSection");
    const errorList = document.getElementById("errorList");


    /* ======================================
       STATE
    ====================================== */

    let registration = null;
    let deferredInstallPrompt = null;
    let operationRunning = false;

    let currentFiles = [];
    let currentFilter = "all";
    let currentSection = "all";
    let lastFailedCount = 0;


    /* ======================================
       GENERAL UI
    ====================================== */

    function setMessage(message, type = "info") {
        if (!operationMessage) return;

        operationMessage.textContent = message;
        operationMessage.dataset.status = type;
    }


    function setProgress(current, total) {
        const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
        const safeCurrent = Number.isFinite(current) && current > 0 ? current : 0;
        const percentage = safeTotal > 0
            ? Math.min(100, Math.round((safeCurrent / safeTotal) * 100))
            : 0;

        if (progressBar) {
            progressBar.style.width = percentage + "%";
        }

        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", String(percentage));
        }

        if (progressPercent) {
            progressPercent.textContent = percentage + "%";
        }

        if (progressCount) {
            progressCount.textContent =
                safeCurrent + " / " + safeTotal + " file";
        }
    }


    function resetProgress(title = "In attesa") {
        if (progressTitle) {
            progressTitle.textContent = title;
        }

        if (progressPhase) {
            progressPhase.textContent = "Pronto";
        }

        setProgress(0, 0);

        if (currentFile) {
            currentFile.textContent =
                "Nessuna operazione in corso.";
        }
    }


    function setPhase(title, phase) {
        if (progressTitle) {
            progressTitle.textContent = title;
        }

        if (progressPhase) {
            progressPhase.textContent = phase;
        }
    }


    function setCurrentFile(file, isStatusText = false) {
        if (!currentFile) return;

        if (!file) {
            currentFile.textContent = "Nessuna operazione in corso.";
        } else if (isStatusText) {
            currentFile.textContent = file;
        } else {
            currentFile.textContent = "File: " + file;
        }
    }


    function setButtonsDisabled(disabled) {
        [
            verifyButton,
            fetchMissingButton,
            viewFilesButton,
            rebuildButton,
            installOfflineButton
        ].forEach(button => {
            if (button) button.disabled = disabled;
        });

        if (installButton) {
            installButton.disabled =
                disabled || !deferredInstallPrompt;
        }
    }


    function startOperation(title) {
        if (operationRunning) return false;

        operationRunning = true;

        setButtonsDisabled(true);
        resetProgress(title);

        return true;
    }


    function finishOperation() {
        operationRunning = false;
        setButtonsDisabled(false);
    }


    /* ======================================
       WORKER VERSION DISPLAY
    ====================================== */

    function parseWorkerCacheInfo(scriptText) {
        if (!scriptText) return null;

        const cacheNameMatch = scriptText.match(
            /(?:const|let|var)\s+CACHE_NAME\s*=\s*CACHE_PREFIX\s*\+\s*["']([^"']+)["']\s*\+\s*CACHE_VERSION\s*;/
        );
        const prefixMatch = scriptText.match(
            /(?:const|let|var)\s+CACHE_PREFIX\s*=\s*["']([^"']+)["']\s*;/
        );
        const versionMatch = scriptText.match(
            /(?:const|let|var)\s+CACHE_VERSION\s*=\s*["']([^"']+)["']\s*;/
        );

        const prefix = prefixMatch ? prefixMatch[1] : "";
        const version = versionMatch ? versionMatch[1] : "";
        const infix = cacheNameMatch ? cacheNameMatch[1] : "-v";

        if (prefix && version) {
            return {
                version,
                cacheName: `${prefix}${infix}${version}`
            };
        }

        return version ? { version, cacheName: `v${version}` } : null;
    }


    async function refreshWorkerVersions() {
        if (!currentWorkerVersion && !serverWorkerVersion) return;
        if (!("serviceWorker" in navigator)) return;

        let activeInfo = null;
        let serverInfo = null;

        const reg =
            (await navigator.serviceWorker.getRegistration(SW_SCOPE)) || registration;

        const worker =
            (reg && (reg.active || reg.waiting || reg.installing)) ||
            navigator.serviceWorker.controller ||
            null;

        if (worker && worker.scriptURL) {
            try {
                const activeRes = await fetch(worker.scriptURL, {
                    cache: "no-store"
                });
                if (activeRes.ok) {
                    activeInfo = parseWorkerCacheInfo(await activeRes.text());
                }
            } catch (err) {
                console.warn("Could not read active service worker version:", err);
            }
        }

        try {
            const serverUrl = new URL(SW_SCRIPT_URL, window.location.href).href;
            const serverRes = await fetch(serverUrl, {
                cache: "no-store"
            });
            if (serverRes.ok) {
                serverInfo = parseWorkerCacheInfo(await serverRes.text());
            }
        } catch (err) {
            console.warn("Could not fetch server service worker version:", err);
        }

        if (currentWorkerVersion) {
            currentWorkerVersion.textContent = activeInfo
                ? `${activeInfo.cacheName} (v${activeInfo.version})`
                : (worker ? "Attivo (versione non rilevata)" : "Nessuno");
        }

        if (serverWorkerVersion) {
            if (!serverInfo) {
                serverWorkerVersion.textContent = "Non raggiungibile";
            } else if (activeInfo && serverInfo.cacheName !== activeInfo.cacheName) {
                serverWorkerVersion.textContent =
                    `${serverInfo.cacheName} (v${serverInfo.version}) — Nuovo`;
            } else {
                serverWorkerVersion.textContent =
                    `${serverInfo.cacheName} (v${serverInfo.version})`;
            }
        }
    }


    /* ======================================
       SUMMARY
    ====================================== */

    function updateSummary(result) {
        if (!result) return;

        if (cachedCount) {
            cachedCount.textContent =
                result.cached ?? "—";
        }

        if (missingCount) {
            missingCount.textContent =
                result.missing ?? "—";
        }

        if (failedCount) {
            failedCount.textContent =
                lastFailedCount;
        }

        if (totalFiles) {
            totalFiles.textContent =
                result.total ?? "—";
        }

        if (cacheStatus) {
            if (result.total === 0) {
                cacheStatus.textContent = "Nessun file previsto";
            } else if (result.missing === 0) {
                cacheStatus.textContent = "Completa";
            } else {
                cacheStatus.textContent =
                    result.cached + " / " + result.total +
                    " file caricati";
            }
        }
    }


    /* ======================================
       ERROR DISPLAY
    ====================================== */

    function showErrors(errors) {
        if (!errorSection || !errorList) return;

        errorList.replaceChildren();

        if (!Array.isArray(errors) || errors.length === 0) {
            errorSection.hidden = true;
            return;
        }

        errorSection.hidden = false;

        errors.forEach(item => {
            const row = document.createElement("div");
            row.className = "error-item";

            const file = item.file || "Unknown file";
            const message = item.error || "Unknown error";

            row.textContent = file + " — " + message;

            errorList.appendChild(row);
        });
    }


    /* ======================================
       FILE LIST
    ====================================== */

    function matchesSection(filePath, section) {
        if (section === "all") return true;
        if (section === "compendio") return filePath.startsWith("compendio/");
        if (section === "documenti") return filePath.startsWith("documentistudenti/");
        if (section === "other") {
            return !filePath.startsWith("compendio/") &&
                !filePath.startsWith("documentistudenti/");
        }
        return true;
    }


    function renderFiles() {
        if (!fileList) return;

        fileList.replaceChildren();

        const filteredFiles = currentFiles.filter(item => {
            if (currentFilter === "cached" && !item.cached) {
                return false;
            }

            if (currentFilter === "missing" && item.cached) {
                return false;
            }

            return matchesSection(item.file || "", currentSection);
        });

        if (filteredFiles.length === 0) {
            const empty = document.createElement("p");

            empty.textContent = "Nessun file da visualizzare.";

            fileList.appendChild(empty);
            return;
        }

        const fragment = document.createDocumentFragment();

        filteredFiles.forEach(item => {
            const row = document.createElement("div");
            row.className = "file-item";

            const name = document.createElement("span");
            name.className = "file-name";
            name.textContent = item.file;

            const status = document.createElement("span");

            status.className = item.cached
                ? "file-status cached"
                : "file-status missing";

            status.textContent = item.cached
                ? "Cached"
                : "Missing";

            row.appendChild(name);
            row.appendChild(status);

            fragment.appendChild(row);
        });

        fileList.appendChild(fragment);
    }


    function setFileFilter(filter) {
        currentFilter = filter;

        if (showAllFiles) {
            showAllFiles.classList.toggle(
                "active",
                filter === "all"
            );
        }

        if (showCachedFiles) {
            showCachedFiles.classList.toggle(
                "active",
                filter === "cached"
            );
        }

        if (showMissingFiles) {
            showMissingFiles.classList.toggle(
                "active",
                filter === "missing"
            );
        }

        renderFiles();
    }


    function setSectionFilter(section) {
        currentSection = section;

        sectionButtons.forEach(btn => {
            btn.classList.toggle(
                "active",
                btn.dataset.section === section
            );
        });

        renderFiles();
    }


    /* ======================================
       SERVICE WORKER REGISTRATION & UPDATE
    ====================================== */

    function waitForWorkerState(worker, targetStates, timeoutMs = 5000) {
        return new Promise(resolve => {
            if (!worker || targetStates.includes(worker.state)) {
                resolve(worker ? worker.state : null);
                return;
            }

            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                worker.removeEventListener("statechange", onStateChange);
                resolve(worker.state);
            }, timeoutMs);

            function onStateChange() {
                if (targetStates.includes(worker.state)) {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    worker.removeEventListener("statechange", onStateChange);
                    resolve(worker.state);
                }
            }

            worker.addEventListener("statechange", onStateChange);
        });
    }


    function waitForControllerChange(timeoutMs = 3000) {
        return new Promise(resolve => {
            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                navigator.serviceWorker.removeEventListener("controllerchange", onChange);
                resolve(false);
            }, timeoutMs);

            function onChange() {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                navigator.serviceWorker.removeEventListener("controllerchange", onChange);
                resolve(true);
            }

            navigator.serviceWorker.addEventListener("controllerchange", onChange);
        });
    }


    async function resolveActiveWorker() {
        registration =
            (await navigator.serviceWorker.getRegistration(SW_SCOPE)) || registration;

        if (registration && registration.active) {
            return registration.active;
        }

        const readyReg = await navigator.serviceWorker.ready;
        registration = readyReg || registration;

        if (registration && registration.active) {
            return registration.active;
        }

        if (navigator.serviceWorker.controller) {
            return navigator.serviceWorker.controller;
        }

        return null;
    }


    async function registerServiceWorker() {
        if (!("serviceWorker" in navigator)) {
            throw new Error(
                "Questo browser non supporta i Service Worker."
            );
        }

        if (!window.isSecureContext) {
            throw new Error(
                "Il Service Worker richiede HTTPS o localhost."
            );
        }

        if (workerStatus) {
            workerStatus.textContent = "Registrazione...";
        }

        registration = await navigator.serviceWorker.register(
            SW_SCRIPT_URL,
            { scope: SW_SCOPE }
        );

        const activeWorker = await resolveActiveWorker();

        if (!activeWorker) {
            throw new Error(
                "Il Service Worker non è ancora attivo. Ricarica la pagina."
            );
        }

        if (workerStatus) {
            workerStatus.textContent = "Attivo";
        }

        return registration;
    }


    async function activateNewServiceWorkerIfAvailable() {
        if (!registration) return false;

        setPhase("Controllo Service Worker", "Verifica");
        setCurrentFile(
            "Controllo in corso se è presente un nuovo service-worker.js...",
            true
        );

        try {
            await registration.update();
        } catch (updateError) {
            console.warn("Service Worker update check failed:", updateError);
        }

        let newWorker = registration.installing || registration.waiting;

        if (!newWorker) {
            await new Promise(resolve => setTimeout(resolve, 350));
            registration =
                (await navigator.serviceWorker.getRegistration(SW_SCOPE)) || registration;
            newWorker = registration && (registration.installing || registration.waiting);
        }

        if (!newWorker) {
            setCurrentFile(
                "Nessun nuovo Service Worker rilevato; verrà utilizzato il Service Worker attivo.",
                true
            );
            await refreshWorkerVersions();
            return false;
        }

        setCurrentFile(
            "Nuovo Service Worker rilevato; installazione e attivazione in corso...",
            true
        );
        setMessage(
            "Nuovo Service Worker rilevato. Attivazione in corso...",
            "info"
        );

        if (newWorker.state === "installing") {
            await waitForWorkerState(newWorker, ["installed", "activated", "redundant"], 6000);
        }

        const candidateWorker = (registration && registration.waiting) || newWorker;
        const controllerPromise = waitForControllerChange(3500);

        if (candidateWorker && candidateWorker.state === "installed") {
            const channel = new MessageChannel();
            candidateWorker.postMessage({ type: "SKIP_WAITING" }, [channel.port2]);
            await waitForWorkerState(candidateWorker, ["activated", "redundant"], 5000);
        }

        await controllerPromise;

        registration =
            (await navigator.serviceWorker.getRegistration(SW_SCOPE)) || registration;

        if (workerStatus && registration && registration.active) {
            workerStatus.textContent = "Attivo";
        }

        await refreshWorkerVersions();

        setCurrentFile(
            "Nuovo Service Worker attivato; avvio operazione sulla cache...",
            true
        );

        return true;
    }


    /* ======================================
       SERVICE WORKER COMMAND
    ====================================== */

    function sendCommand(type, onProgress) {
        return new Promise((resolve, reject) => {
            let settled = false;

            function fail(error) {
                if (settled) return;
                settled = true;
                reject(error);
            }

            resolveActiveWorker()
                .then(activeWorker => {
                    if (!activeWorker) {
                        fail(new Error("Service Worker non attivo."));
                        return;
                    }

                    const channel = new MessageChannel();

                    function cleanupAndFinish(result) {
                        if (settled) return;
                        settled = true;
                        channel.port1.close();
                        resolve(result);
                    }

                    function cleanupAndFail(error) {
                        if (settled) return;
                        settled = true;
                        channel.port1.close();
                        reject(error);
                    }

                    channel.port1.onmessage = event => {
                        const data = event.data || {};

                        if (data.type === "PROGRESS") {
                            if (typeof onProgress === "function") {
                                onProgress(data);
                            }
                            return;
                        }

                        if (data.final === true) {
                            cleanupAndFinish(data);
                        }
                    };

                    channel.port1.onmessageerror = () => {
                        cleanupAndFail(
                            new Error("Errore nella lettura della risposta del Service Worker.")
                        );
                    };

                    try {
                        activeWorker.postMessage({ type }, [channel.port2]);
                    } catch (postError) {
                        cleanupAndFail(postError);
                    }
                })
                .catch(fail);
        });
    }


    /* ======================================
       REFRESH CACHE STATUS
    ====================================== */

    async function refreshFileStatus() {
        const result = await sendCommand(
            "GET_CACHE_STATUS"
        );

        if (!result || !result.success) {
            throw new Error(
                (result && result.error) || "Verifica della cache non riuscita."
            );
        }

        currentFiles = Array.isArray(result.files)
            ? result.files
            : [];

        updateSummary(result);

        if (fileListSection && !fileListSection.hidden) {
            renderFiles();
        }

        setProgress(
            result.cached || 0,
            result.total || 0
        );

        return result;
    }


    /* ======================================
       VERIFY CACHE
    ====================================== */

    async function verifyCache() {
        if (!startOperation("Verifica cache")) return;

        try {
            setMessage("Controllo dei file presenti nella cache...", "info");
            setPhase("Verifica cache", "Controllo file");
            setCurrentFile("Interrogazione stato cache al Service Worker...", true);

            await refreshWorkerVersions();
            const result = await refreshFileStatus();

            lastFailedCount = 0;
            if (failedCount) failedCount.textContent = "0";

            showErrors([]);

            setCurrentFile(
                "Controllati " + (result.total || 0) + " file (" + (result.cached || 0) + " presenti, " + (result.missing || 0) + " mancanti).",
                true
            );

            setMessage(
                "Verifica completata: " +
                result.cached + " presenti, " +
                result.missing + " mancanti, " +
                result.total + " totali.",
                result.missing === 0 ? "success" : "warning"
            );

            setPhase("Verifica completata", "Completato");

        } catch (error) {
            setCurrentFile("Verifica interrotta per errore.", true);
            setMessage(
                "Errore durante la verifica: " + error.message,
                "error"
            );
            setPhase("Errore verifica", "Errore");
        } finally {
            finishOperation();
        }
    }


    /* ======================================
       FETCH MISSING
    ====================================== */

    async function fetchMissingFiles() {
        if (!startOperation("Download file mancanti")) return;

        try {
            setMessage("Download dei file mancanti in corso...", "info");
            setPhase("Download file mancanti", "Preparazione");
            setCurrentFile("Avvio controllo file mancanti...", true);

            const result = await sendCommand(
                "FETCH_MISSING",
                data => {
                    if (typeof data.total === "number") {
                        setProgress(
                            data.current || 0,
                            data.total
                        );
                    }

                    if (data.file) {
                        setCurrentFile(data.file, false);
                    }

                    if (progressTitle) {
                        progressTitle.textContent =
                            "Download file mancanti";
                    }

                    if (progressPhase) {
                        progressPhase.textContent =
                            data.status || "Download";
                    }
                }
            );

            if (!result.success) {
                lastFailedCount = result.failed || 0;
                showErrors(result.errors || []);
            } else {
                lastFailedCount = 0;
                showErrors([]);
            }

            await refreshFileStatus();
            await refreshWorkerVersions();

            if (failedCount) {
                failedCount.textContent = lastFailedCount;
            }

            setCurrentFile(
                "Completato: " + (result.downloaded || 0) + " scaricati, " + (result.alreadyCached || 0) + " già in cache.",
                true
            );

            if (result.success) {
                setMessage(
                    "Download completato. " +
                    result.downloaded + " nuovi file scaricati; " +
                    result.alreadyCached + " già presenti.",
                    "success"
                );
            } else {
                setMessage(
                    "Download completato con errori. " +
                    result.downloaded + " scaricati; " +
                    result.failed + " non scaricati.",
                    "error"
                );
            }

            setPhase("Download completato", "Completato");

        } catch (error) {
            setCurrentFile("Download interrotto per errore.", true);
            setMessage(
                "Download non riuscito: " + error.message,
                "error"
            );
            setPhase("Errore download", "Errore");
        } finally {
            finishOperation();
        }
    }


    /* ======================================
       INSTALL OFFLINE FILES
       Downloads missing files only.
    ====================================== */

    async function installOfflineFiles() {
        await fetchMissingFiles();
    }


    /* ======================================
       CLEAR CACHE & FETCH ALL
    ====================================== */

    async function rebuildCache() {
        if (!startOperation("Ricostruzione cache")) return;

        const confirmed = window.confirm(
            "Questa operazione scaricherà nuovamente tutti i file del Portale. " +
            "La cache esistente verrà salvata prima della sostituzione. " +
            "Vuoi continuare?"
        );

        if (!confirmed) {
            setCurrentFile("Operazione annullata dall'utente.", true);
            setMessage("Ricostruzione cache annullata.", "info");
            finishOperation();
            return;
        }

        let workerUpdated = false;

        try {
            setMessage("Preparazione della ricostruzione della cache...", "info");
            setCurrentFile("Preparazione ricostruzione cache...", true);

            workerUpdated = await activateNewServiceWorkerIfAvailable();

            setPhase("Download di tutti i file", "Download");
            setCurrentFile("Avvio download completo in cache di staging...", true);

            const result = await sendCommand(
                "CLEAR_CACHE_AND_FETCH_ALL",
                data => {
                    if (data.phase === "downloading") {
                        setPhase(
                            "Download di tutti i file",
                            "Download"
                        );

                        if (typeof data.total === "number") {
                            setProgress(
                                data.current || 0,
                                data.total
                            );
                        }

                        if (data.file) {
                            setCurrentFile(data.file, false);
                        }
                    }

                    if (data.phase === "backup") {
                        setPhase(
                            "Backup cache",
                            "Salvataggio"
                        );

                        setCurrentFile("Salvataggio cache esistente di backup...", true);

                        setMessage(
                            "Salvataggio della cache esistente...",
                            "info"
                        );
                    }

                    if (data.phase === "replacing") {
                        setPhase(
                            "Sostituzione cache",
                            "Sostituzione"
                        );

                        if (typeof data.total === "number") {
                            setProgress(
                                data.current || 0,
                                data.total
                            );
                        }

                        if (data.file) {
                            setCurrentFile(data.file, false);
                        }
                    }

                    if (data.phase === "rollback") {
                        setPhase(
                            "Ripristino cache",
                            "Rollback"
                        );

                        setCurrentFile("Ripristino cache precedente dal backup...", true);

                        setMessage(
                            "Errore nella sostituzione. Ripristino della cache precedente...",
                            "warning"
                        );
                    }
                }
            );

            if (result.success) {
                lastFailedCount = 0;
                showErrors([]);

                setMessage(
                    "Operazione completata. Tutti i " +
                    result.total +
                    " file sono stati scaricati e memorizzati.",
                    "success"
                );

                setProgress(
                    result.cached || result.total,
                    result.total
                );

                setPhase("Cache completata", "Completato");
                setCurrentFile("Tutti i file aggiornati con successo.", true);

                await refreshWorkerVersions();

                if (workerUpdated) {
                    setMessage(
                        "Nuovo Service Worker e cache aggiornati. Ricaricamento pagina...",
                        "success"
                    );
                    setTimeout(() => window.location.reload(), 800);
                }

            } else {
                lastFailedCount = result.failed || 0;

                showErrors(result.errors || []);

                let message = result.message ||
                    "Ricostruzione della cache non riuscita.";

                if (result.error) {
                    message += " " + result.error;
                }

                if (result.restored === true) {
                    message += " La cache precedente è stata ripristinata.";
                }

                if (result.restored === false) {
                    message += " Il backup è stato conservato.";
                }

                setCurrentFile("Ricostruzione terminata con errori.", true);
                setMessage(message, "error");
                setPhase("Errore ricostruzione", "Errore");
            }

            await refreshFileStatus();

            if (failedCount) {
                failedCount.textContent = lastFailedCount;
            }

        } catch (error) {
            setCurrentFile("Operazione interrotta per errore.", true);
            setMessage(
                "Operazione non riuscita: " + error.message,
                "error"
            );
            setPhase("Errore operazione", "Errore");
        } finally {
            finishOperation();
        }
    }


    /* ======================================
       VIEW FILES
    ====================================== */

    async function viewFiles() {
        if (!startOperation("Elenco dei file")) return;

        try {
            setMessage("Caricamento dell'elenco dei file...", "info");
            setPhase("Elenco dei file", "Caricamento");
            setCurrentFile("Lettura elenco file dalla cache...", true);

            const result = await refreshFileStatus();

            if (fileListSection) {
                fileListSection.hidden = false;
            }

            setFileFilter("all");
            setSectionFilter("all");

            setCurrentFile(
                "Elenco pronto: " + (result.total || 0) + " file.",
                true
            );

            setMessage(
                "Elenco caricato: " +
                result.total + " file previsti, " +
                result.cached + " presenti, " +
                result.missing + " mancanti.",
                "success"
            );

            setPhase("Elenco caricato", "Completato");

        } catch (error) {
            setCurrentFile("Errore nel caricamento dell'elenco.", true);
            setMessage(
                "Impossibile caricare i file: " + error.message,
                "error"
            );
            setPhase("Errore elenco", "Errore");
        } finally {
            finishOperation();
        }
    }


    /* ======================================
       PWA INSTALLATION
    ====================================== */

    window.addEventListener(
        "beforeinstallprompt",
        event => {
            event.preventDefault();

            deferredInstallPrompt = event;

            if (installButton) {
                installButton.disabled = operationRunning;
            }

            if (pwaMessage) {
                pwaMessage.textContent =
                    "Il Portale è pronto per essere installato.";
            }
        }
    );


    window.addEventListener(
        "appinstalled",
        () => {
            deferredInstallPrompt = null;

            if (installButton) {
                installButton.disabled = true;
            }

            if (pwaMessage) {
                pwaMessage.textContent =
                    "Il Portale è stato installato.";
            }
        }
    );


    async function installApp() {
        if (!deferredInstallPrompt) {
            if (pwaMessage) {
                pwaMessage.textContent =
                    "Installazione automatica non disponibile. " +
                    "Apri il menu del browser e scegli " +
                    "'Installa app' oppure 'Aggiungi alla schermata Home'.";
            }

            return;
        }

        try {
            await deferredInstallPrompt.prompt();

            const choice =
                await deferredInstallPrompt.userChoice;

            if (pwaMessage) {
                pwaMessage.textContent =
                    choice.outcome === "accepted"
                        ? "Installazione accettata."
                        : "Installazione annullata.";
            }

        } catch (error) {
            if (pwaMessage) {
                pwaMessage.textContent =
                    "Errore di installazione: " + error.message;
            }
        } finally {
            deferredInstallPrompt = null;

            if (installButton) {
                installButton.disabled = true;
            }
        }
    }


    /* ======================================
       BUTTON EVENTS
    ====================================== */

    if (verifyButton) {
        verifyButton.addEventListener("click", verifyCache);
    }

    if (fetchMissingButton) {
        fetchMissingButton.addEventListener(
            "click",
            fetchMissingFiles
        );
    }

    if (installOfflineButton) {
        installOfflineButton.addEventListener(
            "click",
            installOfflineFiles
        );
    }

    if (rebuildButton) {
        rebuildButton.addEventListener(
            "click",
            rebuildCache
        );
    }

    if (viewFilesButton) {
        viewFilesButton.addEventListener(
            "click",
            viewFiles
        );
    }

    if (installButton) {
        installButton.addEventListener(
            "click",
            installApp
        );
    }

    if (showAllFiles) {
        showAllFiles.addEventListener(
            "click",
            () => setFileFilter("all")
        );
    }

    if (showCachedFiles) {
        showCachedFiles.addEventListener(
            "click",
            () => setFileFilter("cached")
        );
    }

    if (showMissingFiles) {
        showMissingFiles.addEventListener(
            "click",
            () => setFileFilter("missing")
        );
    }

    sectionButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            setSectionFilter(btn.dataset.section || "all");
        });
    });


    /* ======================================
       INITIALIZATION
    ====================================== */

    async function initialize() {
        resetProgress();

        if (installButton) {
            installButton.disabled = true;
        }

        if (pwaMessage) {
            pwaMessage.textContent =
                "In attesa della disponibilità di installazione del browser...";
        }

        try {
            setCurrentFile("Registrazione e attivazione del Service Worker...", true);
            await registerServiceWorker();
            await refreshWorkerVersions();

            setCurrentFile("Lettura stato iniziale della cache...", true);
            const result = await refreshFileStatus();

            setCurrentFile(
                "Pronto: " + (result.cached || 0) + " in cache su " + (result.total || 0) + " file.",
                true
            );

            setMessage(
                "Sistema pronto. " +
                result.cached + " file presenti e " +
                result.missing + " mancanti.",
                "success"
            );

            setPhase("Sistema pronto", "Pronto");

            if (failedCount) {
                failedCount.textContent = "0";
            }

            if (!deferredInstallPrompt && pwaMessage) {
                pwaMessage.textContent =
                    "Se non compare il pulsante di installazione automatica, " +
                    "usa il menu del browser: Installa app / Aggiungi alla schermata Home.";
            }

        } catch (error) {
            console.error(
                "Cache Manager initialization failed:",
                error
            );

            if (workerStatus) {
                workerStatus.textContent = "Errore";
            }

            await refreshWorkerVersions();

            setCurrentFile("Errore durante l'inizializzazione.", true);
            setMessage(
                "Inizializzazione non riuscita: " + error.message,
                "error"
            );
        }
    }


    initialize();

})();