import { PerspectiveCamera, Scene } from 'three';
import { BrowserSpeaker } from './audio/BrowserSpeaker';
import { VoiceSystem, type VoiceChoice } from './audio/VoiceSystem';
import { CharacterSystem } from './characters/CharacterSystem';
import { disposeObject } from './core/disposeObject';
import { Engine } from './core/Engine';
import { CollisionWorld } from './physics/CollisionWorld';
import { Input } from './player/Input';
import { PlayerController } from './player/PlayerController';
import { createRenderer } from './render/createRenderer';
import { GraphicsSystem } from './render/GraphicsSystem';
import { loadChoice, PRESETS, saveChoice, type Choice } from './render/quality';
import { ResizeSystem } from './render/ResizeSystem';
import './style.css';
import { DialogueBox } from './ui/DialogueBox';
import { Menu } from './ui/Menu';
import { element, Overlay } from './ui/Overlay';
import { Minimap } from './ui/Minimap';
import { Bubbles } from './ui/Bubbles';
import { exhibitInView, hangExhibits } from './exhibits/hanging';
import { Reader } from './ui/Reader';
import { TourBar } from './ui/TourBar';
import { createMuseum } from './world/createMuseum';
import { DayNightSystem, type TimeChoice } from './world/DayNightSystem';
import { roomName } from './world/roomName';

function boot(overlay: Overlay): void {
  const canvas = element('scene') as HTMLCanvasElement;
  const choice = loadChoice();
  // Edge smoothing is fixed when the view is created, so it follows the saved choice.
  const renderer = createRenderer(canvas, PRESETS[choice === 'auto' ? 'medium' : choice].antialias);
  const scene = new Scene();
  const camera = new PerspectiveCamera(70, 1, 0.1, 300);

  const collision = new CollisionWorld();
  const museum = createMuseum(collision);
  scene.add(museum.root);
  // Nothing outdoors moves, so the sun shadow is rendered only once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const input = new Input(canvas, element('knob'));
  const player = new PlayerController(camera, input, collision);
  const menu = new Menu(canvas, input);
  const label = element('room');

  const engine = new Engine(renderer, scene, camera);
  const resize = new ResizeSystem(renderer, camera);
  const fps = element('fps');
  const graphics = new GraphicsSystem(
    renderer,
    resize,
    museum.root,
    museum.lighting,
    () => input.enabled,
    fps,
  );
  graphics.set(choice);
  const select = element('graphics') as HTMLSelectElement;
  select.value = choice;
  select.addEventListener('change', () => {
    saveChoice(select.value as Choice);
    graphics.set(select.value as Choice);
  });
  const showFps = element('show-fps') as HTMLInputElement;
  showFps.addEventListener('change', () => (fps.hidden = !showFps.checked));
  // Systems are disposed in reverse order, so graphics restores materials before cleanup.
  engine.add(resize);
  engine.add(input);
  engine.add(player);
  engine.add(museum.animation);
  engine.add({
    update() {
      const name = roomName(player.position.x, player.position.z);
      if (label.textContent !== name) label.textContent = name;
    },
    dispose: () => disposeObject(museum.root),
  });

  engine.add(graphics);

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const people = new CharacterSystem(collision, player, calm);
  scene.add(people.root);
  const dialogue = new DialogueBox(
    (who) => {
      people.talkingTo = who.id;
      menu.suspend();
    },
    () => {
      people.talkingTo = undefined;
      menu.resume();
    },
    () => people.startTour(),
    (text) => (people.reply = text),
  );
  const hangings = hangExhibits();
  const reader = new Reader(
    () => menu.suspend(),
    () => menu.resume(),
  );
  const tour = new TourBar(
    () => people.nextStop(),
    () => people.endTour(),
  );
  engine.add(people);
  engine.add({
    update() {
      people.fewer = graphics.level === 'low';
      const person = input.enabled ? people.nearby() : undefined;
      dialogue.offer(person);
      // People come first: a picture behind someone waits its turn.
      reader.offer(
        input.enabled && !person ? exhibitInView(hangings, player.position, player.yaw) : undefined,
      );
      tour.show(input.enabled ? people.tourState() : undefined);
    },
  });

  const sky = new DayNightSystem(scene, museum.materials);
  const time = element('time') as HTMLSelectElement;
  time.addEventListener('change', () => sky.set(time.value as TimeChoice));
  engine.add(sky);
  engine.add(
    new Minimap(element('minimap') as HTMLCanvasElement, player, () => people.positions()),
  );

  engine.add(new Bubbles(element('bubbles'), camera, () => people.speeches()));

  const speaker = new BrowserSpeaker();
  const voices = new VoiceSystem(
    speaker,
    () => people.speeches(),
    player,
    () => !document.hidden && (input.enabled || Boolean(people.talkingTo)),
  );
  element('enter').addEventListener('click', () => speaker.unlock());
  const voiceSelect = element('voices') as HTMLSelectElement;
  voiceSelect.addEventListener('change', () => {
    voices.choice = voiceSelect.value as VoiceChoice;
  });
  // Frames stop in a hidden tab, so silence it here.
  document.addEventListener('visibilitychange', () => document.hidden && speaker.stop());
  engine.add(voices);

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    engine.stop();
    overlay.fail('The 3D view stopped. Reload the page to continue.');
  });

  engine.start(() => {
    overlay.progress(1);
    overlay.hide();
    menu.show();
  });

  // Lets browser tests move the visitor without simulating a long walk.
  Object.assign(window, { museum: { player, renderer, collision, people } });

  import.meta.hot?.dispose(() => {
    engine.dispose();
    renderer.dispose();
  });
}

const overlay = new Overlay();
try {
  boot(overlay);
} catch (error) {
  console.error(error);
  overlay.fail('The museum could not start. Try a recent browser with WebGL 2 enabled.');
}
