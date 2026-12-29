/* Sky, sea, fog and beam: one full-screen fragment shader, drawn soft and scaled up. */
(function () {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 uRes; uniform float uT,uAsp,uHor,uWid,uInt,uGlow,uFog,uWind,uStars,uAur,uBio,uFlash,uSwell,uPhase,uDawn,uText;
uniform vec3 uTop,uLow,uSea,uFogC,uLampC; uniform vec2 uLamp,uDir,uMoon;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<2;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.42;}return s*1.32;}
float fb2(vec2 p){return .65*ns(p)+.35*ns(p*2.3+4.1);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes; float x=uv.x,y=uv.y;
 vec3 col; float up=clamp((y-uHor)/(1.-uHor),0.,1.);
 vec2 md=vec2((x-uMoon.x)*uAsp,y-uMoon.y); float mr=length(md);
 if(y>uHor){
  col=mix(uLow,uTop,pow(up,.62));
  float cl=fbm(vec2(x*uAsp*1.5-uT*.006*(1.+uWind*2.),y*4.6));
  float clouds=smoothstep(.46,.86,cl)*(1.-.45*up);
  // stars, but none among the words
  float quiet=1.; if(uText>1.5)quiet=1.-smoothstep(.36,.24,abs(x-.5)*(uAsp<.8?.6:1.))*smoothstep(.82,.88,y);
  else if(uText>.5)quiet=1.-(uAsp<.8?smoothstep(.48,.54,y):smoothstep(.40,.45,x)*smoothstep(.93,.88,x)*smoothstep(.34,.42,y)*smoothstep(.96,.92,y));
  vec2 g=vec2(x*uAsp,y)*64.; vec2 id=floor(g); float r=h21(id);
  if(r>.9){vec2 o=vec2(h21(id+3.1),h21(id+7.7))*.7+.15;float d=length(fract(g)-o);
   float tw=.65+.35*sin(uT*(.6+r*1.7)+r*90.);
   col+=vec3(.85,.9,1.)*smoothstep(.13*(.4+fract(r*57.)),0.,d)*tw*uStars*(1.-uDawn)*quiet*smoothstep(.02,.4,up)*(1.-clouds)*smoothstep(.038,.05,mr);}
  // aurora
  if(uAur>.01){float a=0.;for(int i=0;i<3;i++){float fi=float(i);
    float c=.30+.16*fi+.10*sin(x*3.1+uT*.05+fi*2.)+.07*fb2(vec2(x*4.+fi*5.,uT*.07));
    float dd=up-c; a+=smoothstep(-.02,.015,dd)*exp(-max(dd,0.)*6.5)*(.45+.55*ns(vec2(x*26.+fi*9.,uT*.22)));}
   col+=mix(vec3(.10,.62,.42),vec3(.32,.26,.62),smoothstep(.3,.95,up))*a*.42*uAur;}
  // moon
  float mv=mix(.22,1.,smoothstep(.12,.7,uStars));  float disc=smoothstep(.0365,.0345,mr);
  vec2 mn=md/.0365; float rim=sqrt(max(0.,1.-mn.y*mn.y)),tc=cos(6.28318*uPhase)*rim; float shade=(uPhase<.5?smoothstep(tc-.07,tc+.07,mn.x):smoothstep(tc-.07,tc+.07,-mn.x))*(.93+.07*ns(md*42.));
  col=mix(col,vec3(.97,.94,.84),disc*shade*smoothstep(.2,.7,uStars)*(1.-.6*clouds)*(1.-uDawn));
  col+=vec3(.55,.62,.72)*(exp(-mr*9.)*.30+exp(-mr*2.6)*.10)*mv*(1.-uDawn*.8);
  col=mix(col,mix(uLow*.72,uFogC,.35)+vec3(.10)*exp(-mr*5.),clouds*.62);
  col+=vec3(.95,.62,.38)*uDawn*exp(-pow(length(vec2((x-.72)*uAsp*.6,(y-uHor)*1.7))*2.3,2.))*.55;
 }else{
  float d=(uHor-y)/uHor; float z=1./(d+.045);
  float amp=smoothstep(0.,.22,d);
  vec2 wp=vec2((x-.5)*uAsp*z*1.5,z*3.4+uT*.20);
  float w=fb2(wp+vec2(uT*.05,0.)); float w2=ns(wp*vec2(2.6,3.1)+vec2(-uT*.12,uT*.16));
  float wave=mix(.5,w*.62+w2*.38,amp);
  col=mix(mix(uLow,uSea,.55),uSea*.52,pow(d,.6));
  col+=mix(uLow,uTop,.4)*(wave-.45)*(.36+uSwell*.16)*(1.-d*.45);
  // moon on the water
  float mx=(x-uMoon.x)*uAsp; float gl=exp(-pow(mx*(5.2-3.2*d),2.));
  col+=vec3(.80,.82,.80)*gl*smoothstep(.50,.78,wave+.08*(1.-d))*.52*(1.-uDawn)*mix(.3,1.,smoothstep(.12,.7,uStars));
  col+=vec3(1.,.70,.45)*uDawn*exp(-pow((x-.72)*uAsp*(2.4-1.2*d),2.))*smoothstep(.42,.8,wave)*.55;
  // light under the water
  if(uBio>.01){float b=smoothstep(.50,.80,wave)*(.35+ns(wp*1.3+uT*.1));col+=vec3(.05,.50,.64)*b*uBio*(.35+.65*d);}
  col+=vec3(.75,.85,.9)*smoothstep(.72,.95,wave)*amp*.05;
 }
 // the beam
 vec2 v=vec2((x-uLamp.x)*uAsp,y-uLamp.y); float L=length(v);
 float al=dot(v,uDir),pe=abs(v.x*uDir.y-v.y*uDir.x); float hw=.006+max(al,0.)*uWid;
 float cone=smoothstep(hw*1.55,hw*.25,pe)*step(0.,al);
 float core=smoothstep(hw*.7,0.,pe)*step(0.,al);
 float f=fbm(vec2(x*uAsp*1.7-uT*.018*(1.+uWind*2.5),y*3.8+uT*.010));
 float f2=fb2(vec2(x*uAsp*4.2-uT*.05*(1.+uWind*2.),y*8.-uT*.015));
 float band=exp(-pow((y-uHor-.01)/.21,2.));
 float dens=clamp(uFog*(band*1.35+.30)*(.34+1.35*smoothstep(.22,.80,f)),0.,.96);
 vec3 fc=mix(uFogC,uLow,.25)*(.86+.28*f2);
 float bl=(cone*.62+core*.38)*uInt/(1.+al*1.15);
 col+=uLampC*bl*(y<uHor?.24:.10);
 fc*=1.+.55*exp(-mr*2.2)*(1.-uDawn); col=mix(col,fc,dens*(1.-bl*.62));
 col+=uLampC*bl*(.16+dens*(.40+.70*f2));
 col+=uLampC*uGlow*(exp(-L*26.)*.75+exp(-L*7.)*.26+exp(-L*2.4)*.07);
 col+=vec3(.55,.60,.75)*uFlash*(.35+.65*f)*(.3+.7*step(uHor,y));
 float vg=length((uv-.5)*vec2(1.05,1.)); col*=1.-.42*smoothstep(.38,.95,vg);
 col=pow(max(col,0.),vec3(.96));
 col+=(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)/90.;
 gl_FragColor=vec4(col,1.);
}`;

  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const pal = (top, low, sea, fog) => ({ top: hex(top), low: hex(low), sea: hex(sea), fog: hex(fog) });
  LH.PAL = {
    autumn: pal('#0a1222', '#39405a', '#0e1b28', '#4d5568'),
    winter: pal('#050c1c', '#26425f', '#0a1829', '#5a6d83'),
    spring: pal('#0a1a2a', '#3b5a63', '#0c222a', '#566e72'),
    summer: pal('#22376a', '#9a86a0', '#1b2d47', '#737a93'),
    dawn: pal('#54739a', '#efc6a0', '#456276', '#d2c6c0')
  };
  const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  let gl, prog, loc = {}, canvas, scale = .62, slow = 0, count = 0;
  const NAMES = ['uRes', 'uT', 'uAsp', 'uHor', 'uWid', 'uInt', 'uGlow', 'uFog', 'uWind', 'uStars', 'uAur', 'uBio', 'uFlash', 'uSwell', 'uPhase', 'uDawn', 'uText', 'uTop', 'uLow', 'uSea', 'uFogC', 'uLampC', 'uLamp', 'uDir', 'uMoon'];

  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    NAMES.forEach(n => loc[n] = gl.getUniformLocation(prog, n));
  }

  LH.sky = {
    ok: false,
    init(c) {
      canvas = c;
      try {
        gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
        if (gl) {
          build(); this.ok = true;
          c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; });
          c.addEventListener('webglcontextrestored', () => { try { build(); this.ok = true; } catch (e) { console.error(e); } });
        }
      } catch (e) { console.error('Sky shader failed, using the plain sky:', e); this.ok = false; }
      if (!this.ok) c.style.display = 'none';
      this.resize();
    },
    resize() {
      const px = Math.min(1, Math.sqrt(1.15e6 / (innerWidth * innerHeight)));
      const k = Math.min(px, 1) * (scale / .62);
      canvas.width = Math.max(2, Math.round(innerWidth * Math.min(1, k)));
      canvas.height = Math.max(2, Math.round(innerHeight * Math.min(1, k)));
    },
    /* Step the resolution down if this machine is struggling. */
    watchSpeed(ms) {
      if (ms > 250) return;
      count++; if (ms > 27) slow++;
      if (count >= 150) { if (slow > 75 && scale > .3) { scale *= .78; this.resize(); } count = slow = 0; }
    },
    colours(v) {
      const s = LH.PAL[v.season], d = LH.PAL.dawn, k = v.dawn;
      return { top: mix3(s.top, d.top, k), low: mix3(s.low, d.low, k), sea: mix3(s.sea, d.sea, k), fog: mix3(s.fog, d.fog, k) };
    },
    render(v, lay) {
      if (!this.ok) return;
      const c = this.colours(v);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const f = (n, x) => gl.uniform1f(loc[n], x), v3 = (n, a) => gl.uniform3f(loc[n], a[0], a[1], a[2]);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height);
      f('uT', v.t % 4000); f('uAsp', lay.W / lay.H); f('uHor', 1 - lay.hor / lay.H);
      f('uWid', Math.tan(v.beamWid)); f('uInt', v.beamInt); f('uGlow', v.glow);
      f('uFog', v.fog); f('uWind', v.wind); f('uStars', v.stars); f('uAur', v.aurora); f('uBio', v.bio);
      f('uFlash', v.flash); f('uSwell', v.swell); f('uPhase', v.moonPhase); f('uDawn', v.dawn); f('uText', v.text || 0);
      v3('uTop', c.top); v3('uLow', c.low); v3('uSea', c.sea); v3('uFogC', c.fog); v3('uLampC', [1.0, .80, .50]);
      gl.uniform2f(loc.uLamp, lay.lamp.x / lay.W, 1 - lay.lamp.y / lay.H);
      gl.uniform2f(loc.uDir, Math.cos(v.beamAng), -Math.sin(v.beamAng));
      gl.uniform2f(loc.uMoon, v.moonX, v.moonY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
