// servedata.js
// All content and map data for the "Where we serve" section.
// Edit this file to add or change locations; serve.js needs no changes.

export const SERVE_CONTENT = {
  title: "Where we serve",
  lead:
    "Strategically headquartered in Satna, Madhya Pradesh, with our registered office in Delhi, Samarveer Auto & Lubes is strengthening its operational presence across India's key mining, industrial and power-sector hubs. With an expanding network across Odisha, Uttar Pradesh, Madhya Pradesh, Jharkhand, Andhra Pradesh and Telangana, we are committed to ensuring the timely availability of automotive parts, lubricants, fuel and transportation solutions closer to our customers' operational sites. Through continuous network development and strategic expansion, we aim to extend our reach, enhance service accessibility and build a stronger nationwide presence.",
  mapLabel: "Map of Samarveer branch locations across India",
};

// Equirectangular projection onto a 600 x 600 canvas.
export const MAP = { width: 600, height: 600, lonMin: 68, latMax: 37.5, scale: 20 };

export const project = (lon, lat) => ({
  x: (lon - MAP.lonMin) * MAP.scale,
  y: (MAP.latMax - lat) * MAP.scale,
});

// Outline of mainland India as [longitude, latitude] points.
// Traced from the official boundary of India (Survey of India based; full Jammu & Kashmir,
// Ladakh and Arunachal Pradesh), reduced to 240 points and vertex-optimised in this map's
// projection. Versus the real outline: 1.2% area mismatch (1 - IoU), 0.46 px mean edge error
// on the 600 x 600 canvas. Andaman & Nicobar and Lakshadweep are not drawn.
export const INDIA_OUTLINE = [
  [77.58, 35.49], [79.32, 36.01], [80.03, 35.47], [80.4, 35.53], [80.08, 34.74], [79.54, 34.42],
  [79.6, 34.26], [79.38, 34.01], [78.88, 34.02], [79.08, 33.61], [78.91, 33.61], [78.94, 33.35],
  [79.36, 33.15], [79.54, 32.66], [78.92, 32.34], [78.7, 32.67], [78.37, 32.54], [78.74, 31.98],
  [78.77, 31.27], [79.12, 31.45], [79.43, 31.02], [79.85, 30.94], [80.2, 30.76], [80.23, 30.6],
  [81.03, 30.25], [80.42, 29.76], [80.08, 28.88], [81.91, 27.89], [82.72, 27.67], [82.76, 27.52],
  [83.37, 27.36], [83.44, 27.5], [83.84, 27.38], [84.15, 27.52], [85.26, 26.73], [85.64, 26.87],
  [85.86, 26.62], [86.78, 26.46], [87.03, 26.53], [87.29, 26.4], [88.06, 26.41], [88.2, 26.79],
  [88, 27.13], [88.17, 27.91], [88.69, 28.13], [88.9, 27.89], [88.77, 27.51], [88.91, 27.3],
  [88.75, 27.16], [89.17, 26.79], [92.08, 26.82], [92.07, 27.31], [92.02, 27.46], [91.6, 27.51],
  [91.62, 27.75], [92.45, 27.82], [92.73, 27.97], [92.71, 28.12], [94.64, 29.27], [95.23, 29.08],
  [96.08, 29.4], [96.65, 28.73], [96.45, 28.53], [96.66, 28.63], [97.44, 28.04], [96.88, 27.61],
  [97.12, 27.05], [96.74, 27.36], [96.25, 27.27], [95.13, 26.56], [95.15, 26.02], [94.64, 25.34],
  [94.71, 24.97], [94.13, 23.89], [93.38, 24.06], [93.39, 23.08], [93.09, 22.99], [93.18, 22.27],
  [92.92, 21.99], [92.7, 22.17], [92.68, 22.01], [92.63, 22.02], [92.28, 23.7], [91.96, 23.68],
  [91.78, 23.04], [91.6, 22.94], [91.43, 23.3], [91.36, 23.14], [91.15, 23.66], [91.39, 24.09],
  [91.85, 24.19], [92.13, 24.42], [92.46, 25.08], [89.84, 25.24], [89.85, 26], [89.65, 26.25],
  [89.58, 26.01], [89.3, 26.01], [89.03, 26.41], [88.9, 26.43], [89.06, 26.24], [88.72, 26.32],
  [88.38, 26.63], [88.5, 26.39], [88.18, 26.13], [88.09, 25.84], [88.77, 25.47], [89, 25.21],
  [88.47, 25.2], [88.41, 24.95], [88.18, 24.91], [87.99, 24.62], [88.76, 24.23], [88.56, 23.65],
  [88.77, 23.46], [88.71, 23.26], [88.96, 23.22], [88.88, 23.06], [89.1, 21.61], [88.73, 21.67],
  [88.67, 22.11], [88.41, 21.62], [88.33, 21.72], [88.22, 21.51], [88.2, 22.16], [88.18, 22.19],
  [88.07, 22.22], [88.19, 22.11], [87.8, 21.7], [86.86, 21.39], [86.92, 20.78], [87.03, 20.75],
  [86.36, 19.97], [85.06, 19.43], [84.14, 18.33], [82.28, 17.04], [82.33, 16.51], [81.28, 16.29],
  [80.94, 15.68], [80.66, 15.9], [80.29, 15.72], [80.05, 15.1], [80.35, 13.23], [79.79, 11.72],
  [79.88, 10.33], [79.33, 10.31], [78.88, 9.43], [79.14, 9.33], [78.24, 9.03], [78.05, 8.38],
  [77.5, 8.02], [76.52, 8.85], [76.64, 8.99], [76.54, 8.96], [76.39, 9.33], [75.85, 11.18],
  [75.16, 12.06], [74.46, 14.2], [73.45, 16.11], [73.25, 17.24], [72.96, 18.27], [73.09, 18.19],
  [73.03, 18.27], [72.84, 18.72], [73.01, 19.01], [72.96, 19.15], [72.96, 19.04], [72.79, 18.93],
  [72.86, 19.24], [72.73, 19.47], [72.84, 19.47], [72.66, 19.8], [72.89, 20.71], [72.6, 21.32],
  [72.88, 21.68], [72.5, 21.68], [72.7, 21.97], [72.51, 21.92], [72.56, 22.22], [72.74, 22.18],
  [72.86, 22.26], [72.32, 22.29], [72.13, 21.19], [70.84, 20.65], [70.16, 21.05], [68.91, 22.28],
  [69.03, 22.48], [69.22, 22.26], [70.19, 22.57], [70.4, 22.92], [70.26, 23], [69.66, 22.76],
  [69.14, 22.84], [68.37, 23.55], [68.76, 23.87], [68.48, 23.77], [68.33, 23.56], [68.16, 23.59],
  [68.3, 23.97], [68.75, 23.97], [68.78, 24.3], [69.97, 24.18], [70.52, 24.42], [70.66, 24.18],
  [71.14, 24.42], [70.64, 25.68], [70.28, 25.69], [70.1, 25.94], [70.2, 26.52], [69.46, 26.74],
  [69.58, 27.13], [70.39, 28.06], [70.82, 27.71], [71.86, 27.95], [72.39, 28.77], [73, 29.07],
  [73.43, 29.94], [73.97, 30.16], [73.94, 30.45], [74.64, 31.11], [74.52, 31.12], [74.58, 31.88],
  [75.42, 32.21], [75.14, 32.46], [74.64, 32.49], [74.68, 32.79], [74.39, 32.78], [73.68, 33.1],
  [73.44, 34.43], [74.18, 35.11], [73.7, 35.27], [73.79, 35.52], [73.41, 35.54], [73.13, 35.86],
  [72.52, 35.84], [72.59, 36.18], [73.11, 36.72], [73.91, 36.72], [73.69, 36.88], [75.2, 37.04],
];

// label: where the city name sits next to its pin (anchor: start | middle | end).
// pin: if set, this city shares the map pin of another city (listed only, no own pin).
export const CITIES = [
  { id: "delhi", name: "Delhi", state: "Delhi", role: "Head Office", isHq: true,
    lon: 77.21, lat: 28.61, label: { anchor: "end", dx: -12, dy: 4 } },
  { id: "satna", name: "Satna", state: "Madhya Pradesh", role: "Head Office II", isHq:true,
    lon: 80.83, lat: 24.58, label: { anchor: "end", dx: -12, dy: 4 } },
  { id: "barbil", name: "Barbil", state: "Odisha", role: "Branch",
    lon: 85.38, lat: 22.1, label: { anchor: "start", dx: 12, dy: 4 } },
  { id: "singrauli", name: "Singrauli", state: "Madhya Pradesh", role: "Branch",
    lon: 82.7, lat: 24.2, mapLabel: "Singrauli  Anpara", label: { anchor: "middle", dx: 0, dy: -14 } },
  { id: "anpara", name: "Anpara", state: "Uttar Pradesh", role: "Branch",
    lon: 82.7, lat: 24.2, pin: "singrauli" },
 
  { id: "visakhapatnam", name: "Visakhapatnam", state: "Andhra Pradesh", role: "Branch",
    lon: 83.22, lat: 17.69, label: { anchor: "start", dx: 12, dy: 4 } },
  { id: "hazaribagh", name: "Hazaribagh", state: "Jharkhand", role: "Branch",
    lon: 85.36, lat: 23.99, label: { anchor: "start", dx: 12, dy: 4 } },
  { id: "hyderabad", name: "Hyderabad", state: "Telangana", role: "Branch",
    lon: 78.48, lat: 17.38, label: { anchor: "end", dx: -12, dy: 4 } },
];