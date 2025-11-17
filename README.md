# Subtitles Component - API Test Example

A React example demonstrating the `@overlap/subtitles` component with API configuration and custom styling options.

## Overview

This example showcases how to integrate the Subtitles component into your React application. The component supports:
- **API-based configuration** - Fetch styling from your server
- **Custom JSON styling** - Override with your own styleConfig
- **Real-time preview** - See subtitle changes instantly
- **Time control** - Scrub through timeline with play/pause controls

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (typically `http://localhost:5173`)

## How It Works

### Subtitles Component

The `Subtitles` component is the main export from `@overlap/subtitles` package. It renders animated subtitles based on timing data and styling configuration.

#### Basic Usage

```jsx
import { Subtitles } from '@overlap/subtitles';

<Subtitles
  words={words}
  styleConfig={styleConfig}
  currentTime={currentTime}
  width={1920}
  height={1080}
  fps={30}
/>
```

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `words` | `Array<Word>` | Array of word objects with timing data |
| `currentTime` | `number` | Current playback time in seconds |
| `width` | `number` | Video/canvas width in pixels |
| `height` | `number` | Video/canvas height in pixels |
| `fps` | `number` | Frames per second for animation |

### Word Object Structure

```typescript
interface Word {
  text: string;      // The word to display
  start: number;     // Start time in seconds
  end: number;       // End time in seconds
  speaker?: number;  // Optional speaker identifier
}
```

Example:
```javascript
const words = [
  { text: "Hello", start: 0, end: 1, speaker: 1 },
  { text: "world", start: 1, end: 2, speaker: 1 },
  { text: "This", start: 2, end: 2.5, speaker: 0 },
];
```

### Optional Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `styleConfig` | `StyleConfig` | `null` | Styling configuration object |
| `x` | `number` | `width/2` | Horizontal position |
| `y` | `number` | `height/2` | Vertical position |
| `maxCharsPerLine` | `number` | `12` | Maximum characters per line |
| `lineCount` | `number` | `1` | Number of subtitle lines |
| `highlightWordsColor` | `string` | - | Color for highlighted words |
| `currentFrame` | `number` | - | Current frame number |

### API Configuration

The component supports fetching configuration from an API endpoint. Provide these props:

| Prop | Type | Description |
|------|------|-------------|
| `apiKey` | `string` | Your API authentication key |
| `companyId` | `string` | Your company identifier |
| `clipId` | `string` | The clip identifier |

When all three API props are provided, the component will automatically fetch the styleConfig from your server.

## StyleConfig Object

The `styleConfig` object controls the visual appearance of subtitles. All properties are optional.

### Complete StyleConfig Example

```json
{
  "name": "Default Test",
  "captionPosition": "bottom",
  "amplifiedColor": "#ffffff",
  "amplifySpokenWords": true,
  "fontFamily": "Arial",
  "fontWeight": "bold",
  "fontColor": "#ffffff",
  "fontSize": "24px",
  "textCase": "normal",
  "outlineColor": "#000000",
  "outlineWidth": "2px",
  "shadowColor": "#000000",
  "shadowBlur": "4px",
  "shadowOffsetX": "2px",
  "shadowOffsetY": "2px",
  "backgroundColor": "#000000",
  "backgroundOpacity": 0.7,
  "textAlign": "center",
  "animationStyle": "fade"
}
```

### StyleConfig Properties

#### Text Styling
- `fontFamily` - Font family name (e.g., "Arial", "Helvetica")
- `fontWeight` - Font weight (e.g., "normal", "bold", "600")
- `fontColor` - Text color in hex format (e.g., "#ffffff")
- `fontSize` - Font size with units (e.g., "24px", "2rem")
- `textCase` - Text transformation ("normal", "uppercase", "lowercase", "capitalize")
- `textAlign` - Text alignment ("left", "center", "right")

#### Highlighting
- `amplifySpokenWords` - Whether to highlight the currently spoken word
- `amplifiedColor` - Color for the highlighted word

#### Effects
- `outlineColor` - Text outline/stroke color
- `outlineWidth` - Text outline width (e.g., "2px")
- `shadowColor` - Text shadow color
- `shadowBlur` - Shadow blur radius (e.g., "4px")
- `shadowOffsetX` - Shadow horizontal offset
- `shadowOffsetY` - Shadow vertical offset

#### Background
- `backgroundColor` - Background color behind text
- `backgroundOpacity` - Background opacity (0-1)

#### Layout
- `captionPosition` - Vertical position ("top", "center", "bottom")

#### Animation
- `animationStyle` - Animation type (e.g., "fade", "slide", "none")

## Usage Examples

### 1. With API Configuration

```jsx
<Subtitles
  words={words}
  currentTime={currentTime}
  width={1920}
  height={1080}
  fps={30}
  apiKey="your-api-key"
  companyId="your-company-id"
  clipId="your-clip-id"
/>
```

### 2. With Custom StyleConfig

```jsx
const customStyle = {
  fontFamily: "Helvetica",
  fontSize: "32px",
  fontColor: "#00ff00",
  backgroundColor: "#000000",
  backgroundOpacity: 0.8,
  captionPosition: "bottom",
  animationStyle: "fade"
};

<Subtitles
  words={words}
  styleConfig={customStyle}
  currentTime={currentTime}
  width={1920}
  height={1080}
  fps={30}
/>
```

### 3. Minimal Setup

```jsx
// Uses default styling
<Subtitles
  words={words}
  currentTime={currentTime}
  width={1920}
  height={1080}
  fps={30}
/>
```

## Configuration Priority

The component follows this priority order for configuration:

1. **API Config** (highest priority) - If `apiKey`, `companyId`, and `clipId` are provided
2. **Custom StyleConfig** - If `styleConfig` prop is provided
3. **No Display** - If neither is provided, nothing will render

## Testing with This Example

This example app provides three ways to test the Subtitles component:

### 1. API Test
Fill in all three fields in the "API Configuration" section:
- API Key
- Company ID
- Clip ID

The component will fetch configuration from your server.

### 2. Custom Config Test
Enter valid JSON in the "Custom StyleConfig" textarea. Click "Load Example" to see a pre-filled configuration.

### 3. Time Control
Use the slider and play/pause button to:
- Scrub through the timeline
- Pause at specific moments
- Test how subtitles appear at different times

## Troubleshooting

### Subtitles Not Showing

**No configuration provided:**
- Ensure either API credentials OR a custom styleConfig is provided
- Check the status indicator below the preview

**Invalid JSON:**
- Verify your JSON syntax in the custom styleConfig textarea
- Look for the validation message below the textarea

**Wrong timing:**
- Check that `currentTime` is within the range of your words' start/end times
- Use the time slider to verify subtitles appear at expected moments

### API Errors

**401 Unauthorized:**
- Verify your API key is correct
- Check that the API key has proper permissions

**404 Not Found:**
- Verify the companyId and clipId exist
- Check for typos in the IDs

### Styling Issues

**Text too small/large:**
- Adjust `fontSize` in styleConfig
- Consider the canvas dimensions (width/height)

**Text position wrong:**
- Use `captionPosition` to set vertical position
- Adjust `x` and `y` props for precise positioning

**Animation not smooth:**
- Ensure `fps` matches your video's framerate
- Verify `currentTime` updates smoothly

## Package Information

**Package Name:** `@overlap/subtitles`  
**Main Component:** `Subtitles`

```javascript
import { Subtitles } from '@overlap/subtitles';
```

## Support

For issues, questions, or feature requests, please contact the development team or refer to the main package documentation.

## License

See the main package for license information.
