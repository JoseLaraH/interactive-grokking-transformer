// Height field for the 113 × 113 output map. Only rotation and a change of
// data require a new raster. The highlighted cut is an independent overlay.
const Terrain = (() => {
  const end = 112, n = end+1, scale = 2;
  const buffer = document.createElement("canvas");
  const w = buffer.width = 480*scale, h = buffer.height = 430*scale;
  const ctx = buffer.getContext("2d");
  const img = ctx.createImageData(w,h);
  const hits = new Int32Array(w*h);
  const colors = Array.from({length:256},(_,i)=>Surface.rgb(i/255));
  const rad = Math.PI/180;
  let yaw = 23, pitch = 42, drag, source, project, cut;

  // Scan vertical spans of a projected triangle. Heights interpolate along
  // both edges. The same pixel records its closest sample for pointer picking.
  function triangle(a,b,c) {
    if (a.x>b.x) [a,b]=[b,a];
    if (b.x>c.x) [b,c]=[c,b];
    if (a.x>b.x) [a,b]=[b,a];
    const slope = (c.z-a.z)/(c.x-a.x);
    const light = .78 + .17*slope/Math.sqrt(1+slope*slope);
    for (let x=Math.ceil(a.x); x<c.x; x++) {
      const p = x<b.x ? a : b, q = x<b.x ? b : c;
      const t = (x-a.x)/(c.x-a.x), u = (x-p.x)/(q.x-p.x);
      const y0 = a.y+t*(c.y-a.y), y1 = p.y+u*(q.y-p.y);
      const z0 = a.z+t*(c.z-a.z), z1 = p.z+u*(q.z-p.z);
      const i0 = a.i+t*(c.i-a.i), i1 = p.i+u*(q.i-p.i);
      const j0 = a.j+t*(c.j-a.j), j1 = p.j+u*(q.j-p.j);
      for (let y=Math.ceil(Math.min(y0,y1)); y<Math.max(y0,y1); y++) {
        const r = (y-y0)/(y1-y0);
        const color = colors[Math.round((z0+r*(z1-z0)+56)*255/112)];
        const idx = y*w+x;
        hits[idx] = Math.round(i0+r*(i1-i0))*n + Math.round(j0+r*(j1-j0));
        img.data[4*idx] = color[0]*light;
        img.data[4*idx+1] = color[1]*light;
        img.data[4*idx+2] = color[2]*light;
        img.data[4*idx+3] = 255;
      }
    }
  }
  function render(values,classes) {
    const ca = Math.cos(yaw*rad), sa = Math.sin(yaw*rad);
    const sb = Math.sin(pitch*rad), cb = Math.cos(pitch*rad);
    const span = Math.abs(ca)+Math.abs(sa);
    const unit = Math.min(403/span,344/(span*sb+.41*cb))/end;
    project = (i,j,z) => [
      240+unit*((i-56)*ca+(j-56)*sa),
      207+unit*(((i-56)*sa-(j-56)*ca)*sb-.41*z*cb)
    ];
    const points = values.map((z,k)=>{
      const i = Math.floor(k/n), j = k%n;
      const [x,y] = project(i,j,z);
      return {x:x*scale,y:y*scale,z,i,j};
    });
    hits.fill(-1);
    img.data.fill(0);
    // All rays have the same direction under orthographic projection.
    // Sweep the rows and columns from back to front to resolve occlusion.
    for (let row=0; row<end; row++) for (let col=0; col<end; col++) {
      const i = sa>=0 ? row : end-1-row;
      const j = ca>=0 ? end-1-col : col;
      const k = i*n+j;
      // Follow constant s-c for class scores, constant x+y for the logits.
      if (classes) {
        triangle(points[k],points[k+n],points[k+n+1]);
        triangle(points[k],points[k+1],points[k+n+1]);
      } else {
        triangle(points[k],points[k+n],points[k+1]);
        triangle(points[k+n+1],points[k+1],points[k+n]);
      }
    }
    ctx.putImageData(img,0,0);
    source = values;
  }
  function draw(g,values,scores,axis,fixed,selected,best) {
    if (source !== values) render(values,axis==="c");
    const ca=Math.cos(yaw*rad), sa=Math.sin(yaw*rad);
    const frontX=sa>=0 ? end : 0, frontY=ca>=0 ? 0 : end;
    g.save();
    g.lineJoin="round";
    function line(pts,color,width=1) {
      g.beginPath(); g.moveTo(...pts[0]);
      for (let i=1;i<pts.length;i++) g.lineTo(...pts[i]);
      g.strokeStyle=color; g.lineWidth=width; g.stroke();
    }
    function axisLine(start,finish,name,corner) {
      const dx=finish[0]-start[0], dy=finish[1]-start[1];
      const length=Math.hypot(dx,dy);
      const sign=(start[1]-207)*dx-(start[0]-240)*dy < 0 ? -1 : 1;
      const nx=-dy/length*sign, ny=dx/length*sign;
      line([start,finish],"#968966");
      g.textAlign="center"; g.textBaseline="middle";
      for (const i of [0,56,112]) {
        const x=start[0]+dx*i/end, y=start[1]+dy*i/end;
        line([[x,y],[x+nx*5,y+ny*5]],"#968966");
        g.font=i===56 ? "italic 21px Georgia" : "15px Georgia";
        g.fillStyle=i===56 ? "#e7b92f" : "#b8ae99";
        const inset=i===corner ? (i===0 ? 14 : -14) : 0;
        g.fillText(i===56 ? name : i,x+nx*18+inset*dx/length,y+ny*18+inset*dy/length);
      }
    }
    const base=(i,j)=>project(i,j,-56);
    for (const i of [0,28,56,84,112]) {
      line([base(0,i),base(end,i)],"#383326");
      line([base(i,0),base(i,end)],"#383326");
    }
    g.drawImage(buffer,0,0,480,430);
    axisLine(base(0,frontY),base(end,frontY),axis==="c" ? "c" : "x",frontX);
    axisLine(base(frontX,0),base(frontX,end),axis==="c" ? "s" : "y",frontY);
    cut=scores.map((z,i)=>axis==="y" ? project(fixed,i,z) : project(i,fixed,z));
    // Keep the entire trace readable even where another peak is in front.
    line(cut,"#050505da",4.6);
    line(cut,"#ffcd39",2.2);
    function dot(i,r,color) {
      g.beginPath(); g.arc(...cut[i],r,0,2*Math.PI);
      g.fillStyle="#050505"; g.fill();
      g.strokeStyle=color; g.lineWidth=2.5; g.stroke();
    }
    dot(best,6.5,"#fff5d9");
    dot(selected,4,"#ffcd39");
    g.restore();
  }
  function start(x,y) { drag={x,y,yaw,pitch,moved:false}; }
  function move(x,y) {
    if (!drag) return false;
    const dx=x-drag.x, dy=y-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<4) return false;
    drag.moved=true;
    yaw=drag.yaw+dx*.42;
    pitch=Math.max(18,Math.min(80,drag.pitch-dy*.26));
    source=null;
    return true;
  }
  function finish() {
    const d=drag;
    drag=null;
    if (!d || d.moved) return null;
    let dist=36, index=-1;
    cut.forEach(([x,y],i)=>{
      const r=(d.x-x)**2+(d.y-y)**2;
      if (r<dist) { dist=r; index=i; }
    });
    if (index>=0) return {index};
    const k=hits[Math.floor(d.y*scale)*w+Math.floor(d.x*scale)];
    return k>=0 ? {x:Math.floor(k/n),y:k%n} : null;
  }
  return {draw,start,move,finish};
})();
