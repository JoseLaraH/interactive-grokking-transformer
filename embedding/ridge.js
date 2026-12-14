// Orthographic projection of a single cross-section. Depth is just the
// thickness of the cut, so the front edge always matches the plotted values.
const Ridge = (() => {
  const rad = Math.PI / 180;
  const limit = (v, a, b) => Math.max(a, Math.min(b, v));
  let yaw = 22, pitch = 24, drag = null, left, step;
  const ink = "#e8dfc9", gold = "#e7b92f", muted = "#b8ae99";
  function draw(ctx, scores, selected, best, axis) {
    const a = yaw * rad, b = pitch * rad;
    const base = -56, end = scores.length - 1;
    const dx = 44 * Math.sin(a), dy = -44 * Math.cos(a) * Math.sin(b);
    const rise = 375 * Math.sin(a) * Math.sin(b);
    const unit = Math.min(2.6 * Math.cos(b), (340 - Math.abs(rise) + dy) / 112);
    step = 375 * Math.cos(a) / end;
    left = 253 - (step*end + dx)/2;
    const point = (i, z, depth = 0) => [
      left + i*step + depth*dx,
      204 + rise*(i/end - .5) + dy*(depth - .5) - unit*z
    ];
    const front = scores.map((z,i) => point(i,z));
    const back = scores.map((z,i) => point(i,z,1));
    const trace = pts => {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i=1; i<pts.length; i++) ctx.lineTo(...pts[i]);
    };
    function line(pts, color, width = 1) {
      trace(pts);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    function face(pts, fill) {
      trace(pts);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    function dot(i, color, r) {
      ctx.beginPath();
      ctx.arc(...front[i],r,0,Math.PI*2);
      ctx.fillStyle = "#050505";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.save();
    ctx.lineJoin = "round";
    ctx.font = "16px Georgia";
    ctx.fillStyle = muted;
    ctx.textAlign = "right";
    const scaleDepth = dx < 0 ? 1 : 0;
    for (const z of [-40,0,40]) {
      const [x,y] = point(0,z,scaleDepth);
      ctx.fillText(z === -40 ? "−40" : z,x-10,y+5);
      line([[x-5,y],[x,y],point(0,z,1),point(end,z,1)],z ? "#353022" : "#756749");
    }
    line([point(0,base,scaleDepth),point(0,56,scaleDepth)],"#756749");
    line([point(0,base),point(0,base,1),point(end,base,1),point(end,base)],"#514831");
    // Paint the top facets from far to near, then the exposed end and cut face.
    for (let j=0; j<end; j++) {
      const i = dx >= 0 ? j : end-1-j;
      const slope = scores[i+1]-scores[i];
      // Interpolate along the incline, keeping each height uniform in depth.
      const [x,y] = front[i];
      const scale = (dy*step - dx*(front[i+1][1]-y)) / (dx*dx+dy*dy);
      const shade = ctx.createLinearGradient(x,y,x+dy*scale,y-dx*scale);
      const light = .035*Math.tanh(slope/6);
      shade.addColorStop(0,Surface.palette(.5+scores[i]/112+light));
      shade.addColorStop(1,Surface.palette(.5+scores[i+1]/112+light));
      face([front[i],front[i+1],back[i+1],back[i]],shade);
      ctx.lineWidth = .7;
      ctx.strokeStyle = shade;
      ctx.stroke();
    }
    const side = dx >= 0 ? end : 0;
    face([front[side],back[side],point(side,base,1),point(side,base)],"#123341");
    // A gradient normal to the baseline gives equal scores the same tone.
    const m = rise / (step*end);
    const gradient = ctx.createLinearGradient(left,point(0,base)[1],
      left + 112*unit*m/(1+m*m), point(0,base)[1] - 112*unit/(1+m*m));
    for (const t of [0,1/3,2/3,1]) gradient.addColorStop(t,Surface.palette(t));
    face([...front,point(end,base),point(0,base)],gradient);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(4,8,14,.61)";
    ctx.fillRect(0,0,480,430);
    for (const z of [-40,0,40]) line([point(0,z),point(end,z)],"#e8dfc943");
    for (const i of [0,28,56,84,112]) line([point(i,base),point(i,56)],"#e8dfc928");
    ctx.restore();
    line([point(0,base),point(end,base)],"#9e9277");
    ctx.textAlign = "center";
    ctx.fillStyle = muted;
    for (const i of [0,28,56,84,112]) {
      const [x,y] = point(i,base);
      line([[x,y],[x,y+5]],muted);
      ctx.fillText(i,x,y+24);
    }
    ctx.font = "italic 21px Georgia";
    ctx.fillStyle = gold;
    ctx.fillText(axis,point(end,base)[0]+21,point(end,base)[1]+6);
    ctx.setLineDash([4,4]);
    line([point(selected,base),front[selected]],ink,1.5);
    ctx.setLineDash([]);
    line(front,"#151108",3.6);
    line(front,gold,2.1);
    dot(best,ink,6);
    dot(selected,gold,4);
    ctx.restore();
  }
  function start(x,y) { drag = {x,y,yaw,pitch,moved:false}; }
  function move(x,y) {
    if (!drag) return false;
    const dx = x-drag.x, dy = y-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<4) return false;
    drag.moved = true;
    yaw = limit(drag.yaw+dx*.28,-38,38);
    pitch = limit(drag.pitch-dy*.2,9,37);
    return true;
  }
  function finish() {
    const index = drag && !drag.moved ? Math.round((drag.x-left)/step) : null;
    drag = null;
    return index === null ? null : {index};
  }
  return {draw,start,move,finish};
})();
