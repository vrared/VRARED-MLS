# Sidebar Scroll Position Debugging Guide

## How to Test

1. **Open the MLS Dashboard** in your browser
2. **Open Developer Tools** (F12)
3. **Go to Console tab**
4. **Scroll down in the sidebar** to "Settings" or any lower item
5. Watch the console - you should see: `Saved scroll position: [number]`
6. **Click on "Settings"**
7. Watch the console - you should see: `Restored scroll position: [number]`

## What to Look For

### ✅ **If Working Correctly:**
- You'll see console logs showing saves and restores
- The numbers should match (e.g., saved 500, restored 500)
- Sidebar stays in position, no jump

### ❌ **If Still Broken:**
- **No logs at all** = Event listener not attached
- **Saved but not restored** = sessionStorage issue or useLayoutEffect not running
- **Different numbers** = Race condition
- **Restored to 0** = Something is resetting the scroll after our code runs

## Manual Tests in Console

### Test 1: Check if scroll position is being saved
```javascript
// Scroll the sidebar then run:
sessionStorage.getItem('vrared-sidebar-scroll-position')
// Should return a number like "500"
```

### Test 2: Manually set and restore scroll
```javascript
// Set a test position
sessionStorage.setItem('vrared-sidebar-scroll-position', '500');

// Then navigate to another page
// Sidebar should scroll to position 500
```

### Test 3: Check if sidebar nav element exists
```javascript
// Run this:
document.querySelector('nav.custom-scrollbar')
// Should return the nav element, not null
```

### Test 4: Check browser scroll restoration
```javascript
// Run this:
window.history.scrollRestoration
// Should return "manual" not "auto"
```

## Common Issues and Fixes

### Issue 1: "Sidebar scrolls to top on every click"
**Diagnosis:** useLayoutEffect running correctly but something else is resetting scroll  
**Fix:** Check if any parent components are unmounting the Sidebar

### Issue 2: "Console shows 'Saved' but no 'Restored'"
**Diagnosis:** useLayoutEffect not running  
**Fix:** The component might be unmounting/remounting

### Issue 3: "No console logs at all"
**Diagnosis:** Code not being executed  
**Fix:** Check if the file is being bundled correctly, try hard refresh (Ctrl+Shift+R)

### Issue 4: "sessionStorage is empty"
**Diagnosis:** Event listener not attached or scroll not happening  
**Fix:** Check if `navScrollRef.current` is null

## Next Steps If It's Still Not Working

1. **Check React DevTools**:
   - Open React DevTools
   - Find `Sidebar` component
   - Check if it's remounting on route changes (bad) or staying mounted (good)

2. **Check Network Tab**:
   - Are there full page reloads happening? (shouldn't be)
   - Look for the page URL changing (should use hash or pushState, not full reload)

3. **Check if it's a browser issue**:
   - Try in a different browser
   - Try incognito mode
   - Clear all cache and cookies

4. **Last resort - debugging in code**:
   Add temporary alerts in Sidebar.tsx:
   ```tsx
   useLayoutEffect(() => {
       alert(`Restoring position: ${sessionStorage.getItem(SIDEBAR_SCROLL_KEY)}`);
       // ... rest of code
   });
   ```

## Expected Console Output

When working correctly, you should see something like:

```
Saved scroll position: 0
Saved scroll position: 100
Saved scroll position: 250
Saved scroll position: 500  (when you stop scrolling at Settings)
Restored scroll position: 500  (when you click and page changes)
Saved scroll position: 500  (after navigation completes)
```
