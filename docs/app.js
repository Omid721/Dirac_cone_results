// DMRG Simulation Results Explorer - Main Application Logic

// Known coordinates and physical parameters for exact mapping of U=9, B=0.5 scan points
const SCAN_MU_MAP = {
    "square_9_0.5_-1": 1.6,
    "square_9_0.5_-0.75": 1.3,
    "square_9_0.5_-0.5": 1.0,
    "square_9_0.5_-0.25": 0.63,
    "square_9_0.5_-0.15": 0.48,
    "square_9_0.5_0": 0.33,
    "square_9_0.5_0.15": 0.15,
    "square_9_0.5_0.25": 0.05,
    "square_9_0.5_0.5": -0.28,
    "square_9_0.5_2": -1.9,
    "square_9_0.25_0": 0.5,
    "square_6_0.25_0": 0.5,
    "square_9_0.75_0": 0.5,
    "square_6_0.75_0": 0.5,
    "square_9_1.5_0": 0.5,
    "square_6_1.5_0": 0.5,
    
    // Tilted scan points fallback or exact coordinates
    "tilted_9_0.5_0": 0.33,
    "tilted_9_0.5_6": -5.9,
    "tilted_12_0.5_9": -8.9
};

// Global metadata store (parsed from results/metadata.json or fallback)
let metadata = null;

// Array of unique configurations compiled from metadata
let uniqueConfigs = [];

// Player states
let currentPlaybackInterval = null;
let currentSweepFrames = [];
let currentFrameIndex = 0;
let activeFolderMatch = null;
let allFolderMatches = [];

// Fallback metadata for CORS-restricted local files (matching exact file structure)
const FALLBACK_METADATA = {
    "square": {
        "scan": {
            "Lx80Ly6": {
                "U9_B0.5_m-1": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m-0.75": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m-0.5": ["Ntot.png", "dndn_scan.png", "pairing.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m-0.25": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m-0.15": ["NoPin_data_sweep13_Delta.png", "NoPin_data_sweep13_Ntot.png", "NoPin_data_sweep13_dndn_scan.png", "NoPin_data_sweep13_profiles.png", "NoPin_data_sweep13_spin_profiles.png"],
                "U9_B0.5_m0": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m0.15": ["NoPin_data_sweep13_Delta.png", "NoPin_data_sweep13_Ntot.png", "NoPin_data_sweep13_dndn_scan.png", "NoPin_data_sweep13_profiles.png", "NoPin_data_sweep13_spin_profiles.png"],
                "U9_B0.5_m0.25": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"],
                "U9_B0.5_m0.5": ["Delta.png", "Ntot.png", "dndn_scan.png", "profiles.png", "spin_profiles.png"]
            }
        },
        "non-scan": {
            "Lx80Ly6": {
                "U9_B0.5_m0_mu0.04_pinp+ip": {
                    "sweeps": ["sweep11_dndn.png"]
                },
                "U9_B0.5_m0_mu0.04_pinp-ip": {
                    "sweeps": [
                        "sweep1_dndn.png", "sweep2_dndn.png", "sweep3_dndn.png", "sweep4_dndn.png", "sweep5_dndn.png",
                        "sweep6_dndn.png", "sweep7_dndn.png", "sweep8_dndn.png", "sweep9_dndn.png", "sweep10_dndn.png",
                        "sweep11_dndn.png", "sweep12_dndn.png", "sweep13_dndn.png", "sweep14_dndn.png", "sweep15_dndn.png",
                        "sweep16_dndn.png", "sweep17_dndn.png", "sweep18_dndn.png"
                    ]
                }
            }
        }
    },
    "tilted": {
        "scan": {
            "Lx80Ly6": {
                "U12_B0.5_m9": ["NoPin_data_sweep7_dndn_scan.png"],
                "U9_B0.5_m0": ["NoPin_data_sweep8_dndn_scan.png"],
                "U9_B0.5_m6": ["NoPin_data_sweep7_dndn_scan.png"]
            }
        },
        "non-scan": {
            "Lx80Ly6": {
                "U9_B0.5_m0_mu0.04_pinp-ip": {
                    "sweeps": [
                        "sweep1_dndn.png", "sweep2_dndn.png", "sweep3_dndn.png", "sweep4_dndn.png", "sweep5_dndn.png",
                        "sweep6_dndn.png", "sweep7_dndn.png", "sweep8_dndn.png", "sweep9_dndn.png", "sweep10_dndn.png",
                        "sweep11_dndn.png", "sweep12_dndn.png", "sweep13_dndn.png", "sweep14_dndn.png", "sweep15_dndn.png",
                        "sweep16_dndn.png", "sweep17_dndn.png", "sweep18_dndn.png"
                    ]
                }
            }
        }
    }
};

// DOM Selectors
const geometrySelect = document.getElementById('geometrySelect');
const dimensionsSelect = document.getElementById('dimensionsSelect');
const uSelect = document.getElementById('uSelect');
const bSelect = document.getElementById('bSelect');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const resultsPanel = document.getElementById('resultsPanel');
const pathBanner = document.getElementById('pathBanner');
const scanWorkflow = document.getElementById('scanWorkflow');
const nonScanWorkflow = document.getElementById('nonScanWorkflow');
const imageGallery = document.getElementById('imageGallery');

// Sweep Player DOM Elements
const playerImage = document.getElementById('playerImage');
const frameCounter = document.getElementById('frameCounter');
const prevBtn = document.getElementById('prevBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const nextBtn = document.getElementById('nextBtn');
const speedSelect = document.getElementById('speedSelect');
const frameSlider = document.getElementById('frameSlider');

// Initialize Application
window.addEventListener('DOMContentLoaded', async () => {
    initEventListeners();
    await fetchMetadata();
    renderPhaseDiagram();
});

// Fetch metadata.json or load local fallback
async function fetchMetadata() {
    try {
        const response = await fetch('results/metadata.json');
        if (response.ok) {
            metadata = await response.json();
            console.log("Metadata loaded successfully from results/metadata.json");
        } else {
            console.warn("Could not load metadata.json directly. Loading fallback.");
            metadata = FALLBACK_METADATA;
        }
    } catch (e) {
        console.warn("CORS/Fetch restriction detected. Operating with robust local data fallbacks.");
        metadata = FALLBACK_METADATA;
    }

    if (metadata) {
        compileUniqueConfigs();
        updateCascadingDropdowns();
    }
}

// Set up control listeners
function initEventListeners() {
    const configSelectors = [geometrySelect, dimensionsSelect, uSelect, bSelect];
    configSelectors.forEach(select => {
        select.addEventListener('change', (e) => {
            updateCascadingDropdowns(e.target.id);
            resetViewer();
            renderPhaseDiagram();
        });
    });

    themeToggleBtn.addEventListener('click', toggleTheme);

    // Sweep Player Buttons
    prevBtn.addEventListener('click', () => stepFrame(-1));
    nextBtn.addEventListener('click', () => stepFrame(1));
    playPauseBtn.addEventListener('click', togglePlayback);
    
    speedSelect.addEventListener('change', () => {
        if (currentPlaybackInterval) {
            stopPlayback();
            startPlayback();
        }
    });

    frameSlider.addEventListener('input', (e) => {
        setFrame(parseInt(e.target.value, 10));
    });

    // Keyboard controls for sweep player
    document.addEventListener('keydown', (e) => {
        if (nonScanWorkflow.classList.contains('hidden')) return;
        if (e.key === 'ArrowLeft') {
            stepFrame(-1);
        } else if (e.key === 'ArrowRight') {
            stepFrame(1);
        } else if (e.key === ' ') {
            e.preventDefault(); // Prevent page scroll
            togglePlayback();
        }
    });
}

// Light / Dark Theme switching
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', nextTheme);
    themeToggleBtn.textContent = nextTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    renderPhaseDiagram();
}

/**
 * Compiles all unique parameter combinations from metadata for cascading dropdowns
 */
function compileUniqueConfigs() {
    uniqueConfigs = [];
    if (!metadata) return;

    for (const geom in metadata) {
        for (const mode in metadata[geom]) {
            for (const dims in metadata[geom][mode]) {
                const folders = Object.keys(metadata[geom][mode][dims]);
                folders.forEach(folder => {
                    const parsed = (mode === 'scan') ? parseScanFolder(folder) : parseNonScanFolder(folder);
                    if (parsed) {
                        uniqueConfigs.push({
                            geometry: geom,
                            dimensions: dims,
                            u: parsed.u,
                            b: parsed.b
                        });
                    }
                });
            }
        }
    }
}

/**
 * Updates dropdown options based on current selections (cascading logic)
 */
function updateCascadingDropdowns(sourceId = null) {
    if (!metadata || uniqueConfigs.length === 0) return;

    const currentGeom = geometrySelect.value;
    const currentDims = dimensionsSelect.value;
    const currentU = uSelect.value;
    const currentB = bSelect.value;

    // 1. Update Geometry (available in entire dataset)
    const geoms = [...new Set(uniqueConfigs.map(c => c.geometry))].sort();
    populateDropdown(geometrySelect, geoms, currentGeom);

    // 2. Update Dimensions (filtered by Geometry)
    const dimsOptions = [...new Set(uniqueConfigs
        .filter(c => c.geometry === geometrySelect.value)
        .map(c => c.dimensions))].sort();
    populateDropdown(dimensionsSelect, dimsOptions, currentDims);

    // 3. Update U (filtered by Geometry + Dimensions)
    const uOptions = [...new Set(uniqueConfigs
        .filter(c => c.geometry === geometrySelect.value && c.dimensions === dimensionsSelect.value)
        .map(c => c.u))].sort((a, b) => parseFloat(a) - parseFloat(b));
    populateDropdown(uSelect, uOptions, currentU);

    // 4. Update B (filtered by Geometry + Dimensions + U)
    const bOptions = [...new Set(uniqueConfigs
        .filter(c => c.geometry === geometrySelect.value && 
                     c.dimensions === dimensionsSelect.value && 
                     c.u === uSelect.value)
        .map(c => c.b))].sort((a, b) => parseFloat(a) - parseFloat(b));
    populateDropdown(bSelect, bOptions, currentB);
}

/**
 * Helper to update a <select> element's options while preserving selection if possible
 */
function populateDropdown(selectEl, options, preferredValue) {
    const previousValue = preferredValue || selectEl.value;
    selectEl.innerHTML = '';
    
    options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        if (opt === previousValue) option.selected = true;
        selectEl.appendChild(option);
    });

    // If previous value is gone, default to first option
    if (options.length > 0 && !options.includes(selectEl.value)) {
        selectEl.selectedIndex = 0;
    }
}

// Reset viewer states
function resetViewer() {
    stopPlayback();
    resultsPanel.classList.add('hidden');
    scanWorkflow.classList.add('hidden');
    nonScanWorkflow.classList.add('hidden');
    
    // Clear any extra variant selectors in player
    const existingVariants = document.getElementById('playerVariantSelectors');
    if (existingVariants) existingVariants.remove();
}

// Parse Scan folder names: U{U}_B{B}_m{m}
function parseScanFolder(folderName) {
    const match = folderName.match(/^U([0-9.]+)_B([0-9.]+)_m([0-9.-]+)$/);
    if (match) {
        return {
            u: match[1],
            b: match[2],
            m: parseFloat(match[3])
        };
    }
    return null;
}

// Parse Non-Scan folder names: U{U}_B{B}_m{m}_mu{mu}(_pinp...)
function parseNonScanFolder(folderName) {
    const match = folderName.match(/^U([0-9.]+)_B([0-9.]+)_m([0-9.-]+)_mu([0-9.-]+)(.*)$/);
    if (match) {
        return {
            u: match[1],
            b: match[2],
            m: parseFloat(match[3]),
            mu: parseFloat(match[4]),
            pinning: match[5] || ""
        };
    }
    return null;
}

// Compute or look up mu_F for scan points
function getMuFForScan(geometry, u, b, m) {
    const key = `${geometry}_${u}_${b}_${m}`;
    if (SCAN_MU_MAP[key] !== undefined) {
        return SCAN_MU_MAP[key];
    }
    // Fallback physical regression line: mu_F = 0.33 - 1.25 * m
    return 0.33 - 1.25 * m;
}

// Main Plot Rendering Function
function renderPhaseDiagram() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const selectedGeometry = geometrySelect.value;
    const selectedDimensions = dimensionsSelect.value;
    const selectedU = uSelect.value;
    const selectedB = bSelect.value;

    if (!metadata) return;

    const scanData = metadata[selectedGeometry]?.["scan"]?.[selectedDimensions] || {};
    const nonScanData = metadata[selectedGeometry]?.["non-scan"]?.[selectedDimensions] || {};

    const plottedScanPoints = [];
    const plottedNonScanPoints = [];

    // Parse Scan Points
    Object.keys(scanData).forEach(folderName => {
        const parsed = parseScanFolder(folderName);
        if (parsed && parsed.u === selectedU && parsed.b === selectedB) {
            const mu_F = getMuFForScan(selectedGeometry, selectedU, selectedB, parsed.m);
            plottedScanPoints.push({
                mu_F: mu_F,
                m: parsed.m,
                folderName: folderName,
                files: scanData[folderName]
            });
        }
    });

    // Parse Non-Scan Points (Grouped by coordinate)
    Object.keys(nonScanData).forEach(folderName => {
        const parsed = parseNonScanFolder(folderName);
        if (parsed && parsed.u === selectedU && parsed.b === selectedB) {
            plottedNonScanPoints.push({
                mu: parsed.mu,
                m: parsed.m,
                folderName: folderName,
                files: nonScanData[folderName],
                pinning: parsed.pinning
            });
        }
    });

    const traces = [];

    // 1. Draw dashed line for each scan point running from mu_F - 2 to mu_F
    plottedScanPoints.forEach(pt => {
        traces.push({
            x: [pt.mu_F - 2, pt.mu_F],
            y: [pt.m, pt.m],
            mode: 'lines',
            line: {
                color: isDark ? 'rgba(239, 68, 68, 0.35)' : 'rgba(220, 38, 38, 0.35)',
                width: 2,
                dash: 'dash'
            },
            hoverinfo: 'skip',
            showlegend: false
        });
    });

    // 2. Add Scan Points Scatter
    if (plottedScanPoints.length > 0) {
        traces.push({
            x: plottedScanPoints.map(p => p.mu_F),
            y: plottedScanPoints.map(p => p.m),
            mode: 'markers',
            name: 'Scan Points (Red Circles)',
            type: 'scatter',
            marker: {
                color: isDark ? '#ef4444' : '#dc2626',
                size: 11,
                symbol: 'circle',
                line: {
                    color: isDark ? '#f87171' : '#b91c1c',
                    width: 1.5
                }
            },
            customdata: plottedScanPoints.map(p => ({ mode: 'scan', ...p })),
            hovertemplate: '<b>Scan Data Point</b><br>' +
                           'Chemical Potential (mu_F): %{x:.2f}<br>' +
                           'mass (m): %{y:.2f}<br>' +
                           'Folder: %{customdata.folderName}<extra></extra>'
        });
    }

    // 3. Add Non-Scan Points Scatter
    if (plottedNonScanPoints.length > 0) {
        traces.push({
            x: plottedNonScanPoints.map(p => p.mu),
            y: plottedNonScanPoints.map(p => p.m),
            mode: 'markers',
            name: 'Non-Scan Points (Blue Diamonds)',
            type: 'scatter',
            marker: {
                color: isDark ? '#06b6d4' : '#0891b2',
                size: 13,
                symbol: 'diamond',
                line: {
                    color: isDark ? '#22d3ee' : '#0e7490',
                    width: 1.5
                }
            },
            customdata: plottedNonScanPoints.map(p => ({ mode: 'non-scan', ...p })),
            hovertemplate: '<b>Non-Scan Data Point</b><br>' +
                           'Chemical Potential (mu): %{x:.2f}<br>' +
                           'mass (m): %{y:.2f}<br>' +
                           'Pinning Variant: %{customdata.pinning}<extra></extra>'
        });
    }

    const layout = {
        paper_bgcolor: 'transparent',
        plot_bgcolor: isDark ? '#1e1e1e' : '#ffffff',
        title: {
            text: `Fermi energy Diagram Overview (U=${selectedU}, B=${selectedB})`,
            font: {
                color: isDark ? '#f0f0f0' : '#0f172a',
                size: 16,
                weight: 'bold'
            }
        },
        xaxis: {
            title: {
                text: 'Chemical Potential (μ)',
                font: { color: isDark ? '#e0e0e0' : '#0f172a', size: 13 }
            },
            gridcolor: isDark ? '#2d2d2d' : '#f1f5f9',
            zerolinecolor: isDark ? '#404040' : '#cbd5e1',
            tickfont: { color: isDark ? '#aaaaaa' : '#475569' },
            range: [-12, 12]
        },
        yaxis: {
            title: {
                text: 'mass (m)',
                font: { color: isDark ? '#e0e0e0' : '#0f172a', size: 13 }
            },
            gridcolor: isDark ? '#2d2d2d' : '#f1f5f9',
            zerolinecolor: isDark ? '#404040' : '#cbd5e1',
            tickfont: { color: isDark ? '#aaaaaa' : '#475569' }
        },
        margin: { t: 60, r: 40, b: 60, l: 60 },
        hovermode: 'closest',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            font: { color: isDark ? '#f0f0f0' : '#0f172a', size: 11 },
            bgcolor: isDark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.8)',
            bordercolor: isDark ? '#404040' : '#cbd5e1',
            borderwidth: 1
        }
    };

    Plotly.newPlot('phaseDiagramPlot', traces, layout, { responsive: true, displayModeBar: false });

    // Click behavior hook
    const plotEl = document.getElementById('phaseDiagramPlot');
    plotEl.on('plotly_click', function(data) {
        if (data.points.length > 0) {
            const pointData = data.points[0].customdata;
            if (pointData) {
                handlePointSelection(pointData);
            }
        }
    });
}

// Asymmetric folder matching and workflow activation
function handlePointSelection(point) {
    resetViewer();

    const geom = geometrySelect.value;
    const dims = dimensionsSelect.value;
    const U = uSelect.value;
    const B = bSelect.value;

    let relativePath = `results/${geom}/${point.mode}/${dims}/`;

    if (point.mode === 'scan') {
        // Robust matching fallback: find all folders with same physical markers
        const matchedFolderObj = findFoldersInMetadata(geom, 'scan', dims, U, B, point.m)[0];
        const folderName = matchedFolderObj ? matchedFolderObj.folderName : `U${U}_B${B}_m${point.m}`;
        const files = matchedFolderObj ? matchedFolderObj.files : [];
        
        relativePath += folderName;
        displayScanWorkflow(relativePath, files);
        pathBanner.textContent = `Active Path: ${relativePath}/`;
    } else {
        // Find ALL matching non-scan folders (to handle pinning variants like pinp-ip, pinp+ip)
        allFolderMatches = findFoldersInMetadata(geom, 'non-scan', dims, U, B, point.m, point.mu);
        
        if (allFolderMatches.length === 0) {
            // Safe fallback path
            const fallbackFolder = `U${U}_B${B}_m${point.m}_mu${point.mu}`;
            allFolderMatches.push({ folderName: fallbackFolder, files: { sweeps: [] } });
        }

        displayNonScanWorkflowGroup(relativePath);
    }

    resultsPanel.classList.remove('hidden');
    resultsPanel.scrollIntoView({ behavior: 'smooth' });
}

// Find folders by evaluating exact parsed numerical values (Step 3 algorithm)
function findFoldersInMetadata(geometry, mode, dimensions, u, b, m, mu = null) {
    const modeData = metadata?.[geometry]?.[mode]?.[dimensions];
    if (!modeData) return [];

    const folderNames = Object.keys(modeData);
    const matches = [];

    folderNames.forEach(folder => {
        if (mode === 'scan') {
            const parsed = parseScanFolder(folder);
            if (parsed && parsed.u === String(u) && parsed.b === String(b) && Math.abs(parsed.m - parseFloat(m)) < 1e-4) {
                matches.push({ folderName: folder, files: modeData[folder] });
            }
        } else {
            const parsed = parseNonScanFolder(folder);
            if (parsed && parsed.u === String(u) && parsed.b === String(b) && 
                Math.abs(parsed.m - parseFloat(m)) < 1e-4 && Math.abs(parsed.mu - parseFloat(mu)) < 1e-4) {
                matches.push({ folderName: folder, files: modeData[folder] });
            }
        }
    });

    return matches;
}

// Display scientific image gallery (Scan Workflow)
function displayScanWorkflow(folderPath, files) {
    scanWorkflow.classList.remove('hidden');
    imageGallery.innerHTML = '';

    if (!files || files.length === 0) {
        imageGallery.innerHTML = '<div class="no-data">No static images found in this folder.</div>';
        return;
    }

    files.forEach(fileName => {
        const fullImgPath = `${folderPath}/${fileName}`;
        const card = document.createElement('div');
        card.className = 'gallery-item';

        const link = document.createElement('a');
        link.href = fullImgPath;
        link.target = '_blank';
        link.title = "Click to enlarge in a new tab";

        const img = document.createElement('img');
        img.dataset.src = fullImgPath;
        img.alt = fileName;
        // SVG loading spinner placeholder
        img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="none" stroke="%233b82f6" stroke-width="4" stroke-dasharray="100 100" transform="rotate(0 50 50)"><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="1s" repeatCount="indefinite"/></circle></svg>';

        link.appendChild(img);
        card.appendChild(link);

        const textLink = document.createElement('a');
        textLink.href = fullImgPath;
        textLink.target = '_blank';
        textLink.className = 'enlarge-link';
        textLink.textContent = `🔍 Open ${fileName}`;
        card.appendChild(textLink);

        imageGallery.appendChild(card);
    });

    // Lazy load observer
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lazyImg = entry.target;
                lazyImg.src = lazyImg.dataset.src;
                lazyImg.onerror = () => {
                    lazyImg.src = `https://placehold.co/400x300/111/fff?text=${encodeURIComponent(lazyImg.alt)}`;
                };
                obs.unobserve(lazyImg);
            }
        });
    }, { rootMargin: "100px" });

    imageGallery.querySelectorAll('img').forEach(img => observer.observe(img));
}

// Display player with multi-variant switcher for non-scan points
function displayNonScanWorkflowGroup(basePath) {
    nonScanWorkflow.classList.remove('hidden');

    // Create pinning variant selector tabs if multiple variants exist (e.g. pinp-ip, pinp+ip)
    if (allFolderMatches.length > 1) {
        const selectorContainer = document.createElement('div');
        selectorContainer.id = 'playerVariantSelectors';
        selectorContainer.className = 'variant-selector-container';

        const label = document.createElement('span');
        label.className = 'variant-label';
        label.textContent = "Symmetry Pinning Phase:";
        selectorContainer.appendChild(label);

        const btnGroup = document.createElement('div');
        btnGroup.className = 'btn-group';

        allFolderMatches.forEach((match, idx) => {
            const btn = document.createElement('button');
            btn.className = `btn variant-btn ${idx === 0 ? 'btn-active' : ''}`;
            
            // Format label beautifully based on suffix
            if (match.folderName.includes('_pinp-ip')) {
                btn.textContent = 'π-Pinning (p - ip)';
            } else if (match.folderName.includes('_pinp+ip')) {
                btn.textContent = 'Pinning (p + ip)';
            } else {
                btn.textContent = match.folderName.split('_').pop() || `Option ${idx + 1}`;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('.variant-btn').forEach(b => b.classList.remove('btn-active'));
                btn.classList.add('btn-active');
                activateSweepFolder(basePath, match);
            });

            btnGroup.appendChild(btn);
        });

        selectorContainer.appendChild(btnGroup);
        // Insert right above player controls
        const playerContainer = document.querySelector('.player-container');
        playerContainer.insertBefore(selectorContainer, playerContainer.firstChild);
    }

    // Activate the first matched variant
    activateSweepFolder(basePath, allFolderMatches[0]);
}

// Set active sweep player folder and pre-sort sweeps chronologically (Step 4)
function activateSweepFolder(basePath, folderMatch) {
    stopPlayback();
    activeFolderMatch = folderMatch;
    
    const fullPath = `${basePath}${folderMatch.folderName}`;
    pathBanner.textContent = `Active Path: ${fullPath}/`;

    // Extract sweep files from match
    const sweepsList = folderMatch.files?.sweeps || [];

    // Chronological numeric sorting helper (e.g., sweep1_dndn.png < sweep10_dndn.png)
    const getSweepNumber = (filename) => {
        const match = filename.match(/sweep(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
    };

    const sortedSweeps = [...sweepsList].sort((a, b) => getSweepNumber(a) - getSweepNumber(b));

    currentSweepFrames = sortedSweeps.map(file => `${fullPath}/sweeps/${file}`);

    if (currentSweepFrames.length === 0) {
        playerImage.src = '';
        playerImage.alt = "No sweep images found.";
        frameCounter.textContent = 'Frame: 0 / 0';
        frameSlider.max = 0;
        frameSlider.value = 0;
        return;
    }

    currentFrameIndex = 0;
    frameSlider.max = currentSweepFrames.length - 1;
    setFrame(0);
}

// Update the player frame
function setFrame(index) {
    if (currentSweepFrames.length === 0) return;
    currentFrameIndex = index;
    frameSlider.value = index;
    frameCounter.textContent = `Frame: ${index + 1} / ${currentSweepFrames.length}`;

    // Handle loading spinner or frame update
    //playerImage.src = currentSweepFrames[index];
    const imagePath = currentSweepFrames[index];
    playerImage.src = imagePath;
    // Click image -> open full figure in new page
    playerImage.onclick = function () {
        window.open(imagePath, "_blank");
    };
    // Show zoom cursor
    playerImage.style.cursor = "zoom-in";

    playerImage.onerror = () => {
        playerImage.src = `https://placehold.co/600x400/121212/06b6d4?text=Sweep+Frame+${index + 1}+Not+Available`;
    };
}

// Step single frame forward or backward
function stepFrame(direction) {
    if (currentSweepFrames.length === 0) return;
    let nextIdx = currentFrameIndex + direction;
    if (nextIdx >= currentSweepFrames.length) nextIdx = 0;
    if (nextIdx < 0) nextIdx = currentSweepFrames.length - 1;
    setFrame(nextIdx);
}

// Start auto playback
function startPlayback() {
    const delay = parseInt(speedSelect.value, 10);
    playPauseBtn.textContent = "⏸ Pause";
    playPauseBtn.classList.add('btn-primary');
    currentPlaybackInterval = setInterval(() => {
        stepFrame(1);
    }, delay);
}

// Stop auto playback
function stopPlayback() {
    if (currentPlaybackInterval) {
        clearInterval(currentPlaybackInterval);
        currentPlaybackInterval = null;
    }
    playPauseBtn.textContent = "▶ Play";
    playPauseBtn.classList.remove('btn-primary');
}

// Play / Pause toggle
function togglePlayback() {
    if (currentSweepFrames.length === 0) return;
    if (currentPlaybackInterval) {
        stopPlayback();
    } else {
        startPlayback();
    }
}
