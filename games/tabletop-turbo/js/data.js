'use strict';
// ---------- static game data: cars, tracks, items, economy ----------

const PAINTS = ['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84', '#a96bff', '#ff7ac8', '#ff9a2e', '#f4f4f4', '#2b2f45', '#20d6c7'];

// stats are 1..5. weight affects bumps.
const CARS = [
  { id: 'pip',    name: 'Pip',    kind: 'hatch',  color: '#ff4d3d', price: 0,    spd: 3, acc: 3, grip: 3, drift: 3, weight: 1.0, desc: 'A plucky little hatchback. Good at everything.' },
  { id: 'zip',    name: 'Zip',    kind: 'kart',   color: '#3ddc84', price: 600,  spd: 2, acc: 5, grip: 4, drift: 3, weight: 0.8, desc: 'Go-kart. Explodes off the line, sticks to corners.' },
  { id: 'bolt',   name: 'Bolt',   kind: 'coupe',  color: '#3db8ff', price: 900,  spd: 4, acc: 3, grip: 2, drift: 4, weight: 1.0, desc: 'Sports coupe that loves long, smoky drifts.' },
  { id: 'rumble', name: 'Rumble', kind: 'truck',  color: '#ff9a2e', price: 1300, spd: 3, acc: 4, grip: 4, drift: 1, weight: 1.6, desc: 'Monster truck. Shoves everyone out of its way.' },
  { id: 'bubble', name: 'Bubble', kind: 'van',    color: '#ff7ac8', price: 1800, spd: 3, acc: 3, grip: 4, drift: 2, weight: 1.4, desc: 'Camper van. Shields last twice as long.', perk: 'shield' },
  { id: 'fang',   name: 'Fang',   kind: 'muscle', color: '#a96bff', price: 2500, spd: 4, acc: 4, grip: 2, drift: 5, weight: 1.2, desc: 'Muscle car. Drift boosts charge faster.', perk: 'drift' },
  { id: 'comet',  name: 'Comet',  kind: 'rocket', color: '#ffcf3a', price: 3400, spd: 5, acc: 2, grip: 3, drift: 3, weight: 1.0, desc: 'Rocket car. Highest top speed, slow to wind up.' },
  { id: 'nova',   name: 'Nova',   kind: 'f1',     color: '#20d6c7', price: 4800, spd: 5, acc: 4, grip: 4, drift: 3, weight: 0.9, desc: 'Formula racer. The fastest toy in the house.' },
];

const UPGRADES = [
  { id: 'engine', name: 'Engine',  desc: '+3% top speed per level' },
  { id: 'tires',  name: 'Tires',   desc: 'More grip, tighter turns' },
  { id: 'turbo',  name: 'Turbo',   desc: 'Longer, stronger boosts' },
];
const UPG_COST = [150, 320, 600, 1000, 1600];
const UPG_MAX = 5;

// Items. icon drawn by Render.itemIcon
const ITEMS = {
  turbo:  { name: 'Turbo' },
  turbo3: { name: 'Triple Turbo' },
  ball:   { name: 'Bouncy Ball' },
  spill:  { name: 'Juice Spill' },
  shield: { name: 'Bubble Shield' },
};
// weights by race position group
const ITEM_ODDS = [
  { ball: 35, spill: 40, shield: 25 },                       // leading
  { ball: 34, spill: 22, turbo: 30, shield: 14 },            // middle
  { turbo: 38, ball: 30, turbo3: 26, shield: 6 },            // back
];

// Themes: surface painters + props live in track.js keyed by theme id.
// pts are on a 100px grid. road = plastic track colors.
const TRACKS = [
  { id: 'pancake', par: 33.7, name: 'Pancake Speedway', place: 'Breakfast Table', theme: 'kitchen',
    road: '#ff8a1f', rail: '#ffd23d', ai: 0.76,
    pts: [[4,4],[13,3],[22,4],[25,7],[24,12],[20,15],[16,13],[12,15],[6,15],[3,11]] },
  { id: 'blocks', par: 59.5, name: 'Block Party Bend', place: 'Playroom Rug', theme: 'rug',
    road: '#3d9bff', rail: '#e9f4ff', ai: 0.83,
    pts: [[5,3],[23,3],[26,5],[25,8],[22,9],[13,9],[10,9.3],[8.4,11],[10,12.7],[13,13],[22,13],[25,14],[26,17],[23,19],[6,19],[3,17],[2,12],[3,5]] },
  { id: 'sandcastle', par: 51.1, name: 'Sandcastle Sprint', place: 'Backyard Sandbox', theme: 'sand',
    road: '#ff5470', rail: '#fff1c9', ai: 0.86,
    pts: [[4,8],[7,3],[13,4],[15,7.4],[17.4,7.4],[20,4],[26,5],[27,11],[24.5,13.2],[25.5,16.5],[20,19],[14,16],[9,19],[4,16],[6,12]] },
  { id: 'bubble', par: 51.0, name: 'Bubble Bath Bay', place: 'Bathroom Tiles', theme: 'bath',
    road: '#a96bff', rail: '#f3e9ff', ai: 0.89,
    pts: [[3,10],[5,4],[11,3],[14,6],[13,10],[16,13],[21,12],[23,8],[23,4],[26,3],[28,7],[27,15],[22,18],[12,18],[6,17]] },
  { id: 'bolts', par: 64.1, name: 'Nuts & Bolts Loop', place: 'Workshop Bench', theme: 'workshop',
    road: '#ffcf3a', rail: '#2b2f45', ai: 0.91,
    pts: [[3,3],[10,3],[12,6],[10,9],[12,12],[17,12],[19,9],[17,6],[19,3],[26,3],[27.5,7.5],[25.2,10.5],[27.5,13.5],[26,18],[18,18],[14,15],[9,18],[4,18],[2,12],[4,8],[2,5]] },
  { id: 'petal', par: 56.1, name: 'Petal Path', place: 'Garden Patio', theme: 'garden',
    road: '#ff6b3d', rail: '#fff3d6', ai: 0.93,
    pts: [[4,5],[9,3],[14,5],[16,9],[20,10],[23,6],[27,6],[28,11],[25,14],[27,18],[22,20],[17,17],[12,19],[7,19],[3,15],[5,11.5],[3.5,8]] },
  { id: 'twinkle', par: 39.9, name: 'Twinkle Sill', place: 'Snowy Windowsill', theme: 'snow', night: true,
    road: '#e8344a', rail: '#ffffff', ai: 0.95,
    pts: [[3,6],[10,4],[18,6],[26,4],[31,7],[30,12],[24,14],[17,12],[10,14],[4,12]] },
  { id: 'midnight', par: 65.0, name: 'Midnight Desk', place: 'Study Desk', theme: 'desk', night: true,
    road: '#20d6c7', rail: '#e6fffb', ai: 0.98,
    pts: [[3,4],[12,3],[15,6],[13,9],[8,9],[6,12],[9,15],[16,14],[19,10],[22,5],[27,4],[30,8],[28,12],[30,16],[26,20],[18,20],[10,20],[4,18],[2,12]] },
];

const LAPS = 3;
const RACERS = 6;
const PLACE_COINS = [140, 95, 65, 40, 25, 15];
const AI_NAMES = ['Dusty', 'Marbles', 'Sprocket', 'Jellybean', 'Turbo Tom', 'Crumbs', 'Nibbles', 'Pistachio', 'Gizmo', 'Waffles', 'Sparky', 'Lolly'];
const ORD = (n) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
