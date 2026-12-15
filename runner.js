// Proporciones y paleta del personaje masculino de Epic Life. El dibujo usa
// 210 unidades por altura y una articulación independiente en cada extremidad.
const INK = '#222222', SKIN = '#df9c81', HAIR = '#e07da2'
const SHIRT = '#8d7b71', JEANS = '#8190c0', CUFF = '#b8c2d2'
const SHOE = '#edeaf5', LACES = '#b6ada8'
const TAU = 2 * Math.PI, RAD = Math.PI / 180
const {sin, cos} = Math
const mix = (a, b, t) => a + (b - a) * t

// La planta se mantiene a ras de suelo durante el apoyo. Curvas cíclicas
// para la trayectoria del tobillo, los brazos y la salida de la punta del pie.
const strideX = [29, 10, -9, -28, -46, -58, -57, -45, -24, 2, 26, 37]
const lift = [0, 0, 0, 0, 4, 15, 29, 36, 35, 30, 19, 9]
const roll = [-8, 0, 0, 18, 49, 73, 85, 84, 69, 44, 17, -6]
const shoulder = [72, 40, 5, -25, -44, -49, -42, -23, 10, 44, 71, 82]
const elbow = [17, -25, -78, -114, -134, -142, -131, -103, -72, -25, 16, 34]
function sample(keys, t) {
  const i = Math.floor(t)
  const u = t - i
  const a = keys[(i + 11) % 12], b = keys[i % 12]
  const c = keys[(i + 1) % 12], d = keys[(i + 2) % 12]
  return b + .5 * u * (c - a + u * (2*a - 5*b + 4*c - d + u * (3*(b - c) + d - a)))
}

// Las piezas se compilan una sola vez, al recibir el primer contexto Canvas 2D.
const paths = new Map()
function shape(ctx, data, fill, line = INK) {
  let path = paths.get(data)
  if (!path) {
    path = new Path2D(data)
    paths.set(data, path)
  }
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(path)
  }
  if (line) {
    ctx.strokeStyle = line
    ctx.stroke(path)
  }
}
function dot(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = color
  ctx.fill()
}
function face(ctx) {
  shape(ctx, 'M-17.4 -29.8C-17.4 -39.8 -10.8 -45.1 -3.9 -47.6Q.3 -52.2 5.6 -48.2Q10.2 -52.1 14.3 -47.9Q17.2 -45.5 17.2 -42.6V-19.2H23.7Q25 -19.2 24.1 -18.1L18.6 -12.2Q17.9 -11.5 17.7 -10C16.9 -3.4 9.8 1.6 3 1.6C-6.2 1.6 -17.4 -9.2 -17.4 -20.2Z', SKIN)
  shape(ctx, 'M-6.4 -1.8C-13.1 -6.3 -17.4 -13.9 -17.4 -20.2V-29.8C-17.4 -39.8 -10.8 -45.1 -3.9 -47.6C-1.5 -50.6 2.7 -50.9 5.6 -48.2C8.1 -50.7 11.5 -50.6 14.3 -47.9Q17.2 -45.5 17.2 -42.6V-33.3H-6.4Z', HAIR)
  shape(ctx, 'M-1.4 -23.7A5.82 5.82 0 1 0 -1.4 -15.4', SKIN)
  shape(ctx, 'M6.6 -25.4H13.5', null, HAIR)
  dot(ctx, -3.7, -30.3, 1, HAIR)
  dot(ctx, -.65, -30.3, 1, HAIR)
  dot(ctx, -2.15, -27.7, 1, HAIR)
  dot(ctx, 10.1, -19.15, 3.05, INK)
}
function arm(ctx, t, jump, near) {
  const upper = RAD * mix(sample(shoulder, t), near ? 108 : -85, jump)
  const lower = RAD * mix(sample(elbow, t), near ? 84 : -133, jump)
  ctx.save()
  ctx.rotate(upper)
  ctx.save()
  ctx.translate(0, 24.8)
  ctx.rotate(lower - upper)
  shape(ctx, 'M-6.7 0Q-6.7 -6.5 0 -6.5Q6.7 -6.5 6.7 0L5.1 26L9 29.9C10.8 31.8 8.2 34.6 6.3 32.7L4.9 31.2L4.6 35.6C4.1 41.9 -5.4 42 -5.8 35.5Z', SKIN)
  ctx.restore()
  shape(ctx, 'M-7.5 17.5L-7.85 0A7.85 7.85 0 0 1 7.85 0L7 17.5Q10.9 19.2 8.3 23Q10.8 27.2 6.6 28.5H-7C-10.5 28.5 -10.8 23.5 -7 23C-10.8 22.8 -10.6 17.7 -7 17.5Z', SHIRT)
  shape(ctx, 'M-3.9 23H6.8Q7.6 23 8.3 23M-.5 17.2H2.6', null)
  ctx.restore()
}

function sneaker(ctx) {
  shape(ctx, 'M-6.8 0H6.8Q7.4 5.2 12.1 5.2H14.9C19.5 5.2 21.2 8.9 20.1 13.5Q19.6 16.4 15.8 16.4H-3.2Q-6.8 16.3 -6.8 12.7Z', SHOE)
  shape(ctx, 'M1.5 0V5.4', null)
  shape(ctx, 'M3.2 6.2L5.9 3.5M5 8L7.5 5.5M7.3 9.1L9.6 6.7M-4.7 12.8H13.9Q14.3 8.9 18 8.7', null, LACES)
  shape(ctx, 'M-4.7 6.7L-1.1 10.3C.8 12 3.1 9.1 1.3 7.4', null, '#d8622a')
}

const thigh = 'M-14 0C-14 -15 14 -15 14 0L11.6 42.4A11.6 11.6 0 0 1 -11.6 42.4Z'
const shin = 'M-11.6 0A11.6 11.6 0 0 1 11.6 0L11 28L10 37H-10L-11 28Z'

function leg(ctx, t, jump, near, hipY) {
  const foot = RAD * sample(roll, t)
  const c = cos(foot), s = sin(foot)
  // Proyección de la suela curva del tenis para anclar el talón o la punta.
  const sole = .84 + Math.max(16.4*c - 3.2*s, 16.4*c + 15.8*s,
    15.6*c + 19*s, 13*c + 20.2*s, 11.5*c + 20.6*s)
  const x = sample(strideX, t)
  const y = -hipY - sole - Math.max(0, sample(lift, t))
  // Cinemática inversa de dos huesos. La rodilla siempre se flexiona hacia delante.
  const bend = Math.acos(Math.max(-1, Math.min(1, (x*x + y*y - 42.4**2 - 50.2**2) / (2*42.4*50.2))))
  const hip = Math.atan2(-x, y) - Math.atan2(50.2*sin(bend), 42.4 + 50.2*cos(bend))
  const upper = mix(hip, near ? -1.39 : .47, jump)
  const lower = mix(hip + bend, near ? .08 : 1.48, jump)
  const shoe = mix(foot, near ? -.14 : 1.34, jump)

  ctx.save()
  ctx.rotate(upper)
  // Un solo contorno exterior continuo en la rodilla.
  ctx.lineWidth = 3.34
  shape(ctx, thigh, null)
  ctx.save()
  ctx.translate(0, 42.4)
  ctx.rotate(lower - upper)
  shape(ctx, shin, null)
  ctx.restore()
  ctx.lineWidth = 1.67
  shape(ctx, thigh, JEANS, null)

  ctx.translate(0, 42.4)
  ctx.rotate(lower - upper)
  shape(ctx, shin, JEANS, null)
  if (near) {
    ctx.save()
    ctx.rotate(upper - lower)
    shape(ctx, 'M-1 -34.4V-31M-1 -26.8V-23.4M-1 -19.2V-15.8M-1 -11.6V-8.2M-1 -4V-.6', null, '#f7d714')
    ctx.restore()
  }
  if (near) shape(ctx, 'M-1 3.6V7M-1 11.2V14.6M-1 18.8V22.2', null, '#f7d714')
  shape(ctx, 'M-6.8 36H6.8V50.2A6.8 6.8 0 0 1 -6.8 50.2Z', SHOE)
  shape(ctx, 'M-12.7 26.5H12.7V40.1H-12.7Z', CUFF)
  if (near) shape(ctx, 'M-1.9 28.9V37.8', null, JEANS)
  ctx.translate(0, 50.2)
  ctx.rotate(shoe - lower)
  sneaker(ctx)
  ctx.restore()
}

/**
 * Dibuja una zancada doble hacia la derecha. El escenario controla el vuelo.
 * x, y son centro y suelo. phase recorre [0, 1) y jump mezcla la pose de salto.
 */
export function drawRunner(ctx, x, y, height, phase = 0, jump = 0) {
  const p = phase - Math.floor(phase)
  const t = 12*p, back = (t + 6) % 12
  const j = Math.min(1, Math.max(0, jump))
  const bounce = cos(2*TAU*(p - .1))
  const hipY = mix(-107 + 4.7*bounce, -106, j)
  const lean = mix(.149 + .024*bounce, .088, j)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(height/210, height/210)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = 1.67
  ctx.translate(-5, hipY - 4)
  ctx.save()
  ctx.translate(5*cos(lean) + 29*sin(lean), 5*sin(lean) - 29*cos(lean))
  arm(ctx, back, j, false)
  ctx.restore()

  ctx.save()
  ctx.translate(3, 4)
  leg(ctx, back, j, false, hipY)
  ctx.translate(-6, 0)
  leg(ctx, t, j, true, hipY)
  ctx.restore()

  ctx.rotate(lean)
  shape(ctx, 'M-19.9 0Q-19.9 -20 -14.8 -31.9Q-9.1 -44.4 -1 -44.4H13.4L17.1 0Z', SHIRT)
  shape(ctx, 'M.9 -44.4L14.4 -33.6', null)
  ctx.save()
  ctx.translate(-2.1, -28.5)
  ctx.rotate(-lean)
  arm(ctx, t, j, true)
  ctx.restore()
  ctx.translate(4, -44.4)
  ctx.rotate(-lean + mix(.032 + .027*sin(2*TAU*p), -.12, j))
  face(ctx)
  ctx.restore()
}
