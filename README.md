# BioAlign Viz - Bioinformatics Algorithm Visualizations

A web application for visualizing various bioinformatics algorithms interactively for the course CSE 4241.

Live Demos: https://efty34.github.io/BioAlign/

## 🧬 Project Structure

```
BioInformatics/
├── index.html                          # Main landing page with algorithm selection
├── assets/
│   ├── css/
│   │   └── common.css                  # Shared styles across all pages
│   └── js/
│       └── (future shared utilities)
├── algorithms/
│   ├── needleman-wunsch/
│   │   └── index.html                  # Needleman-Wunsch visualization ✓
│   ├── smith-waterman/
│   │   └── index.html                  # Smith-Waterman visualization ✓
│   └── blast/
│       └── index.html                  # BLAST (Coming Soon)
└── README.md                           # This file
```

## 🚀 Available Algorithms

### ✅ Needleman-Wunsch (Ready)

- **Type:** Global Sequence Alignment
- **Method:** Dynamic Programming
- **Features:**
  - Finds all optimal alignments
  - Customizable scoring (match, mismatch, gap)
  - Interactive DP matrix visualization
  - Path highlighting for all solutions

### ✅ Smith-Waterman (Ready)

- **Type:** Local Sequence Alignment
- **Method:** Dynamic Programming
- **Features:**
  - Finds optimal local alignments (conserved regions)
  - Customizable scoring parameters
  - Interactive DP matrix with maximum score highlighting
  - Multiple local alignment detection
  - Position coordinates for aligned subsequences

### ⏳ Coming Soon

- **BLAST:** Heuristic database search
- **Multiple Sequence Alignment:** MSA algorithms
- **Suffix Trees:** Pattern matching structures
- **Sequence Assembly:** De novo assembly methods

## 📖 How to Use

1. Open `index.html` in your web browser
2. Click on any available algorithm card
3. Adjust parameters and input sequences
4. Visualize the algorithm in action!

## 🛠️ Adding New Algorithms

To add a new algorithm:

1. Create a new folder in `algorithms/` (e.g., `algorithms/my-algorithm/`)
2. Add an `index.html` file with your visualization
3. Link the shared CSS: `<link rel="stylesheet" href="../../assets/css/common.css">`
4. Add a "Back to Home" button: `<a href="../../index.html" class="back-button">← Back to Home</a>`
5. Update the main `index.html` to include your algorithm card

## 🎨 Styling

All pages use a consistent design system defined in `assets/css/common.css`:

- CSS Variables for theming
- Common button and input styles
- Responsive design utilities
- Consistent color palette

## 📝 License

Educational use only.

---

**BioAlign Viz** - Making bioinformatics algorithms visual and interactive!
