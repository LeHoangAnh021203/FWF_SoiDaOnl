"use client"

import { useEffect, useRef } from "react"

const DEFAULT_COLORS = [
    "#fad0a0",
    "#6200ff",
    "#e2a3ff",
    "#ff99fd",
]

interface LightPinkShaderProps {
    proportion?: number
    softness?: number
    distortion?: number
    swirl?: number
    swirlIterations?: number
    shapeScale?: number
    scale?: number
    rotation?: number
    speed?: number
    colors?: string[]
    className?: string
}

export default function LightPinkShader({
    proportion = 0.45,
    softness = 1.0,
    distortion = 0.8, // increased distortion to match gradient flow
    swirl = 0.6, // increased swirl for more dynamic movement
    swirlIterations = 8,
    shapeScale = 1.2, // adjusted scale for better wave patterns
    scale = 1.0,
    rotation = 0.0,
    speed = 0.4, // slightly faster for more fluid animation
    colors,
    className = "",
}: LightPinkShaderProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const animationRef = useRef<number | null>(null)
    const startTimeRef = useRef<number | null>(null)
    const resizeScheduledRef = useRef<boolean>(false)
    const shaderColors = colors ?? DEFAULT_COLORS

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        console.log("[v0] Initializing Light Pink WebGL shader") // Added debug logging

        // Initialize WebGL2 context
        const gl = canvas.getContext("webgl2", { alpha: false, antialias: true })
        if (!gl) {
            console.error("[v0] WebGL2 not supported for light pink shader") // Enhanced error logging
            return
        }
        const stableCanvas: HTMLCanvasElement = canvas
        const stableGl: WebGL2RenderingContext = gl

        // Vertex shader source
        const vertexShaderSource = `#version 300 es
    precision highp float;
    const vec2 verts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
    out vec2 vPos;
    void main(){
      gl_Position = vec4(verts[gl_VertexID], 0.0, 1.0);
      vPos = verts[gl_VertexID];
    }`

        const fragmentShaderSource = `#version 300 es
    precision highp float;

    uniform vec2  u_resolution;
    uniform float u_time;
    uniform float u_proportion;
    uniform float u_softness;
    uniform float u_distortion;
    uniform float u_swirl;
    uniform int   u_swirlIterations;
    uniform float u_shapeScale;
    uniform float u_scale;
    uniform float u_rotation;
    uniform float u_speed;
    uniform int   u_colorCount;
    uniform vec3  u_colors[8];

    out vec4 fragColor;

    #define PI 3.1415926535897932384626433832795

    mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }

    float hash(vec2 p){
      p = fract(p*vec2(123.34, 234.56));
      p += dot(p, p+34.45);
      return fract(p.x*p.y);
    }
    
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p);
      float a=hash(i);
      float b=hash(i+vec2(1.,0.));
      float c=hash(i+vec2(0.,1.));
      float d=hash(i+vec2(1.,1.));
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
    }
    
    float fbm(vec2 p){
      float v=0., amp=0.5;
      for (int i=0;i<5;i++){ // more octaves for richer detail
        v += amp*noise(p);
        p *= 2.0; amp *= 0.5; // standard fbm scaling
      }
      return v;
    }

    float wavePattern(vec2 p, float time) {
      // Wave parameters from gradient settings
      float waveX = 1.00;
      float waveXShift = 0.60;
      float waveY = 1.00; 
      float waveYShift = 0.21;
      
      vec2 wavePos = p;
      wavePos.x += sin(p.y * waveY + time * waveYShift) * waveX;
      wavePos.y += cos(p.x * waveX + time * waveXShift) * waveY;
      
      float n1 = fbm(wavePos * 0.8 + time * 0.1);
      float n2 = fbm(wavePos * 1.2 - time * 0.08);
      
      return mix(n1, n2, 0.93); // mixing value from gradient settings
    }

    vec3 palette(float t){
      if (u_colorCount <= 0) return vec3(t);
      if (u_colorCount == 1) return u_colors[0];
      float segs = float(u_colorCount - 1);
      float x = clamp(t,0.0,1.0) * segs;
      float idx = floor(x);
      float f = x - idx;
      int i0 = int(idx);
      int i1 = min(i0+1, u_colorCount-1);
      return mix(u_colors[i0], u_colors[i1], smoothstep(0.0,1.0,f));
    }

    void main(){
      vec2 uv = (gl_FragCoord.xy / u_resolution) * 2.0 - 1.0;
      uv.x *= u_resolution.x / u_resolution.y;

      uv.y *= mix(0.5, 1.0, clamp(u_proportion, 0.0, 1.0));
      uv *= rot(u_rotation);
      uv /= max(u_scale, 1e-4);

      float t = u_time * u_speed;

      float n1 = fbm(uv * 1.2 + vec2(t*0.08, t*0.06));
      float n2 = fbm(uv * 1.6 + vec2(-t*0.07, t*0.09));
      
      vec2 warp1 = vec2(n1, n2) - 0.5;
      uv += warp1 * u_distortion;

      vec2 p = uv;
      float r = length(p);
      float angle = atan(p.y, p.x);
      
      float base = u_swirl * (1.0 - smoothstep(0.0, 2.5, r));
      int iters = clamp(u_swirlIterations, 0, 16);
      for (int i=0;i<16;i++){
        if (i >= iters) break;
        float a = base * (0.3 + float(i)/float(max(iters,1))) * sin(t * 0.3 + float(i));
        p = rot(a * r * (1.0 + sin(angle * 3.0 + t) * 0.2)) * p;
      }
      uv = p;

      float pattern = wavePattern(uv * u_shapeScale, t);
      
      float flow1 = fbm(uv * 0.9 + t * 0.05);
      float flow2 = fbm(uv * 1.3 - t * 0.04);
      pattern = mix(pattern, flow1, 0.3);
      pattern = mix(pattern, flow2, 0.2);

      float dist = length(uv * 0.8);
      float radialGradient = 1.0 - smoothstep(0.0, 1.8, dist);
      
      float shade1 = mix(pattern, radialGradient, 0.4);
      float shade2 = fbm(uv * 1.1 + t * 0.03);
      
      vec3 col1 = palette(shade1);
      vec3 col2 = palette(shade2 * 0.8 + 0.2);
      
      vec3 col = mix(col1, col2, smoothstep(0.2, 0.8, pattern));
      
      float highlight = pow(max(0.0, radialGradient), 1.5) * 0.1;
      col = mix(col, vec3(1.0, 0.95, 1.0), highlight);

      fragColor = vec4(col, 1.0);
    }`

        // Shader compilation helpers
        function compileShader(type: number, source: string): WebGLShader {
            const shader = stableGl.createShader(type)!
            stableGl.shaderSource(shader, source)
            stableGl.compileShader(shader)
            if (!stableGl.getShaderParameter(shader, stableGl.COMPILE_STATUS)) {
                throw new Error(stableGl.getShaderInfoLog(shader) || "Shader compile error")
            }
            return shader
        }

        function createProgram(vertexShader: WebGLShader, fragmentShader: WebGLShader): WebGLProgram {
            const program = stableGl.createProgram()!
            stableGl.attachShader(program, vertexShader)
            stableGl.attachShader(program, fragmentShader)
            stableGl.linkProgram(program)
            if (!stableGl.getProgramParameter(program, stableGl.LINK_STATUS)) {
                throw new Error(stableGl.getProgramInfoLog(program) || "Program link error")
            }
            return program
        }

        // Create shaders and program
        const vertexShader = compileShader(stableGl.VERTEX_SHADER, vertexShaderSource)
        const fragmentShader = compileShader(stableGl.FRAGMENT_SHADER, fragmentShaderSource)
        const program = createProgram(vertexShader, fragmentShader)

        // Create VAO (required in WebGL2)
        const vao = stableGl.createVertexArray()
        stableGl.bindVertexArray(vao)

        // Get uniform locations
        const uniforms = {
            resolution: stableGl.getUniformLocation(program, "u_resolution"),
            time: stableGl.getUniformLocation(program, "u_time"),
            proportion: stableGl.getUniformLocation(program, "u_proportion"),
            softness: stableGl.getUniformLocation(program, "u_softness"),
            distortion: stableGl.getUniformLocation(program, "u_distortion"),
            swirl: stableGl.getUniformLocation(program, "u_swirl"),
            swirlIterations: stableGl.getUniformLocation(program, "u_swirlIterations"),
            shapeScale: stableGl.getUniformLocation(program, "u_shapeScale"),
            scale: stableGl.getUniformLocation(program, "u_scale"),
            rotation: stableGl.getUniformLocation(program, "u_rotation"),
            speed: stableGl.getUniformLocation(program, "u_speed"),
            colorCount: stableGl.getUniformLocation(program, "u_colorCount"),
            colors: stableGl.getUniformLocation(program, "u_colors[0]"),
        }

        function cssColorToRGB(css: string): [number, number, number] {
            if (css.startsWith("#")) {
                const hex = css.slice(1)
                if (hex.length === 6) {
                    const r = Number.parseInt(hex.slice(0, 2), 16) / 255
                    const g = Number.parseInt(hex.slice(2, 4), 16) / 255
                    const b = Number.parseInt(hex.slice(4, 6), 16) / 255
                    return [r, g, b]
                }
            }

            // Fallback to canvas method for other formats
            const ctx = document.createElement("canvas").getContext("2d")!
            ctx.fillStyle = css
            const computed = ctx.fillStyle
            const el = document.createElement("div")
            el.style.color = computed
            document.body.appendChild(el)
            const rgb = getComputedStyle(el).color
            document.body.removeChild(el)
            const m = rgb.match(/(\d+),\s*(\d+),\s*(\d+)/)
            if (!m) return [1, 1, 1]
            return [Number.parseInt(m[1]) / 255, Number.parseInt(m[2]) / 255, Number.parseInt(m[3]) / 255]
        }

        // Resize function
        function resize() {
            const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))
            const rect = stableCanvas.getBoundingClientRect()
            const w = Math.max(1, Math.floor(rect.width * dpr))
            const h = Math.max(1, Math.floor(rect.height * dpr))

            if (stableCanvas.width !== w || stableCanvas.height !== h) {
                stableCanvas.width = w
                stableCanvas.height = h
                stableGl.viewport(0, 0, w, h)
            }
            resizeScheduledRef.current = false
        }

        // Debounced resize function
        function scheduleResize() {
            if (!resizeScheduledRef.current) {
                resizeScheduledRef.current = true
                requestAnimationFrame(resize)
            }
        }

        // Set up resize observer
        const resizeObserver = new ResizeObserver(scheduleResize)
        resizeObserver.observe(stableCanvas)

        // Animation loop
        startTimeRef.current = performance.now()
        console.log("[v0] Starting light pink animation loop") // Added debug logging

        function animate() {
            resize()
            const startTime = startTimeRef.current ?? performance.now()
            const currentTime = (performance.now() - startTime) / 1000

            stableGl.useProgram(program)

            const colorArray = shaderColors.slice(0, 8).flatMap(cssColorToRGB)
            while (colorArray.length < 8 * 3) {
                colorArray.push(0, 0, 0)
            }

            // Set uniforms every frame
            stableGl.uniform2f(uniforms.resolution, stableCanvas.width, stableCanvas.height)
            stableGl.uniform1f(uniforms.time, currentTime)
            stableGl.uniform1f(uniforms.proportion, proportion)
            stableGl.uniform1f(uniforms.softness, softness)
            stableGl.uniform1f(uniforms.distortion, distortion)
            stableGl.uniform1f(uniforms.swirl, swirl)
            stableGl.uniform1i(uniforms.swirlIterations, Math.floor(swirlIterations))
            stableGl.uniform1f(uniforms.shapeScale, shapeScale)
            stableGl.uniform1f(uniforms.scale, scale)
            stableGl.uniform1f(uniforms.rotation, rotation)
            stableGl.uniform1f(uniforms.speed, speed)
            stableGl.uniform1i(uniforms.colorCount, Math.min(shaderColors.length, 8))
            stableGl.uniform3fv(uniforms.colors, new Float32Array(colorArray))

            stableGl.drawArrays(stableGl.TRIANGLES, 0, 3)

            animationRef.current = requestAnimationFrame(animate)
        }

        animate()

        // Cleanup function
        return () => {
            if (animationRef.current !== null) {
                cancelAnimationFrame(animationRef.current)
            }
            resizeObserver.disconnect()
            stableGl.deleteVertexArray(vao)
            stableGl.deleteProgram(program)
            stableGl.deleteShader(vertexShader)
            stableGl.deleteShader(fragmentShader)
        }
    }, [distortion, proportion, rotation, scale, shaderColors, shapeScale, softness, speed, swirl, swirlIterations])

    return <canvas ref={canvasRef} className={`block w-full h-full ${className}`} style={{ background: "#f8f4ff" }} />
}
