/* ==========================================
   PROJECT SERVICE WORKER
========================================== */

const CACHE_PREFIX = "studentato1portal";
const CACHE_VERSION = "2.0.14";
const CACHE_NAME = CACHE_PREFIX + "-v" + CACHE_VERSION;
const UPDATE_CACHE_NAME = CACHE_NAME + "-update";
const STAGING_CACHE_NAME = CACHE_NAME + "-staging";
const BACKUP_CACHE_NAME = CACHE_NAME + "-backup";

/* ==========================================
   ONLINE-ONLY FOLDERS
========================================== */

const ONLINE_ONLY_FOLDERS = [ "net" ];

/* ==========================================
   FILES TO CACHE (Relative paths)
========================================== */

const APP_FILES = [
    "app-config.json",
    "archive/index.html",
    "archive/tombola/css/base.css",
    "archive/tombola/css/components.css",
    "archive/tombola/css/host.css",
    "archive/tombola/css/layout.css",
    "archive/tombola/css/offline.css",
    "archive/tombola/css/player.css",
    "archive/tombola/css/responsive.css",
    "archive/tombola/css/roulette.css",
    "archive/tombola/css/style.css",
    "archive/tombola/css/variables.css",
    "archive/tombola/docs/PROJECT-REQUIREMENTS.md",
    "archive/tombola/index.html",
    "archive/tombola/js/app.js",
    "archive/tombola/js/cards.js",
    "archive/tombola/js/core.js",
    "archive/tombola/js/firebase-config.js",
    "archive/tombola/js/host/host.js",
    "archive/tombola/js/navigation.js",
    "archive/tombola/js/offline/manual.js",
    "archive/tombola/js/offline/number-table.js",
    "archive/tombola/js/player/player.js",
    "archive/wheel/index.html",
    "cache-manager.css",
    "cache-manager.html",
    "cache-manager.js",
    "compendio/about.html",
    "compendio/adoration.html",
    "compendio/angelus.html",
    "compendio/app-config.json",
    "compendio/assets/icon.png",
    "compendio/basic-prayers.html",
    "compendio/cache-manager.html",
    "compendio/COLAB GOOGLE 2026.txt",
    "compendio/costituzioni.html",
    "compendio/css/cache-manager.css",
    "compendio/css/draggable-tuner.css",
    "compendio/css/guitar-tuner.css",
    "compendio/css/overlay.css",
    "compendio/css/religiosi.css",
    "compendio/css/songbook.css",
    "compendio/css/songbook-viewer.css",
    "compendio/css/style.css",
    "compendio/css/subcss.css",
    "compendio/dat/about.htm",
    "compendio/dat/about_files/colorschememapping.xml",
    "compendio/dat/about_files/filelist.xml",
    "compendio/dat/about_files/image001.png",
    "compendio/dat/about_files/image003.png",
    "compendio/dat/about_files/themedata.thmx",
    "compendio/dat/costituzioni.xlsx",
    "compendio/dat/dat-rel.xlsx",
    "compendio/dat/dat-rel-web.xlsx",
    "compendio/dat/direttorio.xlsx",
    "compendio/devotions.html",
    "compendio/direttorio.html",
    "compendio/evening-prayer.html",
    "compendio/favicon.ico",
    "compendio/guitar-tuner.html",
    "compendio/icons/app-icon.png",
    "compendio/icons/app-icon-192.png",
    "compendio/icons/app-icon-512.png",
    "compendio/icons/app-icon-org.png",
    "compendio/icons/logo.png",
    "compendio/icons/splash.png",
    "compendio/images/logo.png",
    "compendio/index.html",
    "compendio/js/aggiornamenti.js",
    "compendio/js/app.js",
    "compendio/js/cache-manager.js",
    "compendio/js/constitution.js",
    "compendio/js/draggable-tuner.js",
    "compendio/js/guitar-tuner working detection.js",
    "compendio/js/guitar-tuner.js",
    "compendio/js/mass-songbook.js",
    "compendio/js/overlay.js",
    "compendio/js/pdf-songbook-viewer.js",
    "compendio/js/religiosi.js",
    "compendio/js/songbook.js",
    "compendio/js/songbook-viewer.js",
    "compendio/js/songs-generated.js",
    "compendio/js/xlsx.full.min.js",
    "compendio/manifest.webmanifest",
    "compendio/mass-guide.html",
    "compendio/morning-prayer.html",
    "compendio/night-prayer.html",
    "compendio/pdfjs/build/pdf.js",
    "compendio/pdfjs/build/pdf.js.map",
    "compendio/pdfjs/build/pdf.sandbox.js",
    "compendio/pdfjs/build/pdf.sandbox.js.map",
    "compendio/pdfjs/build/pdf.worker.js",
    "compendio/pdfjs/build/pdf.worker.js.map",
    "compendio/pdfjs/LICENSE",
    "compendio/pdfjs/web/cmaps/78-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/78-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/78-H.bcmap",
    "compendio/pdfjs/web/cmaps/78ms-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/78ms-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/78-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/78-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/78-V.bcmap",
    "compendio/pdfjs/web/cmaps/83pv-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/90msp-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/90msp-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/90ms-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/90ms-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/90pv-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/90pv-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/Add-H.bcmap",
    "compendio/pdfjs/web/cmaps/Add-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/Add-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/Add-V.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-0.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-1.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-3.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-4.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-5.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-6.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-CNS1-UCS2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-0.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-1.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-3.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-4.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-5.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-GB1-UCS2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-0.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-1.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-3.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-4.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-5.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-6.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Japan1-UCS2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Korea1-0.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Korea1-1.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Korea1-2.bcmap",
    "compendio/pdfjs/web/cmaps/Adobe-Korea1-UCS2.bcmap",
    "compendio/pdfjs/web/cmaps/B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/B5pc-H.bcmap",
    "compendio/pdfjs/web/cmaps/B5pc-V.bcmap",
    "compendio/pdfjs/web/cmaps/B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/CNS1-H.bcmap",
    "compendio/pdfjs/web/cmaps/CNS1-V.bcmap",
    "compendio/pdfjs/web/cmaps/CNS2-H.bcmap",
    "compendio/pdfjs/web/cmaps/CNS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/CNS-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/CNS-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/ETen-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/ETen-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/ETenms-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/ETenms-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/ETHK-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/ETHK-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/Ext-H.bcmap",
    "compendio/pdfjs/web/cmaps/Ext-RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/Ext-RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/Ext-V.bcmap",
    "compendio/pdfjs/web/cmaps/GB-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GB-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GB-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBK2K-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBK2K-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBK-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBK-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBKp-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBKp-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBpc-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBpc-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBT-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBT-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBT-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBTpc-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/GBTpc-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/GBT-V.bcmap",
    "compendio/pdfjs/web/cmaps/GB-V.bcmap",
    "compendio/pdfjs/web/cmaps/H.bcmap",
    "compendio/pdfjs/web/cmaps/Hankaku.bcmap",
    "compendio/pdfjs/web/cmaps/Hiragana.bcmap",
    "compendio/pdfjs/web/cmaps/HKdla-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKdla-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/HKdlb-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKdlb-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/HKgccs-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKgccs-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/HKm314-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKm314-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/HKm471-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKm471-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/HKscs-B5-H.bcmap",
    "compendio/pdfjs/web/cmaps/HKscs-B5-V.bcmap",
    "compendio/pdfjs/web/cmaps/Katakana.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-Johab-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-Johab-V.bcmap",
    "compendio/pdfjs/web/cmaps/KSCms-UHC-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSCms-UHC-HW-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSCms-UHC-HW-V.bcmap",
    "compendio/pdfjs/web/cmaps/KSCms-UHC-V.bcmap",
    "compendio/pdfjs/web/cmaps/KSCpc-EUC-H.bcmap",
    "compendio/pdfjs/web/cmaps/KSCpc-EUC-V.bcmap",
    "compendio/pdfjs/web/cmaps/KSC-V.bcmap",
    "compendio/pdfjs/web/cmaps/LICENSE",
    "compendio/pdfjs/web/cmaps/NWP-H.bcmap",
    "compendio/pdfjs/web/cmaps/NWP-V.bcmap",
    "compendio/pdfjs/web/cmaps/RKSJ-H.bcmap",
    "compendio/pdfjs/web/cmaps/RKSJ-V.bcmap",
    "compendio/pdfjs/web/cmaps/Roman.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UCS2-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UCS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF16-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF16-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF8-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniCNS-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UCS2-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UCS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF16-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF16-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF8-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniGB-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF16-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF16-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF8-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS2004-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISPro-UCS2-HW-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISPro-UCS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISPro-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UCS2-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UCS2-HW-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UCS2-HW-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UCS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF16-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF16-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF8-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJIS-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISX02132004-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISX02132004-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISX0213-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniJISX0213-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UCS2-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UCS2-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF16-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF16-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF32-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF32-V.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF8-H.bcmap",
    "compendio/pdfjs/web/cmaps/UniKS-UTF8-V.bcmap",
    "compendio/pdfjs/web/cmaps/V.bcmap",
    "compendio/pdfjs/web/cmaps/WP-Symbol.bcmap",
    "compendio/pdfjs/web/compressed.tracemonkey-pldi-09.pdf",
    "compendio/pdfjs/web/debugger.css",
    "compendio/pdfjs/web/debugger.js",
    "compendio/pdfjs/web/images/altText_add.svg",
    "compendio/pdfjs/web/images/altText_done.svg",
    "compendio/pdfjs/web/images/annotation-check.svg",
    "compendio/pdfjs/web/images/annotation-comment.svg",
    "compendio/pdfjs/web/images/annotation-help.svg",
    "compendio/pdfjs/web/images/annotation-insert.svg",
    "compendio/pdfjs/web/images/annotation-key.svg",
    "compendio/pdfjs/web/images/annotation-newparagraph.svg",
    "compendio/pdfjs/web/images/annotation-noicon.svg",
    "compendio/pdfjs/web/images/annotation-note.svg",
    "compendio/pdfjs/web/images/annotation-paperclip.svg",
    "compendio/pdfjs/web/images/annotation-paragraph.svg",
    "compendio/pdfjs/web/images/annotation-pushpin.svg",
    "compendio/pdfjs/web/images/cursor-editorFreeText.svg",
    "compendio/pdfjs/web/images/cursor-editorInk.svg",
    "compendio/pdfjs/web/images/findbarButton-next.svg",
    "compendio/pdfjs/web/images/findbarButton-previous.svg",
    "compendio/pdfjs/web/images/gv-toolbarButton-download.svg",
    "compendio/pdfjs/web/images/gv-toolbarButton-openinapp.svg",
    "compendio/pdfjs/web/images/loading.svg",
    "compendio/pdfjs/web/images/loading-dark.svg",
    "compendio/pdfjs/web/images/loading-icon.gif",
    "compendio/pdfjs/web/images/secondaryToolbarButton-documentProperties.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-firstPage.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-handTool.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-lastPage.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-rotateCcw.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-rotateCw.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-scrollHorizontal.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-scrollPage.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-scrollVertical.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-scrollWrapped.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-selectTool.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-spreadEven.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-spreadNone.svg",
    "compendio/pdfjs/web/images/secondaryToolbarButton-spreadOdd.svg",
    "compendio/pdfjs/web/images/toolbarButton-bookmark.svg",
    "compendio/pdfjs/web/images/toolbarButton-currentOutlineItem.svg",
    "compendio/pdfjs/web/images/toolbarButton-download.svg",
    "compendio/pdfjs/web/images/toolbarButton-editorFreeText.svg",
    "compendio/pdfjs/web/images/toolbarButton-editorInk.svg",
    "compendio/pdfjs/web/images/toolbarButton-editorStamp.svg",
    "compendio/pdfjs/web/images/toolbarButton-menuArrow.svg",
    "compendio/pdfjs/web/images/toolbarButton-openFile.svg",
    "compendio/pdfjs/web/images/toolbarButton-pageDown.svg",
    "compendio/pdfjs/web/images/toolbarButton-pageUp.svg",
    "compendio/pdfjs/web/images/toolbarButton-presentationMode.svg",
    "compendio/pdfjs/web/images/toolbarButton-print.svg",
    "compendio/pdfjs/web/images/toolbarButton-search.svg",
    "compendio/pdfjs/web/images/toolbarButton-secondaryToolbarToggle.svg",
    "compendio/pdfjs/web/images/toolbarButton-sidebarToggle.svg",
    "compendio/pdfjs/web/images/toolbarButton-viewAttachments.svg",
    "compendio/pdfjs/web/images/toolbarButton-viewLayers.svg",
    "compendio/pdfjs/web/images/toolbarButton-viewOutline.svg",
    "compendio/pdfjs/web/images/toolbarButton-viewThumbnail.svg",
    "compendio/pdfjs/web/images/toolbarButton-zoomIn.svg",
    "compendio/pdfjs/web/images/toolbarButton-zoomOut.svg",
    "compendio/pdfjs/web/images/treeitem-collapsed.svg",
    "compendio/pdfjs/web/images/treeitem-expanded.svg",
    "compendio/pdfjs/web/locale/ach/viewer.properties",
    "compendio/pdfjs/web/locale/af/viewer.properties",
    "compendio/pdfjs/web/locale/an/viewer.properties",
    "compendio/pdfjs/web/locale/ar/viewer.properties",
    "compendio/pdfjs/web/locale/ast/viewer.properties",
    "compendio/pdfjs/web/locale/az/viewer.properties",
    "compendio/pdfjs/web/locale/be/viewer.properties",
    "compendio/pdfjs/web/locale/bg/viewer.properties",
    "compendio/pdfjs/web/locale/bn/viewer.properties",
    "compendio/pdfjs/web/locale/bo/viewer.properties",
    "compendio/pdfjs/web/locale/br/viewer.properties",
    "compendio/pdfjs/web/locale/brx/viewer.properties",
    "compendio/pdfjs/web/locale/bs/viewer.properties",
    "compendio/pdfjs/web/locale/ca/viewer.properties",
    "compendio/pdfjs/web/locale/cak/viewer.properties",
    "compendio/pdfjs/web/locale/ckb/viewer.properties",
    "compendio/pdfjs/web/locale/cs/viewer.properties",
    "compendio/pdfjs/web/locale/cy/viewer.properties",
    "compendio/pdfjs/web/locale/da/viewer.properties",
    "compendio/pdfjs/web/locale/de/viewer.properties",
    "compendio/pdfjs/web/locale/dsb/viewer.properties",
    "compendio/pdfjs/web/locale/el/viewer.properties",
    "compendio/pdfjs/web/locale/en-CA/viewer.properties",
    "compendio/pdfjs/web/locale/en-GB/viewer.properties",
    "compendio/pdfjs/web/locale/en-US/viewer.properties",
    "compendio/pdfjs/web/locale/eo/viewer.properties",
    "compendio/pdfjs/web/locale/es-AR/viewer.properties",
    "compendio/pdfjs/web/locale/es-CL/viewer.properties",
    "compendio/pdfjs/web/locale/es-ES/viewer.properties",
    "compendio/pdfjs/web/locale/es-MX/viewer.properties",
    "compendio/pdfjs/web/locale/et/viewer.properties",
    "compendio/pdfjs/web/locale/eu/viewer.properties",
    "compendio/pdfjs/web/locale/fa/viewer.properties",
    "compendio/pdfjs/web/locale/ff/viewer.properties",
    "compendio/pdfjs/web/locale/fi/viewer.properties",
    "compendio/pdfjs/web/locale/fr/viewer.properties",
    "compendio/pdfjs/web/locale/fur/viewer.properties",
    "compendio/pdfjs/web/locale/fy-NL/viewer.properties",
    "compendio/pdfjs/web/locale/ga-IE/viewer.properties",
    "compendio/pdfjs/web/locale/gd/viewer.properties",
    "compendio/pdfjs/web/locale/gl/viewer.properties",
    "compendio/pdfjs/web/locale/gn/viewer.properties",
    "compendio/pdfjs/web/locale/gu-IN/viewer.properties",
    "compendio/pdfjs/web/locale/he/viewer.properties",
    "compendio/pdfjs/web/locale/hi-IN/viewer.properties",
    "compendio/pdfjs/web/locale/hr/viewer.properties",
    "compendio/pdfjs/web/locale/hsb/viewer.properties",
    "compendio/pdfjs/web/locale/hu/viewer.properties",
    "compendio/pdfjs/web/locale/hy-AM/viewer.properties",
    "compendio/pdfjs/web/locale/hye/viewer.properties",
    "compendio/pdfjs/web/locale/ia/viewer.properties",
    "compendio/pdfjs/web/locale/id/viewer.properties",
    "compendio/pdfjs/web/locale/is/viewer.properties",
    "compendio/pdfjs/web/locale/it/viewer.properties",
    "compendio/pdfjs/web/locale/ja/viewer.properties",
    "compendio/pdfjs/web/locale/ka/viewer.properties",
    "compendio/pdfjs/web/locale/kab/viewer.properties",
    "compendio/pdfjs/web/locale/kk/viewer.properties",
    "compendio/pdfjs/web/locale/km/viewer.properties",
    "compendio/pdfjs/web/locale/kn/viewer.properties",
    "compendio/pdfjs/web/locale/ko/viewer.properties",
    "compendio/pdfjs/web/locale/lij/viewer.properties",
    "compendio/pdfjs/web/locale/lo/viewer.properties",
    "compendio/pdfjs/web/locale/locale.properties",
    "compendio/pdfjs/web/locale/lt/viewer.properties",
    "compendio/pdfjs/web/locale/ltg/viewer.properties",
    "compendio/pdfjs/web/locale/lv/viewer.properties",
    "compendio/pdfjs/web/locale/meh/viewer.properties",
    "compendio/pdfjs/web/locale/mk/viewer.properties",
    "compendio/pdfjs/web/locale/mr/viewer.properties",
    "compendio/pdfjs/web/locale/ms/viewer.properties",
    "compendio/pdfjs/web/locale/my/viewer.properties",
    "compendio/pdfjs/web/locale/nb-NO/viewer.properties",
    "compendio/pdfjs/web/locale/ne-NP/viewer.properties",
    "compendio/pdfjs/web/locale/nl/viewer.properties",
    "compendio/pdfjs/web/locale/nn-NO/viewer.properties",
    "compendio/pdfjs/web/locale/oc/viewer.properties",
    "compendio/pdfjs/web/locale/pa-IN/viewer.properties",
    "compendio/pdfjs/web/locale/pl/viewer.properties",
    "compendio/pdfjs/web/locale/pt-BR/viewer.properties",
    "compendio/pdfjs/web/locale/pt-PT/viewer.properties",
    "compendio/pdfjs/web/locale/rm/viewer.properties",
    "compendio/pdfjs/web/locale/ro/viewer.properties",
    "compendio/pdfjs/web/locale/ru/viewer.properties",
    "compendio/pdfjs/web/locale/sat/viewer.properties",
    "compendio/pdfjs/web/locale/sc/viewer.properties",
    "compendio/pdfjs/web/locale/scn/viewer.properties",
    "compendio/pdfjs/web/locale/sco/viewer.properties",
    "compendio/pdfjs/web/locale/si/viewer.properties",
    "compendio/pdfjs/web/locale/sk/viewer.properties",
    "compendio/pdfjs/web/locale/skr/viewer.properties",
    "compendio/pdfjs/web/locale/sl/viewer.properties",
    "compendio/pdfjs/web/locale/son/viewer.properties",
    "compendio/pdfjs/web/locale/sq/viewer.properties",
    "compendio/pdfjs/web/locale/sr/viewer.properties",
    "compendio/pdfjs/web/locale/sv-SE/viewer.properties",
    "compendio/pdfjs/web/locale/szl/viewer.properties",
    "compendio/pdfjs/web/locale/ta/viewer.properties",
    "compendio/pdfjs/web/locale/te/viewer.properties",
    "compendio/pdfjs/web/locale/tg/viewer.properties",
    "compendio/pdfjs/web/locale/th/viewer.properties",
    "compendio/pdfjs/web/locale/tl/viewer.properties",
    "compendio/pdfjs/web/locale/tr/viewer.properties",
    "compendio/pdfjs/web/locale/trs/viewer.properties",
    "compendio/pdfjs/web/locale/uk/viewer.properties",
    "compendio/pdfjs/web/locale/ur/viewer.properties",
    "compendio/pdfjs/web/locale/uz/viewer.properties",
    "compendio/pdfjs/web/locale/vi/viewer.properties",
    "compendio/pdfjs/web/locale/wo/viewer.properties",
    "compendio/pdfjs/web/locale/xh/viewer.properties",
    "compendio/pdfjs/web/locale/zh-CN/viewer.properties",
    "compendio/pdfjs/web/locale/zh-TW/viewer.properties",
    "compendio/pdfjs/web/standard_fonts/FoxitDingbats.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitFixed.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitFixedBold.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitFixedBoldItalic.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitFixedItalic.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitSerif.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitSerifBold.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitSerifBoldItalic.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitSerifItalic.pfb",
    "compendio/pdfjs/web/standard_fonts/FoxitSymbol.pfb",
    "compendio/pdfjs/web/standard_fonts/LiberationSans-Bold.ttf",
    "compendio/pdfjs/web/standard_fonts/LiberationSans-BoldItalic.ttf",
    "compendio/pdfjs/web/standard_fonts/LiberationSans-Italic.ttf",
    "compendio/pdfjs/web/standard_fonts/LiberationSans-Regular.ttf",
    "compendio/pdfjs/web/standard_fonts/LICENSE_FOXIT",
    "compendio/pdfjs/web/standard_fonts/LICENSE_LIBERATION",
    "compendio/pdfjs/web/viewer.css",
    "compendio/pdfjs/web/viewer.html",
    "compendio/pdfjs/web/viewer.js",
    "compendio/pdfjs/web/viewer.js.map",
    "compendio/pdf-songbook-viewer.html",
    "compendio/religiosi.html",
    "compendio/rosary.html",
    "compendio/service-worker - backup.js",
    "compendio/sesta-nona.html",
    "compendio/songbook.html",
    "compendio/songbook/01 Ingresso/1. Acclamate al Signore.htm",
    "compendio/songbook/01 Ingresso/10. Noi veniamo a Te.htm",
    "compendio/songbook/01 Ingresso/11. Ora siamo arrivati (G. Serapiglia).htm",
    "compendio/songbook/01 Ingresso/12. Santa Chiesa di Dio  (Capo II).htm",
    "compendio/songbook/01 Ingresso/13. Veniamo da Te o Signore.htm",
    "compendio/songbook/01 Ingresso/2. ALZATI E RISPLENDI (DDML-EDC).htm",
    "compendio/songbook/01 Ingresso/3. Ascolta Signore.htm",
    "compendio/songbook/01 Ingresso/4. Canto dei tre giovani.htm",
    "compendio/songbook/01 Ingresso/5. Il tuo popolo in cammino (Capo II).htm",
    "compendio/songbook/01 Ingresso/6. Jesus Christ you are my life.htm",
    "compendio/songbook/01 Ingresso/7. Laudato Sii, Signore mio (Cantico della creazione).htm",
    "compendio/songbook/01 Ingresso/8. Lodate il Signore dai cieli.htm",
    "compendio/songbook/01 Ingresso/9. Mia forza e mio canto (P. Comi EDC).htm",
    "compendio/songbook/02 Kyrie/I. Signore Pietà (F. Buttazzo).htm",
    "compendio/songbook/02 Kyrie/II. Signore Pietà (GEN).htm",
    "compendio/songbook/02 Kyrie/III. Kyrie Eleison.htm",
    "compendio/songbook/02 Kyrie/IV. LORD HAVE MERCY (ACTS AND POTENCIES).htm",
    "compendio/songbook/03 Gloria/Gloria nell'alto dei Cieli.pdf",
    "compendio/songbook/03 Gloria/IX. GLORIA A DIO (G. SERAPIGLIA).htm",
    "compendio/songbook/03 Gloria/V. GLORIA.htm",
    "compendio/songbook/03 Gloria/VI. GLORIA (GIOMBINI).htm",
    "compendio/songbook/03 Gloria/VII. GLORIA (RITIRO CANTORI 2012) (CAPO II).htm",
    "compendio/songbook/03 Gloria/VIII. Gloria (Buttazzo).htm",
    "compendio/songbook/04 Alleluia/X. Alleluia.htm",
    "compendio/songbook/04 Alleluia/XI. Alleluia (WYD’95).htm",
    "compendio/songbook/04 Alleluia/XII. Alleluia, Da chi andremo.htm",
    "compendio/songbook/04 Alleluia/XIII. Alleluia, Passerano i cieli (NCDP).htm",
    "compendio/songbook/04 Alleluia/XIV. Alleluia, Cantate al Signore.htm",
    "compendio/songbook/04 Alleluia/XIX. LODE A TE O CRISTO (QUARESIMA).htm",
    "compendio/songbook/04 Alleluia/XV. ALLELUIA, LA NOSTRA FESTA.htm",
    "compendio/songbook/04 Alleluia/XVI. ALLELUIA (J. NEZ MARCELO).htm",
    "compendio/songbook/04 Alleluia/XVII. ALLELUIA, OGGI È NATO IL SALVATORE (NATALE).htm",
    "compendio/songbook/04 Alleluia/XVIII. Canta Alleluia.htm",
    "compendio/songbook/04 Alleluia/XX. Lode a Te o Cristo (Quaresima).htm",
    "compendio/songbook/05 Offertorio/14. Accogli I Nostri Doni.htm",
    "compendio/songbook/05 Offertorio/15. BENEDETTO TU SIGNORE.htm",
    "compendio/songbook/05 Offertorio/16. COSA OFFRIRTI.htm",
    "compendio/songbook/05 Offertorio/17. Davanti a Te.htm",
    "compendio/songbook/05 Offertorio/18. DONACCI TE STESSO.htm",
    "compendio/songbook/05 Offertorio/19. Ecco quel che abbiamo.htm",
    "compendio/songbook/05 Offertorio/20. FRUTTO DELLA NOSTRA TERRA.htm",
    "compendio/songbook/05 Offertorio/21. IL SACRIFICIO DELLA LODE.htm",
    "compendio/songbook/05 Offertorio/22. IO TI OFFRO.htm",
    "compendio/songbook/05 Offertorio/23. NOI CON TE.htm",
    "compendio/songbook/05 Offertorio/24. PANE DI VITA SEI.htm",
    "compendio/songbook/05 Offertorio/25. PANE E VINO DI OFFRIAMO.htm",
    "compendio/songbook/05 Offertorio/26. PER QUESTI DONI.htm",
    "compendio/songbook/05 Offertorio/27. SE M’ACCOGLI.htm",
    "compendio/songbook/05 Offertorio/28. Segni del Tuo amore (GEN VERDE, GEN ROSSO).htm",
    "compendio/songbook/05 Offertorio/29. Su quest’altare.htm",
    "compendio/songbook/06 Santo/XVIII. Santo (Frisina).htm",
    "compendio/songbook/06 Santo/XXI. Santo.htm",
    "compendio/songbook/06 Santo/XXII. Santo (GEN).htm",
    "compendio/songbook/06 Santo/XXIII. SANTO.htm",
    "compendio/songbook/06 Santo/XXIV. SANTO (COME FUOCO VIVO).htm",
    "compendio/songbook/06 Santo/XXIX. SANTO (F. BUTAZZO).htm",
    "compendio/songbook/06 Santo/XXV. SANTO (G. SERAPIGLIA).htm",
    "compendio/songbook/06 Santo/XXVI. SANTO (GEN VERDE).htm",
    "compendio/songbook/06 Santo/XXVII. SANTO (LADISPOLI).htm",
    "compendio/songbook/06 Santo/XXX. Acclamazione.htm",
    "compendio/songbook/07 Agnus Dei/XXXI. AGNUS DEI.htm",
    "compendio/songbook/07 Agnus Dei/XXXII. AGNELLO DI DIO.htm",
    "compendio/songbook/07 Agnus Dei/XXXIII. AGNELLO DI DIO (FRISINA).htm",
    "compendio/songbook/07 Agnus Dei/XXXIV. Agnello di Dio.htm",
    "compendio/songbook/07 Agnus Dei/XXXV. AGNELLO DI DIO (RNS).htm",
    "compendio/songbook/08 Comunione/30. ACCOGLIMI (EDC).htm",
    "compendio/songbook/08 Comunione/31. AL SIGNORE CANTERÒ.htm",
    "compendio/songbook/08 Comunione/32. CERCO LA TUA VOCE.htm",
    "compendio/songbook/08 Comunione/33. CHI CI SEPARERÀ (RNS).htm",
    "compendio/songbook/08 Comunione/34. COME FUOCO VIVO (GEN VERDE, GEN ROSSO).htm",
    "compendio/songbook/08 Comunione/35. CON AMORE INFINITO.htm",
    "compendio/songbook/08 Comunione/36. DACCI IL TUO PANE.htm",
    "compendio/songbook/08 Comunione/37. DALL’AURORA AL TRAMONTO.htm",
    "compendio/songbook/08 Comunione/38. DOV’È CARITÀ E AMORE.htm",
    "compendio/songbook/08 Comunione/39. DOVE DUE O TRE.htm",
    "compendio/songbook/08 Comunione/40. E SONO SOLO UN UOMO (EDC).htm",
    "compendio/songbook/08 Comunione/41. ECCOMI, SIGNORE.htm",
    "compendio/songbook/08 Comunione/42. FRATELLO SOLE, SORELLA LUNA.htm",
    "compendio/songbook/08 Comunione/43. L’UNICO MAESTRO..htm",
    "compendio/songbook/08 Comunione/44. LA VERA VITE.htm",
    "compendio/songbook/08 Comunione/45. MI BASTA IL TUO AMORE GESÙ.htm",
    "compendio/songbook/08 Comunione/46. NELLE TUE MANI.htm",
    "compendio/songbook/08 Comunione/47. OGNI MIA PAROLA.htm",
    "compendio/songbook/08 Comunione/48. ORA CHE SEI IN MEZZO A NOI (G. SERAPIGLIA).htm",
    "compendio/songbook/08 Comunione/49. PANE DEL CIELO.htm",
    "compendio/songbook/08 Comunione/50. PANE DI VITA NUOVA.htm",
    "compendio/songbook/08 Comunione/51. POPOLI TUTTI.htm",
    "compendio/songbook/08 Comunione/52. QUANDO GUARDO ALLA TUA SANTITÀ.htm",
    "compendio/songbook/08 Comunione/53. RESTA ANCORA MIO SIGNORE.htm",
    "compendio/songbook/08 Comunione/54. RESTA QUI CON NOI.htm",
    "compendio/songbook/08 Comunione/55. SEI PER NOI CIBO DI ETERNITÀ.htm",
    "compendio/songbook/08 Comunione/56. SOLO TU O SIGNORE.htm",
    "compendio/songbook/08 Comunione/57. TE AL CENTRO DEL MIO CUORE.htm",
    "compendio/songbook/08 Comunione/58. TU SEI.htm",
    "compendio/songbook/08 Comunione/59. TU SEI LA MIA VITA (SYMBOLUM 77).htm",
    "compendio/songbook/08 Comunione/60. TU SEI LA PERLA PREZIOSA.htm",
    "compendio/songbook/08 Comunione/61. VERBUM PANIS.htm",
    "compendio/songbook/08 Comunione/62. VIENI E SEGUIMI.htm",
    "compendio/songbook/08 Comunione/63. VIVERE CON TE.htm",
    "compendio/songbook/08 Comunione/64. VOI SIETE DI DIO.htm",
    "compendio/songbook/09 Finale/65. ALLEANZA DI PACE.htm",
    "compendio/songbook/09 Finale/66. ALLEANZA DI PACE.htm",
    "compendio/songbook/09 Finale/67. ALLEANZA DI PACE.htm",
    "compendio/songbook/09 Finale/68. ANDATE PER LE STRADE (EDC).htm",
    "compendio/songbook/09 Finale/69. CANZONE DELL’AMICIZIA (G. FONTANA).htm",
    "compendio/songbook/09 Finale/70. E’ BELLO LODARTI.htm",
    "compendio/songbook/09 Finale/71. EMMANUEL.htm",
    "compendio/songbook/09 Finale/72. GETTA LE TUE RETI.htm",
    "compendio/songbook/09 Finale/73. IN ETERNO CANTERÒ.htm",
    "compendio/songbook/09 Finale/74. LA TUA DIMORA.htm",
    "compendio/songbook/09 Finale/75. LE TUE MERAVIGLIE.htm",
    "compendio/songbook/09 Finale/76. LODE AL NOME TUO.htm",
    "compendio/songbook/09 Finale/77. MI DICHIARO PER CRISTO.htm",
    "compendio/songbook/09 Finale/78. PACE SIA, PACE A VOI (GEN VERDE-ROSSO).htm",
    "compendio/songbook/09 Finale/79. RE DEI RE.htm",
    "compendio/songbook/09 Finale/80. SERVO PER AMORE.htm",
    "compendio/songbook/09 Finale/81. SPLENDI GESÙ.htm",
    "compendio/songbook/09 Finale/82. VI AMO COSÌ.htm",
    "compendio/songbook/10 Adorazione/83. ANIMA CHRISTI.htm",
    "compendio/songbook/10 Adorazione/84. CANONE DI TAIZÈ.htm",
    "compendio/songbook/10 Adorazione/85. DIO GRANDEI DIO.htm",
    "compendio/songbook/10 Adorazione/86. DIO HA TANTO AMATO IL MONDO.htm",
    "compendio/songbook/10 Adorazione/87. DONAMI IL TUO AMORE.htm",
    "compendio/songbook/10 Adorazione/88. GRANDE È IL SIGNORE (DDML).htm",
    "compendio/songbook/10 Adorazione/89. MAESTÀ (DDML).htm",
    "compendio/songbook/10 Adorazione/90. MI BASTA LA TUA GRAZIA.htm",
    "compendio/songbook/10 Adorazione/91. SONO QUI A LODARTI (HILLSONG).htm",
    "compendio/songbook/10 Adorazione/92. STAI CON ME.htm",
    "compendio/songbook/10 Adorazione/93. TU SEI SANTO, TU SEI RE (CAPO II).htm",
    "compendio/songbook/10 Adorazione/94. TUTTO CIÒ CHE SONO.htm",
    "compendio/songbook/11 Spirito Santo/100. VIENI, VIENI SPIRITO D’AMORE.htm",
    "compendio/songbook/11 Spirito Santo/95. DEL TUO SPIRITO SIGNORE.htm",
    "compendio/songbook/11 Spirito Santo/96. ECCO L’ACQUA.htm",
    "compendio/songbook/11 Spirito Santo/97. INVOCHIAMO LA TUA PRESENZA.htm",
    "compendio/songbook/11 Spirito Santo/98. VIENI SANTO SPIRITO (NEL MIO CUORE).htm",
    "compendio/songbook/11 Spirito Santo/99. VIENI SANTO SPIRITO DI DIO.htm",
    "compendio/songbook/12 Mariano/101. AVE MARIA (VERBUM PANIS).htm",
    "compendio/songbook/12 Mariano/102. CANTO A TE MARIA.htm",
    "compendio/songbook/12 Mariano/103. GIOISCI FIGLIA DI SION.htm",
    "compendio/songbook/12 Mariano/104. GIOISCI FIGLIA DI SION.htm",
    "compendio/songbook/12 Mariano/105. GRANDI COSE.htm",
    "compendio/songbook/12 Mariano/106. LA MIA ANIMA CANTA.htm",
    "compendio/songbook/12 Mariano/107. MADRE, IO VORREI.htm",
    "compendio/songbook/12 Mariano/108. MAGNIFICAT.htm",
    "compendio/songbook/12 Mariano/109. MARIA TU SEI.htm",
    "compendio/songbook/12 Mariano/110. MARIA VOGLIAMO AMARTI.htm",
    "compendio/songbook/12 Mariano/111. MERAVIGLIE IN TE.htm",
    "compendio/songbook/12 Mariano/112. O DONNA GLORIOSA.htm",
    "compendio/songbook/12 Mariano/113. SALVE REGINA.htm",
    "compendio/songbook/12 Mariano/114. SANTA MARIA DEL CAMMINO.htm",
    "compendio/songbook/12 Mariano/115. VIENI MARIA.htm",
    "compendio/songbook/13 Avvento/116. ALZATI E RISPLENDI (F. PALMA).htm",
    "compendio/songbook/13 Avvento/119. CON L’OFFERTA DI GESÙ.htm",
    "compendio/songbook/13 Avvento/120. DAL TRONCO DI IESSE.htm",
    "compendio/songbook/13 Avvento/121. EMMAUEL TU SEI (F. BUTTAZZO).htm",
    "compendio/songbook/13 Avvento/122. INNALZIAMO LO SGUARDO.htm",
    "compendio/songbook/13 Avvento/123. LUCE CHE SORGI NELLA LOTTE.htm",
    "compendio/songbook/13 Avvento/124. O CIELO PIOVETE DALL’ALTO.htm",
    "compendio/songbook/13 Avvento/125. PREPARIAMO LA VIA AL SIGNORE.htm",
    "compendio/songbook/13 Avvento/126. RALLEGRIAMOCI (P. AURICCHIO).htm",
    "compendio/songbook/13 Avvento/127. SI RIACCENDA LA SPERANZA (F. PALMA).htm",
    "compendio/songbook/13 Avvento/128. SOFFIA (N. ESCAMIS).htm",
    "compendio/songbook/13 Avvento/129. TI OFFRIAMO IL PANE (F. PALMA).htm",
    "compendio/songbook/13 Avvento/131. VENITE FEDELI.htm",
    "compendio/songbook/13 Avvento/132. VIENI GESÙ, MARANATHÀ.htm",
    "compendio/songbook/13 Avvento/MARANATHA VIENI SIGNOR.htm",
    "compendio/songbook/13 Avvento/VIENI DIVIN MESSIA.htm",
    "compendio/songbook/13 Avvento/VIENI VIENI EMMANUEL.htm",
    "compendio/songbook/14 Natale/116. ALZATI E RISPLENDI (F. PALMA).htm",
    "compendio/songbook/14 Natale/117. ASTRO DEL CIEL (3 LINGUE).htm",
    "compendio/songbook/14 Natale/118. CANTEREMO GLORIA A TE.htm",
    "compendio/songbook/14 Natale/119. CON L’OFFERTA DI GESÙ.htm",
    "compendio/songbook/14 Natale/120. DAL TRONCO DI IESSE.htm",
    "compendio/songbook/14 Natale/121. EMMAUEL TU SEI (F. BUTTAZZO).htm",
    "compendio/songbook/14 Natale/122. INNALZIAMO LO SGUARDO.htm",
    "compendio/songbook/14 Natale/123. LUCE CHE SORGI NELLA LOTTE.htm",
    "compendio/songbook/14 Natale/124. O CIELO PIOVETE DALL’ALTO.htm",
    "compendio/songbook/14 Natale/125. PREPARIAMO LA VIA AL SIGNORE.htm",
    "compendio/songbook/14 Natale/126. RALLEGRIAMOCI (P. AURICCHIO).htm",
    "compendio/songbook/14 Natale/127. SI RIACCENDA LA SPERANZA (F. PALMA).htm",
    "compendio/songbook/14 Natale/128. SOFFIA (N. ESCAMIS).htm",
    "compendio/songbook/14 Natale/129. TI OFFRIAMO IL PANE (F. PALMA).htm",
    "compendio/songbook/14 Natale/130. TU SCENDI DALLE STELLE.htm",
    "compendio/songbook/14 Natale/131. VENITE FEDELI.htm",
    "compendio/songbook/14 Natale/132. VIENI GESÙ, MARANATHÀ.htm",
    "compendio/songbook/14 Natale/Angels We Have Heard On High-F-Major.pdf",
    "compendio/songbook/14 Natale/For the Fruits of this Creation.pdf",
    "compendio/songbook/14 Natale/Let All things - O come Divine.pdf",
    "compendio/songbook/14 Natale/O Come Emmanuel.pdf",
    "compendio/songbook/14 Natale/Silent Night Bb Major.pdf",
    "compendio/songbook/14 Natale/The First Noel.pdf",
    "compendio/songbook/15 Quaresma/133. E’ TEMPO DI GRAZIA.htm",
    "compendio/songbook/15 Quaresma/134. MIO DIO MI ABBANDONO A TE (DDML).htm",
    "compendio/songbook/15 Quaresma/135. NELLE TUE MANI.htm",
    "compendio/songbook/15 Quaresma/136. VIENI POPOLO MIO.htm",
    "compendio/songbook/15 Quaresma/137. SCUSA SIGNORE (EP-GIF).htm",
    "compendio/songbook/16 Pasqua/138. ALLELUIA, È RISORTO IL SIGNOR.htm",
    "compendio/songbook/16 Pasqua/139. CRISTO È RISORTO VERAMENTE.htm",
    "compendio/songbook/16 Pasqua/140. CRUCEM TUAM.htm",
    "compendio/songbook/16 Pasqua/141. DIO HA TANTO AMATO IL MONDO.htm",
    "compendio/songbook/16 Pasqua/142. NON CERCATE TRA I MORTI.htm",
    "compendio/songbook/16 Pasqua/143. CELEBRIAMO IL SIGNORE.htm",
    "compendio/songbook/16 Pasqua/144. VOLGI IL TUO SGUARDO (N. ESCAMIS).htm",
    "compendio/songbook/16 Pasqua/145. DACCI IL TUO PANE.htm",
    "compendio/songbook/16 Pasqua/146. ORA SIAMO ARRIVATI (G. SERAPIGLIA).htm",
    "compendio/songbook/16 Pasqua/147. RESURREZIONE.htm",
    "compendio/songbook/16 Pasqua/148. CANTIAMO CON GIOIA.htm",
    "compendio/songbook/16 Pasqua/149. ESULTA IL CIELO (BUTTAZZO).htm",
    "compendio/songbook/17 Altre Lingue/150. ALMA MISIONERA.htm",
    "compendio/songbook/17 Altre Lingue/151. NADIE TE AMA COMO YO (CAPO III).htm",
    "compendio/songbook/17 Altre Lingue/152. DESDE EL CIELO.htm",
    "compendio/songbook/17 Altre Lingue/153. SEÑOR TEN PIEDAD (ALEJANDRO MEJÍA).htm",
    "compendio/songbook/17 Altre Lingue/154. ESTO QUE SOY ESTO TE DOY.htm",
    "compendio/songbook/17 Altre Lingue/155. MI ALMA CANTA (CAPO II).htm",
    "compendio/songbook/17 Altre Lingue/156. AT HOME IN OUR HEARTS  (CAPO II).htm",
    "compendio/songbook/17 Altre Lingue/157. UNANG ALAY.htm",
    "compendio/songbook/17 Altre Lingue/158. PANALANGIN SA PAGIGING BUKAS PALAD.htm",
    "compendio/songbook/17 Altre Lingue/159. THE FACE OF GOD.htm",
    "compendio/songbook/17 Altre Lingue/160. AWIT NG PAGHAHANGAD.htm",
    "compendio/songbook/17 Altre Lingue/161. NARITO AKO.htm",
    "compendio/songbook/17 Altre Lingue/162. ANIMA CHRIST.htm",
    "compendio/songbook/18 Songbook Collection/Filipino Music Sheet.pdf",
    "compendio/songbook/18 Songbook Collection/Filipino Songbook.pdf",
    "compendio/songbook/18 Songbook Collection/Italian Guitar Songbook.pdf",
    "compendio/songbook/18 Songbook Collection/Music Sheet Chants.pdf",
    "compendio/songbook/18 Songbook Collection/Music Sheets 2026.pdf",
    "compendio/songbook/18 Songbook Collection/Novena di Natale.pdf",
    "compendio/songbook-viewer.html",
    "dirittocanonico/app.js",
    "dirittocanonico/canon.txt",
    "dirittocanonico/index.html",
    "documentistudenti/applica-permesso.html",
    "documentistudenti/index - Copy.html",
    "documentistudenti/index.html",
    "documentistudenti/rinnovo-permesso.html",
    "icons/app-icon-192.png",
    "icons/app-icon-512.png",
    "index 1.html",
    "index.html",
    "manifest.webmanifest",
    "offline.html"
];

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
