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
  { id: 'socks', name: 'Sock puppet stage', line: 'Put on a puppet show with your hands', color: '#a51f2d', ink: '#fff0ee', url: 'https://markplaga.github.io/Sock-Puppet-Stage/' }
];
