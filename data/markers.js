// Everything shown on the map. Edit this file to add or correct locations.
// x and y are pixels from the top left of the map image (see data/config.js).
// The pencil tool on the site can place markers and copy them in this format.
window.AETHERIA_DATA = {
  sources: {
    video: {
      label: "In-game map, shown in Zenotrix's video",
      url: "https://www.youtube.com/watch?v=aOaI12mngfE"
    },
    wiki: {
      label: "Fortnite Creators Wiki",
      url: "https://fortnitecreators.fandom.com/wiki/Aetheria"
    }
  },

  groups: [
    { id: "locations", name: "Locations" },
    { id: "gathering", name: "Gathering" },
    { id: "bosses", name: "Bosses" }
  ],

  // on: shown on a first visit. label: drawn as a name instead of an icon.
  categories: [
    { id: "region", group: "locations", name: "Regions", icon: "region", color: "#ffd84a", on: true, label: true },
    { id: "travel", group: "locations", name: "Fast Travel", icon: "travel", color: "#4aa8ff", on: true },
    { id: "ore", group: "gathering", name: "Ores", icon: "ore", color: "#b8c4d6" },
    { id: "wood", group: "gathering", name: "Wood", icon: "wood", color: "#d98b3f" },
    { id: "plant", group: "gathering", name: "Plants", icon: "plant", color: "#6fd35f" },
    { id: "crystal", group: "gathering", name: "Crystals", icon: "crystal", color: "#5cc9ff" },
    { id: "dragon", group: "bosses", name: "Dragon Lairs", icon: "dragon", color: "#ff5a4d", on: true }
  ],

  // color: overrides the category color. level: gathering level shown on the in-game map.
  // approx: the position is a best guess and the site says so.
  markers: [
    { id: "heroes-falls", cat: "region", x: 715, y: 803, name: "Heroes Falls", text: "The starting region, with the first quests and one of the main towns.", source: "wiki" },
    { id: "cape-fields", cat: "region", x: 737, y: 616, name: "Cape Fields", text: "Green hills and early enemies, just north of the start.", source: "wiki" },
    { id: "kings-capital", cat: "region", x: 832, y: 499, name: "King's Capital", text: "The main hub for crafting and shopping, surrounded by open grassland.", source: "wiki" },
    { id: "land-of-dragons", cat: "region", x: 489, y: 459, name: "Land of Dragons", text: "Grassy hills that are good for gathering. Home of the mining guild.", source: "wiki" },
    { id: "grasslands", cat: "region", x: 898, y: 374, name: "Grasslands", text: "The last stop before the desert and the mountains. The Gold Dungeon is in this region.", source: "wiki" },
    { id: "ice-pine-peak", cat: "region", x: 756, y: 213, name: "Ice Pine Peak", text: "A steep climb into snowy mountains full of quests and enemies.", source: "wiki" },
    { id: "cindermoor-dunes", cat: "region", x: 962, y: 251, name: "Cindermoor Dunes", text: "A harsh desert with tougher enemies.", source: "wiki" },
    { id: "scaleburn-badlands", cat: "region", x: 1178, y: 355, name: "Scaleburn Badlands", text: "Volcanic land with some of the hardest enemies and best resources.", source: "wiki" },
    { id: "gloamfall-hollows", cat: "region", x: 1022, y: 545, name: "The Gloamfall Hollows", text: "A gauntlet of ever harder enemies. The scenery changes as you advance.", source: "wiki" },

    { id: "travel-heroes-falls-west", cat: "travel", x: 582, y: 785, name: "Heroes Falls (west)", source: "video" },
    { id: "travel-heroes-falls", cat: "travel", x: 716, y: 755, name: "Heroes Falls (north)", source: "video" },
    { id: "travel-cape-fields-south", cat: "travel", x: 809, y: 686, name: "Cape Fields (south)", source: "video" },
    { id: "travel-cape-fields-north", cat: "travel", x: 812, y: 615, name: "Cape Fields (north)", source: "video" },
    { id: "travel-east-shore", cat: "travel", x: 885, y: 534, name: "East shore, near Gloamfall Hollows", source: "video" },
    { id: "travel-kings-capital", cat: "travel", x: 814, y: 460, name: "King's Capital", source: "video" },
    { id: "travel-land-of-dragons-east", cat: "travel", x: 622, y: 481, name: "Land of Dragons (east)", source: "video" },
    { id: "travel-land-of-dragons-west", cat: "travel", x: 528, y: 408, name: "Land of Dragons (west)", source: "video" },
    { id: "travel-grasslands", cat: "travel", x: 824, y: 370, name: "Grasslands", source: "video" },
    { id: "travel-ice-pine-peak-south", cat: "travel", x: 784, y: 286, name: "Ice Pine Peak (south)", source: "video" },
    { id: "travel-ice-pine-peak-west", cat: "travel", x: 635, y: 218, name: "Ice Pine Peak (west)", source: "video" },
    { id: "travel-ice-pine-peak-north", cat: "travel", x: 725, y: 152, name: "Ice Pine Peak (north)", source: "video" },
    { id: "travel-cindermoor-dunes", cat: "travel", x: 1006, y: 289, name: "Cindermoor Dunes", source: "video" },
    { id: "travel-scaleburn-badlands", cat: "travel", x: 1204, y: 318, name: "Scaleburn Badlands", source: "video" },

    { id: "ore-1", cat: "ore", x: 681, y: 738, level: 1, color: "#d9764a", name: "Copper-colored ore", source: "video" },
    { id: "ore-5", cat: "ore", x: 718, y: 384, level: 5, color: "#5a5f6b", name: "Black ore", source: "video" },
    { id: "ore-10", cat: "ore", x: 586, y: 471, level: 10, color: "#b9bfc9", name: "Silver-gray ore", source: "video" },
    { id: "ore-40", cat: "ore", x: 843, y: 451, level: 40, color: "#f2b632", name: "Golden ore", source: "video" },
    { id: "ore-55", cat: "ore", x: 704, y: 425, level: 55, color: "#36c6d3", name: "Teal ore", source: "video" },
    { id: "ore-70", cat: "ore", x: 985, y: 187, level: 70, color: "#ff6a2b", name: "Molten ore", source: "video" },
    { id: "ore-80", cat: "ore", x: 688, y: 131, level: 80, color: "#a5e6ff", name: "Icy ore", source: "video" },
    { id: "ore-90", cat: "ore", x: 1237, y: 199, level: 90, color: "#9b5cff", name: "Purple ore", source: "video" },

    { id: "wood-1", cat: "wood", x: 750, y: 733, level: 1, color: "#d98b3f", name: "Brown logs", source: "video" },
    { id: "wood-15", cat: "wood", x: 604, y: 360, level: 15, color: "#f0bb3c", name: "Yellow logs", source: "video" },
    { id: "wood-30", cat: "wood", x: 801, y: 397, level: 30, color: "#ef6b32", name: "Orange logs", source: "video" },
    { id: "wood-50", cat: "wood", x: 752, y: 670, level: 50, color: "#6b6876", name: "Dark logs", source: "video" },
    { id: "wood-70", cat: "wood", x: 684, y: 232, level: 70, color: "#86a4ea", name: "Blue logs", source: "video" },
    { id: "wood-90", cat: "wood", x: 1065, y: 252, level: 90, color: "#d8392b", name: "Burning logs", source: "video" },

    { id: "plant-1", cat: "plant", x: 712, y: 721, level: 1, color: "#5fcf4a", name: "Clover", source: "video" },
    { id: "plant-5", cat: "plant", x: 679, y: 390, level: 5, color: "#ffb02e", name: "Orange flower", source: "video" },
    { id: "plant-10", cat: "plant", x: 699, y: 477, level: 10, color: "#ffe14a", name: "Yellow flower", source: "video" },
    { id: "plant-20", cat: "plant", x: 585, y: 524, level: 20, color: "#e8433a", name: "Red rose", source: "video" },
    { id: "plant-30", cat: "plant", x: 599, y: 427, level: 30, color: "#a45ae0", name: "Purple flower", source: "video" },
    { id: "plant-40", cat: "plant", x: 650, y: 532, level: 40, color: "#cfe0ff", name: "White flower", source: "video" },
    { id: "plant-55", cat: "plant", x: 1084, y: 195, level: 55, color: "#ff4b33", name: "Red desert flower", text: "On the small island in the desert oasis.", source: "video" },
    { id: "plant-70", cat: "plant", x: 640, y: 285, level: 70, color: "#6db8ff", name: "Blue lily", source: "video" },
    { id: "plant-85", cat: "plant", x: 1204, y: 245, level: 85, color: "#8d4bd6", name: "Dark orchid", source: "video" },

    { id: "crystal-20", cat: "crystal", x: 816, y: 560, level: 20, color: "#3d9dff", name: "Blue crystal", source: "video" },
    { id: "crystal-30", cat: "crystal", x: 453, y: 521, level: 30, color: "#ff5a5f", name: "Red crystal", source: "video" },

    { id: "dragon-forest", cat: "dragon", x: 779, y: 603, color: "#58c04d", approx: true, name: "Forest Dragon", text: "Start from the Cape Fields (north) fast travel. Drops Leaf Scale.", needs: ["10 Clover Essence", "10 Copper Ingot", "10 Oak Plank", "10 Golem Core"], source: "video" },
    { id: "dragon-desert", cat: "dragon", x: 652, y: 463, color: "#ff8a3c", approx: true, name: "Desert Dragon", text: "Start from the Land of Dragons (east) fast travel.", needs: ["25 Sun Essence", "25 Iron Ingot", "25 Pine Plank", "25 Leaf Scale"], source: "video" },
    { id: "dragon-ice", cat: "dragon", x: 756, y: 132, color: "#7fd4ff", approx: true, name: "Ice Dragon", text: "Start from the Ice Pine Peak (north) fast travel. Drops Ice Scale and Frost Heart.", needs: ["50 Ember Essence", "50 Mythril Ingot", "50 Maple Plank", "50 Fire Scale"], source: "video" },
    { id: "dragon-shadow", cat: "dragon", x: 1236, y: 300, color: "#9a63ff", approx: true, name: "Shadow Dragon", text: "Start from the Scaleburn Badlands fast travel. Drops Shadow Scale and Venom Heart.", needs: ["50 Frost Essence", "50 Frost Ingot", "50 Moonwood Plank", "50 Ice Scale"], source: "video" }
  ]
};
