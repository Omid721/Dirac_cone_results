# DMRG Superconductivity Simulation Browser - GitHub Pages Supplement

This directory containing `index.html`, `style.css`, `app.js`, `metadata_loader.js`, and `README.md` is optimized to run as a **completely self-contained web application** that can be directly hosted on **GitHub Pages**.

## 🚀 Deployment Instructions

To host this DMRG Results Browser on GitHub Pages, follow these simple steps:

1. **Commit and Push to GitHub**:
   Ensure this `docs/` folder is pushed to your main/master branch of your repository:
   ```bash
   git add docs/
   git commit -m "Add interactive DMRG results browser"
   git push origin main
   ```

2. **Configure GitHub Pages Settings**:
   - Go to your repository on GitHub.
   - Click on the **Settings** tab.
   - On the left sidebar under the "Code and automation" section, click on **Pages**.
   - Under **Build and deployment**, select:
     - **Source**: "Deploy from a branch"
     - **Branch**: Choose `main` (or `master`)
     - **Folder**: Select `/docs` (this represents this directory!)
   - Click **Save**.

3. **Explore Online**:
   - After 1–2 minutes, GitHub will generate a public URL (e.g. `https://<username>.github.io/<repository-name>/`).
   - Your DMRG Results Browser is now online and instantly accessible worldwide!

---

## 📁 Repository Directory Structure Mapping

To add new precomputed results so they show up automatically:

1. Place your simulation results (such as plots) inside the `results/` folder mirroring your local structure:
   ```
   results/
   ├── metadata.json
   ├── square/
   │   ├── scan/
   │   │   └── Lx80Ly6/
   │   │       └── U9_B0.5_m-0.15/
   │   │           ├── NoPin_data_sweep13_Delta.png
   │   │           └── ...
   ```
2. Update the `results/metadata.json` with any new geometries, mass vectors, interaction parameters $U$, magnetic field strengths $B$, and chemical doping points $\mu$.
3. The dashboard will automatically detect changes, populate dropdown select boxes, and look up the file paths accordingly!

---

## 🔬 Physics Summary & Methodology

This application serves as an interactive supplement for condensed matter DMRG physics:
- **Kohn-Luttinger Mechanism**: Explores superconductivity emerging in Dirac cone band models.
- **Boundary Pinning Operator Symmetries**: Pinning boundaries ($\pi$ for d-wave, continuous phase windings for $p \pm ip$ topological pairings) propagate ground-state wavefunctions into the quasi-1D cylinder bulk to suppress edge decay artifacts.
- **Charge Density Waves**: Evaluates Friedel density oscillations propagating from open physical boundaries, allowing computation of Fermi wavevectors.
