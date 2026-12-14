"""Measure all output scores and fit four Fourier modes to the trained model."""

import base64
import json
import os

os.environ["OMP_NUM_THREADS"] = "1"

import numpy as np
import torch

from export_training import HERE, LAST_EPOCH, load_checkpoint


N = 113
REFERENCE = HERE.parent.parent / "nuevo-proyecto/activation_surfaces_seed_0.npz"


@torch.inference_mode()
def forward(weights):
    """Evaluate only the '=' position of the one-layer model, for every pair."""
    x, y = torch.meshgrid(torch.arange(N), torch.arange(N), indexing="ij")
    inputs = torch.stack([x, y, torch.full_like(x, N)], dim=-1).reshape(-1, 3)
    h = weights["embed.W_E"][inputs] + weights["pos_embed.W_pos"]

    def project(name):
        matrix = weights["blocks.0.attn.W_" + name]
        bias = weights["blocks.0.attn.b_" + name]
        return torch.einsum("btd,hdc->bthc", h, matrix) + bias

    # At the last position all three keys are visible to each attention head.
    q = project("Q")[:, -1]
    scores = torch.einsum("bhc,bthc->bht", q, project("K")) / q.shape[-1] ** 0.5
    context = torch.einsum("bht,bthc->bhc", scores.softmax(-1), project("V"))
    attn = torch.einsum("bhc,hcd->bd", context, weights["blocks.0.attn.W_O"])
    residual = h[:, -1] + attn + weights["blocks.0.attn.b_O"]
    hidden = torch.relu(residual @ weights["blocks.0.mlp.W_in"] + weights["blocks.0.mlp.b_in"])
    mlp = hidden @ weights["blocks.0.mlp.W_out"] + weights["blocks.0.mlp.b_out"]
    output = residual + mlp
    logits = output @ weights["unembed.W_U"] + weights["unembed.b_U"]
    return logits.numpy().reshape(N, N, N).astype(np.float64), mlp, hidden[:, 287].reshape(N,N).numpy()


def decompose_neuron(values):
    """Fit the axis harmonics and the leading separable product to unit 288."""
    spectrum = np.fft.fft2(values.astype(np.float64), norm="forward")
    k = 5
    fx, fy = spectrum[2*k, 0], spectrum[0, 2*k]
    plus, minus = spectrum[k, k], spectrum[k, -k]
    # cos(u)cos(v) = (cos(u+v)+cos(u-v))/2. The two Fourier pairs
    # have different amplitudes, so use their least-squares common amplitude.
    terms = [
        [float(2*abs(fx)), float(np.angle(fx))],
        [float(2*abs(fy)), float(np.angle(fy))],
        [float(2*(abs(plus)+abs(minus))), float((np.angle(plus)+np.angle(minus))/2),
         float((np.angle(plus)-np.angle(minus))/2)],
    ]
    mean = float(spectrum[0, 0].real)
    x, y = np.ogrid[:N, :N]
    w = 2*np.pi*k/N
    a, b, c = terms
    estimate = (mean + a[0]*np.cos(2*w*x+a[1]) + b[0]*np.cos(2*w*y+b[1])
                + c[0]*np.cos(w*x+c[1])*np.cos(w*y+c[2]))
    explained = float(1 - np.mean((values-estimate)**2) / values.var())
    if not 0.94 < explained < 0.95:
        raise ValueError("Unexpected Fourier fit for seed 0, unit 288")
    return dict(k=k, mean=mean, terms=terms, explained=explained,
                values=values.ravel().astype(np.float64).round(6).tolist())


def fit(logits):
    # (k, k, -k) and its complex conjugate combine to a real cosine in x+y-c.
    spectrum = np.fft.fftn(logits, norm="forward")
    modes = range(1, N // 2 + 1)
    selected = sorted(modes, key=lambda k: abs(spectrum[k, k, -k]), reverse=True)[:4]
    mean = float(logits.mean())
    components = []
    profile = np.full(N, mean)
    for k in selected:
        z = spectrum[k, k, -k]
        amplitude, phase = float(2 * abs(z)), float(np.angle(z))
        components.append(dict(k=k, amplitude=amplitude, phase=phase))
        profile += amplitude * np.cos(2 * np.pi * k * np.arange(N) / N + phase)

    x, y, c = np.ogrid[:N, :N, :N]
    estimate = profile[(x + y - c) % N]
    variance = 1 - np.mean((logits - estimate) ** 2) / logits.var()
    agreement = np.mean(logits.argmax(axis=-1) == estimate.argmax(axis=-1))
    if not 0 <= variance <= 1 or agreement != 1:
        raise ValueError("Unexpected fit quality for the final seed 0 checkpoint")
    return dict(components=components, mean=mean, variance=float(variance),
                agreement=float(agreement), scores65=logits[:, :, 65].ravel().round(3).tolist())


def encode_surface(epoch, scores):
    """Store class 65 at x*N+y, scaled to this snapshot's own logit range."""
    low, high = float(scores.min()), float(scores.max())
    if not np.isfinite([low, high]).all() or low >= high:
        raise ValueError(f"Invalid class 65 range at epoch {epoch}")
    step = (high - low) / 255
    scaled = np.rint((scores - low) / step)
    if scaled.shape != (N, N) or scaled.min() != 0 or scaled.max() != 255:
        raise ValueError(f"Invalid pixel range at epoch {epoch}")
    pixels = base64.b64encode(scaled.astype(np.uint8).tobytes()).decode("ascii")
    decoded = np.frombuffer(base64.b64decode(pixels), dtype=np.uint8)
    np.testing.assert_allclose(low + decoded * step, scores.ravel(), atol=step / 2 + 1e-10, rtol=0)
    return dict(epoch=epoch, low=low, high=high, pixels=pixels)


def main():
    torch.set_num_threads(1)
    surfaces = []
    for epoch in range(500, LAST_EPOCH + 1, 500):
        logits, mlp, neuron = forward(load_checkpoint(epoch)["model_state_dict"])
        surfaces.append(encode_surface(epoch, logits[:, :, 65]))

    # Validate the final checkpoint before fitting its full three-dimensional spectrum.
    with np.load(REFERENCE) as reference:
        if reference["epoch"] != LAST_EPOCH or reference["modulus"] != N:
            raise ValueError("The reference run does not match the checkpoint")
        np.testing.assert_allclose(logits[:, :, 112], reference["logit_112"], atol=1e-4, rtol=0)
        error = np.max(np.abs(logits[:, :, 112] - reference["logit_112"]))
    x, y = np.ogrid[:N, :N]
    np.testing.assert_array_equal(logits.argmax(axis=-1), (x + y) % N)
    data = fit(logits)
    data["neuron288"] = decompose_neuron(neuron)
    data["training65"] = surfaces
    # Two projections with high power at (5,5) and a near-quadrature phase gap.
    # The UI uses one-based labels, just like the first embedding coordinate.
    data["mlp"] = [
        dict(dimension=i + 1, values=mlp[:, i].numpy().astype(np.float64).round(4).tolist())
        for i in (71, 94)
    ]
    payload = json.dumps(data, separators=(",", ":"), allow_nan=False)
    (HERE / "logits-data.js").write_text(
        "// Generated by export_logits.py. scores65[x * 113 + y] is the trained model score.\n"
        f"const logitData = {payload};\n",
        encoding="utf-8",
    )
    print(f"Max reference error: {error:.7f}. Explained variance: {data['variance']:.6%}. "
          f"Agreement: {data['agreement']:.2%}.")


if __name__ == "__main__":
    main()
