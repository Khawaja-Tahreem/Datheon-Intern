# FORM & FIELD — Multi-page E-commerce Store (Task 04)
Datheon Full Stack Web Development Internship

A responsive fictional e-commerce store with a warm caramel, brown and cream theme. Six collections, each with 20 individually pictured and priced designs (120 products total).

## Run locally
Extract the ZIP, open Task-04/index.html in a modern browser, and use the on-site navigation. No installation, network connection, backend or API key is needed.

## Pages
- index.html — homepage and collection cards
- shop.html — full catalog (search, sort, pagination)
- watches.html, shoes.html, bags.html, headphones.html, lamps.html, cups.html — individual collections (20 designs each)
- wishlist.html — saved products
- checkout.html — simulated checkout and order summary

The slide-out shopping bag and product detail modal are accessible from the catalog pages. All pages share style.css and script.js.

## Photography
Product photography has been regenerated with 20 tiles per sheet rather than 56. CSS maps each tile to its measured crop and bounds product cards and details to the source tile's native dimensions. Images are original AI-generated fictional demo products. Smaller card dimensions avoid the significant enlargement in the previous version; photo tiles are not individually 800x800 HD files.

## Features
- Separate category pages, global catalog, category search and price sorting
- Distinct designs, names and prices, favorites, quantity and line totals
- Slide-out shopping bag, live subtotal and shipping, free shipping at $100
- Saved cart and favorites on the shared GitHub Pages origin via localStorage
- Local file navigation transfers product IDs and quantities via URL parameters as a fallback when browser file-origin storage is isolated
- Checkout demo, form validation and confirmation reference; no actual payments, orders, backend or stored personal details
- Responsive styles, motion-reduction support and keyboard-friendly controls

## Deploy
Upload the complete Task-04 folder, including all HTML pages, assets and fonts, next to the other task folders in the existing public GitHub repository.

Expected URL: https://khawaja-tahreem.github.io/Datheon-Intern/Task-04/

## Test
1. Open index.html, click Watches and verify watches.html shows exactly 20 products.
2. Open Shoes and Bags from the collection tabs and confirm 20 products each.
3. Search or sort the catalog. Save favorites and visit wishlist.html.
4. Add one watch and one shoe across pages; confirm both remain in the bag and totals are correct.
5. Go to checkout.html and submit fictional details; confirm the bag empties and order demo reference appears.
6. Verify images at normal browser zoom and test mobile-sized viewport.

Fonts: Inter and Space Grotesk (SIL Open Font License; see fonts/).
