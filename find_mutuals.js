// Twitter Mutuals Finder
// ----------------------
// 1. Replace the username in line 13 with your username
// 2. Go to twitter.com/<your-username>/followers
// 3. Open DevTools (F12) -> Console tab
// 4. Paste this entire script and press Enter
// 5. Wait for it to scroll through your full followers list
// 6. A mutuals.txt file will download when done
// 7. If the script skips some followers, see line 75 and decrease pixel count

(async function findMutuals() {
  if (!location.pathname.endsWith('/followers')) {
    console.warn('Navigate to twitter.com/<your-username>/followers first, then re-run.');
    return;
  } // REPLACE "<your-username>" WITH YOUR USERNAME

  const mutuals = new Map(); // username -> display name
  const seen = new Set();

  // Debug: show what buttons actually look like in the first visible cell
  const sampleCell = document.querySelector('[data-testid="UserCell"]');
  if (sampleCell) {
    console.log('[Mutuals] DEBUG — buttons in first visible follower card:');
    sampleCell.querySelectorAll('button').forEach(btn => {
      console.log(`  text: ${JSON.stringify(btn.textContent.trim())}  data-testid: ${btn.getAttribute('data-testid')}`);
    });
  } else {
    console.warn('[Mutuals] No UserCell found — are you on the followers page?');
    return;
  }

  function isFollowingBack(cell) {
    // Primary: data-testid (fast, but Twitter sometimes changes these)
    if (cell.querySelector('[data-testid="unfollowButton"]')) return true;

    // Fallback: button text content
    for (const btn of cell.querySelectorAll('button')) {
      const text = btn.textContent.trim();
      if (text === 'Following' || text === 'Unfollow') return true;
    }

    return false;
  }

  function extractVisible() {
    for (const cell of document.querySelectorAll('[data-testid="UserCell"]')) {
      let username = null;
      for (const a of cell.querySelectorAll('a[href^="/"]')) {
        const href = a.getAttribute('href');
        if (/^\/[A-Za-z0-9_]+$/.test(href)) {
          username = href.slice(1);
          break;
        }
      }
      if (!username || seen.has(username)) continue;
      seen.add(username);

      if (isFollowingBack(cell)) {
        const nameEl = cell.querySelector('[data-testid="User-Name"] span');
        mutuals.set(username, nameEl ? nameEl.textContent.trim() : username);
      }
    }
  }

  console.log('%c[Mutuals] Starting scan — scrolling through followers…', 'color: #1d9bf0; font-weight: bold');

  // Track seen.size rather than scrollHeight — Twitter's virtual list recycles
  // DOM nodes (removes top ones as it adds bottom ones), so scrollHeight stays
  // roughly constant even while new followers are loading.
  let lastSeenCount = -1;
  let staleScrolls = 0;

  // Scroll in small steps so Twitter has time to render each batch of cards.
  // Jumping straight to the bottom skips everything in between.
  const STEP = 450;   // pixels per scroll tick
  const PAUSE = 800;  // ms to wait after each tick for Twitter to render

  while (staleScrolls < 10) {
    extractVisible();
    window.scrollBy(0, STEP);
    await new Promise(r => setTimeout(r, PAUSE));

    if (seen.size === lastSeenCount) {
      staleScrolls++;
    } else {
      staleScrolls = 0;
      lastSeenCount = seen.size;
    }

    console.log(`[Mutuals] Scanned ${seen.size} followers, ${mutuals.size} mutuals… (stale: ${staleScrolls}/10)`);
  }

  const list = [...mutuals.entries()].sort(([a], [b]) => a.localeCompare(b));

  console.log(`%c[Mutuals] Done! ${list.length} mutual(s) out of ${seen.size} follower(s) scanned.`, 'color: #1d9bf0; font-weight: bold');
  console.log(list.map(([u, name]) => `@${u} (${name})`).join('\n'));

  const content = [
    `Twitter Mutuals — ${new Date().toLocaleDateString()}`,
    `Total: ${list.length} mutual(s) / ${seen.size} follower(s) scanned`,
    '',
    ...list.map(([u, name]) => `@${u}\t${name}`),
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mutuals.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  return list;
})();
