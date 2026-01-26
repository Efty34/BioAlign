let currentMatrix = "M";

function switchMatrix(matrixName) {
  currentMatrix = matrixName;

  // Update tabs
  document.querySelectorAll(".matrix-tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  event.target.classList.add("active");

  // Update matrix display
  document.querySelectorAll(".matrix-wrapper").forEach((wrapper) => {
    wrapper.classList.remove("active");
  });

  if (matrixName === "Combined")
    document.getElementById("matrixCombined").classList.add("active");
  else if (matrixName === "M")
    document.getElementById("matrixM").classList.add("active");
  else if (matrixName === "Ix")
    document.getElementById("matrixIx").classList.add("active");
  else if (matrixName === "Iy")
    document.getElementById("matrixIy").classList.add("active");
}

function calculateAlignment() {
  // 1. Inputs
  const seq1 = document.getElementById("seq1").value.toUpperCase().trim();
  const seq2 = document.getElementById("seq2").value.toUpperCase().trim();
  const matchScore = parseInt(document.getElementById("match").value) || 1;
  const mismatchScore =
    parseInt(document.getElementById("mismatch").value) || -1;
  const gapOpen = parseInt(document.getElementById("gapOpen").value) || -5;
  const gapExtend = parseInt(document.getElementById("gapExtend").value) || -1;

  if (!seq1 || !seq2) {
    alert("Please enter both sequences.");
    return;
  }

  const n = seq1.length;
  const m = seq2.length;

  // 2. Initialize three matrices
  // M[i][j] = best score ending with match/mismatch at (i,j)
  // Ix[i][j] = best score ending with gap in seq1 (horizontal gap)
  // Iy[i][j] = best score ending with gap in seq2 (vertical gap)
  let M = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(-Infinity));
  let Ix = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(-Infinity));
  let Iy = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(-Infinity));

  // Pointers for traceback
  let pointers = Array(m + 1)
    .fill(null)
    .map(() =>
      Array(n + 1)
        .fill(null)
        .map(() => []),
    );

  // Base cases
  M[0][0] = 0;
  Ix[0][0] = -Infinity;
  Iy[0][0] = -Infinity;

  // First row - gaps in y (horizontal gaps)
  for (let j = 1; j <= n; j++) {
    M[0][j] = -Infinity;
    Iy[0][j] = gapOpen + gapExtend * j;
    Ix[0][j] = -Infinity;
  }

  // First column - gaps in x (vertical gaps)
  for (let i = 1; i <= m; i++) {
    M[i][0] = -Infinity;
    Ix[i][0] = gapOpen + gapExtend * i;
    Iy[i][0] = -Infinity;
  }

  // 3. Fill matrices using Gotoh's recurrence relations
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const isMatch = seq1[j - 1] === seq2[i - 1];
      const matchMismatchScore = isMatch ? matchScore : mismatchScore;

      // M[i][j] = match/mismatch
      M[i][j] =
        Math.max(M[i - 1][j - 1], Ix[i - 1][j - 1], Iy[i - 1][j - 1]) +
        matchMismatchScore;

      // Ix[i][j] = gap in x (vertical gap - insertion in x)
      Ix[i][j] = Math.max(
        M[i - 1][j] + gapOpen + gapExtend, // open new gap (h + g)
        Ix[i - 1][j] + gapExtend, // extend gap (g)
      );

      // Iy[i][j] = gap in y (horizontal gap - insertion in y)
      Iy[i][j] = Math.max(
        M[i][j - 1] + gapOpen + gapExtend, // open new gap (h + g)
        Iy[i][j - 1] + gapExtend, // extend gap (g)
      );
    }
  }

  // Final score is the maximum of all three matrices at (m, n)
  const finalScore = Math.max(M[m][n], Ix[m][n], Iy[m][n]);

  // 4. Traceback
  const allAlignments = [];
  const visitedCells = new Set();

  function backtrack(i, j, a1, a2, state) {
    const key = `${i},${j},${state}`;
    visitedCells.add(`${i},${j}`);

    if (i === 0 && j === 0) {
      allAlignments.push({ a1, a2 });
      return;
    }

    if (allAlignments.length > 100) return; // Safety brake

    if (state === "M") {
      if (i > 0 && j > 0) {
        const isMatch = seq1[j - 1] === seq2[i - 1];
        const matchMismatchScore = isMatch ? matchScore : mismatchScore;
        const currentScore = M[i][j];

        // Check all possible predecessors
        if (
          Math.abs(currentScore - (M[i - 1][j - 1] + matchMismatchScore)) <
          0.0001
        ) {
          backtrack(i - 1, j - 1, seq1[j - 1] + a1, seq2[i - 1] + a2, "M");
        }
        if (
          Math.abs(currentScore - (Ix[i - 1][j - 1] + matchMismatchScore)) <
          0.0001
        ) {
          backtrack(i - 1, j - 1, seq1[j - 1] + a1, seq2[i - 1] + a2, "Ix");
        }
        if (
          Math.abs(currentScore - (Iy[i - 1][j - 1] + matchMismatchScore)) <
          0.0001
        ) {
          backtrack(i - 1, j - 1, seq1[j - 1] + a1, seq2[i - 1] + a2, "Iy");
        }
      }
    } else if (state === "Ix") {
      if (j > 0) {
        const currentScore = Ix[i][j];
        // From M (gap open)
        if (
          i >= 0 &&
          Math.abs(currentScore - (M[i][j - 1] + gapOpen + gapExtend)) < 0.0001
        ) {
          backtrack(i, j - 1, seq1[j - 1] + a1, "-" + a2, "M");
        }
        // From Ix (gap extend)
        if (Math.abs(currentScore - (Ix[i][j - 1] + gapExtend)) < 0.0001) {
          backtrack(i, j - 1, seq1[j - 1] + a1, "-" + a2, "Ix");
        }
      }
    } else if (state === "Iy") {
      if (i > 0) {
        const currentScore = Iy[i][j];
        // From M (gap open)
        if (
          j >= 0 &&
          Math.abs(currentScore - (M[i - 1][j] + gapOpen + gapExtend)) < 0.0001
        ) {
          backtrack(i - 1, j, "-" + a1, seq2[i - 1] + a2, "M");
        }
        // From Iy (gap extend)
        if (Math.abs(currentScore - (Iy[i - 1][j] + gapExtend)) < 0.0001) {
          backtrack(i - 1, j, "-" + a1, seq2[i - 1] + a2, "Iy");
        }
      }
    }
  }

  // Start traceback from the state with maximum score
  if (M[m][n] === finalScore) backtrack(m, n, "", "", "M");
  if (Ix[m][n] === finalScore) backtrack(m, n, "", "", "Ix");
  if (Iy[m][n] === finalScore) backtrack(m, n, "", "", "Iy");

  // 5. Rendering
  document.getElementById("results").style.display = "block";
  document.getElementById("finalScore").innerText = finalScore;

  const countText =
    allAlignments.length > 100
      ? "Showing first 100 optimal alignments (limit reached)"
      : `Found ${allAlignments.length} optimal alignment(s)`;
  document.getElementById("alignmentCount").innerText = countText;

  renderAlignments(allAlignments);
  renderCombinedMatrix(seq1, seq2, M, Ix, Iy, visitedCells, "matrixCombined");
  renderMatrix(seq1, seq2, M, visitedCells, "matrixM");
  renderMatrix(seq1, seq2, Ix, visitedCells, "matrixIx");
  renderMatrix(seq1, seq2, Iy, visitedCells, "matrixIy");
}

function renderAlignments(alignments) {
  const container = document.getElementById("alignmentsList");
  container.innerHTML = "";

  alignments.forEach((al, index) => {
    const item = document.createElement("div");
    item.className = "alignment-item";

    // Generate symbol line
    let sym = "";
    for (let k = 0; k < al.a1.length; k++) {
      if (al.a1[k] === al.a2[k]) sym += "|";
      else if (al.a1[k] === "-" || al.a2[k] === "-") sym += " ";
      else sym += ".";
    }

    item.innerHTML = `
                <div class="alignment-label">Option ${index + 1}</div>
                <div class="alignment-display">${al.a1}</div>
                <div class="alignment-display alignment-symbols">${sym}</div>
                <div class="alignment-display">${al.a2}</div>
            `;
    container.appendChild(item);
  });
}

function renderMatrix(seq1, seq2, scoreMatrix, visitedSet, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  const table = document.createElement("table");

  // Header
  const trHead = document.createElement("tr");
  trHead.appendChild(createCell("th", ""));
  trHead.appendChild(createCell("th", "-"));
  for (let char of seq1) trHead.appendChild(createCell("th", char));
  table.appendChild(trHead);

  // Body
  for (let i = 0; i < scoreMatrix.length; i++) {
    const tr = document.createElement("tr");
    const rowLabel = i === 0 ? "-" : seq2[i - 1];
    tr.appendChild(createCell("th", rowLabel));

    for (let j = 0; j < scoreMatrix[i].length; j++) {
      const value = scoreMatrix[i][j];
      const displayValue = value === -Infinity ? "-∞" : value;
      const td = createCell("td", displayValue);

      // Highlight logic
      if (visitedSet.has(`${i},${j}`)) {
        td.classList.add("path-cell");
        if (i === 0 && j === 0) td.classList.add("path-start");
        if (i === scoreMatrix.length - 1 && j === scoreMatrix[0].length - 1)
          td.classList.add("path-end");
      }
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  container.appendChild(table);
}

function renderCombinedMatrix(
  seq1,
  seq2,
  matrixM,
  matrixIx,
  matrixIy,
  visitedSet,
  containerId,
) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  const table = document.createElement("table");

  // Header
  const trHead = document.createElement("tr");
  trHead.appendChild(createCell("th", ""));
  trHead.appendChild(createCell("th", "-"));
  for (let char of seq1) trHead.appendChild(createCell("th", char));
  table.appendChild(trHead);

  // Body
  for (let i = 0; i < matrixM.length; i++) {
    const tr = document.createElement("tr");
    const rowLabel = i === 0 ? "-" : seq2[i - 1];
    tr.appendChild(createCell("th", rowLabel));

    for (let j = 0; j < matrixM[i].length; j++) {
      const mVal = matrixM[i][j];
      const ixVal = matrixIx[i][j];
      const iyVal = matrixIy[i][j];

      const mDisplay = mVal === -Infinity ? "-∞" : mVal;
      const ixDisplay = ixVal === -Infinity ? "-∞" : ixVal;
      const iyDisplay = iyVal === -Infinity ? "-∞" : iyVal;

      const td = document.createElement("td");
      td.className = "combined-cell";
      td.innerHTML = `
                        <span class="matrix-value m-value">M:${mDisplay}</span>
                        <span class="matrix-value ix-value">Ix:${ixDisplay}</span>
                        <span class="matrix-value iy-value">Iy:${iyDisplay}</span>
                    `;

      // Highlight logic
      if (visitedSet.has(`${i},${j}`)) {
        td.classList.add("path-cell");
        if (i === 0 && j === 0) td.classList.add("path-start");
        if (i === matrixM.length - 1 && j === matrixM[0].length - 1)
          td.classList.add("path-end");
      }
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  container.appendChild(table);
}

function createCell(type, text) {
  const el = document.createElement(type);
  el.innerText = text;
  return el;
}
