// A single MLP unit at the equals position, measured over the 113² input pairs.
const FourierStack = (() => {
  const data = logitData.neuron288;
  const width = 113;
  const w = 2 * Math.PI * data.k / width;
  const [a,b,c] = data.terms;
  const layers = [
    {name: "Interacción", color: "#f1a14e", height: 183,
      formula: "cos(ωx + φ₁) cos(ωy + φ₂)",
      at: (x,y) => c[0] * Math.cos(w*x+c[1]) * Math.cos(w*y+c[2])},
    {name: "Onda de y", color: "#e8da46", height: 309,
      formula: "cos(2ωy + φᵧ)", at: (x,y) => b[0] * Math.cos(2*w*y+b[1])},
    {name: "Onda de x", color: "#44cdbc", height: 425,
      formula: "cos(2ωx + φₓ)", at: (x,y) => a[0] * Math.cos(2*w*x+a[1])}
  ];
  const actual = {name:"Real", height:60, at:(x,y) => data.values[x*width + y]};
  const rows = [actual,...layers];
  const total = data.values.reduce((s,v) => s + (v-data.mean)**2, 0);
  for (const layer of layers) {
    layer.enabled = true;
    layer.values = data.values.map((_,i) => layer.at(Math.floor(i/width), i%width));
  }
  let fit;
  function rebuild() {
    const values = data.values.map((_,i) => layers.reduce((sum,l) => l.enabled ? sum+l.values[i] : sum, data.mean));
    const residual = values.reduce((s,v,i) => s + (v-data.values[i])**2,0);
    fit = {values, power:Math.max(0,1-residual/total)};
  }
  rebuild();

  // A fixed isometric projection lets the four sheets share a single (x,y) cursor.
  function project(layer,x,y) {
    const v = layer.at(x,y);
    const z = layer === actual ? (v-data.mean)*24 : v*(layer === layers[0] ? 28 : 70);
    return [260 + (y-x)*1.71, layer.height + (x+y-112)*.31 - z];
  }
  function renderSheet(layer) {
    const buffer = document.createElement("canvas");
    buffer.width = 960; buffer.height = 1000;
    const ctx = buffer.getContext("2d");
    ctx.scale(2,2);
    const points = Array.from({length:width},(_,x) =>
      Array.from({length:width},(_,y) => project(layer,x,y)));
    const tint = layer.color?.slice(1).match(/../g).map(hex => parseInt(hex,16));
    // Draw the back of each surface first. Directional shading shows the ridges.
    for (let x=0; x<112; x++) for (let y=0; y<112; y++) {
      const p=points[x][y], q=points[x+1][y], r=points[x+1][y+1], s=points[x][y+1];
      const light = .79 + .21 * Math.tanh((q[1]-p[1])*.52 + (s[1]-p[1])*.23);
      ctx.fillStyle = ctx.strokeStyle = tint
        ? "rgb(" + tint.map(v => Math.round(v*light)).join(",") + ")"
        : Surface.palette(layer.at(x,y)/peak);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(...p); ctx.lineTo(...q); ctx.lineTo(...r); ctx.lineTo(...s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    return buffer;
  }
  const peak = Math.max(...data.values);
  function draw(canvas,x,y,axis) {
    const ctx = canvas.getContext("2d");
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,480,500);
    for (const layer of rows) {
      if (!layer.sheet) layer.sheet = renderSheet(layer);
      ctx.globalAlpha = layer.enabled === false ? .16 : 1;
      ctx.drawImage(layer.sheet,0,0,480,500);
      ctx.font = "italic 17px Georgia";
      ctx.fillStyle = "#e8dfc9";
      if (layer === actual) {
        ctx.fillText("x",50,layer.height+6);
        ctx.fillText("y",460,layer.height+6);
      }
      ctx.fillStyle = layer.color || "#e8dfc9";
      ctx.textAlign = "center";
      ctx.font = "italic 23px Georgia";
      ctx.fillText(layer === actual ? "z" : ["xy","y","x"][layers.indexOf(layer)],20,layer.height+7);
      ctx.textAlign = "start";
      if (layer.enabled === false) continue;
      ctx.beginPath();
      for(let i=0; i<width; i++) {
        const point = axis === "x" ? project(layer,i,y) : project(layer,x,i);
        if (i === 0) ctx.moveTo(...point);
        else ctx.lineTo(...point);
      }
      ctx.strokeStyle = "#fff6dcbb"; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(...project(layer,x,y),4.5,0,Math.PI*2);
      ctx.strokeStyle = "#050505"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fffbe4"; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return {data,layers,rebuild,draw,get fit(){return fit;}};
})();
