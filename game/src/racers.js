export const RACERS = [
  { name: "Bali Breeze", color: "#ff5555", accent: "#ffdd55", topSpeed: 12, accel: 3, grip: 4 },
  { name: "Jakarta Jolt", color: "#55ff55", accent: "#aaffaa", topSpeed: 13, accel: 2.8, grip: 4.2 },
  { name: "Surabaya Surge", color: "#5555ff", accent: "#aaaaff", topSpeed: 11.5, accel: 3.2, grip: 3.8 },
  { name: "Bandung Bolt", color: "#ff55ff", accent: "#ffccff", topSpeed: 12.5, accel: 3.1, grip: 4 },
  { name: "Yogyakarta Yodel", color: "#ffff55", accent: "#ffffaa", topSpeed: 12.2, accel: 3, grip: 4.1 },
  { name: "Medan Motion", color: "#55ffff", accent: "#aaffff", topSpeed: 13.2, accel: 2.9, grip: 3.9 },
  { name: "Semarang Sprint", color: "#ffaa55", accent: "#ffddaa", topSpeed: 11.8, accel: 3.3, grip: 4 },
  { name: "Lombok Lightning", color: "#aa55ff", accent: "#ddaaff", topSpeed: 12.8, accel: 2.7, grip: 4.3 },
];

export const ITEMS = [
  { id: 1, name: "Chili Boost", icon: "🌶️", desc: "Spicy speed burst" },
  { id: 2, name: "Coconut Shield", icon: "🥥", desc: "Protects from one hit" },
  { id: 3, name: "Banana Peel", icon: "🍌", desc: "Slip opponents" },
  { id: 4, name: "Firecracker", icon: "🧨", desc: "Explodes behind" },
  { id: 5, name: "Ketupat Magnet", icon: "🧲", desc: "Attracts nearby items" },
  { id: 6, name: "Rain Cloud", icon: "☁️", desc: "Slows all karts" },
];

/**
 * Returns an item id based on racer position (1-indexed).
 * Higher positions get more aggressive items.
 */
export function itemForPosition(pos) {
  // Simple weighting: 1->boost, 2->shield, 3->banana, 4->firecracker, 5->magnet, else rain cloud
  switch (pos) {
    case 1:
      return 1; // Chili Boost
    case 2:
      return 2; // Coconut Shield
    case 3:
      return 3; // Banana Peel
    case 4:
      return 4; // Firecracker
    case 5:
      return 5; // Ketupat Magnet
    default:
      return 6; // Rain Cloud
  }
}
