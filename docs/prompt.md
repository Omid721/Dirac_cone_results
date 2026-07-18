Create a single-page interactive DMRG simulation results explorer hosted on GitHub Pages using vanilla HTML, CSS, and JavaScript (separated files: index.html, style.css, app.js). Use Plotly.js for all visualizations. No backend server or framework is allowed.

The website must handle a multi-tiered filtering hierarchy based on a 'results/metadata.json' file that matches this exact repository layout structure:
├── docs/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── results/
    ├── metadata.json
    ├── [geometry: square or tilted]/
        ├── scan/
        │   └── [dimensions: e.g., Lx80Ly6]/
        │       └── [parameter_folder: e.g., U9_B0.5_m-0.25]/  <-- Stops at mass (m)
        └── non-scan/
            └── [dimensions: e.g., Lx80Ly6]/
                └── [parameter_folder: e.g., U9_B0.5_m0_mu0.04_pinp-ip]/ <-- Includes mu and pinning type

---

### STEP 1: UI & PARAMETER CONFIGURATION SELECTORS
1. At the top of the page, provide dropdown selectors for:
   - Lattice Geometry (Square, Tilted)
   - Dimensions (Lx80Ly6)
   - Hubbard Term (U/t) (Include options: 9, 12)
   - hopping strength (B/t) (Include options: 0.5, 1.0, 1.5)
2. When any of these parameters are changed, dynamically update the phase diagram plot below.

---

### STEP 2: PHASE DIAGRAM PLOT (m vs mu) FOR SPECIFIC U AND B
Generate a Plotly.js canvas showing mass (m) on the y-axis versus Chemical Potential (mu) on the x-axis. When the user selects U=9 and B=0.5,plot the following points:

1. Scan Data Points (Red Circles):
   Plotted at coordinates (mu_F, m) using these exact values:
   (-0.5, 1.0) -> where m = -0.5, mu_F = 1.0
   (-0.15, 0.48) -> where m = -0.15, mu_F = 0.48
   (-0.25, 0.63) -> where m = -0.25, mu_F = 0.63
   (0, 0.33) -> where m = 0, mu_F = 0.33
   (0.5, -0.28) -> where m = 0.5, mu_F = -0.28
   (0.15, 0.15) -> where m = 0.15, mu_F = 0.15
   (0.25, 0.05) -> where m = 0.25, mu_F = 0.05
   *CRITICAL IMPLEMENTATION DETAIL:* For each of these scan points, draw a low-opacity horizontal dashed line stretching to the left for mu <= mu_F (e.g., from mu_F - 2 to mu_F).

This plot should be for all selected U and B which will be updated later.

2. Non-Scan Data Points (Blue Diamonds):
   Plotted at coordinates (mu, m) on the same graph (e.g., coordinate (mu=0.04, m=0)).

---

### STEP 3: ASYMMETRIC FOLDER MATCHING LOGIC
When a user clicks a point on the graph, use a robust string-matching algorithm to resolve the corresponding path within 'metadata.json':

- If a "Scan" point is clicked: Look in the `scan/` path and match the folder containing the specific U, B, and m markers (e.g., matching `U9_B0.5_m-0.25`).
- If a "Non-Scan" point is clicked: Look in the `non-scan/` path and match the folder using U, B, m, AND the mu token explicitly (e.g., matching `U9_B0.5_m0_mu0.04_pinp-ip`). Note that non-scan folders include trailing pinning configurations like `_pinp-ip` or `_pinp+ip`.

---

### STEP 4: DUAL-MODE WORKFLOW DISPLAY PANELS
Reveal a result viewer area below the plot on point click:

#### If a "Scan" point is clicked:
- Show a path banner pointing to the folder.
- Render all static images inside that folder in a clean scientific gallery grid with lazy-loading behavior and direct click-to-enlarge anchor links.

#### If a "Non-Scan" point is clicked:
- Show an interactive **Sweep Progression Player**.
- Dynamically parse and pre-sort the array of sweeps chronologically (e.g., sweep1_dndn.png through sweep18_dndn.png).
- Provide control items: [◀ Prev], [▶ Play / ⏸ Pause], [Next ▶], a variable playback speed selector (Slow, Normal, Fast), and a range slider synchronized with the frame number.

---

### STEP 5: STYLE & RELATIVE PATH STABILITY
- Design the layout with a responsive, modern container card approach. 
- Include a light/dark mode switch that updates the CSS properties and variables alongside the Plotly layout configuration (grid lines, paper backgrounds) seamlessly.
- Ensure all fetch lookups use strict relative paths (`../results/...`) to guarantee out-of-the-box routing compatibility for static GitHub Pages project deployments.