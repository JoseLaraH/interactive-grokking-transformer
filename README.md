# Grokking Transformer Visualizer

An interactive web visualization of a one-layer Transformer trained on modular addition.

The project presents the model's complete inference pipeline, from token selection and embeddings to multi-head attention, the multilayer perceptron, output logits, and an interactive 3D logit surface.

## Trained embedding explorer

Open [embedding/index.html](embedding/index.html#embedding) in a browser. The Spanish-language explorer shows the first learned embedding coordinate from seed 0 at epoch 15,000. Switch between raw weights and a circular five-token moving average. The average excludes the special equals token. Click the column to toggle numbers and circles, or compare all five styles.

The exported weights are included. Regenerating them with `python embedding/export_embedding.py` requires PyTorch, NumPy and the original local training checkpoint in the sibling `nuevo-proyecto` directory.

## Interactive review

Open [Ondas y grokking](embedding/repaso.html) locally or choose **Ver ondas** in the embedding explorer. The five Spanish-language views work offline. The optional Welch Labs links open the corresponding video chapters.

- **Ondas** reconstructs the first embedding coordinate from the four strongest modes of its 113-point discrete Fourier transform. The comparison below the graph samples two actual MLP output coordinates at the equals position, before adding the residual. Coordinates 72 and 95 use one-based indexing and were chosen for their strong fifth harmonic and different phases.
- **Reloj** illustrates angle addition on an ideal circle. Drag the hands to update the three product and sum maps.
- **Fourier** shows unit 288 (one-based) after ReLU at the equals position. The two individual waves and their interaction explain 94.17% of its variance across the 12,769 input pairs. Toggle each term and select x or y to compare a slice of the reconstruction with the measured activation.
- **Salida** shares the original output viewer’s 2D map. Choose class 65 or 112 to inspect the measured logits along x or y. Select **3D** to rotate the full surface and pick a pair. The gold line traces the active profile. **Corte 3D** isolates that profile and lets you pick a token on its gold edge. The thickness adds depth to that same profile. The separate **113 respuestas** view shows a four-mode approximation of all 113 scores. The approximation fits the (k, k, −k) coefficients of the full logit tensor over x, y and candidate class. Its maximizing class agrees with the final model on all 12,769 input pairs.
- **Entrenamiento** shows the evolving embedding, the class-65 map and measured accuracy. Each map uses its own color range. The four frequencies stay fixed across checkpoints, while their amplitudes and phases are recomputed.

The numbers come from the local seed-0 run. The clock and trigonometric maps illustrate a mathematical identity. They are separate from the illustrative attention and MLP simulation in the main walkthrough. See [Nanda et al.](https://arxiv.org/abs/2301.05217) for the Fourier interpretation.

To regenerate the bundled measurements, run `python embedding/export_training.py` and `python embedding/export_logits.py` with PyTorch and NumPy. These scripts read `../nuevo-proyecto/artifacts/runs/p_113/wd_1/seed_0/` and check the final logits against `../nuevo-proyecto/activation_surfaces_seed_0.npz`. The training files are only needed for regeneration.

## Inspiration

This project was inspired by [Welch Labs' video about grokking and modular addition](https://youtu.be/D8GOeCFFby4).

The implementation, interface, and interactive visualizations in this repository were developed independently to explore the same learning phenomenon through a hands-on Transformer pipeline.

<p align="center">
  <a href="https://youtu.be/D8GOeCFFby4">
    <img src="https://img.youtube.com/vi/D8GOeCFFby4/hqdefault.jpg" alt="Welch Labs grokking video thumbnail" width="450">
  </a>
</p>

## Features

- Interactive input tokens for `x`, `y`, and `=`.
- Token and positional embedding visualizations.
- Dynamic transition from `114 x 128` embeddings to the selected `3 x 128` representation.
- Visual construction of the initial residual stream `h0`.
- Four attention heads inside a single Transformer block.
- Multilayer perceptron visualization.
- Output probability-style activation vector.
- Interactive logit-112 surface in 2D and 3D.
- Camera rotation, panning, zooming, and draggable input marker.
- Optional fixed-sum constraint for exploring modular-addition diagonals.
- Responsive layout for desktop and mobile browsers.

## Model Architecture

The visualization represents a Transformer trained to compute:

```text
(x + y) mod 113
```

Main configuration:

| Component | Configuration |
| --- | --- |
| Transformer blocks | 1 |
| Attention heads | 4 |
| Model dimension | 128 |
| MLP dimension | 512 |
| Input sequence | `[x, y, =]` |
| Input vocabulary | 114 tokens |
| Output classes | 113 |

## Project Structure

```text
index.html
styles.css
app.js
grokking-visualizer/
|-- visualizador_logit112_superior.html
`-- activation_surfaces_seed_0.js
```

- `index.html` defines the main interactive pipeline structure.
- `styles.css` contains the visual design, responsive layout, and transitions.
- `app.js` contains the interactions, matrix states, and view navigation.
- `visualizador_logit112_superior.html` renders the logit surface.
- `activation_surfaces_seed_0.js` contains the precomputed model data used by the surface visualizer.

## Logit 112 Surface

The following visualization comes from the trained model used in this project:

<p align="center">
  <img src="assets/readme/Logit_112_XY.png" alt="Logit 112 activation surface across modular-addition inputs x and y" width="850">
</p>

The image shows the trained model's `logit 112` across all input pairs in the `x-y` plane. The diagonal structures reveal how the learned representation organizes modular addition, while the highlighted point marks the currently selected input.

## Live Demo

The interactive visualization is available online:

### [Open Grokking Transformer Visualizer](https://interactive-grokking-transformer.onrender.com/)

## Interaction Guide

- Select values for `x` and `y` from the input matrix.
- Click the embedding block to inspect token and positional embeddings.
- Use the `=` button to construct `h0`.
- Click the final `114 x 1` vector to open **Corte 3D** for class 112 with the selected operands. Switch to **3D** or **2D**, explore the review chapters or return with Escape. The original viewer is available under **Cómo se calculó** in **Salida**.
- Drag with the left mouse button to pan.
- Drag the yellow marker to change the selected input.
- Drag with the right mouse button to rotate the 3D camera.
- Use the mouse wheel to zoom.
- Press `Escape` or `BACK` to return to the pipeline.

## Purpose

This project was created as an educational and portfolio-oriented exploration of grokking, mechanistic interpretability, and the internal computations of a small Transformer trained on an algorithmic task.

## License

This project is available under the [MIT License](LICENSE).
