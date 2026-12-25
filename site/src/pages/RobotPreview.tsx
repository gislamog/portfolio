import { useEffect, useRef } from 'react';
import {
  W, H, SENSOR_ANGLES, SENSOR_RANGE, ACTION_REPEAT, ROBOT_LEN, ROBOT_WID, SENSOR_COLORS,
  wallsForArena, raycast, robotHitsWall, wanderAction,
} from '../demos/robotWorld';
import { mulberry32 } from '../demos/kmeans';

// The robot simulator collecting data, as on its demo page: the robot wanders the same arena with the same five
// sensors and steering, and every sample lands in a thin strip beside it that fills like the demo's table:
// five sensor bars and a hit mark per row, newest on top. It runs while `active` and pauses where it is otherwise.
const CW = 520;
const CH = 325;
const SCALE = CH / H;
const STRIP_X = W * SCALE + 10;
const STRIP_W = CW - STRIP_X - 8;
const ROW_H = 15;
const HEADER_H = 52;
const MAX_ROWS = Math.floor((CH - 16 - HEADER_H) / ROW_H);
const STEPS_PER_FRAME = 2;

type Row = { sensors: number[]; hit: boolean; at: number };

function createSim() {
  const walls = wallsForArena();
  const rand = mulberry32(5);
  const robot = { x: W / 2, y: H / 2, angle: 0, sensors: [] as number[] };
  const reset = () => {
    robot.x = W / 2 + (rand() - 0.5) * 40;
    robot.y = H / 2 + (rand() - 0.5) * 40;
    robot.angle = rand() * 360;
  };
  const sense = () => { robot.sensors = SENSOR_ANGLES.map((deg) => raycast(robot.x, robot.y, robot.angle + deg, walls)); };
  sense();
  const state = { robot, walls, action: 0, tick: 0, step: 0, samples: 0, hits: 0, rows: [] as Row[], crash: null as null | { x: number; y: number; at: number }, clock: 0 };

  const record = (hit: boolean) => {
    state.samples += 1;
    if (hit) state.hits += 1;
    state.rows = [{ sensors: [...robot.sensors], hit, at: state.clock }, ...state.rows].slice(0, MAX_ROWS + 1);
  };

  // One frame of the demo's collect loop.
  const step = () => {
    state.clock += 1;
    if (state.tick === 0) state.action = wanderAction(state.step);
    state.tick += 1;
    robot.angle += state.action * 0.9;
    const rad = (robot.angle * Math.PI) / 180;
    robot.x = Math.max(6, Math.min(W - 6, robot.x + Math.cos(rad) * 2.2));
    robot.y = Math.max(6, Math.min(H - 6, robot.y + Math.sin(rad) * 2.2));
    sense();
    if (robotHitsWall(robot.x, robot.y, walls)) {
      record(true);
      state.crash = { x: robot.x, y: robot.y, at: state.clock };
      reset();
      state.tick = 0;
      state.step += 1;
    } else if (state.tick >= ACTION_REPEAT) {
      record(false);
      state.tick = 0;
      state.step += 1;
    }
  };

  // Start partway into a run, so the strip already holds some rows at rest.
  for (let i = 0; i < 420; i += 1) step();
  return { state, step };
}

function draw(context: CanvasRenderingContext2D, state: ReturnType<typeof createSim>['state'], playing: boolean) {
  const { robot, walls, rows, clock } = state;
  context.clearRect(0, 0, CW, CH);
  context.fillStyle = '#12141c';
  context.fillRect(0, 0, CW, CH);

  // Arena, sensors and robot, drawn exactly as the demo draws them, scaled to the card.
  context.save();
  context.scale(SCALE, SCALE);
  context.strokeStyle = '#6b7280';
  context.lineWidth = 6;
  context.lineCap = 'round';
  walls.forEach((w) => { context.beginPath(); context.moveTo(w.ax, w.ay); context.lineTo(w.bx, w.by); context.stroke(); });
  SENSOR_ANGLES.forEach((deg, i) => {
    const rad = ((robot.angle + deg) * Math.PI) / 180;
    context.strokeStyle = SENSOR_COLORS[i];
    context.globalAlpha = 0.75;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(robot.x, robot.y);
    context.lineTo(robot.x + Math.cos(rad) * robot.sensors[i], robot.y + Math.sin(rad) * robot.sensors[i]);
    context.stroke();
  });
  context.globalAlpha = 1;
  context.save();
  context.translate(robot.x, robot.y);
  context.rotate((robot.angle * Math.PI) / 180);
  context.fillStyle = '#eef1f8';
  context.fillRect(-ROBOT_LEN, -ROBOT_WID, ROBOT_LEN * 2, ROBOT_WID * 2);
  context.fillStyle = '#5eead4';
  context.fillRect(ROBOT_LEN - 4, -4, 8, 8);
  context.restore();
  if (state.crash && clock - state.crash.at < 40) {
    const age = (clock - state.crash.at) / 40;
    context.strokeStyle = `rgba(248, 113, 113, ${1 - age})`;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(state.crash.x, state.crash.y, 10 + age * 30, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  // The strip: a counter, then one thin row per sample.
  const x = STRIP_X;
  context.fillStyle = '#1b1e29';
  context.beginPath();
  context.roundRect(x, 8, STRIP_W, CH - 16, 8);
  context.fill();
  context.font = '700 12px ui-monospace, monospace';
  context.fillStyle = playing && Math.floor(clock / 24) % 2 === 0 ? '#f87171' : '#7f3b3b';
  context.beginPath();
  context.arc(x + 12, 23, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#e5e7eb';
  context.fillText('COLLECT', x + 21, 27);
  context.fillStyle = '#fca5a5';
  context.font = '12px ui-monospace, monospace';
  context.fillText(`${state.samples} rows`, x + 8, 44);
  context.fillText(`${state.hits} hits`, x + 8, 58);

  const barW = (STRIP_W - 30) / 5;
  rows.forEach((row, index) => {
    const fresh = Math.min(1, (clock - row.at) / 10);
    const y = 8 + HEADER_H + (index - (1 - fresh)) * ROW_H + 4;
    if (y + ROW_H > CH - 10) return;
    context.globalAlpha = index === 0 ? fresh : 1;
    if (index === 0) {
      context.fillStyle = row.hit ? 'rgba(248, 113, 113, 0.18)' : 'rgba(94, 234, 212, 0.1)';
      context.fillRect(x + 3, y - 2, STRIP_W - 6, ROW_H - 2);
    }
    row.sensors.forEach((d, i) => {
      const bx = x + 7 + i * barW;
      context.fillStyle = '#2a2f3d';
      context.fillRect(bx, y + 3, barW - 3, 5);
      context.fillStyle = SENSOR_COLORS[i];
      context.fillRect(bx, y + 3, (barW - 3) * (d / SENSOR_RANGE), 5);
    });
    context.fillStyle = row.hit ? '#f87171' : '#3a4050';
    context.fillRect(x + STRIP_W - 18, y + 1, 9, 9);
    context.globalAlpha = 1;
  });
}

export function RobotPreview({ active = false }: { active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sim = useRef<ReturnType<typeof createSim>>();

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) return;
    sim.current ??= createSim();
    const { state, step } = sim.current;
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(context, state, false);
      return;
    }
    let frame = 0;
    const tick = () => {
      for (let i = 0; i < STEPS_PER_FRAME; i += 1) step();
      draw(context, state, true);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return <canvas ref={ref} width={CW} height={CH} role="img" aria-label="The robot simulator collecting data: a robot wanders an arena with five distance sensors, and each sample is added to a strip of rows, with crashes marked in red" />;
}
