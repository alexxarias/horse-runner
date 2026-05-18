# 🐎 Horse Runner - Queensie & Elsa

An exciting endless runner game featuring two beautiful horses: Queensie (beige) and Elsa (white). Jump over obstacles, collect points, and beat your high score!

## Features

- 🎮 **Two Playable Horses**: Choose between Queensie (beige) and Elsa (white)
- 🏃 **Endless Runner Gameplay**: Similar to Chrome's offline dinosaur game
- 📱 **PWA Support**: Install on mobile devices for fullscreen gameplay
- 🎯 **Progressive Difficulty**: Game gets harder as your score increases
- 🏆 **Leaderboard**: Track your best scores
- 🎨 **Beautiful Graphics**: Horse-themed obstacles and smooth animations
- 📱 **Mobile Optimized**: Touch controls for mobile devices

## How to Play

1. **Choose Your Horse**: Select either Queensie or Elsa from the main menu
2. **Jump**: Press SPACE on desktop or TAP the screen on mobile
3. **Avoid Obstacles**: Jump over fences, hay bales, rocks, and trees
4. **Score Points**: Keep running to increase your score
5. **Beat Records**: Try to achieve the highest score on the leaderboard

## Obstacles

- 🚧 **Fences**: Classic wooden farm fences
- 🌾 **Hay Bales**: Golden straw bales
- 🪨 **Rocks**: Boulder obstacles
- 🌳 **Trees**: Tall trees with green foliage

## Installation (PWA)

1. Open the game in a web browser
2. On mobile: Add to Home Screen from browser menu
3. On desktop: Install app when prompted by browser
4. Enjoy fullscreen gaming experience!

## Technical Details

- Built with HTML5 Canvas and JavaScript
- Progressive Web App (PWA) with offline support
- Service Worker for caching
- Local storage for scores and preferences
- Responsive design for all screen sizes

## Game Controls

- **Desktop**: SPACE key to jump
- **Mobile**: Tap anywhere on screen to jump
- **Menu Navigation**: Click/tap buttons

## Files Structure

```
horse-runner/
├── index.html          # Main game file
├── game.js            # Game logic and classes
├── manifest.json      # PWA manifest
├── sw.js             # Service worker
├── README.md         # This file
└── assets/
    ├── icon.svg      # Vector icon
    └── generate-icons.html # Icon generator tool
```

## Icon Generation

To generate the PWA icons:
1. Open `assets/generate-icons.html` in your browser
2. Use browser dev tools to save the generated canvas images
3. Save as `icon-32.png`, `icon-192.png`, and `icon-512.png` in the assets folder

## Customization

The game is easily customizable:
- **Horse Colors**: Modify the `color` and `outline` properties in the `Horse` class
- **Obstacles**: Add new obstacle types in the `Obstacle` class
- **Difficulty**: Adjust `speedIncrease` and `obstacleFrequency` values
- **Styling**: Update CSS in `index.html` for different themes

## Browser Compatibility

- Modern browsers with HTML5 Canvas support
- PWA features require HTTPS for full functionality
- Tested on Chrome, Firefox, Safari, and Edge

## License

Free to use and modify for personal and educational purposes.

---

🎮 **Ready to ride? Choose your horse and start jumping!** 🐎