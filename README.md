# BioAlign Viz - Bioinformatics Algorithm Visualizations

A web application for visualizing various bioinformatics algorithms interactively for the course CSE 4241.

Live Demos: https://efty34.github.io/BioAlign/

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

### ✅ Gotoh's Algorithm (Ready)

- **Type:** Global Sequence Alignment with Affine Gap Penalty
- **Method:** Dynamic Programming (Three Matrices)
- **Features:**
  - Biologically accurate gap modeling (gap open + gap extend)
  - Three matrix visualization (M, Ix, Iy)
  - Customizable affine gap parameters
  - Optimal alignment traceback
  - Better modeling of insertion/deletion events

### ⏳ Coming Soon

- **BLAST:** Heuristic database search
- **Multiple Sequence Alignment:** MSA algorithms
- **Suffix Trees:** Pattern matching structures
- **Sequence Assembly:** De novo assembly methods
