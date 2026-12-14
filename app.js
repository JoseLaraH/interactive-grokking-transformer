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
    const attentionTrigger = document.querySelector("#attention-trigger");
    const mlpTrigger = document.querySelector("#mlp-trigger");
    const mlpDetail = document.querySelector("#mlp-detail");
    const mlpBack = document.querySelector("#mlp-back");
    const mlpTokenButtons = [
      ...document.querySelectorAll(".mlp-token-button"),
    ];
    const mlpTokenReadout = document.querySelector("#mlp-token-readout");
    const mlpInputDots = document.querySelector("#mlp-input-dots");
    const mlpHiddenDots = document.querySelector("#mlp-hidden-dots");
    const mlpOutputDots = document.querySelector("#mlp-output-dots");
    const mlpGeluPoints = document.querySelector("#mlp-gelu-points");
    const attentionDetail = document.querySelector("#attention-detail");
    const attentionBack = document.querySelector("#attention-back");
    const headButtons = [...document.querySelectorAll(".head-button")];
    const attentionHeatmap = document.querySelector("#attention-heatmap");
    const attentionInputMatrix = document.querySelector(
      "#attention-input-matrix"
    );
    const attentionOutputMatrix = document.querySelector(
      "#attention-output-matrix"
    );
    const outputTrigger = document.querySelector("#output-trigger");
    const logitView = document.querySelector("#logit-view");
    const logitFrame = document.querySelector("#logit-frame");
    const back = document.querySelector("#embedding-back");
    const embeddingNext = document.querySelector("#embedding-next");
    const embeddingEmptyView = document.querySelector("#embedding-empty-view");
    const embeddingEmptyBack = document.querySelector("#embedding-empty-back");
    const embeddingExplorerTokenBlock = document.querySelector(
      "#embedding-explorer-token-block"
    );
    const embeddingDimensionColumn = document.querySelector(
      "#embedding-dimension-column"
    );
    const embeddingCurvePath = document.querySelector("#embedding-curve-path");
    const embeddingCurvePoints = document.querySelector(
      "#embedding-curve-points"
    );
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
    const embeddingCurveSvg = document.querySelector("#embedding-curve");
    const tokenTemplate = document.querySelector("#token-block");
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
    const languageSwitcherLabel = document.querySelector("#language-switcher-label");
    const languageButtons = [
      ...document.querySelectorAll("[data-lang-choice]"),
    ];
    const languageStorageKey = "grokking-language";
    const languageTranslations = [
      ["Idioma", "Language"],
      ["VOLVER", "BACK"],
      ["SIGUIENTE", "NEXT"],
      ["Evolución del embedding de fila 1", "Embedding evolution of row 1"],
      [
        "Recorre los valores de x para observar cómo cambia el vector de embedding asociado.",
        "Browse x values to see how the associated embedding vector changes.",
      ],
      ["Matriz original de tokens de 114 por 3", "Original token matrix of 114 by 3"],
      ["fila 1", "row 1"],
      ["FILA 1 · VECTOR 128×1", "ROW 1 · VECTOR 128×1"],
      ["Lectura a través de los tokens", "Reading across tokens"],
      [
        "Evolución del embedding de la fila 1 para x entre 0 y 112",
        "Embedding evolution of row 1 for x from 0 to 112",
      ],
      ["VALOR DE x", "x VALUE"],
      ["Visualizacion de un pipeline transformer", "Visualization of a transformer pipeline"],
      ["Pipeline de embedding, probes, attention, MLP y unembedding", "Embedding, probes, attention, MLP, and unembedding pipeline"],
      [
        "Diagrama oscuro inspirado en una arquitectura transformer, desde una entrada x y hasta una salida 114 por 1.",
        "Dark diagram inspired by a transformer architecture, from an x and y input to a 114 by 1 output.",
      ],
      ["Ver embeddings de token y posicion", "View token and position embeddings"],
      ["Seleccionar bloque de atencion", "Select attention block"],
      ["Seleccionar perceptron multicapa", "Select multilayer perceptron"],
      ["Seleccionar vector de salida", "Select output vector"],
      ["TOKEN EMBEDDING · FILA 1", "TOKEN EMBEDDING · ROW 1"],
      ["TOKEN EMBEDDING", "TOKEN EMBEDDING"],
      ["POSITION EMBEDDING", "POSITION EMBEDDING"],
      ["ATTENTION", "ATTENTION"],
      ["UNEMBED", "UNEMBED"],
      ["Evolución del embedding de fila 1", "Embedding evolution of row 1"],
      ["ONE-LAYER TRANSFORMER · 4 HEADS", "ONE-LAYER TRANSFORMER · 4 HEADS"],
      ["Multi-Head Self-Attention", "Multi-Head Self-Attention"],
      [
        "Cómo cada token reúne información de los otros tokens antes del MLP.",
        "How each token gathers information from the other tokens before the MLP.",
      ],
      ["Seleccionar cabeza de atención", "Select attention head"],
      ["Residual stream", "Residual stream"],
      [
        "La suma de token y posición entra como tres vectores de 128 dimensiones.",
        "The sum of token and position enters as three 128-dimensional vectors.",
      ],
      ["Learned projections", "Learned projections"],
      [
        "Cada cabeza proyecta h₀ a consultas, claves y valores de 32 dimensiones.",
        "Each head projects h₀ into 32-dimensional queries, keys, and values.",
      ],
      ["Attention scores", "Attention scores"],
      [
        "Cada fila suma 1. Un tono más claro representa mayor atención.",
        "Each row sums to 1. A lighter tone means more attention.",
      ],
      ["Weighted values", "Weighted values"],
      [
        "Los pesos mezclan V. Las cuatro cabezas se concatenan para recuperar 128 dimensiones.",
        "The weights mix V. The four heads are concatenated to recover 128 dimensions.",
      ],
      ["Q pregunta", "Q query"],
      ["K permite comparar", "K enables comparison"],
      ["V transporta información", "V carries information"],
      ["A decide cuánto mezclar", "A decides how much to mix"],
      ["ONE-LAYER TRANSFORMER · POSITION-WISE NETWORK", "ONE-LAYER TRANSFORMER · POSITION-WISE NETWORK"],
      ["Multi-Layer Perceptron", "Multi-Layer Perceptron"],
      [
        "Cada token se transforma por separado: se expande, activa y vuelve al residual stream.",
        "Each token is transformed independently: it expands, activates, and returns to the residual stream.",
      ],
      ["INSPECCIONAR TOKEN", "INSPECT TOKEN"],
      ["ENTRADA", "INPUT"],
      ["EXPANSION", "EXPANSION"],
      ["NO LINEALIDAD", "NONLINEARITY"],
      ["PROYECCION", "PROJECTION"],
      [
        "El vector contextual del token entra con 128 dimensiones.",
        "The token's contextual vector enters with 128 dimensions.",
      ],
      [
        "Una proyeccion aprendida combina las lecturas y crea un espacio cuatro veces mayor.",
        "A learned projection combines the readings and creates a space four times larger.",
      ],
      [
        "Las señales positivas se conservan y las negativas se suavizan.",
        "Positive signals are preserved and negative ones are smoothed.",
      ],
      [
        "La informacion vuelve al ancho original y se suma mediante la conexion residual.",
        "The information returns to the original width and is added through the residual connection.",
      ],
      ["128 dimensiones de entrada", "128 input dimensions"],
      ["512 neuronas ocultas", "512 hidden neurons"],
      ["GELU selecciona las señales", "GELU selects the signals"],
      ["Residual conserva el contexto", "Residual preserves the context"],
      ["Vector de salida y repaso interactivo", "Output vector and interactive review"],
      ["Sumar embeddings", "Add embeddings"],
      ["Abrir nueva vista", "Open new view"],
      ["EMBED", "EMBED"],
      ["x", "x"],
      ["y", "y"],
      ["=", "="],
      ["Q pregunta", "Q query"],
      ["K permite comparar", "K enables comparison"],
      ["V transporta información", "V carries information"],
      ["A decide cuánto mezclar", "A decides how much to mix"],
    ];
    const currentLanguage =
      window.localStorage.getItem(languageStorageKey) === "en" ? "en" : "es";
    let activeLanguage = currentLanguage;
    let finalizeTimer = null;
    let embeddingTransitionTimer = null;
    let embeddingIsCompact = false;
    const attentionHeads = [
      {
        weights: [0.68, 0.22, 0.1, 0.18, 0.7, 0.12, 0.12, 0.24, 0.64],
        output: [5, 2, 4, 1, 3, 2, 3, 5, 1, 4, 2, 5, 2, 1, 5, 3, 4, 2],
      },
      {
        weights: [0.2, 0.62, 0.18, 0.55, 0.27, 0.18, 0.16, 0.58, 0.26],
        output: [2, 5, 2, 4, 1, 3, 4, 2, 5, 1, 3, 4, 1, 4, 3, 5, 2, 1],
      },
      {
        weights: [0.16, 0.19, 0.65, 0.2, 0.22, 0.58, 0.46, 0.18, 0.36],
        output: [4, 1, 5, 2, 4, 3, 1, 4, 2, 5, 3, 2, 5, 3, 1, 2, 4, 5],
      },
      {
        weights: [0.42, 0.38, 0.2, 0.31, 0.46, 0.23, 0.26, 0.33, 0.41],
        output: [3, 4, 2, 5, 2, 1, 5, 3, 4, 2, 4, 1, 3, 5, 2, 4, 1, 3],
      },
    ];

    function normalizeLanguageText(value) {
      return value.replace(/\s+/g, " ").trim();
    }

    function translateDocumentText(lang) {
      const targetMap = new Map();
      languageTranslations.forEach(([es, en]) => {
        targetMap.set(normalizeLanguageText(lang === "es" ? en : es), lang === "es" ? es : en);
      });

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!parent || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName)) {
          continue;
        }
        const currentText = normalizeLanguageText(node.nodeValue || "");
        if (targetMap.has(currentText)) {
          node.nodeValue = targetMap.get(currentText);
        }
      }
    }

    function setLanguageAttribute(selector, attr, value) {
      document.querySelectorAll(selector).forEach((element) => {
        if (attr === "textContent") {
          element.textContent = value;
        } else {
          element.setAttribute(attr, value);
        }
      });
    }

    function updateLanguageChrome(lang) {
      document.documentElement.lang = lang;
      document.title =
        lang === "es" ? "Visualizador del pipeline transformer" : "Transformer Pipeline Visual";
      if (languageSwitcherLabel) {
        languageSwitcherLabel.textContent = lang === "es" ? "Idioma" : "Language";
      }
      languageButtons.forEach((button) => {
        button.classList.toggle("active", button.dataset.langChoice === lang);
      });

      translateDocumentText(lang);

      setLanguageAttribute(
        ".stage",
        "aria-label",
        lang === "es"
          ? "Visualizacion de un pipeline transformer"
          : "Visualization of a transformer pipeline"
      );
      setLanguageAttribute(
        ".language-switcher",
        "aria-label",
        lang === "es" ? "Selector de idioma" : "Language selector"
      );
      setLanguageAttribute(
        "#diagram-title",
        "textContent",
        lang === "es"
          ? "Pipeline de embedding, probes, attention, MLP y unembedding"
          : "Embedding, probes, attention, MLP, and unembedding pipeline"
      );
      setLanguageAttribute(
        "#diagram-desc",
        "textContent",
        lang === "es"
          ? "Diagrama oscuro inspirado en una arquitectura transformer, desde una entrada x y hasta una salida 114 por 1."
          : "Dark diagram inspired by a transformer architecture, from an x and y input to a 114 by 1 output."
      );
      setLanguageAttribute(
        "#embedding-trigger title",
        "textContent",
        lang === "es"
          ? "Ver embeddings de token y posicion"
          : "View token and position embeddings"
      );
      setLanguageAttribute(
        "#attention-trigger title",
        "textContent",
        lang === "es"
          ? "Seleccionar bloque de atencion"
          : "Select attention block"
      );
      setLanguageAttribute(
        "#mlp-trigger title",
        "textContent",
        lang === "es"
          ? "Seleccionar perceptron multicapa"
          : "Select multilayer perceptron"
      );
      setLanguageAttribute(
        "#output-trigger title",
        "textContent",
        lang === "es"
          ? "Seleccionar vector de salida"
          : "Select output vector"
      );
      setLanguageAttribute(
        "#logit-frame",
        "title",
        lang === "es" ? "Vector de salida y repaso interactivo" : "Output vector and interactive review"
      );
      setLanguageAttribute(
        "#embedding-empty-view .embedding-token-svg",
        "aria-label",
        lang === "es"
          ? "Matriz original de tokens de 114 por 3"
          : "Original token matrix of 114 by 3"
      );
      setLanguageAttribute(
        "#embedding-curve",
        "aria-label",
        lang === "es"
          ? "Evolución del embedding de la fila 1 para x entre 0 y 112"
          : "Embedding evolution of row 1 for x from 0 to 112"
      );
      setLanguageAttribute(
        "#attention-detail .head-selector",
        "aria-label",
        lang === "es" ? "Seleccionar cabeza de atención" : "Select attention head"
      );
      setLanguageAttribute(
        "#mlp-detail .mlp-token-selector",
        "aria-label",
        lang === "es" ? "Seleccionar token para inspeccionar" : "Select token to inspect"
      );

      tokenEmbeddingSubtitle.textContent = activeLanguage === "es"
        ? (selectedTokenRows.has("92") || selectedTokenRows.has("119.5")
            ? "3 tokens seleccionados x 128 dimensiones"
            : "114 tokens x 128 dimensiones")
        : (selectedTokenRows.has("92") || selectedTokenRows.has("119.5")
            ? "3 selected tokens x 128 dimensions"
            : "114 tokens x 128 dimensions");
    }

    function renderAttentionHead(headIndex) {
      const head = attentionHeads[headIndex];
      attentionHeatmap.replaceChildren();
      head.weights.forEach((weight) => {
        const cell = document.createElement("i");
        const alpha = 0.08 + weight * 0.9;
        cell.style.background = `rgba(240, 183, 24, ${alpha})`;
        cell.style.boxShadow =
          weight > 0.55 ? "inset 0 0 16px rgba(255, 230, 153, 0.35)" : "none";
        cell.title = weight.toFixed(2);
        attentionHeatmap.appendChild(cell);
      });

      attentionOutputMatrix.replaceChildren();
      head.output.forEach((level) => {
        const cell = document.createElement("i");
        cell.className = `tone-${level}`;
        attentionOutputMatrix.appendChild(cell);
      });

      headButtons.forEach((button, index) => {
        button.classList.toggle("active", index === headIndex);
      });
    }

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

    function getTokenEmbeddingRowLevel(tokenValue, dimensionIndex) {
      return getEmbeddingLevel(tokenValue, dimensionIndex, 116);
    }

    function getFirstEmbeddingValue(tokenValue) {
      const primary = Math.sin((tokenValue / 113) * Math.PI * 8 + 0.42);
      const detail = Math.sin((tokenValue / 113) * Math.PI * 18 + 1.1);
      return primary * 0.84 + detail * 0.1;
    }

    const firstEmbeddingValues = Array.from(
      { length: 113 },
      (_, tokenValue) => getFirstEmbeddingValue(tokenValue)
    );
    const visibleEmbeddingDimensionIndexes = new Map([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
      [126, 8],
      [127, 9],
    ]);
    let embeddingExplorerY = 112;

    function syncEmbeddingExplorerTokenBlock(xValue, yValue) {
      const overflowRowY = 213;
      const overflowLabel = xValue > 6 && xValue < 112 ? xValue : 6;
      const visibleRows = new Map([
        [0, 69],
        [1, 93],
        [2, 117],
        [3, 141],
        [4, 165],
        [5, 189],
        [6, 213],
        [112, 286],
        [113, 312],
      ]);
      const getExplorerRow = (columnX, tokenValue) => {
        if (columnX === 92 && tokenValue > 6 && tokenValue < 112) {
          return overflowRowY;
        }
        return visibleRows.get(tokenValue);
      };

      embeddingExplorerTokenBlock
        .querySelectorAll(".selected")
        .forEach((cell) => cell.classList.remove("selected"));
      embeddingExplorerTokenBlock
        .querySelectorAll("[data-explorer-radius]")
        .forEach((cell) => {
          cell.setAttribute("r", cell.dataset.explorerRadius);
          delete cell.dataset.explorerRadius;
        });
      const overflowText = embeddingExplorerTokenBlock.querySelector(
        'text[x="60"][y="218"]'
      );
      if (overflowText) overflowText.textContent = String(overflowLabel);

      [
        [92, xValue],
        [119.5, yValue],
        [147, 113],
      ].forEach(([columnX, tokenValue]) => {
        const rowY = getExplorerRow(columnX, tokenValue);
        const cell = embeddingExplorerTokenBlock.querySelector(
          `circle[cx="${columnX}"][cy="${rowY}"]`
        );
        if (!cell) return;
        cell.classList.add("selected");
      });
    }

    function renderEmbeddingExplorerStructure() {
      [...tokenTemplate.children].forEach((child) => {
        embeddingExplorerTokenBlock.appendChild(child.cloneNode(true));
      });

      const visibleDimensionLabels = [0, 1, 2, 3, 4, "...", 126, 127];
      visibleDimensionLabels.forEach((dimension, visibleIndex) => {
        if (dimension === "...") {
          const ellipsis = document.createElement("b");
          ellipsis.textContent = "⋮";
          embeddingDimensionColumn.appendChild(ellipsis);
          return;
        }
        const cell = document.createElement("i");
        cell.dataset.dimension = String(
          visibleEmbeddingDimensionIndexes.get(dimension)
        );
        embeddingDimensionColumn.appendChild(cell);
      });

      const chartLeft = 42;
      const chartRight = 676;
      const chartCenterY = 150;
      const chartAmplitude = 116;
      const points = firstEmbeddingValues.map((value, tokenValue) => {
        const x = chartLeft + (tokenValue / 112) * (chartRight - chartLeft);
        const y = chartCenterY - value * chartAmplitude;
        return { x, y };
      });

      embeddingCurvePath.setAttribute(
        "d",
        points
          .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
          .join(" ")
      );

      points.forEach(({ x, y }, tokenValue) => {
        if (tokenValue % 2 !== 0 && tokenValue !== 112) return;
        const point = document.createElementNS(svgNamespace, "circle");
        point.setAttribute("cx", x);
        point.setAttribute("cy", y);
        point.setAttribute("r", "2.5");
        embeddingCurvePoints.appendChild(point);
      });
    }

    function setEmbeddingExplorerToken(rawValue) {
      const tokenValue = Math.max(
        0,
        Math.min(112, Number.parseInt(rawValue, 10) || 0)
      );
      const value = firstEmbeddingValues[tokenValue];
      const chartX = 42 + (tokenValue / 112) * (676 - 42);
      const chartY = 150 - value * 116;

      embeddingXRange.value = String(tokenValue);
      embeddingXNumber.value = String(tokenValue);
      embeddingCurveReadout.textContent =
        `x = ${tokenValue} · ${value.toFixed(3)}`;
      embeddingCurveGuide.setAttribute("x1", chartX);
      embeddingCurveGuide.setAttribute("x2", chartX);
      embeddingCurveMarker.setAttribute("cx", chartX);
      embeddingCurveMarker.setAttribute("cy", chartY);

      syncEmbeddingExplorerTokenBlock(tokenValue, embeddingExplorerY);

      embeddingDimensionColumn.querySelectorAll("i").forEach((cell) => {
        const dimensionIndex = Number(cell.dataset.dimension);
        const level = getTokenEmbeddingRowLevel(tokenValue, dimensionIndex);
        setEmbeddingCellLevel(cell, level);
      });
    }

    function clampEmbeddingCurveX(clientX) {
      const svgRect = embeddingCurveSvg.getBoundingClientRect();
      const chartLeft = 42;
      const chartRight = 676;
      const minX = svgRect.left + chartLeft;
      const maxX = svgRect.left + chartRight;
      const clamped = Math.max(minX, Math.min(maxX, clientX));
      const ratio = (clamped - minX) / (maxX - minX);
      return Math.round(ratio * 112);
    }

    let embeddingCurveDragging = false;

    function setEmbeddingTokenFromPointer(clientX) {
      setEmbeddingExplorerToken(clampEmbeddingCurveX(clientX));
    }

    function startEmbeddingCurveDrag(event) {
      event.preventDefault();
      embeddingCurveDragging = true;
      embeddingCurveMarker.setPointerCapture(event.pointerId);
      setEmbeddingTokenFromPointer(event.clientX);
    }

    function stopEmbeddingCurveDrag(event) {
      if (!embeddingCurveDragging) return;
      embeddingCurveDragging = false;
      if (embeddingCurveMarker.hasPointerCapture(event.pointerId)) {
        embeddingCurveMarker.releasePointerCapture(event.pointerId);
      }
    }

    embeddingCurveMarker.style.cursor = "grab";
    embeddingCurveMarker.addEventListener("pointerdown", startEmbeddingCurveDrag);
    embeddingCurveMarker.addEventListener("pointermove", (event) => {
      if (!embeddingCurveDragging) return;
      setEmbeddingTokenFromPointer(event.clientX);
    });
    embeddingCurveMarker.addEventListener("pointerup", stopEmbeddingCurveDrag);
    embeddingCurveMarker.addEventListener("pointercancel", stopEmbeddingCurveDrag);
    embeddingCurveMarker.addEventListener("lostpointercapture", () => {
      embeddingCurveDragging = false;
      embeddingCurveMarker.style.cursor = "grab";
    });
    embeddingCurveSvg.addEventListener("click", (event) => {
      if (event.target === embeddingCurveMarker) return;
      setEmbeddingTokenFromPointer(event.clientX);
    });

    renderEmbeddingExplorerStructure();
    setEmbeddingExplorerToken(0);
    updateLanguageChrome(activeLanguage);

    function setEmbeddingRowPattern(container, rowY, seed, active = true) {
      const cells = [...container.querySelectorAll(`circle[cy="${rowY}"]`)];
      cells.forEach((cell, index) => {
        const level = active ? getEmbeddingLevel(seed, index, rowY) : 0;
        setEmbeddingCellLevel(cell, level);
      });
    }

    function syncAttentionInputMatrix(selectedValues, active) {
      const tokenRows = [116, 144, 172];
      const visibleDimensionIndexes = [0, 1, 2, 3, 9];
      const labels = [
        selectedValues[0] ?? "x",
        selectedValues[1] ?? "y",
        "=",
      ];

      attentionInputMatrix.replaceChildren();
      labels.forEach((label, position) => {
        const labelCell = document.createElement("span");
        labelCell.textContent = String(label);
        attentionInputMatrix.appendChild(labelCell);

        visibleDimensionIndexes.forEach((dimensionIndex, visibleIndex) => {
          if (visibleIndex === 4) {
            const ellipsis = document.createElement("b");
            ellipsis.textContent = "...";
            attentionInputMatrix.appendChild(ellipsis);
          }

          const cell = document.createElement("i");
          const seed = (selectedValues[position] ?? 0) + position + 1;
          const level = active
            ? getEmbeddingLevel(
                seed,
                dimensionIndex,
                tokenRows[position]
              )
            : 0;
          if (level > 0) cell.className = `tone-${level}`;
          attentionInputMatrix.appendChild(cell);
        });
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
      tokenEmbeddingSubtitle.textContent = activeLanguage === "es"
        ? (hasAssignedInput
            ? "3 tokens seleccionados x 128 dimensiones"
            : "114 tokens x 128 dimensiones")
        : (hasAssignedInput
            ? "3 selected tokens x 128 dimensions"
            : "114 tokens x 128 dimensions");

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
      syncAttentionInputMatrix(selectedValues, hasCompleteInput);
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

    function openAttentionDetail() {
      const xValue = tokenValueByRow.get(selectedTokenRows.get("92"));
      const yValue = tokenValueByRow.get(selectedTokenRows.get("119.5"));
      syncAttentionInputMatrix(
        [xValue, yValue, 113],
        xValue !== undefined && yValue !== undefined
      );
      renderAttentionHead(0);
      document.body.classList.add("attention-open");
      attentionDetail.setAttribute("aria-hidden", "false");
      window.setTimeout(() => attentionBack.focus(), 520);
    }

    function closeAttentionDetail() {
      document.body.classList.remove("attention-open");
      attentionDetail.setAttribute("aria-hidden", "true");
      window.setTimeout(() => attentionTrigger.focus(), 520);
    }

    function createMlpDots(container, values, neuronField = false) {
      container.replaceChildren();
      values.forEach((value, index) => {
        const dot = document.createElement("i");
        const level = Math.max(0, Math.min(5, Math.round(value)));
        dot.className = `mlp-activation level-${level}`;
        dot.style.setProperty("--delay", `${index * 18}ms`);
        dot.title = value.toFixed(2);
        if (neuronField) {
          dot.style.setProperty("--size", `${7 + level * 1.15}px`);
        }
        container.appendChild(dot);
      });
    }

    function renderMlpToken(tokenIndex) {
      const selectedRows = [
        selectedTokenRows.get("92"),
        selectedTokenRows.get("119.5"),
        "312",
      ];
      const fallbackValues = [0, 112, 113];
      const tokenValue =
        tokenValueByRow.get(selectedRows[tokenIndex]) ?? fallbackValues[tokenIndex];
      const tokenLabel = ["x", "y", "="][tokenIndex];
      const inputValues = Array.from({ length: 30 }, (_, index) => {
        return ((tokenValue * 17 + index * 29 + tokenIndex * 11) % 101) / 20;
      });
      const hiddenValues = Array.from({ length: 48 }, (_, index) => {
        const wave = Math.sin((tokenValue + 3) * (index + 5) * 0.037);
        return Math.max(0, (wave + 1) * 2.5);
      });
      const outputValues = Array.from({ length: 30 }, (_, index) => {
        const mixed =
          inputValues[index] * 0.45 +
          hiddenValues[(index * 7) % hiddenValues.length] * 0.72;
        return Math.min(5, mixed);
      });

      createMlpDots(mlpInputDots, inputValues);
      createMlpDots(mlpHiddenDots, hiddenValues, true);
      createMlpDots(mlpOutputDots, outputValues);
      mlpGeluPoints.replaceChildren();
      hiddenValues.slice(0, 8).forEach((value, index) => {
        const point = document.createElementNS(svgNamespace, "circle");
        point.setAttribute("cx", 31 + index * 22);
        point.setAttribute("cy", 102 - value * 17);
        point.setAttribute("r", 3.5 + value * 0.28);
        point.setAttribute("class", `mlp-gelu-point level-${Math.round(value)}`);
        mlpGeluPoints.appendChild(point);
      });

      mlpTokenReadout.textContent = `${tokenLabel} = ${tokenValue}`;
      mlpTokenButtons.forEach((button, index) => {
        button.classList.toggle("active", index === tokenIndex);
      });
    }

    function openMlpDetail() {
      renderMlpToken(0);
      document.body.classList.add("mlp-open");
      mlpDetail.setAttribute("aria-hidden", "false");
      window.setTimeout(() => mlpBack.focus(), 520);
    }

    function closeMlpDetail() {
      document.body.classList.remove("mlp-open");
      mlpDetail.setAttribute("aria-hidden", "true");
      window.setTimeout(() => mlpTrigger.focus(), 520);
    }

    headButtons.forEach((button) => {
      button.addEventListener("click", () => {
        renderAttentionHead(Number(button.dataset.head));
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

    function openEmbeddingEmptyView() {
      const selectedX = tokenValueByRow.get(selectedTokenRows.get("92"));
      const selectedY = tokenValueByRow.get(selectedTokenRows.get("119.5"));
      embeddingExplorerY = selectedY ?? 112;
      setEmbeddingExplorerToken(selectedX ?? 0);
      document.body.classList.add("embedding-empty-open");
      embeddingEmptyView.setAttribute("aria-hidden", "false");
      window.setTimeout(() => embeddingEmptyBack.focus(), 520);
    }

    function closeEmbeddingEmptyView() {
      document.body.classList.remove("embedding-empty-open");
      embeddingEmptyView.setAttribute("aria-hidden", "true");
      window.setTimeout(() => embeddingNext.focus(), 520);
    }

    outputTrigger.addEventListener("click", openLogitView);
    window.addEventListener("message", event => {
      if (event.source === logitFrame.contentWindow && event.data === "close-output") closeLogitView();
    });
    attentionTrigger.addEventListener("click", openAttentionDetail);
    attentionBack.addEventListener("click", closeAttentionDetail);
    mlpTrigger.addEventListener("click", openMlpDetail);
    mlpBack.addEventListener("click", closeMlpDetail);
    mlpTokenButtons.forEach((button) => {
      button.addEventListener("click", () => {
        renderMlpToken(Number(button.dataset.token));
      });
    });
    embeddingNext.addEventListener("click", openEmbeddingEmptyView);
    embeddingNext.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEmbeddingEmptyView();
      }
    });
    embeddingEmptyBack.addEventListener("click", closeEmbeddingEmptyView);
    languageButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const nextLanguage = button.dataset.langChoice === "en" ? "en" : "es";
        if (nextLanguage === activeLanguage) return;
        activeLanguage = nextLanguage;
        window.localStorage.setItem(languageStorageKey, activeLanguage);
        updateLanguageChrome(activeLanguage);
      });
    });
    embeddingXRange.addEventListener("input", () => {
      setEmbeddingExplorerToken(embeddingXRange.value);
    });
    embeddingXNumber.addEventListener("input", () => {
      setEmbeddingExplorerToken(embeddingXNumber.value);
    });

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
      if (event.key === "Escape") {
        if (document.body.classList.contains("embedding-empty-open")) {
          closeEmbeddingEmptyView();
        } else if (document.body.classList.contains("attention-open")) {
          closeAttentionDetail();
        } else if (document.body.classList.contains("mlp-open")) {
          closeMlpDetail();
        } else if (document.body.classList.contains("logit-open")) {
          closeLogitView();
        } else {
          exitEmbeddingFocus();
        }
      }
    });
