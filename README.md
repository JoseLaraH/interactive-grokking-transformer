# Grokking Transformer Visualizer

An interactive web visualization of a one-layer Transformer trained on modular addition.

The project presents the model's complete inference pipeline, from token selection and embeddings to multi-head attention, the multilayer perceptron, output logits, and an interactive 3D logit surface.

## Trained embedding explorer

Open [embedding/index.html](embedding/index.html#embedding) in a browser. The Spanish-language explorer shows the first learned embedding coordinate from seed 0 at epoch 15,000. Switch between raw weights and a circular five-token moving average. The average excludes the special equals token. Click the column to toggle numbers and circles, or compare all five styles.

The exported weights are included. Regenerating them with `python embedding/export_embedding.py` requires PyTorch, NumPy and the original local training checkpoint in the sibling `nuevo-proyecto` directory.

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
- Click the final `114 x 1` vector to open the logit visualizer.
- Drag with the left mouse button to pan.
- Drag the yellow marker to change the selected input.
- Drag with the right mouse button to rotate the 3D camera.
- Use the mouse wheel to zoom.
- Press `Escape` or `BACK` to return to the pipeline.

## Purpose

This project was created as an educational and portfolio-oriented exploration of grokking, mechanistic interpretability, and the internal computations of a small Transformer trained on an algorithmic task.

## License

This project is available under the [MIT License](LICENSE).
