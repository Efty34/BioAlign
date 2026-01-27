// BLOSUM Matrix Calculator

function calculateBLOSUM() {
  const sequencesText = document.getElementById("sequences").value.trim();

  if (!sequencesText) {
    alert("Please enter sequences");
    return;
  }

  const sequences = sequencesText
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (sequences.length < 2) {
    alert("Please enter at least 2 sequences");
    return;
  }

  // Validate all sequences have the same length
  const seqLength = sequences[0].length;
  if (!sequences.every((s) => s.length === seqLength)) {
    alert("All sequences must have the same length");
    return;
  }

  // Get all unique amino acids
  const aminoAcids = getUniqueAminoAcids(sequences);

  // Step 1: Calculate counts (cij)
  const cij = calculateCounts(sequences, aminoAcids);

  // Step 2: Calculate observed probabilities (qij)
  const qij = calculateObservedProbabilities(cij, aminoAcids);

  // Step 3: Calculate expected probabilities (eij)
  const eij = calculateExpectedProbabilities(qij, aminoAcids);

  // Step 4: Calculate scores (sij)
  const sij = calculateScores(qij, eij, aminoAcids);

  // Display results
  displayResults(sequences, aminoAcids, cij, qij, eij, sij);
}

function getUniqueAminoAcids(sequences) {
  const aaSet = new Set();
  sequences.forEach((seq) => {
    for (let char of seq) {
      aaSet.add(char.toUpperCase());
    }
  });
  return Array.from(aaSet).sort();
}

function calculateCounts(sequences, aminoAcids) {
  const counts = {};

  // Initialize counts matrix
  aminoAcids.forEach((aa1) => {
    counts[aa1] = {};
    aminoAcids.forEach((aa2) => {
      counts[aa1][aa2] = 0;
    });
  });

  // Count pairs in each column
  const seqLength = sequences[0].length;

  for (let col = 0; col < seqLength; col++) {
    // Get all amino acids at this position from all sequences
    const columnAAs = sequences.map((seq) => seq[col].toUpperCase());

    // Count all pairwise combinations (i < j only, no self-pairs)
    for (let i = 0; i < columnAAs.length; i++) {
      for (let j = i + 1; j < columnAAs.length; j++) {
        const aa1 = columnAAs[i];
        const aa2 = columnAAs[j];

        // Count the pair
        if (aa1 === aa2) {
          // For identical amino acids, count once
          counts[aa1][aa2]++;
        } else {
          // For different amino acids, count symmetrically
          counts[aa1][aa2]++;
          counts[aa2][aa1]++;
        }
      }
    }
  }

  return counts;
}

function calculateObservedProbabilities(cij, aminoAcids) {
  const qij = {};

  // Calculate total counts
  let totalCounts = 0;
  aminoAcids.forEach((aa1) => {
    aminoAcids.forEach((aa2) => {
      if (aa1 <= aa2) {
        // Count each pair once
        totalCounts += cij[aa1][aa2];
      }
    });
  });

  // Calculate probabilities
  aminoAcids.forEach((aa1) => {
    qij[aa1] = {};
    aminoAcids.forEach((aa2) => {
      qij[aa1][aa2] = cij[aa1][aa2] / totalCounts;
    });
  });

  return qij;
}

function calculateExpectedProbabilities(qij, aminoAcids) {
  const eij = {};
  const pi = {}; // Marginal probabilities

  // Calculate marginal probabilities
  aminoAcids.forEach((aa) => {
    pi[aa] = 0;
    aminoAcids.forEach((aa2) => {
      if (aa === aa2) {
        pi[aa] += qij[aa][aa2];
      } else {
        pi[aa] += qij[aa][aa2] / 2;
      }
    });
  });

  // Calculate expected probabilities
  aminoAcids.forEach((aa1) => {
    eij[aa1] = {};
    aminoAcids.forEach((aa2) => {
      if (aa1 === aa2) {
        eij[aa1][aa2] = pi[aa1] * pi[aa2];
      } else {
        eij[aa1][aa2] = 2 * pi[aa1] * pi[aa2];
      }
    });
  });

  return eij;
}

function calculateScores(qij, eij, aminoAcids) {
  const sij = {};

  aminoAcids.forEach((aa1) => {
    sij[aa1] = {};
    aminoAcids.forEach((aa2) => {
      if (qij[aa1][aa2] > 0 && eij[aa1][aa2] > 0) {
        const ratio = qij[aa1][aa2] / eij[aa1][aa2];
        sij[aa1][aa2] = Math.round(2 * Math.log2(ratio));
      } else {
        sij[aa1][aa2] = -Infinity;
      }
    });
  });

  return sij;
}

function displayResults(sequences, aminoAcids, cij, qij, eij, sij) {
  const resultsDiv = document.getElementById("results");

  let html = `
        <div class="matrix-section">
            <h2><span class="step-number">0</span>Input Sequences</h2>
            <div class="sequence-display">
    `;

  sequences.forEach((seq, idx) => {
    html += `${idx + 1}. ${seq}<br>`;
  });

  html += `</div></div>`;

  // Display cij (counts)
  html += `
        <div class="matrix-section">
            <h2><span class="step-number">1</span>Count Matrix (c<sub>ij</sub>)</h2>
            <div class="matrix-description">
                Count of amino acid pairs observed in aligned columns. Each column contributes to pair counts.
            </div>
            <div class="formula">
                c<sub>ij</sub> = number of times amino acids i and j appear together in alignment columns
            </div>
            ${createMatrixTable(cij, aminoAcids, "count")}
        </div>
    `;

  // Display qij (observed probabilities)
  html += `
        <div class="matrix-section">
            <h2><span class="step-number">2</span>Observed Probability Matrix (q<sub>ij</sub>)</h2>
            <div class="matrix-description">
                Probability of observing amino acid pair (i,j) in the alignment.
            </div>
            <div class="formula">
                q<sub>ij</sub> = c<sub>ij</sub> / Σc<sub>ij</sub>
            </div>
            ${createMatrixTable(qij, aminoAcids, "probability")}
        </div>
    `;

  // Display eij (expected probabilities)
  html += `
        <div class="matrix-section">
            <h2><span class="step-number">3</span>Expected Probability Matrix (e<sub>ij</sub>)</h2>
            <div class="matrix-description">
                Expected probability of amino acid pair (i,j) if residues were randomly paired based on their frequencies.
            </div>
            <div class="formula">
                e<sub>ij</sub> = 2 × p<sub>i</sub> × p<sub>j</sub> (for i ≠ j), or p<sub>i</sub> × p<sub>j</sub> (for i = j)
                <br>where p<sub>i</sub> is the marginal probability of amino acid i
            </div>
            ${createMatrixTable(eij, aminoAcids, "probability")}
        </div>
    `;

  // Display sij (scores)
  html += `
        <div class="matrix-section">
            <h2><span class="step-number">4</span>Score Matrix (s<sub>ij</sub>) - Final BLOSUM Matrix</h2>
            <div class="matrix-description">
                Log-odds score representing how much more (or less) likely the pair (i,j) is to occur
                compared to random chance. Positive scores indicate pairs observed more frequently than expected;
                negative scores indicate pairs observed less frequently.
            </div>
            <div class="formula">
                s<sub>ij</sub> = 2 × log<sub>2</sub>(q<sub>ij</sub> / e<sub>ij</sub>)
            </div>
            ${createMatrixTable(sij, aminoAcids, "score")}
            <div class="info-box">
                <p><strong>Interpretation:</strong></p>
                <p>• Positive scores (green): Amino acid substitution occurs more often than expected by chance</p>
                <p>• Negative scores (red): Amino acid substitution occurs less often than expected</p>
                <p>• Diagonal values: Self-substitution scores (typically positive)</p>
            </div>
        </div>
    `;

  resultsDiv.innerHTML = html;
}

function createMatrixTable(matrix, aminoAcids, type) {
  let html = `
        <div class="matrix-container">
            <table class="matrix-table">
                <thead>
                    <tr>
                        <th></th>
    `;

  aminoAcids.forEach((aa) => {
    html += `<th>${aa}</th>`;
  });

  html += `
                    </tr>
                </thead>
                <tbody>
    `;

  aminoAcids.forEach((aa1) => {
    html += `<tr><th>${aa1}</th>`;
    aminoAcids.forEach((aa2) => {
      const value = matrix[aa1]?.[aa2];
      let displayValue;
      let className = "";

      if (type === "count") {
        displayValue = value ?? 0;
        if (aa1 === aa2) className = "diagonal";
      } else if (type === "probability") {
        displayValue = value !== undefined ? value.toFixed(4) : "0.0000";
        if (aa1 === aa2) className = "diagonal";
      } else if (type === "score") {
        displayValue = value !== undefined && isFinite(value) ? value : "-∞";
        if (aa1 === aa2) {
          className = "diagonal";
        } else if (value > 0) {
          className = "positive";
        } else if (value < 0) {
          className = "negative";
        }
      }

      html += `<td class="${className}">${displayValue}</td>`;
    });
    html += `</tr>`;
  });

  html += `
                </tbody>
            </table>
        </div>
    `;

  return html;
}
