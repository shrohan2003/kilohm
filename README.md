# Kilohm

A demo electronics store built with Vue. The home page is a chart: every product stands at its real price and weight, and the chart is the way into the shop.

**Live:** https://shrohan2003.github.io/kilohm/ (also at https://kilohm.netlify.app)

![Home page](docs/home.jpg)

| Comparison at one scale | Sortable table | Phone |
| --- | --- | --- |
| ![Compare](docs/compare.jpg) | ![Shop](docs/shop.jpg) | ![Phone](docs/phone.jpg) |

Kilohm is a concept project and an invented store. Checkout works from start to finish, but confirming shows a message instead of placing an order. Nothing typed into the form is sent or stored.

## What it does

- **Price chart** with weight or battery life on the other axis. On phones the chart is turned on its side.
- **Everything to scale.** Product pages and comparisons draw the photos in real millimetres above a ruler.
- **Comparison** of up to four products, with the better number marked and a switch for "only what is different".
- **Table view** that sorts by any measurement, and filters for price, battery, water and connection.
- **Variants** that change the photo and the price.
- **Bag that notices what is missing.** A wireless charger needs a wall charger, so the bag offers one.
- **Part numbers in resistor colours.** Searching for `red red black` finds part 220.
- **Night mode** is the default, with a day mode one click away in the header. Dark products get a thin rim of light, so a black speaker still reads on a dark page. The choice is saved and applied before the page is drawn.

## Main decisions

**The chart is laid out by plain code, not a chart library.** `src/lib/chart.ts` puts each product at its true point on two logarithmic axes, then pushes the photos apart until none overlap and draws a line back to the point. The same input always gives the same result, so the prerendered page and the browser agree. A test checks that no two photos overlap.

**Two layouts, one list of links.** The wide and the phone layout are both calculated once. Each link carries both positions as CSS variables and a media query picks one, so nothing moves while the page loads.

**One description for each measurement.** `src/lib/specs.ts` says how to read, write and judge a value such as weight. The table, the chart, the comparison and the product page all use it, so adding a measurement is one line.

**Saved state is loaded after the page starts.** The bag, the comparison and the saved list are Vue refs mirrored to `localStorage`. They start empty to match the prerendered HTML and are filled once the app is mounted. Saved data is checked first, because stock and products can change.

**One font file, two jobs.** Recursive can slide from proportional to monospaced. Numbers use the monospaced end, so they line up in tables without a second download.

## Structure

```
src/data        products and picture sizes
src/lib         chart, specs, filters, comparison, bag, saved state
src/components  shared parts, including the chart and the to-scale drawing
src/pages       one file per page
src/test        logic tests and tests that use the store like a customer
scripts         prerendering
```

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # development
npm test           # tests
npm run build      # production build in dist/
npm run preview    # view the build
```

## Credits

Every photo is listed with its source in [PHOTOS.md](PHOTOS.md). Typeface: [Recursive](https://github.com/arrowtype/recursive) under the SIL Open Font License.

Designed and built by [Shanjidul Hasan Rohan](https://shanjidul-rohan.netlify.app/). Code under the MIT licence.
