const svgNamespace = "http://www.w3.org/2000/svg";
    const mlpConnections = document.querySelector("#mlp-connections");
    const mlpColumns = [
      [...document.querySelectorAll("#mlp-left-column .mlp-node")],
      [...document.querySelectorAll("#mlp-middle-column .mlp-node")],
      [...document.querySelectorAll("#mlp-right-column .mlp-node")],
    ];

    function connectMlpColumns(sourceNodes, targetNodes) {
      sourceNodes.forEach((source) => {
        targetNodes.forEach((target) => {
          const connection = document.createElementNS(svgNamespace, "line");
          connection.setAttribute("class", "mlp-connection");
          connection.setAttribute("x1", source.getAttribute("cx"));
          connection.setAttribute("y1", source.getAttribute("cy"));
          connection.setAttribute("x2", target.getAttribute("cx"));
          connection.setAttribute("y2", target.getAttribute("cy"));
          mlpConnections.appendChild(connection);
        });
      });
    }

    connectMlpColumns(mlpColumns[0], mlpColumns[1]);
    connectMlpColumns(mlpColumns[1], mlpColumns[2]);

    const diagram = document.querySelector(".diagram");
    const trigger = document.querySelector("#embedding-trigger");
    const pipelineTriggers = [...document.querySelectorAll(".pipeline-trigger")];
    const outputTrigger = document.querySelector("#output-trigger");
    const logitView = document.querySelector("#logit-view");
    const logitFrame = document.querySelector("#logit-frame");
    const back = document.querySelector("#embedding-back");
    const embeddingNext = document.querySelector("#embedding-next");
    const embeddingEmptyView = document.querySelector("#embedding-empty-view");
    const embeddingEmptyBack = document.querySelector("#embedding-empty-back");
    const embeddingCurveGuide = document.querySelector(
      "#embedding-curve-guide"
    );
    const embeddingCurveMarker = document.querySelector(
      "#embedding-curve-marker"
    );
    const embeddingCurveReadout = document.querySelector(
      "#embedding-curve-readout"
    );
    const embeddingXRange = document.querySelector("#embedding-x-range");
    const embeddingXNumber = document.querySelector("#embedding-x-number");
    const tokenTemplate = document.querySelector("#token-block");
    const explorerInput = document.querySelector("#explorer-input");
    const tokenBlocks = [...document.querySelectorAll(".token-block-instance")];
    const tokenEmbeddingVisual = document.querySelector(
      "#token-embedding-visual"
    );
    const tokenEmbeddingSubtitle = document.querySelector(
      "#token-embedding-subtitle"
    );
    const embeddingEquals = document.querySelector("#embedding-equals");
    const h0Visual = document.querySelector("#h0-visual");
    const h0Cells = document.querySelector("#h0-cells");
    const initialH0Visual = document.querySelector("#initial-h0-visual");
    const outputCells = [...document.querySelectorAll(".output-cell")];
    const outputResultCell = document.querySelector("#output-result-cell");
    const outputResultLabel = document.querySelector("#output-result-label");
    const selectedTokenRows = new Map([["147", "312"]]);
    const tokenValueByRow = new Map([
      ["69", 0],
      ["93", 1],
      ["117", 2],
      ["141", 3],
      ["165", 4],
      ["189", 5],
      ["213", 6],
      ["286", 112],
      ["312", 113],
    ]);
    let finalizeTimer = null;
    let embeddingTransitionTimer = null;
    let embeddingIsCompact = false;

    [116, 144, 172].forEach((rowY) => {
      [
        [764, 7],
        [792, 7],
        [820, 7],
        [848, 7],
        [876, 7],
        [902, 2.5],
        [916, 2.5],
        [930, 2.5],
        [962, 7],
        [1002, 7],
      ].forEach(([columnX, radius]) => {
        const cell = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "circle"
        );
        cell.setAttribute("class", "tiny-dot");
        cell.setAttribute("cx", columnX);
        cell.setAttribute("cy", rowY);
        cell.setAttribute("r", radius);
        h0Cells.appendChild(cell);
      });
    });

    tokenEmbeddingVisual.querySelectorAll("circle").forEach((cell) => {
      if (Number(cell.getAttribute("cy")) >= 199) {
        cell.classList.add("full-token-row");
      }
    });

    const embeddingLevelClasses = [
      "embedding-level-1",
      "embedding-level-2",
      "embedding-level-3",
      "embedding-level-4",
      "embedding-level-5",
    ];

    function setEmbeddingCellLevel(cell, level) {
      cell.classList.remove(...embeddingLevelClasses);
      if (level > 0) {
        cell.classList.add(`embedding-level-${level}`);
      }
    }

    function getEmbeddingLevel(seed, index, rowY) {
      return Math.abs(seed * 31 + index * 17 + rowY) % 6;
    }

    const tokens = firstEmbeddingValues.slice(0, 113);
    // Arithmetic is modulo 113. Wrap the window without including the '=' token.
    const means = tokens.map((_, x) =>
      [-2, -1, 0, 1, 2].reduce((sum, offset) => sum + tokens[(x + offset + 113) % 113], 0) / 5
    );
    const chart = document.querySelector("#embedding-curve");
    const real = document.querySelector("#real");
    const mean = document.querySelector("#mean");
    const realPath = document.querySelector("#real-path");
    const meanPath = document.querySelector("#mean-path");
    let embeddingExplorerY = 112;
    let embeddingExplorerX = 0;
    let tracked = "x";
    const selectedInput = () => tracked === "x" ? embeddingExplorerX : embeddingExplorerY;
    let showMean = false;
    const chartX = x => 54 + x * 620 / 112;
    const chartY = value => 142 - value * 420;
    const format = v => v.toFixed(4).replace("-", "−");

    const embeddingYNumber = document.querySelector("#embedding-y-number");
    const rowGroup = document.querySelector("#embedding-rows");
    const toggleColumn = document.querySelector("#toggle-column");
    const styleDialog = document.querySelector("#style-dialog");
    const styleOptions = document.querySelector("#style-options");
    const styles = ["Números", "Círculos", "Mixta", "Eje central", "Enfoque"];
    const columnStyles = {real: 0, mean: 1};
    const mode = () => showMean ? "mean" : "real";

    const peak = {
      real: Math.max(...firstEmbeddingValues.map(Math.abs)),
      mean: Math.max(...means.map(Math.abs)),
    };

    // The same renderer draws the live column and the five previews.
    function weightCell(i, x, style) {
      if (i === null) return '<text y="5" fill="var(--ink-soft)">⋮</text>';
      const value = (showMean ? means : firstEmbeddingValues)[i];
      // The special '=' token is outside the circular averaging window.
      if (value === undefined) {
        return '<g class="weight"><circle class="tiny-dot unavailable" r="8" role="img" aria-label="Igual, fuera de la media móvil"/></g>';
      }
      const dot = (cx, scale = 1) => {
        const level = Math.ceil(5 * Math.abs(value) / peak[mode()]);
        const sign = value < 0 ? '<line class="negative" x1="-20" x2="-13"/>' : "";
        return `<g transform="translate(${cx} 0) scale(${scale})">
          ${sign}<circle class="tiny-dot ${embeddingLevelClasses[level - 1] || ""}" r="8"/>
        </g>`;
      };
      const number = `<text y="5">${format(value)}</text>`;
      let content;
      switch (style) {
        case 1: content = dot(0); break;
        case 2: content = dot(-29, .65) + `<text x="10" y="4" font-size="14">${format(value)}</text>`; break;
        case 3: {
          const end = value * 130;
          content = `<line y1="-9" y2="9" stroke="var(--ink-dim)"/>
            <line x2="${end}" stroke="currentColor" stroke-width="2"/>
            <circle cx="${end}" r="3.5"/>`;
          break;
        }
        case 4: content = i === x ? number : dot(0); break;
        default: content = number;
      }
      return `<g class="weight ${i === x ? "current" : ""}">
        ${content}</g>`;
    }

    // Use the same template coordinates and dynamic rows as the menu.
    function visibleRows() {
      return [...tokenValueByRow].map(([row, i]) => ({i, y: Number(row)}));
    }

    function renderEmbeddingRows(x) {
      const style = columnStyles[mode()];
      document.querySelector("#column-heading").textContent = showMean ? "Media₅" : "E₁";
      toggleColumn.setAttribute("aria-label", styles[style] + ". Cambiar a " + (style === 0 ? "círculos" : "números"));
      rowGroup.innerHTML = visibleRows().map(({i, y}) => `
        <g transform="translate(242 ${y})" text-anchor="middle" class="number">
          ${i === x ? '<path class="wire" d="M-99 0H-55m-7 -5 7 5 -7 5"/>' : ""}
          ${weightCell(i, x, style)}
        </g>`).join("") + ellipsis();
    }

    function ellipsis(cx = 242) {
      const r = tokenValueByRow.size === 11 ? 1.4 : 2.8;
      return [238, 250, 262].filter(y => !tokenValueByRow.has(String(y)))
        .map(y => `<circle class="tiny-dot" cx="${cx}" cy="${y}" r="${r}"/>`).join("");
    }

    function chooseStyle(style) {
      columnStyles[mode()] = style;
      renderEmbeddingRows(selectedInput());
    }
    document.querySelector("#compare-styles").addEventListener("click", () => {
      const x = selectedInput();
      const rows = visibleRows();
      document.querySelector("#style-title").textContent = showMean ? "Media móvil · 5" : "Primera dimensión de E";
      styleOptions.innerHTML = styles.map((name, index) => `
        <button type="button" data-style="${index}" aria-pressed="${columnStyles[mode()] === index}">
          <svg aria-hidden="true" viewBox="-60 30 120 314" text-anchor="middle">
            <rect x="-48" y="48" width="96" height="285" rx="10" fill="var(--panel)" stroke="var(--ink-soft)"/>
            ${rows.map(({i, y}) => `<g transform="translate(0 ${y})">${weightCell(i, x, index)}</g>`).join("")}
            ${ellipsis(0)}
          </svg>${index + 1}. ${name}
        </button>`).join("");
      styleDialog.showModal();
    });
    styleOptions.addEventListener("click", event => {
      const button = event.target.closest("[data-style]");
      if (!button) return;
      chooseStyle(Number(button.dataset.style));
      styleDialog.close();
    });
    function activateCell(event) {
      const cell = event.target.closest("[data-axis], #toggle-column");
      if (!cell) return;
      if (event.type === "keydown") {
        if (!["Enter", " "].includes(event.key)) return;
        event.preventDefault();
      }
      if (cell === toggleColumn) {
        chooseStyle(columnStyles[mode()] === 0 ? 1 : 0);
        return;
      }
      const {axis, token} = cell.dataset;
      tracked = axis;
      setEmbeddingExplorerToken(token);
      if (event.type === "keydown") {
        explorerInput.querySelector(`[data-axis="${axis}"][data-token="${token}"]`).focus();
      }
    }
    const table = document.querySelector("#embedding-table");
    table.addEventListener("click", activateCell);
    table.addEventListener("keydown", activateCell);

    const axes = document.querySelector("#curve-axes");
    for (const tick of [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]) {
      const y = chartY(tick);
      axes.innerHTML += `<line x1="54" y1="${y}" x2="674" y2="${y}" class="${tick === 0 ? "zero" : ""}"/>
        <text x="43" y="${y+5}" text-anchor="end">${tick}</text>`;
    }
    for (const x of [0, 28, 56, 84, 112]) {
      axes.innerHTML += `<line x1="${chartX(x)}" x2="${chartX(x)}" y1="16" y2="268"/>
        <text x="${chartX(x)}" y="293" text-anchor="middle">${x}</text>`;
    }
    const curvePath = values => "M" + values.map((v, i) => chartX(i) + " " + chartY(v)).join("L");
    realPath.setAttribute("d", curvePath(tokens));
    meanPath.setAttribute("d", curvePath(means));

    function setEmbeddingExplorerToken(rawValue) {
      const token = Math.max(0, Math.min(112, Math.trunc(Number(rawValue)) || 0));
      if (tracked === "x") embeddingExplorerX = token;
      else embeddingExplorerY = token;
      const value = (showMean ? means : tokens)[token];
      embeddingXRange.value = token;
      embeddingXNumber.value = embeddingExplorerX;
      embeddingYNumber.value = embeddingExplorerY;
      document.querySelector("#axis-name").textContent = tracked;
      embeddingXRange.setAttribute("aria-label", "Token " + tracked);
      chart.setAttribute("aria-label", "Primera dimensión del embedding según " + tracked);
      document.querySelectorAll("[data-track]").forEach(b => b.setAttribute("aria-pressed", b.dataset.track === tracked));
      document.querySelector("#wave-review").search = `?x=${embeddingExplorerX}&y=${embeddingExplorerY}&axis=${tracked}`;
      embeddingCurveReadout.textContent = (showMean ? "Media" : "E₁") + "(" + token + ") = " + format(value);
      embeddingCurveGuide.setAttribute("x1", chartX(token));
      embeddingCurveGuide.setAttribute("x2", chartX(token));
      embeddingCurveMarker.setAttribute("cx", chartX(token));
      embeddingCurveMarker.setAttribute("cy", chartY(value));
      syncExplorerInputs();
      renderEmbeddingRows(token);
    }
    document.querySelectorAll("[data-track]").forEach(b => b.onclick = () => {
      tracked = b.dataset.track;
      setEmbeddingExplorerToken(selectedInput());
    });
    function selectCurve(useMean) {
        showMean = useMean;
        real.setAttribute("aria-pressed", !showMean);
        mean.setAttribute("aria-pressed", showMean);
        realPath.style.opacity = showMean ? 0.24 : 1;
        meanPath.setAttribute("visibility", showMean ? "visible" : "hidden");
    }
    for (const button of [real, mean]) {
      button.addEventListener("click", () => {
        selectCurve(button === mean);
        setEmbeddingExplorerToken(embeddingXRange.value);
      });
    }
    function pickToken(event) {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(chart.getScreenCTM().inverse());
      setEmbeddingExplorerToken(Math.round((point.x - 54) * 112 / 620));
    }
    chart.addEventListener("pointerdown", event => {
      chart.setPointerCapture(event.pointerId);
      pickToken(event);
    });
    chart.addEventListener("pointermove", event => {
      if (chart.hasPointerCapture(event.pointerId)) pickToken(event);
    });


    function setEmbeddingRowPattern(container, rowY, seed, active = true) {
      const cells = [...container.querySelectorAll(`circle[cy="${rowY}"]`)];
      cells.forEach((cell, index) => {
        const level = active ? getEmbeddingLevel(seed, index, rowY) : 0;
        setEmbeddingCellLevel(cell, level);
      });
    }

    function syncInitialH0Pattern(selectedValues, active) {
      const visibleDimensionIndexes = [0, 1, 2, 3, 4, 8, 9];
      const columnXs = [296, 315, 334];
      const largeRowYs = [112, 136, 160, 184, 208, 271, 295];

      columnXs.forEach((columnX, position) => {
        const seed = (selectedValues[position] ?? 0) + position + 1;
        largeRowYs.forEach((rowY, visibleIndex) => {
          const cell = initialH0Visual.querySelector(
            `circle[cx="${columnX}"][cy="${rowY}"]`
          );
          const patternIndex = visibleDimensionIndexes[visibleIndex];
          const level = active
            ? getEmbeddingLevel(
                seed,
                patternIndex,
                [116, 144, 172][position]
              )
            : 0;
          if (cell) setEmbeddingCellLevel(cell, level);
        });
      });
    }

    function setTokenEmbeddingCompact(shouldCompact) {
      if (shouldCompact === embeddingIsCompact) return;

      window.clearTimeout(embeddingTransitionTimer);
      embeddingIsCompact = shouldCompact;

      if (shouldCompact) {
        // First simplify the 114-row content, then shrink its container.
        diagram.classList.add("token-embedding-content-compact");
        embeddingTransitionTimer = window.setTimeout(() => {
          diagram.classList.add("token-embedding-panel-compact");
        }, 320);
      } else {
        // First restore the full container, then reveal all 114-row cues.
        diagram.classList.remove("token-embedding-panel-compact");
        embeddingTransitionTimer = window.setTimeout(() => {
          diagram.classList.remove("token-embedding-content-compact");
        }, 480);
      }
    }

    function syncEmbeddingVisuals() {
      const tokenVisual = document.querySelector("#token-embedding-visual");
      const positionVisual = document.querySelector("#position-embedding-visual");
      if (!tokenVisual || !positionVisual) return;

      const hasAssignedInput =
        selectedTokenRows.has("92") || selectedTokenRows.has("119.5");
      const hasCompleteInput =
        selectedTokenRows.has("92") && selectedTokenRows.has("119.5");
      setTokenEmbeddingCompact(hasAssignedInput);
      embeddingEquals.classList.toggle("enabled", hasCompleteInput);
      embeddingEquals.setAttribute(
        "aria-disabled",
        String(!hasCompleteInput)
      );
      if (!hasCompleteInput) {
        diagram.classList.remove("h0-result");
      }
      tokenEmbeddingSubtitle.textContent = hasAssignedInput
        ? "3 tokens seleccionados x 128 dimensiones"
        : "114 tokens x 128 dimensiones";

      const selectedValues = [
        tokenValueByRow.get(selectedTokenRows.get("92")),
        tokenValueByRow.get(selectedTokenRows.get("119.5")),
        113,
      ];
      const tokenRows = [116, 144, 172];
      const tokenLabels = [
        document.querySelector("#token-embedding-row-x"),
        document.querySelector("#token-embedding-row-y"),
        document.querySelector("#token-embedding-row-eq"),
      ];

      if (hasAssignedInput) {
        selectedValues.forEach((value, index) => {
          tokenLabels[index].textContent =
            value === undefined ? "-" : String(value);
          setEmbeddingRowPattern(
            tokenVisual,
            tokenRows[index],
            value ?? 0,
            value !== undefined
          );
        });
      } else {
        tokenLabels.forEach((label, index) => {
          label.textContent = String(index);
        });

        [
          [116, 0],
          [144, 1],
          [172, 2],
          [252, 112],
          [280, 113],
        ].forEach(([rowY, tokenValue]) => {
          setEmbeddingRowPattern(tokenVisual, rowY, tokenValue);
        });
      }

      [116, 144, 172].forEach((rowY, position) => {
        setEmbeddingRowPattern(positionVisual, rowY, position + 1);
      });

      if (hasCompleteInput) {
        selectedValues.forEach((value, position) => {
          setEmbeddingRowPattern(
            h0Visual,
            tokenRows[position],
            value + position + 1
          );
        });
      }
      syncInitialH0Pattern(selectedValues, hasCompleteInput);
      syncOutputResult(selectedValues, hasCompleteInput);
    }

    function syncOutputResult(selectedValues, hasCompleteInput) {
      outputCells.forEach((cell) => {
        cell.classList.remove("selected");
        setEmbeddingCellLevel(cell, 0);
      });

      if (!hasCompleteInput) {
        outputResultLabel.textContent = "7";
        outputResultCell.dataset.value = "7";
        return;
      }

      const result = (selectedValues[0] + selectedValues[1]) % 113;
      let resultCell = outputCells.find(
        (cell) => Number(cell.dataset.value) === result
      );

      if (!resultCell) {
        outputResultLabel.textContent = String(result);
        outputResultCell.dataset.value = String(result);
        resultCell = outputResultCell;
      } else {
        outputResultLabel.textContent = "7";
        outputResultCell.dataset.value = "7";
        if (result === 7) {
          resultCell = outputResultCell;
        }
      }

      const alternatives = outputCells
        .filter((cell) => cell !== resultCell)
        .sort((left, right) => {
          const leftValue = Number(left.dataset.value);
          const rightValue = Number(right.dataset.value);
          return (
            ((leftValue * 17 + result * 13) % 113) -
            ((rightValue * 17 + result * 13) % 113)
          );
        })
        .slice(0, 2);

      alternatives.forEach((cell, index) => {
        setEmbeddingCellLevel(cell, index === 0 ? 2 : 1);
      });
      setEmbeddingCellLevel(resultCell, 5);
    }

    function syncTokenSelections() {
      document
        .querySelectorAll(".token-block-instance .grid-dot")
        .forEach((cell) => {
          const column = cell.getAttribute("cx");
          const row = cell.getAttribute("cy");
          cell.classList.toggle(
            "selected",
            selectedTokenRows.get(column) === row
          );
        });
      syncEmbeddingVisuals();
    }

    function selectTokenCell(event) {
      event.stopPropagation();
      const cell = event.currentTarget;
      const column = cell.getAttribute("cx");

      // The third input is always the "=" token at row 113.
      if (column === "147") return;

      const row = cell.getAttribute("cy");
      if (row === "312") return;

      if (selectedTokenRows.get(column) === row) {
        selectedTokenRows.delete(column);
      } else {
        selectedTokenRows.set(column, row);
      }
      syncTokenSelections();
    }

    tokenBlocks.forEach((tokenBlock) => {
      [...tokenTemplate.children].forEach((child) => {
        tokenBlock.appendChild(child.cloneNode(true));
      });

      if (tokenBlock === explorerInput) return;
      tokenBlock.querySelectorAll(".grid-dot").forEach((cell) => {
        cell.addEventListener("click", selectTokenCell);
      });
    });

    syncTokenSelections();

    function enterEmbeddingFocus() {
      window.clearTimeout(finalizeTimer);
      diagram.classList.remove("embedding-final");
      syncEmbeddingVisuals();
      diagram.classList.add("embedding-focus");
      finalizeTimer = window.setTimeout(() => {
        diagram.classList.add("embedding-final");
      }, 560);
    }

    function exitEmbeddingFocus() {
      window.clearTimeout(finalizeTimer);
      window.clearTimeout(embeddingTransitionTimer);
      diagram.classList.remove("h0-result");
      diagram.classList.remove("embedding-final");
      diagram.classList.remove("embedding-focus");
    }

    function showH0Result() {
      const hasCompleteInput =
        selectedTokenRows.has("92") && selectedTokenRows.has("119.5");
      if (hasCompleteInput) {
        diagram.classList.toggle("h0-result");
      }
    }

    function flashPipelineBlock(selectedTrigger) {
      selectedTrigger.classList.add("clicked");
      window.setTimeout(() => {
        selectedTrigger.classList.remove("clicked");
      }, 180);
    }

    pipelineTriggers.forEach((blockTrigger) => {
      blockTrigger.addEventListener("click", () => {
        flashPipelineBlock(blockTrigger);
      });
      blockTrigger.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          blockTrigger.click();
        }
      });
    });

    function openLogitView() {
      const x = tokenValueByRow.get(selectedTokenRows.get("92")) ?? 112;
      const y = tokenValueByRow.get(selectedTokenRows.get("119.5")) ?? 3;
      logitFrame.src = logitFrame.dataset.src + `?pipeline=1&view=3d&target=112&x=${x}&y=${y}#salida`;
      document.body.classList.add("logit-open");
      logitView.setAttribute("aria-hidden", "false");
      logitFrame.focus();
    }

    function closeLogitView() {
      document.body.classList.remove("logit-open");
      logitView.setAttribute("aria-hidden", "true");
      window.setTimeout(() => outputTrigger.focus(), 520);
    }

    function openEmbeddingEmptyView(initial = {}) {
      const selectedX = tokenValueByRow.get(selectedTokenRows.get("92"));
      const selectedY = tokenValueByRow.get(selectedTokenRows.get("119.5"));
      selectCurve(false);
      embeddingExplorerY = initial.y ?? selectedY ?? 112;
      embeddingExplorerX = initial.x ?? selectedX ?? 0;
      tracked = initial.axis === "y" ? "y" : "x";
      setEmbeddingExplorerToken(selectedInput());
      document.body.classList.add("embedding-empty-open");
      embeddingEmptyView.setAttribute("aria-hidden", "false");
      window.setTimeout(() => embeddingEmptyBack.focus(), 520);
    }

    // Reuse the two outer ellipsis rows for inputs outside the menu's fixed rows.
    function syncExplorerInputs() {
      const values = [embeddingExplorerX, embeddingExplorerY];
      const extraRows = ["238", "262"];
      extraRows.forEach(row => tokenValueByRow.delete(row));
      const rowFor = new Map([...tokenValueByRow].map(([row, token]) => [token, row]));
      const hidden = [...new Set(values.filter(v => !rowFor.has(v)))].sort((a, b) => a - b);
      hidden.forEach((value, index) => {
        const row = extraRows[index];
        tokenValueByRow.set(row, value);
        rowFor.set(value, row);
      });
      selectedTokenRows.set("92", rowFor.get(values[0]));
      selectedTokenRows.set("119.5", rowFor.get(values[1]));
      for (const block of tokenBlocks) {
        block.querySelectorAll(".extra-label").forEach(label => label.remove());
        block.querySelectorAll('circle[cy="250"]').forEach(dot => {
          dot.setAttribute("r", hidden.length === 2 ? "1.4" : "2.8");
        });
        for (const row of extraRows) {
          const visible = tokenValueByRow.has(row);
          block.querySelectorAll(`circle[cy="${row}"]`).forEach(dot => {
            if (dot.getAttribute("cx") === "56") {
              dot.style.display = visible ? "none" : "";
              return;
            }
            dot.setAttribute("class", visible ? "grid-dot" : "tiny-dot");
            if (!visible && block === explorerInput) {
              for (const attr of ["data-axis","data-token","role","tabindex","aria-pressed","aria-label"]) {
                dot.removeAttribute(attr);
              }
            }
            dot.setAttribute("r", visible ? "8" : "2.8");
            dot.removeEventListener("click", selectTokenCell);
            if (visible && block !== explorerInput) dot.addEventListener("click", selectTokenCell);
          });
          if (visible) {
            const label = document.createElementNS(svgNamespace, "text");
            label.setAttribute("class", "number extra-label");
            label.setAttribute("x", "60");
            label.setAttribute("y", Number(row) + 5);
            label.setAttribute("text-anchor", "end");
            label.textContent = tokenValueByRow.get(row);
            block.appendChild(label);
          }
        }
      }
      for (const dot of explorerInput.querySelectorAll(".grid-dot")) {
        const column = dot.getAttribute("cx");
        const row = dot.getAttribute("cy");
        const selected = selectedTokenRows.get(column) === row;
        dot.classList.toggle("selected", selected);
        if (column === "147" || row === "312") continue;
        dot.dataset.axis = column === "92" ? "x" : "y";
        dot.dataset.token = tokenValueByRow.get(row);
        dot.setAttribute("role", "button");
        dot.setAttribute("tabindex", "0");
        dot.setAttribute("aria-pressed", selected);
        dot.setAttribute("aria-label", dot.dataset.axis + " = " + dot.dataset.token);
      }
    }

    function closeEmbeddingEmptyView() {
      syncTokenSelections();
      document.body.classList.remove("embedding-empty-open");
      embeddingEmptyView.setAttribute("aria-hidden", "true");
      window.setTimeout(() => embeddingNext.focus(), 520);
    }

    outputTrigger.addEventListener("click", openLogitView);
    window.addEventListener("message", event => {
      if (event.source === logitFrame.contentWindow && event.data === "close-output") closeLogitView();
    });
    embeddingNext.addEventListener("click", () => openEmbeddingEmptyView());
    embeddingNext.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEmbeddingEmptyView();
      }
    });
    embeddingEmptyBack.addEventListener("click", closeEmbeddingEmptyView);
    embeddingXRange.addEventListener("input", () => {
      setEmbeddingExplorerToken(embeddingXRange.value);
    });
    for (const [axis, field] of [["x", embeddingXNumber], ["y", embeddingYNumber]]) {
      field.oninput = () => {
        if (!field.value) return;
        tracked = axis;
        setEmbeddingExplorerToken(field.value);
      };
      field.onblur = () => { field.value = axis === "x" ? embeddingExplorerX : embeddingExplorerY; };
    }
    if (location.hash === "#embedding") {
      enterEmbeddingFocus();
      const query = new URLSearchParams(location.search);
      const param = key => {
        const value = Number(query.get(key));
        return query.has(key) && Number.isInteger(value) && value >= 0 && value < 113 ? value : undefined;
      };
      openEmbeddingEmptyView({x: param("x"), y: param("y"), axis: query.get("axis")});
    }

    trigger.addEventListener("click", enterEmbeddingFocus);

    back.addEventListener("click", exitEmbeddingFocus);

    embeddingEquals.addEventListener("click", showH0Result);
    embeddingEquals.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showH0Result();
      }
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !styleDialog.open) {
        if (document.body.classList.contains("embedding-empty-open")) {
          closeEmbeddingEmptyView();
        } else if (document.body.classList.contains("logit-open")) {
          closeLogitView();
        } else {
          exitEmbeddingFocus();
        }
      }
    });
