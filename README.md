# Aetheria Interactive Map

An unofficial interactive map of [Aetheria](https://www.fortnite.com/@coolisushi/1314-6986-8879), the Fortnite Creative RPG by CooliSushi (island code `1314-6986-8879`).

- Pan and zoom, with filters for regions, fast travel, ores, wood, plants, crystals and dragon lairs
- Search, a link to every marker, and "Mark found" progress saved in the browser
- Your own chest, quest and other markers with notes, placed with the pencil tool
- Backup of your progress and markers as text, to restore in another browser or device
- Works on desktop and phone

## Run it

Open `index.html` in a browser. There is nothing to install or build.

## Map image

The repository contains an original placeholder drawing, not Aetheria's artwork. To use the real map on your own computer, save the 1706 x 922 picture as `assets/map-local.png`. Git ignores that file. To publish a map image, once you may, add it to `assets/` and put it first in `images` in `data/config.js`.

## Add or correct locations

Edit `data/markers.js`. A category or marker can set `image` to use a picture instead of its drawn icon. A marker can list quest steps with `steps: [["name", "objective"], ...]` and show a short `tag` under its icon. `top: true` keeps a category above the others. Positions are pixels from the top left of a 1706 x 922 image. To get them, place markers with the pencil tool and use "Copy my markers as data", then replace `CATEGORY` with a category id. Copied chests and quests use the ids `chest` and `quest`, so add categories with those ids first. For many identical spots, give the category a `points: [[x, y], ...]` list instead of one marker each.

## Where the data comes from

- Fast travel and gathering icons, with their levels, were read from the in-game map in [Zenotrix's video](https://www.youtube.com/watch?v=aOaI12mngfE). Expect positions to be off by about 10 pixels. Names such as "Teal ore" describe the icon; the in-game names are not confirmed.
- Dragon names and gate items come from the same video. The lair positions are approximate: each is drawn beside the fast travel point the video starts from.
- Region descriptions are based on the [Fortnite Creators Wiki](https://fortnitecreators.fandom.com/wiki/Aetheria).

## Credits

Built with [Leaflet](https://leafletjs.com) (BSD-2-Clause) and [Rubik](https://github.com/googlefonts/rubik) (OFL-1.1), both included in `vendor/`.

Not affiliated with or endorsed by Epic Games or the creator of Aetheria.
