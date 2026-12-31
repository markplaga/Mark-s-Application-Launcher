// The apps, in carousel order. To add one: an entry here, plus four files in media/:
// <id>-p.mp4 and <id>-p.jpg (3:4 portrait), <id>-l.mp4 and <id>-l.jpg (16:9 landscape).
// `color` is the background the Cards interface uses behind the app, `ink` the text on it.
const APPS = [
  { id: 'kitten', name: 'My little kitten', line: 'A 3D kitten to stroke, talk to and play with', color: '#8fc3cd', ink: '#10272d', url: 'https://markplaga.github.io/My-little-kitten/' },
  { id: 'sleep', name: 'Sleep sounds', line: 'Generated music to fall asleep to', color: '#5b2a2c', ink: '#ffe3d3', url: 'https://markplaga.github.io/sleep-sounds/' },
  { id: 'robots', name: 'Copycat robots', line: 'Robots that copy how you move', color: '#0f7d72', ink: '#f2fffc', url: 'https://markplaga.github.io/Animation-models-skeleton-tracking/' },
  { id: 'pegs', name: 'Glow pegs 3D', line: 'Draw with glowing pegs and animate them', color: '#e2492f', ink: '#fff6f2', url: 'https://markplaga.github.io/Lite-brite-2/' },
  { id: 'drones', name: 'Drone show', line: 'Hundreds of drones light up the night', color: '#1d2f6b', ink: '#eaf0ff', url: 'https://markplaga.github.io/drone-show/' },
  { id: 'heli', name: 'Vertibird', line: 'Fly a tabletop helicopter', color: '#f3b52c', ink: '#33220a', url: 'https://markplaga.github.io/Vertbird-2/docs/' },
  { id: 'knobs', name: '3D knob sketcher', line: 'Draw with two knobs, shake to erase', color: '#f7a8b8', ink: '#4a0c1d', url: 'https://markplaga.github.io/knob-sketcher/' },
  { id: 'socks', name: 'Sock puppet stage', line: 'Put on a puppet show with your hands', color: '#a51f2d', ink: '#fff0ee', url: 'https://markplaga.github.io/Sock-Puppet-Stage/' },
  { id: 'tube', name: 'Rubens tube', line: 'Flames that dance to music', color: '#17171d', ink: '#ffe2b8', url: 'https://markplaga.github.io/Rubens-Tube/' },
  { id: 'cutout', name: 'Cutout animation studio', line: 'Bring jointed cut-out puppets to life', color: '#5a55c9', ink: '#ffffff', url: 'https://markplaga.github.io/Cutout-Animation-Studio/' },
  { id: 'morse', name: 'Morse flash reader', line: 'Reads Morse code from a flashing light', color: '#14355c', ink: '#fff3c4', url: 'https://markplaga.github.io/Morse_code_flash_detector/' },
  { id: 'motion', name: 'MotionLab', line: 'Become a 3D character with your phones', color: '#3c1f66', ink: '#f3e9ff', url: 'https://markplaga.github.io/MotionLab/' },
  { id: 'wood', name: 'Interactive wood sculpture', line: 'Turn wooden tiles to draw a path', color: '#e3a24d', ink: '#33200a', url: 'https://markplaga.github.io/Interactive-Wood-Sculpture/' },
  { id: 'boxes', name: 'Boxsmith', line: 'Design boxes for a laser cutter', color: '#d8432b', ink: '#fff6ef', url: 'https://markplaga.github.io/Boxsmith/' },
  { id: 'flipbook', name: 'Flipbook maker', line: 'Turn a video into a printed flipbook', color: '#2a7f77', ink: '#f4fffd', url: 'https://markplaga.github.io/Flipbook-Maker/' },
  { id: 'pairs', name: 'Pair oscillator', line: 'Flip between two images to spot changes', color: '#ffc233', ink: '#2d2005', url: 'https://markplaga.github.io/imagepairs/' },
  { id: 'putty', name: 'Putty Press', line: 'Lift comics with putty, then stretch them', color: '#f59aa3', ink: '#2b1014', url: 'https://markplaga.github.io/putty-press/' },
  { id: 'puppy', name: 'My little puppy', line: 'Pet, play fetch and teach tricks', color: '#7fae4a', ink: '#14240a', url: 'https://markplaga.github.io/My-little-puppy/' },
  { id: 'shirt', name: 'Camp shirt', line: 'A 3D shirt that unfolds into a pattern', color: '#ff8a66', ink: '#2b1020', url: 'https://markplaga.github.io/camp-shirt/' },
  { id: 'unwrap', name: 'Unwrap', line: 'Send any link as a wrapped gift', color: '#1f3d2e', ink: '#f6ecd9', url: 'https://markplaga.github.io/unwrap/' },
  { id: 'rc', name: 'Realistic RC', line: 'Race a toy car through a greenhouse', color: '#c98d45', ink: '#25160a', url: 'https://realistic-rc.netlify.app/' }
];
