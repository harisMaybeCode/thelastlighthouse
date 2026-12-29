/* The last touch on every picture: a soft glow around light and slightly richer colour, on clean, grain-free shapes. */
(function () {
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const HEAD = 'precision highp float;varying vec2 v;';
  const JOIN = HEAD + 'uniform float uInside;uniform sampler2D uSky,uScene;void main(){vec4 s=texture2D(uScene,v);vec3 k=texture2D(uSky,v).rgb;gl_FragColor=vec4(mix(k*(1.-s.a)+s.rgb,s.rgb,uInside),1.);}';
  const FINISH = HEAD + `uniform sampler2D uImg;uniform vec2 uPx;uniform float uK,uDay;vec3 T(vec2 p){return texture2D(uImg,p).rgb;}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 c=T(v),b=vec3(0.);for(int i=0;i<10;i++){float a=float(i)*.62832;b+=T(v+vec2(cos(a),sin(a))*uPx*uK*10.);b+=T(v+vec2(cos(a+.3),sin(a+.3))*uPx*uK*24.);}b/=20.;
 c+=max(b-.40,0.)*.40*(1.-uDay*.6);float L=dot(c,vec3(.30,.55,.15));c=mix(vec3(L),c,1.12);c=mix(c,c*c*(3.-2.*c),.16);c+=vec3(.016,.015,.028)*(1.-L)*(1.-uDay);
 gl_FragColor=vec4(c+(h21(gl_FragCoord.xy)-.5)/255.,1.);}`;
  let gl, cv, join, finish, tex = {}, fb, W = 0, H = 0, skyC, sceneC, scale = 1, slow = 0, n = 0;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; ['uSky', 'uScene', 'uImg', 'uPx', 'uK', 'uDay', 'uInside'].forEach(k => u[k] = gl.getUniformLocation(p, k)); return { p, u }; };
  const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1])); return t; };
  function build() {
    join = prog(JOIN); finish = prog(FINISH); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex = { sky: mk(), scene: mk(), joined: mk() }; gl.bindTexture(gl.TEXTURE_2D, tex.sky); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); fb = gl.createFramebuffer();
  }
  LH.paint = {
    on: false,
    init(sky, scene) {
      skyC = sky; sceneC = scene; if (!LH.sky.ok) return; cv = document.createElement('canvas'); cv.id = 'paint'; cv.setAttribute('aria-hidden', 'true'); scene.after(cv); const show = on => { this.on = on; cv.style.display = on ? '' : 'none'; sky.style.opacity = scene.style.opacity = on ? 0 : 1; };
      try {
        gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return show(false); build(); show(true); this.resize();
        cv.addEventListener('webglcontextlost', e => { e.preventDefault(); show(false); }); cv.addEventListener('webglcontextrestored', () => { try { build(); show(true); this.resize(); } catch (e) { console.error(e); } });
      } catch (e) { console.error('Finishing touch not available, showing the plain picture:', e); show(false); }
    },
    resize() { if (!this.on) return; const d = Math.min(devicePixelRatio || 1, 2) * scale, k = Math.min(1, Math.sqrt(5e6 / (innerWidth * innerHeight * d * d))); W = cv.width = Math.round(innerWidth * d * k); H = cv.height = Math.round(innerHeight * d * k); gl.bindTexture(gl.TEXTURE_2D, tex.joined); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.joined, 0); },
    /* Step the resolution down if this machine is struggling. */
    watchSpeed(ms) { if (!this.on || ms > 250) return; n++; if (ms > 27) slow++; if (n >= 150) { if (slow > 75 && scale > .45) { scale *= .78; this.resize(); } n = slow = 0; } },
    render(inside, day) {
      if (!this.on) return; const load = (u, t, c) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); if (c) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
      load(0, tex.sky, inside ? null : skyC); load(1, tex.scene, sceneC); gl.viewport(0, 0, W, H);
      gl.useProgram(join.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.uniform1i(join.u.uSky, 0); gl.uniform1i(join.u.uScene, 1); gl.uniform1f(join.u.uInside, inside ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(finish.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); load(0, tex.joined); gl.uniform1i(finish.u.uImg, 0); gl.uniform2f(finish.u.uPx, 1 / W, 1 / H); gl.uniform1f(finish.u.uK, H / 900); gl.uniform1f(finish.u.uDay, inside ? 0 : day); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
