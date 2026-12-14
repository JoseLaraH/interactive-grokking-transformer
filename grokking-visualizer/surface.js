// Shared XY projection of the final-vector viewer. Data is indexed x * n + y.
const Surface = (() => {
  const stops = [[10,18,88], [24,111,177], [26,205,138], [232,218,70]];
  function rgb(t) {
    const x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
    const i = Math.floor(x);
    const a = stops[i], b = stops[Math.min(stops.length - 1, i + 1)];
    return a.map((v, j) => Math.round(v + (b[j] - v) * (x - i)));
  }
  const palette = t => "rgb(" + rgb(t).join(",") + ")";
  function paint(canvas, values, low = Math.min(...values), high = Math.max(...values)) {
    const n = Math.sqrt(values.length);
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(n,n);
    values.forEach((v, index) => {
      const x = Math.floor(index / n), y = index % n;
      img.data.set([...rgb((v-low)/(high-low || 1)),255], 4*(x + (n-1-y)*n));
    });
    ctx.putImageData(img, 0, 0);
  }
  function project(values) {
    const bitmap = document.createElement("canvas");
    paint(bitmap, values);
    const n = bitmap.width;
    return (ctx, layout, x, y, zoom = 1, axis = "") => {
      const {left,top,size} = layout;
      const step = size / (n-1);
      const X = i => left + i*step, Y = i => top + size - i*step;
      const scale = Math.min(1, Math.max(.72, size/410));
      const line = (x1,y1,x2,y2) => {
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      };
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      // Put the boundary samples on their ticks too, including x=112 and y=112.
      ctx.drawImage(bitmap, left-step/2, top-step/2, size+step, size+step);
      ctx.strokeStyle = "rgba(232,223,201,.72)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(left,top,size,size);
      ctx.strokeStyle = ctx.fillStyle = "#e8dfc9";
      ctx.font = "700 " + 15*scale + "px Georgia";
      ctx.lineWidth = 2*scale;
      line(left,Y(0),X(n-1),Y(0));
      line(left,top,left,Y(0));
      for (const i of [0,28,56,84,112]) {
        line(X(i),Y(0)-6*scale,X(i),Y(0)+6*scale);
        line(left-6*scale,Y(i),left+6*scale,Y(i));
        ctx.textAlign = "center";
        ctx.fillText(i,X(i),Y(0)+24*scale);
        ctx.textAlign = "right";
        ctx.fillText(i,left-11*scale,Y(i)+5*scale);
      }
      ctx.fillStyle = "#e7b92f";
      ctx.font = "700 " + 20*scale + "px Georgia";
      ctx.textAlign = "left";
      ctx.fillText("x = a",X(n-1)+13*scale,Y(0)+7*scale);
      ctx.fillText("y = b",left-18*scale,top-16*scale);
      ctx.strokeStyle = "rgba(231,185,47,.86)";
      ctx.lineWidth = 1.35;
      ctx.setLineDash([5,4]);
      line(X(x),Y(0),X(x),top);
      line(left,Y(y),X(n-1),Y(y));
      ctx.setLineDash([]);
      if (axis === "x") line(left,Y(y),X(n-1),Y(y));
      if (axis === "y") line(X(x),Y(0),X(x),top);
      layout.marker = {x:X(x), y:Y(y)};
      layout.markerRadius = Math.max(4, Math.min(9, .9*step/Math.sqrt(zoom)));
      ctx.strokeStyle = "#050505";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(x),Y(y),layout.markerRadius,0,Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    };
  }
  return {rgb, palette, paint, project};
})();
