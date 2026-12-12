"""Export the first embedding coordinate from the modular addition run."""
from pathlib import Path
import json
import numpy as np
import torch

here = Path(__file__).resolve().parent
source = here.parent.parent / 'nuevo-proyecto/artifacts/runs/p_113/wd_1/seed_0/checkpoint.pt'
with torch.serialization.safe_globals([
    (np.core.multiarray._reconstruct, 'numpy.core.multiarray._reconstruct'),
    np.ndarray, np.dtype, type(np.dtype('uint32')), type(np.dtype('int64')),
    type(np.dtype('float64')),
]):
    checkpoint = torch.load(source, map_location='cpu', weights_only=True)
weights = checkpoint['model_state_dict']['embed.W_E']
assert weights.shape == (114, 128)
values = weights[:, 0].tolist()
print(checkpoint['epoch'], min(values),max(values), values[:8])
(here / 'embedding-data.js').write_text(
    f"// seed 0, epoch {checkpoint['epoch']}, embed.W_E[:, 0], last token is '='.\n"
    f"const firstEmbeddingValues = {json.dumps(values, allow_nan=False)};\n",
    encoding='utf-8')
