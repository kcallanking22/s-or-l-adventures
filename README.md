# S or L Adventures

A free, static website starter for GitHub Pages.

## Files
- `index.html` — homepage
- `styles.css` — layout, colors and responsive styling
- `script.js` — searchable/filterable adventure cards
- `assets/images/logo.png` — add your official logo here

## Add your branding
1. Put your logo in `assets/images/` and name it `logo.png`.
2. Open `styles.css` and replace the starter values in `:root` with your official brand colors.
3. Replace the sample images and placeholder adventure entries with real places and photos you have permission to use.

## Publish with GitHub Pages
1. Create a public GitHub repository (for example, `s-or-l-adventures`).
2. Upload the contents of this folder to the repository's root. Make sure `index.html`, `styles.css`, and `script.js` are at the top level.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch **main** and folder **/(root)**, then click **Save**.
6. Wait for GitHub Pages to publish your site. The URL appears in Settings → Pages.

## Add a real destination
In `script.js`, copy one object inside the `adventures` array and edit its fields:
- `name`
- `category` (`parks`, `hikes`, `indoor`, or `day-trips`)
- `location`
- `description`
- `tags`
- `image` (image URL)
- `alt` (describe the image)

The sample cards are placeholders, not recommendations or verified destination listings.
