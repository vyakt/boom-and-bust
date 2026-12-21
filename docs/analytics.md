# Boom & Bust in Umami

Use the Pratyaksha website in Umami. Filter page URLs by `/boom-and-bust/` to see the atlas, stories and tools. Remove that filter to include the homepage globe and ML lessons. The homepage embed uses its parent's tracker and has no page view of its own.

| Event | When it fires | Useful properties |
| --- | --- | --- |
| `crisis-view` | A story loads. This event accompanies its ordinary page view. Count either metric once. | path |
| `globe-select` | Someone picks a story on the globe, flat map, timeline, list or homepage. Autoplay and hover are excluded. | crisis, country, source |
| `globe-filter` | Someone selects a country or All. | country |
| `share-click` | A share link or copy button is activated. Delivery and clipboard success are unknown. | section, platform, placement, path |
| `reading-depth` | The viewport reaches 25, 50, 75 or 100 percent of the story, once per threshold per load. Jumping to the end can trigger all four. | path, percent |
| `related-crisis-click` | Someone follows an in-text link or a recommendation. | path, destination, placement |
| `compare-crises` | Someone chooses a pair or changes either picker. | left, right |
| `simulator-use` | A preset, committed slider change or reset. | action, preset, control |

For a weekly review, compare the count of 100 percent depth events with crisis views for each story. That shows how often people reached the end of the text. It cannot establish how much they read. For share clicks from the atlas, use the event's path to identify the selected story.

The tracker runs on the production domains. Query strings and fragments are excluded on Boom & Bust. Local checks should intercept the Umami script and ingestion endpoint before opening any test page.
